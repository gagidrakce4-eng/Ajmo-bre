import sys, os
os.environ['U2NET_HOME']=os.path.expanduser('~/.rembg/models')
from rembg import remove, new_session
from PIL import Image
s=new_session('isnet-general-use')
for a,b in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(a).convert('RGB')
    m=remove(im,session=s,only_mask=True)
    m.save(b)
