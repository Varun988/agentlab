export type Finding = {
  level: "pass" | "error" | "warning";
  message: string;
};

export type Network = {
  name: string;
  front_man: string;
  hocon: string;
};

export type Inspection = {
  findings: Finding[];
  networks: Network[];
  manifest: unknown;
};

export function inspectManifest(data: unknown): Inspection {
  const findings: Finding[] = [];
  const networks: Network[] = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      findings: [{
        level: "error",
        message: "Manifest must be a JSON object."
      }],
      networks,
      manifest: data
    };
  }

  const manifest = data as Record<string, unknown>;

  if (!Array.isArray(manifest.networks)) {
    findings.push({
      level: "error",
      message: "Missing or invalid networks array."
    });
  } else if (manifest.networks.length === 0) {
    findings.push({
      level: "error",
      message: "Manifest contains no agent networks."
    });
  } else {
    findings.push({
      level: "pass",
      message: "Networks array found."
    });

    const names = new Set<string>();

    manifest.networks.forEach((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        findings.push({
          level: "error",
          message: `Network ${index + 1} must be an object.`
        });
        return;
      }

      const network = item as Record<string, unknown>;
      const fields = ["name", "front_man", "hocon"] as const;

      for (const field of fields) {
        if (typeof network[field] !== "string" ||
            !(network[field] as string).trim()) {
          findings.push({
            level: "error",
            message: `Network ${index + 1}: invalid ${field}.`
          });
        }
      }

      if (typeof network.name === "string") {
        if (names.has(network.name)) {
          findings.push({
            level: "error",
            message: `Duplicate network name: ${network.name}`
          });
        }
        names.add(network.name);
      }

      if (fields.every(
        field => typeof network[field] === "string" &&
        (network[field] as string).trim()
      )) {
        networks.push({
          name: network.name as string,
          front_man: network.front_man as string,
          hocon: network.hocon as string
        });
      }
    });
  }

  if (findings.every(f => f.level !== "error")) {
    findings.push({
      level: "pass",
      message: "Initial network-entry structural checks passed."
    });
  }

  findings.push({
    level: "warning",
    message: "Full specification conformance has not been evaluated."
  });

  return { findings, networks, manifest: data };
}

export async function fetchManifest(
  url: string
): Promise<Inspection> {
  const parsed = new URL(url);

  if (!["https:", "http:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }

  if (parsed.protocol === "http:" &&
      !["localhost", "127.0.0.1"].includes(parsed.hostname)) {
    throw new Error("Use HTTPS for public agentic websites.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(parsed.toString(), {
      signal: controller.signal,
      credentials:
            typeof window !== "undefined" &&
            parsed.origin === window.location.origin
              ? "same-origin"
              : "omit",
      redirect: "follow"
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const text = await response.text();

    if (text.length > 2_000_000) {
      throw new Error("Manifest exceeds the 2 MB inspection limit.");
    }

    let data: unknown;

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Response is not valid JSON.");
    }

    return inspectManifest(data);
  } finally {
    clearTimeout(timeout);
  }
}
