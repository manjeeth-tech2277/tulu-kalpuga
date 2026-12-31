# Trains the handwriting checker. Input: 40x40 picture of the pen strokes. Output: which letter, or "not a letter".
import json, sys, time, numpy as np, jax, jax.numpy as jnp, optax
N=40; M=92; HOLD=''; FLOW='akaya-kanadaka'       # HOLD: a font kept out of training, for testing. FLOW: a flowing, handwritten style, used twice as often
G=json.load(open('glyphs.json')); classes=G['classes']; NC=len(classes); NONE=NC
is_tl=np.array([c[0]=='tl' for c in classes])
def clean(st):
    P=[np.array(s) for s in st]; L=[np.hypot(*np.diff(p,axis=0).T).sum() if len(p)>1 else 0 for p in P]; out=[]
    for i,p in enumerate(P):
        if L[i]<.035:
            far=min([np.hypot(*(q-p[0]).T).min() for j,q in enumerate(P) if j!=i and L[j]>=.035] or [1])
            if far>.03: out.append(np.array([p.mean(0)]))
        else: out.append(p)
    keep=[]                                   # one dot, not several
    for p in out:
        if len(p)==1 and any(len(q)==1 and np.hypot(*(q[0]-p[0]))<.05 for q in keep): continue
        keep.append(p)
    return keep
def segs(st):
    a=[];s=[]
    for i,p in enumerate(clean(st)):
        if len(p)==1: a.append([p[0],p[0]+[.012,0]]); s.append(i)
        else:
            d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(2,int(round(d[-1]/.05))+1); t=np.linspace(0,d[-1],n); q=np.stack([np.interp(t,d,p[:,k]) for k in (0,1)],1)
            for u,v in zip(q[:-1],q[1:]): a.append([u,v]); s.append(i)
    return np.array(a,np.float32),np.array(s)
def pack(rows):
    S=np.zeros((len(rows),M,2,2),np.float32); K=np.zeros((len(rows),M),np.float32); I=np.zeros((len(rows),M),np.int32); most=0
    for i,d in enumerate(rows):
        a,s=segs(d['st']); most=max(most,len(a)); a=a[:M]; S[i,:len(a)]=a-np.array([d['w'],d['h']])/2; K[i,:len(a)]=1; I[i,:len(a)]=s[:M]
    return S,K,I,np.array([d['c'] for d in rows]),most
tr=[d for d in G['data'] if d['font']!=HOLD]; ho=[d for d in G['data'] if d['font']==HOLD]
S,K,I,Y,most=pack(tr); HS,HK,HI,HY,_=pack(ho) if ho else (None,)*5
rows=[[i for i in np.where(Y==c)[0] for _ in range(2 if tr[i]['font']==FLOW else 1)] for c in range(NC)]; tab=np.array([[r[i%len(r)] for i in range(72)] for r in rows])
S,K,I,tab=map(jnp.array,(S,K,I,tab)); allow=np.zeros((2,NC+1),bool); allow[0,:NC]=is_tl; allow[1,:NC]=~is_tl; allow[:,NC]=True; allow=jnp.array(allow); istl=jnp.array(is_tl)

def raster(s,k,half):                         # distance from each pixel to the nearest stroke, as soft ink
    p=s.reshape(-1,2); kk=jnp.repeat(k,2); big=1e3
    lo=jnp.min(jnp.where(kk[:,None]>0,p,big),0); hi=jnp.max(jnp.where(kk[:,None]>0,p,-big),0)
    sc=(N-7)/jnp.maximum(jnp.max(hi-lo),1e-3); q=(s-(lo+hi)/2)*sc+N/2
    g=jnp.arange(N)+.5; X,Yy=jnp.meshgrid(g,g); P=jnp.stack([X,Yy],-1).reshape(-1,1,2)
    a,b=q[:,0],q[:,1]; ab=b-a; t=jnp.clip(((P-a)*ab).sum(-1)/((ab*ab).sum(-1)+1e-6),0,1); d2=((P-a-t[...,None]*ab)**2).sum(-1)
    d=jnp.sqrt(jnp.min(jnp.where(k>0,d2,1e6),1)+1e-9); return jnp.clip(half+.5-d,0,1).reshape(N,N)
def warp(key,p,strength):
    k=jax.random.split(key,8); u=lambda i,lo,hi,sh=():jax.random.uniform(k[i],sh,minval=lo,maxval=hi)
    r=u(0,-.26,.26)*strength; sh=u(1,-.3,.3)*strength; sx,sy=jnp.exp(u(2,-.24,.24,(2,))*strength)
    A=jnp.array([[jnp.cos(r),-jnp.sin(r)],[jnp.sin(r),jnp.cos(r)]])@jnp.array([[sx,sh],[0.,sy]]); q=p@A.T
    f=u(3,-1,1,(6,2)); f=f/jnp.linalg.norm(f,axis=1,keepdims=True)*u(4,.6,2.6,(6,1)); ph=u(5,0,2*jnp.pi,(6,2)); am=jax.random.normal(k[6],(6,2))*u(7,.004,.026)*strength
    q=q+(jnp.sin(2*jnp.pi*(p@f.T)[...,None]+ph)*am).sum(-2)
    k2=jax.random.split(k[7],3); f=jax.random.uniform(k2[0],(4,2),minval=-6,maxval=6); ph=jax.random.uniform(k2[1],(4,2),maxval=2*jnp.pi); return q+(jnp.sin(2*jnp.pi*(p@f.T)[...,None]+ph)*jax.random.normal(k2[2],(4,2))*.0045*strength).sum(-2)
def curve(key,n):                             # a random smooth pen stroke
    k=jax.random.split(key,4); t=jnp.linspace(0,1,n+1)[:,None]; h=jnp.arange(1,4)
    a=jax.random.normal(k[0],(3,2))/h[:,None]; ph=jax.random.uniform(k[1],(3,2),maxval=2*jnp.pi); p=(jnp.sin(2*jnp.pi*t[...,None]*h[None,:,None]*jax.random.uniform(k[2],(),minval=.25,maxval=1.)+ph)*a*.3).sum(1)
    p=p+(t-.5)*jax.random.normal(k[3],(1,2))*.6; return jnp.stack([p[:-1],p[1:]],1)
def sample(key,strength=1.):
    k=jax.random.split(key,16); c=jax.random.randint(k[0],(),0,NC); g=tab[c,jax.random.randint(k[1],(),0,72)]
    s,on,idx=S[g],K[g],I[g]; L=jnp.hypot(*jnp.moveaxis(s[:,1]-s[:,0],-1,0))*on; tot=L.sum()
    q=warp(k[2],s,strength); off=jax.random.normal(k[3],(M,2))*.011*strength; q=q+off[idx][:,None]
    kind=jax.random.uniform(k[4]); mid=s.mean(1)
    # A: bite a piece out. Small bites keep the letter, big ones make it "not a letter", in between is skipped.
    ce=mid[jax.random.categorical(k[5],jnp.where(on>0,0.,-1e9))]; rad=jax.random.uniform(k[6],(),minval=.03,maxval=.6); bite=(jnp.hypot(*(mid-ce).T)<rad)&(kind<.2)
    lost=(L*bite).sum()/tot; on=on*(~bite); lab=jnp.where(lost>.3,NONE,c); w=jnp.where((lost>.05)&(lost<=.3),0.,1.)
    # B: an extra stroke, short (keeps the letter) or long (does not)
    n=M-1; cur=curve(k[7],12); longer=(kind>.2)&(kind<.27); tick=(kind>.27)&(kind<.36)
    size=jnp.where(longer,jax.random.uniform(k[8],(),minval=.9,maxval=1.5),.13); cl=jnp.hypot(*jnp.moveaxis(cur[:,1]-cur[:,0],-1,0)).sum(); cur=cur*size/cl*jnp.where(longer,jnp.maximum(1.,tot*.4),1.); cur=cur-cur.mean((0,1))+jnp.where(tick,mid[jax.random.categorical(k[9],jnp.where(on>0,0.,-1e9))],jax.random.normal(k[9],(2,))*.2)
    extra=(longer|tick); lab=jnp.where(longer,NONE,lab)
    # C: pure scribble
    scr=(kind>.36)&(kind<.42); lab=jnp.where(scr,NONE,lab); w=jnp.where(scr,1.,w); on=on*(~scr); extra2=curve(k[13],16)
    q=jnp.concatenate([q,cur,extra2]); on=jnp.concatenate([on,jnp.full(12,1.*extra),jnp.full(16,1.*scr)])
    return raster(q,on,jax.random.uniform(k[14],(),minval=.55,maxval=1.25)),lab,jnp.where(istl[c],0,1),w
CH=[(1,16,2),(16,32,1),(32,48,2),(48,64,2)]
def init(key):
    p=[]; k=jax.random.split(key,8)
    for i,(a,b,_) in enumerate(CH): p+=[jax.random.normal(k[i],(3,3,a,b))*np.sqrt(2/(9*a)),jnp.zeros(b)]
    p+=[jax.random.normal(k[5],(1600,72))*np.sqrt(2/1600),jnp.zeros(72),jax.random.normal(k[6],(72,NC+1))*.05,jnp.zeros(NC+1)]; return p
def net(p,x,key=None):
    x=x[...,None]
    for i,(_,_,s) in enumerate(CH): x=jax.nn.relu(jax.lax.conv_general_dilated(x,p[2*i],(s,s),((1,1),(1,1)),dimension_numbers=('NHWC','HWIO','NHWC'))+p[2*i+1])
    x=x.reshape(x.shape[0],-1); 
    if key is not None: x=x*jax.random.bernoulli(key,.8,x.shape)/.8
    return jax.nn.relu(x@p[8]+p[9])@p[10]+p[11]
def logits(p,x,sc,key=None): return jnp.where(allow[sc],net(p,x,key),-1e9)
def loss(p,key):
    k1,k2=jax.random.split(key); x,y,sc,w=jax.vmap(sample)(jax.random.split(k1,B)); l=logits(p,x,sc,k2); lp=jax.nn.log_softmax(l)
    nll=-jnp.take_along_axis(lp,y[:,None],1)[:,0]; smooth=-(jnp.where(allow[sc],lp,0).sum(1)/allow[sc].sum(1)); return ((.95*nll+.05*smooth)*w).sum()/w.sum(), ((l.argmax(1)==y)*w).sum()/w.sum()
def plain(key,s,on,idx,strength):
    k=jax.random.split(key,3); q=warp(k[0],s,strength)+(jax.random.normal(k[1],(M,2))*.011*strength)[idx][:,None]; return raster(q,on,.9)
if __name__=='__main__':
    B=128; steps=int(sys.argv[1]); print('fonts',len({d['font'] for d in tr}),'glyphs',len(tr),'hold',len(ho),'max segs',most,flush=True)
    more=len(sys.argv)>2                     # python3 train.py 1500 more: carry on from model.npz
    key=jax.random.PRNGKey(8 if more else 7); p=[jnp.array(v) for v in np.load('model.npz').values()] if more else init(key); opt=optax.adamw(optax.warmup_cosine_decay_schedule(1e-4,1e-3 if more else 2e-3,min(200,steps//4),steps,2e-5),weight_decay=2e-3); st=opt.init(p)
    @jax.jit
    def step(p,st,key): (l,a),g=jax.value_and_grad(loss,has_aux=True)(p,key); u,st=opt.update(g,st,p); return optax.apply_updates(p,u),st,l,a
    t=time.time(); av=0
    for i in range(steps):
        key,k=jax.random.split(key); p,st,l,a=step(p,st,k); av=.98*av+.02*float(a) if i else float(a)
        if i in(5,50) or i%250==249: print(i+1,f'loss {float(l):.3f} acc {av:.3f} {time.time()-t:.0f}s',flush=True)
        if i%1000==999: np.savez('model.npz',*[np.array(q) for q in p])
    np.savez('model.npz',*[np.array(q) for q in p]); print('params',sum(q.size for q in p))
