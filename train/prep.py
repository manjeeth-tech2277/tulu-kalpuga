# Fonts: put Mallige_Unicode_v1.ttf and _v2.ttf in fonts/, then unpack each `npm pack @fontsource/<name>` into fonts/fontsource-<name>-<version>/
# Turn every letter in every font into centre-line strokes, in a box where the longer side of the inked letter is 1.
import glob, json, re, os, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from skimage.morphology import skeletonize
from scipy import ndimage as nd
V='a:ಅ:11380 aa:ಆ:11381 i:ಇ:11382 ee:ಈ:11383 u:ಉ:11384 oo:ಊ:11385 e:ಎ:1138b E:ಏ:1138b ai:ಐ:1138e o:ಒ:11390 O:ಓ:11390 au:ಔ:11391'
C='k:ಕ:11392 kh:ಖ:11393 g:ಗ:11394 gh:ಘ:11395 ch:ಚ:11397 chh:ಛ:11398 j:ಜ:11399 jh:ಝ:1139a T:ಟ:1139c Th:ಠ:1139d D:ಡ:1139e Dh:ಢ:1139f N:ಣ:113a0 t:ತ:113a1 th:ಥ:113a2 d:ದ:113a3 dh:ಧ:113a4 n:ನ:113a5 p:ಪ:113a6 ph:ಫ:113a7 b:ಬ:113a8 bh:ಭ:113a9 m:ಮ:113aa y:ಯ:113ab r:ರ:113ac l:ಲ:113ad v:ವ:113ae sh:ಶ:113af Sh:ಷ:113b0 s:ಸ:113b1 h:ಹ:113b2 L:ಳ:113b3'
items=[x.split(':') for x in (V+' '+C).split()]
classes=[('tl',k,chr(int(h,16))) for k,_,h in items if k not in 'EO']+[('kn',k,g) for k,g,_ in items]
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def strokes(mask):
    """skeleton -> list of polylines (x,y), short whiskers removed"""
    dist=nd.distance_transform_edt(mask); half=np.median(dist[skeletonize(mask)])
    sk=skeletonize(mask)
    for _ in range(3):
        deg=nd.convolve(sk.astype(int),np.ones((3,3),int),mode='constant')*sk-sk
        px=set(map(tuple,np.argwhere(sk))); node={p for p in px if deg[p]!=2}; seen=set(); segs=[]
        nb=lambda p:[(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in px]
        for s in node:
            for q in nb(s):
                if (s,q) in seen: continue
                path=[s,q]; seen.add((s,q))
                while path[-1] not in node:
                    n=[r for r in nb(path[-1]) if r!=path[-2] and r not in path[-4:]]
                    if not n: break
                    n.sort(key=lambda r:abs(r[0]-path[-1][0])+abs(r[1]-path[-1][1])); path.append(n[0])
                seen.add((path[-1],path[-2])); segs.append(path)
            if not nb(s): segs.append([s])
        used={p for s in segs for p in s}
        for p in sorted(px-used):       # closed loops with no node
            if p in used: continue
            path=[p]; used.add(p)
            while True:
                n=[r for r in nb(path[-1]) if r not in used]
                if not n: break
                path.append(n[0]); used.add(n[0])
            segs.append(path+[p])
        cut=False
        for s in segs:                  # a whisker: one free end, shorter than the stroke is wide
            a,b=deg[s[0]],deg[s[-1]]
            if len(s)>1 and len(s)<half*1.7 and ((a==1)!=(b==1)):
                for p in s:
                    if deg[p]<=2: sk[p]=False
                cut=True
        if not cut: break
        sk=skeletonize(sk)
    out=[]
    for s in segs:
        a=np.array(s,float)[:,::-1]
        if len(a)>6:
            pad=np.concatenate([np.repeat(a[:1],3,0),a,np.repeat(a[-1:],3,0)]); a=np.stack([np.convolve(pad[:,i],np.ones(7)/7,'valid') for i in (0,1)],1); a[0]=s[0][::-1]; a[-1]=s[-1][::-1]
        if len(a)==2 or (len(a)>1 and len(a)<4 and len(segs)>1): 
            pass
        out.append(a)
    return out,half
def trace(font,ch,size=260):
    f=ImageFont.truetype(font,size); b=f.getbbox(ch); w,h=b[2]-b[0]+20,b[3]-b[1]+20
    im=Image.new('L',(w,h),0); ImageDraw.Draw(im).text((10-b[0],10-b[1]),ch,font=f,fill=255); m=np.array(im)>127
    if m.sum()<50: return None
    ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; L=max(x1-x0,y1-y0)
    st,half=strokes(m); res=[]
    for s in st:
        s=(s+.5-[x0,y0])/L
        if len(s)>1:
            d=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T))]; n=max(2,int(np.ceil(d[-1]/.03))+1); t=np.linspace(0,d[-1],n); s=np.stack([np.interp(t,d,s[:,i]) for i in (0,1)],1)
        res.append(np.round(s,4).tolist())
    return dict(st=res,w=(x1-x0)/L,h=(y1-y0)/L,half=half/L)
def ttf(src,dst):
    if not os.path.exists(dst): f=TTFont(src); f.flavor=None; f.save(dst)
    return dst
os.makedirs('ttf',exist_ok=True); fonts={'tl':['fonts/Mallige_Unicode_v2.ttf','fonts/Mallige_Unicode_v1.ttf'],'kn':[]}
for d in sorted(glob.glob('fonts/fontsource-*/package/files')):
    n=re.search(r'fontsource-(.*?)-\d+\.',d)[1]; f=glob.glob(f'{d}/{n}-kannada-400-normal.woff2'); 
    if f: fonts['kn'].append(ttf(f[0],f'ttf/{n}.ttf'))
if __name__=='__main__':
    data=[]
    for ci,(sc,k,ch) in enumerate(classes):
        for f in fonts[sc]:
            if ord(ch[0]) not in TTFont(f).getBestCmap(): print('missing',f,k); continue
            t=trace(f,ch)
            if t: data.append(dict(c=ci,font=os.path.basename(f).split('.')[0],**t))
    json.dump(dict(classes=[c[:2] for c in classes],data=data),open('glyphs.json','w')); print(len(classes),len(data),fonts['kn'])
    print('strokes per glyph',np.mean([len(d['st']) for d in data]),'max pts',max(sum(len(s) for s in d['st']) for d in data))
    for name,want in (('tl','Mallige_Unicode_v2'),('kn','tiro-kannada'),('hold','akaya-kanadaka')):
        G=[d for d in data if d['font']==want]; W=Image.new('RGB',(11*150,((len(G)-1)//11+1)*150),'white'); D=ImageDraw.Draw(W); cols=['#c00','#06c','#080','#a0a','#c70','#088']
        for i,d in enumerate(G):
            ox,oy=(i%11)*150+15,(i//11)*150+15; sc,k,ch=classes[d['c']]; f=ImageFont.truetype(fonts['kn'][0].replace(os.path.basename(fonts['kn'][0]),want+'.ttf') if name!='tl' else fonts['tl'][0],100)
            for j,s in enumerate(d['st']):
                p=[(ox+x*115,oy+y*115) for x,y in s]
                D.line(p,fill=cols[j%6],width=3) if len(p)>1 else D.ellipse([p[0][0]-4,p[0][1]-4,p[0][0]+4,p[0][1]+4],fill='black')
            D.text((ox,oy-12),k,fill='gray')
        W.save(f'sk_{name}.png')
