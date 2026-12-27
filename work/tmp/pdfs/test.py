import pypdf as p
from pathlib import Path
from PIL import Image
from pypdf.generic import NameObject
import subprocess
d=Path('work/tmp/pdfs')
f='outputs/Arviq-Repair-and-Verification-Guide.pdf'
r=p.PdfReader(f)
fields=r.get_fields()
assert len(r.pages)==10 and len(fields)==58
def test(reader,filled=False):
 f=reader.get_fields()
 found=[]
 for k,page in enumerate(reader.pages):
  a=page.extract_text()
  assert len(a)>500
  for ann in page.get('/Annots',[]):
   w=ann.get_object()
   if w.get('/Subtype')!='/Widget':continue
   name=w['/T'];found.append(name)
   assert str(w.get('/V'))==str(f[name].get('/V'))
   assert w['/AP']['/N']
   if w['/FT']=='/Btn':assert w['/AS']==w['/V'] and w['/AS'] in w['/AP']['/N']
   else:assert w['/AP']['/N'].get_object().get_data()
 assert len(found)==len(set(found))==58 and set(found)==set(f)
 if filled:
  for key in ['pass_01','url_01']:assert f[key]['/V']=='/Yes'
  assert f['reviewer']['/V']=='Test reviewer'
test(r)
w=p.PdfWriter(clone_from=r)
for k,values in [(8,{'url_01':'/Yes'}),(9,{'pass_01':'/Yes','reviewer':'Test reviewer','evidence_01':'Crawl-01','notes':'Check notes'})]:
 w.update_page_form_field_values(w.pages[k],values,auto_regenerate=False)
w.write(d/'form-test.pdf')
test(p.PdfReader(d/'form-test.pdf'),True)
print('All 58 fields checked. Sample form persisted on save and reopen.')
subprocess.run(['pdftoppm','-png','-scale-to','1180',f,str(d/'guide')],check=True)
for group in [0,1]:
 out=Image.new('RGB',(5*370,526),'#b6ccca')
 for i in range(5):
  im=Image.open(d/f'guide-{group*5+i+1:02}.png')
  im.thumbnail((366,522))
  out.paste(im,(i*370+2,2))
 out.save(d/f'sheet{group}.png')
