#!/usr/bin/env python3
"""Run after npm run build. Check required static artifacts, without network calls."""
from pathlib import Path
import json,sys
base=Path(__file__).resolve().parents[1]
dist=base/'dist'
required=[
 'index.html',
 'agentlab-agent/index.html',
 'agentlab-agent/agent-manifest.json',
 'agentlab-agent/agentlab.network.json',
 'agentlab-agent/site.js',
 'agentlab-agent/site-actions.js',
 'agentlab-agent/runtime/index.js',
 'agentlab-agent/runtime/sandbox-worker.js',
 'agentlab-agent/bridge/action-bridge.html',
 'reference-demo/index.html',
]
missing=[]
for name in required:
 p=dist/name
 if not p.is_file() or p.stat().st_size==0:missing.append(name)
 else:print('OK',name)
for name in ['agentlab-agent/agent-manifest.json','agentlab-agent/agentlab.network.json']:
 p=dist/name
 if p.is_file():
  try:json.loads(p.read_text(encoding='utf-8'))
  except (ValueError,UnicodeError) as e:missing.append(name+' invalid JSON: '+str(e))
if missing:
 print('FAIL: Missing/invalid assets:',*missing,sep='\n  ')
 sys.exit(1)
print('PASS: Required static artifacts are present. Public HTTPS, CORS and runtime behavior remain unverified.')
