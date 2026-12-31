# Exam for the trained network. Prints accuracy on drawings and on a font it never saw in training.
import sys, json; sys.argv=['x','0']
from train import *
p=[jnp.array(v) for v in (lambda z:[z[k] for k in z.files])(np.load('model.npz'))]
@jax.jit
def pred(x,sc): return jax.nn.softmax(logits(p,x,sc))
def exam(name,S,K,I,Y,strength,reps,seed):
    ok=0; n=0; miss={}; per=np.zeros((2,2))
    f=jax.jit(jax.vmap(plain,in_axes=(0,0,0,0,None)))
    for r in range(reps):
        x=f(jax.random.split(jax.random.PRNGKey(seed+r),len(Y)),S,K,I,strength); sc=jnp.array(np.where(is_tl[Y],0,1)); q=np.array(pred(x,sc)); g=q.argmax(1)
        for y,a in zip(Y,g):
            s=0 if is_tl[y] else 1; per[s]+=[a==y,1]; n+=1
            if a!=y: k=('/'.join(classes[y]),'/'.join(classes[a]) if a<NC else 'none'); miss[k]=miss.get(k,0)+1
    print(name,' '.join(f'{t}: {100*per[i][0]/per[i][1]:.1f}% of {int(per[i][1])}' for i,t in enumerate(('Tulu lipi','Kannada')) if per[i][1]),'| most common slips',sorted(miss.items(),key=lambda t:-t[1])[:6],flush=True)
Yt=np.array(Y)
exam('ordinary wobble  ',S,K,I,Yt,1.,14,100); exam('very messy (1.4x)',S,K,I,Yt,1.4,14,500); fl=np.array([d['font']==FLOW for d in tr]); exam('flowing style    ',S[fl],K[fl],I[fl],Yt[fl],1.,40,900)
if ho: exam('font never seen  ',jnp.array(HS),jnp.array(HK),jnp.array(HI),HY,1.,40,900)
f=jax.jit(jax.vmap(sample)); got=[f(k) for k in jax.random.split(jax.random.PRNGKey(77),(12,250))]; q=np.concatenate([np.array(pred(g[0],g[2])) for g in got]); y=np.concatenate([np.array(g[1]) for g in got]); w=np.concatenate([np.array(g[3]) for g in got]); bad=(y==NONE)&(w>0); fine=(y!=NONE)&(w>0)
print(f'scribbles and broken letters refused: {100*(q[bad].argmax(1)==NONE).mean():.1f}% of {bad.sum()} | real letters wrongly refused: {100*(q[fine].argmax(1)==NONE).mean():.1f}% of {fine.sum()}')
