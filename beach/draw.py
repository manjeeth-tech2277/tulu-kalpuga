# Static drawings of a Tulunadu beach: coconut palms, sea, sand, fishing boats, a tiled house, sun. Writes the SVG files in work/img/bg.
import math,random,os
O=os.environ.get('OUT','/home/claude/work/img/bg/');os.makedirs(O,exist_ok=True)
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.') if '.' in '%.1f'%v else '%.1f'%v
def frond(x,y,ang,L,droop,rnd,w=1.0):
    """One leaf: a rib that leaves the crown at `ang` and bends down under its own weight, with leaflets hanging from it."""
    z=(lambda v:str(round(v))) if L>150 else f
    n=32;pts=[];a=ang;px,py=x,y;st=L/n
    for i in range(n+1):
        pts.append((px,py,a));k=i/n
        # turn towards straight down (pi/2), faster near the tip
        d=math.atan2(math.sin(math.pi/2-a),math.cos(math.pi/2-a));a+=d*droop*(.010+.052*k*k)
        px+=math.cos(a)*st;py+=math.sin(a)*st
    rib='M'+' '.join(f'{f(p[0])} {f(p[1])}' for p in pts[::3]+[pts[-1]])
    leaf=''
    for i in range(3,n+1):
        k=i/n;qx,qy,a=pts[i];ln=L*(.25*math.sin(min(1,.2+k*.9)*math.pi*.92)+.035)*rnd.uniform(.88,1.1)
        for side in (-1,1):
            g=a+side*(.92-.5*k)+rnd.uniform(-.07,.07);ex=qx+math.cos(g)*ln;ey=qy+math.sin(g)*ln;sag=ln*(.34 if math.sin(g)<.5 else .12)
            cx=qx+math.cos(g)*ln*.55;cy=qy+math.sin(g)*ln*.55-sag*.12
            leaf+=f'M{z(qx)} {z(qy)}q{z(cx-qx)} {z(cy-qy)} {z(ex-qx)} {z(ey+sag-qy)}'
    return rib,leaf
def palm(x,y,h,lean,seed,c,s=1.0):
    """Trunk foot at x,y. c: trunk, trunk light side, leaf back, leaf front, nuts"""
    r=random.Random(seed);tx,ty=x+lean,y-h;mx,my=x+lean*.18,y-h*.52;w0,w1=h*.030*s,h*.0155*s;out=''
    def at(k): return ((1-k)**2*x+2*(1-k)*k*mx+k*k*tx,(1-k)**2*y+2*(1-k)*k*my+k*k*ty)
    L=[];R=[]
    for i in range(25):
        k=i/24;p=at(k);q=at(min(1,k+.01)) if k<1 else at(k);b=at(max(0,k-.01));a=math.atan2(q[1]-b[1],q[0]-b[0])+math.pi/2;w=w0+(w1-w0)*k+(w0*1.1*(1-k*12) if k<.083 else 0)
        L.append((p[0]-math.cos(a)*w,p[1]-math.sin(a)*w));R.append((p[0]+math.cos(a)*w,p[1]+math.sin(a)*w))
    poly=lambda P:'M'+' '.join(f'{f(a)} {f(b)}' for a,b in P)+'Z'
    crown=h*.47*s;back=front=rb=rf=''
    angs=[-3.0,-2.66,-2.3,-1.94,-1.57,-1.2,-.84,-.48,-.14,.22,2.92,2.5,.64]
    for i,a in enumerate(angs):
        a+=r.uniform(-.09,.09);ln=crown*r.uniform(.86,1.08)*(1 if i<9 else .8);rb0,lf=frond(tx,ty,a,ln,1.0+r.uniform(-.12,.18),r)
        if i%2: back+=lf;rb+=rb0
        else: front+=lf;rf+=rb0
    lw=h*.0062*s
    st=lambda d,col,w:f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{f(w)}" stroke-linecap="round"/>'
    out+=st(back,c[2],lw)+st(rb,c[2],lw*1.5)
    out+=f'<path d="{poly(L+R[::-1])}" fill="{c[0]}"/>'
    if c[1]: out+=f'<path d="{poly([((a[0]*.38+b[0]*.62),(a[1]*.38+b[1]*.62)) for a,b in zip(L,R)]+R[::-1])}" fill="{c[1]}"/>'
    rings='';
    for i in range(2,23):
        a,b=L[i],R[i];rings+=f'M{f(a[0])} {f(a[1])}Q{f((a[0]+b[0])/2)} {f((a[1]+b[1])/2+w1*.8)} {f(b[0])} {f(b[1])}'
    out+=f'<path d="{rings}" fill="none" stroke="{c[2]}" stroke-opacity=".45" stroke-width="{f(h*.0035)}"/>'
    for i in range(6): a=i*1.05+.3;out+=f'<circle cx="{f(tx+math.cos(a)*h*.022*s)}" cy="{f(ty+h*.022*s+math.sin(a)*h*.016*s)}" r="{f(h*.0165*s)}" fill="{c[4]}"/>'
    return out+st(front,c[3],lw)+st(rf,c[3],lw*1.5)
def boat(x,y,w,c,flip=1,flag=False):
    """A fishing boat with a high prow, as on the beaches near Mangaluru. c: hull, band, inside"""
    p=lambda a,b:f'{f(x+flip*a*w)} {f(y+b*w)}'
    s=f'<path d="M{p(-.5,-.06)}Q{p(-.3,.1)} {p(0,.11)}Q{p(.34,.1)} {p(.56,-.2)}Q{p(.34,-.05)} {p(0,-.035)}Q{p(-.3,-.03)} {p(-.5,-.06)}Z" fill="{c[0]}"/>'
    s+=f'<path d="M{p(-.5,-.06)}Q{p(-.3,-.03)} {p(0,-.035)}Q{p(.34,-.05)} {p(.56,-.2)}Q{p(.36,0)} {p(0,.015)}Q{p(-.3,.02)} {p(-.5,-.06)}Z" fill="{c[1]}"/>'
    if flag: s+=f'<path d="M{p(-.1,-.03)}L{p(-.1,-.4)}" stroke="{c[2]}" stroke-width="{f(w*.014)}"/><path d="M{p(-.1,-.4)}L{p(.06,-.35)} {p(-.1,-.29)}Z" fill="{c[2]}"/>'
    return s
def wave(w,y,amp,step,ph=0,depth=400):
    d=f'M0 {f(y)}';x=0;i=0
    while x<w: d+=f'q{f(step/2)} {f((-amp if (i+ph)%2 else amp))} {f(step)} 0';x+=step;i+=1
    return d+f'V{depth}H0Z'
def glints(cx,y0,y1,w0,w1,n,col,r,op=.8):
    d=''
    for i in range(n):
        k=(i+.5)/n;y=y0+(y1-y0)*k;w=w0+(w1-w0)*k
        for _ in range(3): x=cx+r.uniform(-w,w);l=w*r.uniform(.15,.5);d+=f'M{f(x-l)} {f(y+r.uniform(-3,3))}h{f(2*l)}'
    return f'<path d="{d}" stroke="{col}" stroke-opacity="{op}" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
def house(x,y,w,c):
    """A tiled house with a double roof. c: roof, roof edge, wall, door"""
    p=lambda a,b:f'{f(x+a*w)} {f(y+b*w)}'
    return f'<path d="M{p(-.4,0)}V{f(y-.3*w)}H{f(x+.4*w)}V{f(y)}Z" fill="{c[2]}"/><path d="M{p(-.08,0)}V{f(y-.2*w)}H{f(x+.08*w)}V{f(y)}Z" fill="{c[3]}"/><path d="M{p(-.56,-.25)}L{p(-.34,-.45)}H{f(x+.34*w)}L{p(.56,-.25)}Z" fill="{c[0]}"/><path d="M{p(-.33,-.49)}L{p(-.18,-.68)}H{f(x+.18*w)}L{p(.33,-.49)}Z" fill="{c[0]}"/><path d="M{p(-.56,-.25)}H{f(x+.56*w)}M{p(-.33,-.49)}H{f(x+.33*w)}" stroke="{c[1]}" stroke-width="{f(w*.03)}"/>'
def svg(name,w,h,body,defs='',par='xMidYMax slice'):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="{par}">{"<defs>"+defs+"</defs>" if defs else ""}{body}</svg>';open(O+name+'.svg','w').write(s);print(name,len(s)//1024,'KB')
def grad(i,stops,x2=0,y2=1): return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</linearGradient>'
def scene(name,w,h,hor,sand,P,palms,boats,sun,houses=(),hill=True,par='xMidYMax slice'):
    """A whole beach. hor: horizon, sand: where the beach begins. P: palette"""
    r=random.Random(4);b=f'<rect width="{w}" height="{h}" fill="url(#s)"/>';d=grad('s',P['sky'])+grad('w',P['sea'])+grad('b',P['sand'])
    if sun: d+=f'<radialGradient id="g"><stop offset="0" stop-color="{P["sun"]}" stop-opacity=".55"/><stop offset="1" stop-color="{P["sun"]}" stop-opacity="0"/></radialGradient>';b+=f'<circle cx="{sun[0]}" cy="{sun[1]}" r="{sun[2]*4}" fill="url(#g)"/><circle cx="{sun[0]}" cy="{sun[1]}" r="{sun[2]}" fill="{P["sun"]}"/>'
    if hill:
        k=f'M0 {hor-16}';x=0
        while x<w*.42: e=(1-x/(w*.42))**.7;k+=f'L{f(x)} {f(hor-2-e*r.uniform(9,24))}';x+=r.uniform(7,16)
        k+=f'L{f(w*.42)} {hor}'
        b+=f'<path d="{k}V{hor+6}H0Z" fill="{P["far"]}"/>'
    b+=f'<rect y="{hor}" width="{w}" height="{h-hor}" fill="url(#w)"/>'
    if sun: b+=glints(sun[0],hor+6,sand-16,sun[2]*.5,sun[2]*1.9,9,P['sun'],r,.55)
    for i in range(3): y=hor+(sand-hor)*(.28+.26*i);b+=f'<path d="{wave(w,y,5+i*3,90+i*36,i,int(y+14+i*5))}" fill="{P["foam"]}" opacity="{.16+.08*i}"/>'
    for x,y,bw,fl,c in boats:
        if y<sand: b+=boat(x,y,bw,c,fl,True)
    e=f'M0 {sand+8}';x=0;i=0
    while x<w: e+=f'q{f(w/16)} {f(-16 if i%2 else 14)} {f(w/8)} 0';x+=w/8;i+=1
    b+=f'<path d="{e}V{h}H0Z" fill="{P["foam"]}" opacity=".8" transform="translate(0 -9)"/><path d="{e}V{h}H0Z" fill="url(#b)"/>'
    for x,y,hw in houses: b+=house(x,y,hw,P['house'])
    for x,y,bw,fl,c in boats:
        if y>=sand: b+=f'<ellipse cx="{x}" cy="{f(y+bw*.1)}" rx="{f(bw*.52)}" ry="{f(bw*.035)}" fill="#000" opacity=".2"/>'+boat(x,y,bw,c,fl)
    for p in palms: b+=palm(*p,P['palm'])
    svg(name,w,h,b,d,par)
# evening in the site's red, for white words on top
RED=dict(sky=[(0,'#5d120b'),(.45,'#8c2315'),(.72,'#b53e1f'),(1,'#d9652e')],sea=[(0,'#a13a20'),(.5,'#6f1c12'),(1,'#4c100a')],sand=[(0,'#7c2415'),(1,'#4a120a')],sun='#ffc46b',far='#5c150c',foam='#ffb27a',palm=('#3a0d07','#54170d','#460f08','#330a05','#2a0804'),house=('#5a160c','#7c2415','#48110a','#2f0a05'))
RB=('#330a05','#571a0e','#ffc46b')
scene('top',1600,760,560,664,RED,[(70,770,560,70,3),(-30,770,400,64,8),(1545,770,600,-96,5),(1640,770,420,-60,11)],[(735,592,58,1,RB),(880,612,84,-1,RB),(470,704,150,1,RB),(730,712,170,-1,RB)],(650,548,46))
scene('top-tall',800,1400,1120,1240,RED,[(20,1410,760,80,3),(800,1410,820,-96,5)],[(300,1160,70,1,RB),(470,1180,96,-1,RB),(330,1300,190,1,RB)],(430,1104,52))
# daylight and night strips that end a page
DAY=dict(sky=[(0,'#ffffff00'),(.5,'#d9f0f0'),(1,'#a9dcdc')],sea=[(0,'#4fb0b8'),(.6,'#2a8f9c'),(1,'#1f7f8e')],sand=[(0,'#f4dcae'),(1,'#e6c184')],sun='#ffd27a',far='#5f9c86',foam='#ffffff',palm=('#7a5433','#946a43','#2c6b47','#3c8a59','#b8792c'),house=('#b5472c','#8c2315','#f6ead6','#7a4a2a'))
NIGHT=dict(sky=[(0,'#15100e00'),(.5,'#15233a'),(1,'#25405a')],sea=[(0,'#1f4b5f'),(.6,'#143546'),(1,'#0f2a39')],sand=[(0,'#4c3b2a'),(1,'#33271c')],sun='#f3ead0',far='#16302f',foam='#9cc7d6',palm=('#2a1d14','#3a291c','#12352a','#1b4a39','#4c3315'),house=('#5a2418','#3c160e','#6a5a44','#2a1a10'))
DB=[('#1f7f6b','#f2c14e','#c3271b'),('#2b6ca8','#f6f1e4','#c3271b'),('#b5472c','#f2c14e','#8c2315')];NB=[('#14493f','#8a6c2a','#7a2016'),('#1d4060','#8f8a7c','#7a2016'),('#5f2618','#8a6c2a','#5a1a10')]
for nm,P,B in (('shore',DAY,DB),('shore-night',NIGHT,NB)):
    scene(nm,1600,380,222,290,P,[(92,374,236,40,3),(196,380,166,22,8),(1404,376,184,-26,11),(1520,382,246,-44,5)],[(520,244,46,1,B[1]),(1010,256,70,-1,B[0]),(590,332,140,1,B[0]),(800,340,158,-1,B[2]),(1030,334,132,1,B[1])],(1180,112 if nm=='shore' else 92,30 if nm=='shore' else 22),[(330,352,120)],par='xMidYMax slice')
# palms that frame a page, one at each side
SOFT=('#8a6a4c','#a5845f','#4f8a68','#63a07c','#b98a4a')
svg('palm-left',520,900,palm(70,910,560,120,3,SOFT)+palm(16,910,360,-6,8,SOFT),par='xMinYMax meet')
svg('palm-right',520,900,palm(462,910,530,-130,5,SOFT)+palm(512,910,350,-36,11,SOFT),par='xMaxYMax meet')

# a faint strip of sea and sand that lies along the foot of a page
def strip(nm,P,B):
    r=random.Random(9);b='<rect width="1600" height="130" y="30" fill="url(#w)"/>'
    for i in range(3): y=44+i*17;b+=f'<path d="{wave(1600,y,3+i*2,70+i*30,i,y+10+i*3)}" fill="{P["foam"]}" opacity="{.25+.1*i}"/>'
    b+=boat(470,42,52,B[1],1,True)+boat(1090,54,74,B[0],-1,True);e='M0 104'
    for i in range(8): e+=f'q100 {-12 if i%2 else 11} 200 0'
    b+=f'<path d="{e}V160H0Z" fill="{P["foam"]}" transform="translate(0 -7)"/><path d="{e}V160H0Z" fill="url(#b)"/>'
    svg(nm,1600,160,b,grad('w',P['sea'])+grad('b',P['sand']),par='xMidYMax slice')
strip('sea',DAY,DB);strip('sea-night',NIGHT,NB)
