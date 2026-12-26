# Fabrique le moule ONNX (RVC v2, 40 kHz, avec intonation), sans aucun poids de voix.
# Usage : python3 gabarit.py <dossier du code RVC officiel> <dossier de sortie>
import sys, os, gzip, numpy as np, torch, onnx
from onnx import numpy_helper
sys.path.append(sys.argv[1])
from infer.module.models import SynthesizerTrnMs768NSFsid as Net
CONFIG=[1025,32,192,192,768,2,6,3,0,'1',[3,7,11],[[1,3,5]]*3,[10,10,2,2],512,[16,16,4,4],109,256,40000]
torch.manual_seed(1)
m=Net(*CONFIG,is_half=False); del m.enc_q
for p in m.parameters(): p.data=torch.randn(p.shape)*0.05
m.remove_weight_norm(); m.eval()
class W(torch.nn.Module):
    def __init__(s): super().__init__(); s.m=m
    def forward(s,phone,phone_lengths,pitch,pitchf,sid): return s.m.infer(phone,phone_lengths,pitch,pitchf,sid)[0]
T=200
x=(torch.randn(1,T,768),torch.tensor([T]),torch.full((1,T),100),torch.full((1,T),220.0),torch.tensor([0]))
tmp=sys.argv[2]+'/brut.onnx'
with torch.no_grad():
    torch.onnx.export(W(),x,tmp,input_names=['phone','phone_lengths','pitch','pitchf','sid'],output_names=['audio'],opset_version=17,do_constant_folding=False,dynamo=False)
o=onnx.load(tmp); os.remove(tmp)
noms={'m.'+k for k in m.state_dict()}; marques={}
rng=np.random.default_rng(0)
for t in o.graph.initializer:
    if t.name in noms:
        a=numpy_helper.to_array(t); b=rng.bytes(a.nbytes)
        t.ClearField('float_data'); t.raw_data=b; marques[t.name]=(b,a.shape)
assert len(marques)==len(noms), 'poids manquants'
data=bytearray(o.SerializeToString()); index=[]
for n,(b,shape) in marques.items():
    i=data.find(b); assert i>=0; data[i:i+len(b)]=bytes(len(b))
    index.append(f"{n[2:]} {i} {','.join(map(str,shape))}")
open(sys.argv[2]+'/moule.bin','wb').write(gzip.compress(bytes(data),9))
open(sys.argv[2]+'/moule.txt','w').write('\n'.join(index)+'\n')
