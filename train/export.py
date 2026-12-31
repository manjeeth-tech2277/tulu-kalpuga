# Packs the trained network (8-bit) and the letter centre lines into one script for the website: python3 export.py ../hand.js
import json, base64, numpy as np, sys
out=sys.argv[1] if len(sys.argv)>1 else '../hand.js'; sys.argv=['x','0']
from train import clean, G
z=np.load('model.npz'); P=[z[k] for k in z.files]; lay=[]; raw=b''
for q in P:
    s=float(np.abs(q).max())/127 or 1.; i=np.clip(np.round(q/s),-127,127).astype(np.int8); lay.append([list(q.shape),float(f'{s:.6g}'),len(raw)]); raw+=i.tobytes()
shape={}
for d in G['data']:
    sc,k=G['classes'][d['c']]
    if d['font']!=('Mallige_Unicode_v2' if sc=='tl' else 'tiro-kannada'): continue
    r=[]
    for p in clean(d['st']):
        if len(p)>1:
            t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(2,int(np.ceil(t[-1]/.028))+1); u=np.linspace(0,t[-1],n); p=np.stack([np.interp(u,t,p[:,i]) for i in (0,1)],1)
        r.append([int(round(float(v)*1000)) for v in p.ravel()])
    shape[f'{sc}:{k}']=[int(round(d['w']*1000)),int(round(d['h']*1000)),r]
js=open('hand_src.js').read().replace('/*CLASSES*/',json.dumps([a+':'+b for a,b in G['classes']],separators=(',',':'))).replace('/*LAYERS*/',json.dumps(lay,separators=(',',':'))).replace('/*SHAPES*/',json.dumps(shape,separators=(',',':'))).replace('/*WEIGHTS*/',base64.b64encode(raw).decode())
open(out,'w').write(js); print('hand.js',len(js)//1024,'KB')
