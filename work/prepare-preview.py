from pathlib import Path
import json,re,html
data=json.loads(Path('work/arviq-www/audit.json').read_text())
for run in ['local-before','local-after']:
 root=Path('work')/run
 root.mkdir(exist_ok=True)
 (root/'robots.txt').write_text(data['robots']['content'])
 for row in data['pages']:
  if 'raw' not in row: continue
  path=root/((row['path'].strip('/') or 'index')+'.html')
  path.parent.mkdir(exist_ok=True,parents=True)
  raw=Path('work/arviq-www/evidence/'+row['evidence']+'.html.txt').read_text()
  if run=='local-after':
   raw=re.sub(r'(<meta name="viewport" content=")[^"]*',r'\g<1>width=device-width, initial-scale=1, viewport-fit=cover',raw)
   raw=re.sub(r'(<title>[^<]*?) \| Arviq(?: Digital Solution)? \| Arviq Digital Solution</title>',r'\g<1> | Arviq Digital Solution</title>',raw)
  path.write_text(raw)
