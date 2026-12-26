/* Holly run: the eleven endings, one per level. Each make() returns
   {g: group, spots: where berries hang, lights: small bulbs, tick(s): animation}.
   Origin is on the snow in the middle of the clearing, +z faces the player, things stand about 14 units tall. */
window.hollyScenes=K=>{
const {T,V,M,C,mix,smooth,clamp,rng,Geo,blob,ball,cyl,paint,plain,leaf,G,TAU,U,BEND,sfx}=K, P=Math.PI;
const bend=s=>{s.uniforms.uBend=U.bend;s.vertexShader='uniform vec2 uBend;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+BEND)};
const gloss=(o={})=>{const{shine=60,spec='#4a4a4a',...r}=o,m=new T.MeshPhongMaterial({vertexColors:!r.map,shininess:shine,specular:spec,side:T.DoubleSide,...r});m.onBeforeCompile=bend;return m};
const satin=gloss(), glass=gloss({shine:120,spec:'#aaaaaa'}), matte=paint({mottle:.12,rim:.4,side:T.DoubleSide}), snowy=paint({mottle:.035,rim:.2,side:T.DoubleSide}), furry=paint({mottle:.06,rim:.15,side:T.DoubleSide}), light=plain({vertexColors:true,side:T.DoubleSide});
const put=(g,geo,mat=satin,x=0,y=0,z=0)=>{const m=new T.Mesh(geo instanceof Geo?geo.build():geo,mat);m.position.set(x,y,z);m.castShadow=mat!==light;m.frustumCulled=false;g.add(m);return m};
const a=(g,geo,col,...m)=>g.add(geo,col,M(...m));
const lathe=(p,s=28)=>new T.LatheGeometry(p.map(q=>new T.Vector2(Math.max(q[0],.001),q[1])),s);
const curve=(p,closed)=>new T.CatmullRomCurve3(p.map(q=>V(...q)),closed);
const tube=(p,r,s=24,q=8,closed=false)=>new T.TubeGeometry(curve(p,closed),s,r,q,closed);
const shell=(rt,rb,h,th,len,s=14)=>new T.CylinderGeometry(rt,rb,h,s,1,true,th-len/2,len);
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const shade=(c,d,k=1)=>(p,n)=>mix(C(c),C(d),smooth(.35,-1,n.y)*k);
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
function stripes(g,pts,r,c1,c2,f,seg=90){const c=curve(pts),L=c.getLength(),t=new T.TubeGeometry(c,seg,r,12).toNonIndexed(),uv=t.attributes.uv;let i=0;c1=C(c1);c2=C(c2);
 g.add(t,()=>{const q=(i++/3|0)*3,u=(uv.getX(q)+uv.getX(q+1)+uv.getX(q+2))/3,v=(uv.getY(q)+uv.getY(q+1)+uv.getY(q+2))/3;return((u*L*f+v)%1)<.5?c1:c2})}
/* a fir branch: a twig and needles along it */
function fir(g,pts,len,n,R,o={}){const c=curve(pts);g.add(new T.TubeGeometry(c,10,o.r||.06,5),'#5b4030');
 for(let i=0;i<n;i++){const t=.06+.94*R(),p=c.getPoint(t),k=c.getTangent(t),d=V(R()-.5,(R()-.5)*(o.flat??.9),R()-.5).normalize();d.addScaledVector(k,-d.dot(k)).normalize();
  const L=len*(.6+.6*R())*(1-.45*t),tip=p.clone().addScaledVector(d,L).addScaledVector(k,L*.65),s=V().crossVectors(d,k).multiplyScalar(o.w||.05),q=R();
  g.tri(p.clone().add(s),p.clone().sub(s),tip,V(d.x*.5,.7,.5).normalize(),C(q<.5?'#1f4a2c':'#2d6238'),C(q<.35?'#3f7f48':q<.8?'#5c9a57':o.tip||'#7fb070'))}}
function cone(g,x,y,z,s,white,rx=0,rz=0){const m0=M(x,y,z,rx,0,rz,s);for(let i=0;i<64;i++){const t=i/64,an=i*2.4,r=.18+.62*Math.sin(P*Math.pow(1-t,.8)*.92),m=m0.clone().multiply(new T.Matrix4().makeRotationY(an)).multiply(M(0,t*2.1,r*.62,-.55+t*.9,0,0,.27*(1-t*.45),.07,.36*(1-t*.4)));
  let k=0;g.add(ball(1,7,5),(p,n)=>{const v=V(p.x-x,p.y-y,p.z-z).length()/s;return mix(C('#4b2c1e'),C(white?'#fbf6f0':'#9a6a45'),smooth(r+.02,r+.36,Math.hypot(...(rx||rz?[0,0]:[(p.x-x)/s,(p.z-z)/s])))*(white?.95:.8)+(rx||rz?.25*n.y+.25:0))},m)}}
/* hang points along a sagging string */
const swag=(x0,y0,x1,y1,drop,z,n)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n;return V(x0+(x1-x0)*t,y0+(y1-y0)*t-drop*4*t*(1-t),typeof z==='function'?z(x0+(x1-x0)*t,y0+(y1-y0)*t-drop*4*t*(1-t)):z)});
const onBall=(cx,cy,cz,r,pad)=>(x,y)=>cz+Math.sqrt(Math.max(.2,r*r-(x-cx)**2-(y-cy)**2))+pad;
const rope=(g,pts,r=.07,c='#2d6238')=>g.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,r,5),c);
/* an evergreen arch the berries hang on */
function arch(g,w,h,z,R,n=46){const f=new Geo(),pts=[];for(let i=0;i<=10;i++){const an=P*i/10;pts.push([-Math.cos(an)*w,Math.max(0,Math.sin(an))**.8*h,z])}
 fir(f,pts,1.25,2600,R,{r:.16,w:.07});put(g,f,furry);const c=curve(pts);return Array.from({length:n},(_,i)=>{const p=c.getPoint((i+.5)/n);return p.add(V((R()-.5)*.8,(R()-.5)*.8,.65))})}
/* candle flame with a soft halo */
const haloT=canvas(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,214,140,.95)');q.addColorStop(.35,'rgba(255,170,80,.24)');q.addColorStop(.7,'rgba(255,160,70,.06)');q.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=q;x.fillRect(0,0,64,64)});
const haloM=plain({map:haloT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}), flameG=(()=>{const g=new Geo(),l=lathe([[0,0],[.16,.12],[.2,.32],[.13,.62],[.05,.9],[0,1.1]],10);g.add(l,p=>mix(C('#ff9a2e'),C('#fff3b8'),smooth(.05,.75,p.y)));return g.build()})();
function flame(g,x,y,z,s){const o=new T.Group();o.position.set(x,y,z);const f=put(o,flameG,light),h=put(o,new T.PlaneGeometry(5,5),haloM,0,.5,.1);h.castShadow=false;g.add(o);const ph=x*3+z;
 return(on,t)=>{o.visible=on>.02;o.scale.setScalar(Math.max(.001,s*on));f.scale.set(1,1+.14*Math.sin(t*11+ph)+.08*Math.sin(t*23+ph),1);f.rotation.z=.08*Math.sin(t*7+ph);h.scale.setScalar(1+.08*Math.sin(t*9+ph))}}
const candle=(g,x,y,z,r,h,col,R)=>{const c=C(col),dk=mix(c,C('#1b1030'),col==='#ffffff'?.16:.45);a(g,lathe([[0,0],[r,0],[r*.97,h*.96],[r*1.06,h],[r*.8,h],[r*.7,h-.14],[0,h-.18]],20),(p)=>mix(dk,c,smooth(y-1,y+h*.5,p.y)),x,y,z);a(g,cyl(.05,.05,.5,5),'#241a16',x,y+h+.05,z);
 for(let i=0;i<7;i++){const an=R()*TAU,l=.5+R()*1.6;a(g,blob(.11,l*.5,.11).g,c,x+Math.cos(an)*r,y+h-l*.45,z+Math.sin(an)*r)}};

/* ---------- 1 the snowman ---------- */
function snowman(){const g=new T.Group(),s=new Geo(),k=new Geo(),d=(p,n)=>mix(C('#fffdfb'),C('#d9cbdc'),smooth(.1,-1,n.y)*.9);
 a(s,ball(4.3,36,26),d,0,3.7,0,0,0,0,1.04,.95,1);put(g,s,snowy);
 const h=new T.Group();h.position.set(0,9.1,0);h.rotation.z=.27;g.add(h);const hs=new Geo();a(hs,ball(3,34,24),d,0,0,0,0,0,0,1.02,.93,1);put(h,hs,snowy);
 const hk=new Geo(),blk='#1d1a1c';a(hk,lathe([[0,1.78],[3,1.7],[3.12,1.92],[3,2.14],[0,2.2]],36),blk);a(hk,lathe([[1.95,2.1],[2.05,3.6],[2.35,5.7],[2.25,5.86],[0,5.95]],32),blk);a(hk,lathe([[2.0,2.1],[2.08,2.16],[2.12,2.66],[2.0,2.7]],32),'#d11a30');
 for(const[x,y]of[[-1.12,.35],[1.05,.55]])a(hk,ball(.29,12,10),'#171416',x,y,Math.sqrt(8.4-x*x-y*y),0,0,0,1,1.05,.5);
 a(hk,cyl(.05,.4,2.6,14),(p)=>mix(C('#f0690a'),C('#ff9a2a'),smooth(.2,1.6,p.x)),1.15,-.05,2.95,.62,0,-1.25);
 a(hk,new T.TorusGeometry(.72,.1,8,20,P*.72),'#171416',-.05,-.62,2.78,.22,0,P*1.14,1,1,.6);put(h,hk);
 for(const[y,x]of[[5.6,.05],[4.2,.2],[2.8,.3]])a(k,ball(.3,12,10),'#171416',x,y,Math.sqrt(18.4-(y-3.7)**2*1.1-x*x)+.02,0,0,0,1,1,.5);
 const lime='#93bb2c';a(k,new T.TorusGeometry(2.25,.72,14,40),(p)=>mix(C(lime),C('#6f9320'),smooth(7.2,6.2,p.y)),0,6.85,.05,P/2,0,0,1.06,1,1.15);
 for(const[r,l,x]of[[.42,5,-2.4],[.12,4.4,-1.7]]){const e=[];a(k,box(1.25,l,.28),(p)=>p.y%1<0?C(lime):C(lime),x-l*.16,6.6-l*.46,3.15-l*.05,-.22,-.28,-r);a(k,box(1.27,.6,.3),'#24302b',x-Math.sin(r)*l*.86-l*.05,6.6-l*.86,3.75,-.22,-.28,-r)}
 const hand=[];for(const e of[-1,1]){const p0=V(e*3.7,5.9,.2),p1=V(e*6.6,9.4,.6);a(k,tube([[p0.x,p0.y,p0.z],[e*5.3,7.5,.5],[p1.x,p1.y,p1.z]],.13),'#241a18');for(const an of[-.5,.1,.75])a(k,cyl(.08,.11,1.3,6),'#241a18',p1.x+e*Math.sin(an+.35)*.55,p1.y+Math.cos(an)*.5,.6,0,0,-e*(an+.35));hand.push(p1)}put(g,k);
 const z=onBall(0,3.7,0,4.45,.3),spots=swag(-6.4,9.2,6.4,9.2,6.1,(x,y)=>Math.max(.7,z(x,y)*smooth(5.4,4.2,Math.abs(x))+.7*smooth(4.2,5.4,Math.abs(x))),52);put(g,rope(new Geo(),spots));
 /* mid-century snowflakes */
 const fl=[],R=rng(6);const star=(n,tip)=>{const q=new Geo();for(let i=0;i<n;i++){const an=i/n*TAU;q.add(box(tip?.09:.2,1,.06),'#fff',new T.Matrix4().makeRotationZ(an).multiply(M(0,.52,0)));if(tip)q.add(cyl(.17,.17,.08,16),'#fff',new T.Matrix4().makeRotationZ(an).multiply(M(0,1.04,0,P/2)))}return q.build()},sg=[star(8,1),star(8,0),star(9,0)];
 for(const[x,y,q,s,r]of[[6.8,14.4,0,1.9,.1],[9.6,11.4,1,1.35,.3],[-7.4,13.6,2,1.5,.2],[-9.8,10,0,1.4,.6],[4.6,17.6,2,1.2,0],[-3.6,18.6,1,1.5,.3],[9.2,16.8,1,1,.2],[-11.8,15.6,1,1.3,0],[13,14.4,0,1.5,.4],[0,20.6,0,1.3,.2],[-6.8,17.6,1,.9,.5],[12.4,8.6,2,1,.2]]){const m=put(g,sg[q],light,x,y,-5-R()*3);m.scale.setScalar(s);m.rotation.z=r;fl.push(m)}
 return{g,spots,lights:[],tick(s){h.rotation.z=.27+.05*Math.sin(s.t*1.6);h.rotation.y=.08*Math.sin(s.t*.9);fl.forEach((m,i)=>m.rotation.z+=s.dt*(i%2?.25:-.2))}}}

/* ---------- 2 the ceramic tree ---------- */
function ceramic(){const g=new T.Group(),s=new Geo(),R=rng(14),B=[],dk=C('#10301f'),md=C('#1d4a2d'),lt=C('#7fb377'),cols=['#22c3c0','#f2222f','#c21aa6','#ff7a12','#ffe3d2','#12a873'].map(C);
 a(s,lathe([[0,0],[2.6,0],[2.9,.5],[1.5,1.2],[1.3,2.2]],30),dk);
 for(let i=0;i<7;i++){const t=i/7,rr=5.7*(1-t)**.86+.55,y=1.7+i*1.62,h=2.35,n=[10,9,8,8,7,6,5][i],ph=i*.55,pts=[];for(let j=0;j<=13;j++){const q=j/13;pts.push(q<.78?[rr*(.28+.72*(q/.78)**.85),y+h*(1-(q/.78)**1.5)]:[rr*(1-.32*((q-.78)/.22)**2),y-.34*Math.sin((q-.78)/.22*P)-.05])}
  const l=lathe(pts,96),Q=l.attributes.position,W=[];
  for(let j=0;j<Q.count;j++){const x=Q.getX(j),z=Q.getZ(j),q=Math.hypot(x,z)/rr,an=Math.atan2(z,x),lobe=Math.abs(Math.cos(an*n/2+ph))**.55,k=1-.2*(1-lobe)*smooth(.35,.95,q);Q.setX(j,x*k);Q.setZ(j,z*k);Q.setY(j,Q.getY(j)-.55*lobe*smooth(.45,1,q)+.1*(1-lobe))}l.computeVertexNormals();
  s.add(l,(p,nn)=>{const r=Math.hypot(p.x,p.z)/rr,an=Math.atan2(p.z,p.x),j=.05*Math.sin(an*41+i)+.05*Math.sin(an*67+i*3);const lb=Math.abs(Math.cos(an*n/2+ph))**.55,up=p.y-(y-.55*lb);return r<.62?dk:mix(mix(dk,md,.5+.5*Math.sin(an*57)),lt,smooth(.95+j*5,.4+j*5,up))});
  const m=[10,9,9,8,7,6,4][i];for(let j=0;j<m;j++){const an=(j+.5*(i%2)+.25)/m*TAU,r=rr*.86,p=V(Math.cos(an)*r,y+.42,Math.sin(an)*r);B.push({p,an,c:cols[(j*2+i*5+(j>>1))%6],f:Math.sin(an)>-.35})}}
 a(s,lathe([[.95,12.6],[.7,13.4],[.62,14.1],[0,14.3]],24),dk);put(g,s,gloss({shine:90,spec:'#5c5c5c'}));
 const bg=(()=>{const q=new Geo();q.add(lathe([[0,-.1],[.24,0],[.33,.25],[.27,.62],[.12,.95],[0,1.08]],12),p=>mix(C('#8a8a8a'),C('#ffffff'),smooth(0,.7,p.y)));return q.build()})();
 const im=new T.InstancedMesh(bg,light,B.length),q=new T.Object3D();im.frustumCulled=false;B.sort((x,y)=>(y.f-x.f)||x.p.y-y.p.y);B.forEach((b,i)=>{q.position.copy(b.p);q.rotation.set(0,-b.an,-1.02,'YXZ');q.scale.setScalar(.92);q.updateMatrix();im.setMatrixAt(i,q.matrix);im.setColorAt(i,b.c)});g.add(im);
 const st=new Geo();for(let i=0;i<8;i++){const an=i/8*TAU+.2;a(st,cyl(0,.3,i%2?1.5:1.9,4),(p,n)=>mix(C('#f4efff'),C('#c9d4ff'),.5+.5*n.x),Math.cos(an)*.85,15.2+Math.sin(an)*.85,0,0,0,an-P/2)}a(st,cyl(0,.32,3,4),'#ffffff',0,16.9,0);a(st,ball(.5,6,4),'#ffffff',0,15.2,0);
 const sm=gloss({transparent:true,opacity:.78,emissive:'#ffd9a8',emissiveIntensity:.15,shine:140,spec:'#ffffff'}),star=put(g,st,sm),halo=put(g,new T.PlaneGeometry(9,9),haloM.clone(),0,15.3,-.6);halo.material.onBeforeCompile=bend;halo.castShadow=false;const col=new T.Color(),N=B.length;
 return{g,spots:[],lights:[],bulbs:1,tick(s){for(let i=0;i<N;i++){const on=clamp(s.a*N*1.02-i,0,1),tw=.9+.1*Math.sin(s.t*3+i*2.1);col.copy(B[i].c).multiplyScalar(.2+.8*on*tw).lerp(C('#ffffff'),.12*on);im.setColorAt(i,col)}im.instanceColor.needsUpdate=true;sm.emissiveIntensity=.15+.55*s.glow;halo.material.opacity=.15+.75*s.glow;star.scale.y=1}}}

/* ---------- nutcrackers ---------- */
function nut(o){const g=new T.Group(),s=new Geo(),f=new Geo(),R=rng(5),skin='#f1cdb4',e2=[-1,1];
 a(s,lathe([[0,7.5],[.95,7.5],[1.24,7.8],[1.3,8.8],[1.22,9.9],[0,10]],32),shade(skin,'#d49a80',.6));
 for(const e of e2){a(s,ball(1,12,9),'#e58d7d',e*.82,8.48,.94,0,e*.7,0,.3,.24,.08);a(s,ball(1,14,10),'#fffaf2',e*.52,9.12,1.12,0,e*.42,0,.3,.25,.09);a(s,ball(1,12,9),o.eye,e*.5,9.11,1.19,0,e*.42,0,.17,.2,.07);a(s,ball(1,10,8),'#15110f',e*.49,9.12,1.245,0,e*.42,0,.09,.12,.05);a(s,ball(.03,6,5),'#fff',e*.46,9.18,1.3);
  a(s,tube([[e*.28,9.52,1.24],[e*.55,9.64,1.16],[e*.84,9.5,1.0]],.06,10,6),'#1a1513');
  a(s,tube([[e*.06,8.3,1.38],[e*.4,8.2,1.36],[e*.78,8.3,1.16],[e*1.0,8.6,.92]],.1,16,8),'#17120f');a(s,blob(.3,.14,.12).g,'#17120f',e*.32,8.24,1.36,0,e*.2,-e*.1)}
 a(s,box(.3,.72,.42),(p,n)=>mix(C(skin),C('#e2988a'),smooth(9,8.5,p.y)),0,8.78,1.4,-.12,0,0);
 a(s,box(.98,.5,.3),'#c5121e',0,7.92,1.16);a(s,box(1.02,.75,.5),'#c5121e',0,7.42,1.12);for(let i=0;i<4;i++){a(s,box(.19,.2,.08),'#fffaf0',-.33+i*.22,8.0,1.33);a(s,box(.19,.2,.08),'#fffaf0',-.33+i*.22,7.72,1.4)}
 /* bearskin */
 const hp=[[1.45,9.7],[1.66,10.3],[1.74,12],[1.74,13.4],[1.5,13.95],[0,14.1]];a(s,lathe([[0,9.72],...hp],28),'#14151a');
 f.fur(2600,R=>{const an=R()*TAU,y=9.7+R()*4.35,r=y>13.7?1.5*Math.sqrt(R()):y<10.2?1.55:1.72;return{p:V(Math.cos(an)*r,y,Math.sin(an)*r),n:V(Math.cos(an),y>13.7?1.5:.1,Math.sin(an)).normalize()}},(p,n,R)=>V(R()-.5,-1,R()-.5),{len:.5,w:.035,lift:.55,col:(p,n,R)=>[C('#0f1014'),C(R()<.3?'#4a5563':'#1f242c')]},R);
 const by=o.beardLen;f.fur(520,R=>({p:V((R()-.5)*.86,7.55-R()*.55,1.38+R()*.1),n:V(0,.1,1)}),(p,n,R)=>V((R()-.5)*.5,-1,0),{len:by,w:.035,lift:.14,col:(p,n,R)=>o.beard.map(C)},R);
 f.fur(1000,R=>{const an=P*.62+R()*P*1.76+P*.5-P*.12,q=Math.cos(an)*1.32,z=Math.sin(an)*1.2;return z>.35?null:{p:V(q,8+R()*2,z),n:V(Math.cos(an),0,Math.sin(an))}},(p,n,R)=>V((R()-.5)*.4,-1,0),{len:1.3,w:.04,lift:.28,col:(p,n,R)=>o.hair.map(C)},R);
 g.userData={s,f};return g}
function guard(){const g=nut({eye:'#23694a',beard:['#0f0f12','#2b2f36'],beardLen:1.1,hair:['#0f0f12','#2a2f38']}),{s,f}=g.userData,pu='#6a37a3',pd='#3d1c69',go='#c79a45',R=rng(3),sh=shade(pu,pd);
 a(s,lathe([[0,0],[2.75,0],[2.75,.5],[2.85,.55],[2.85,.85],[2.7,.9]],40),p=>p.y>.5?C(go):C(pu));a(s,cyl(2.7,2.7,.05,40),'#c8202c',0,.9,0);
 for(const e of[-1,1]){a(s,blob(.62,.46,1.05).g,'#17151a',e*.78,1.3,.75);a(s,cyl(.45,.5,.8,14),'#17151a',e*.78,1.8,.3)}
 a(s,lathe([[2.02,1.85],[1.9,3.2],[1.62,4.8],[1.44,5.6],[1.5,6.2],[1.6,6.9],[1.5,7.35],[1.05,7.62]],36),sh);a(s,shell(1.96,2.06,.55,0,TAU,36),go,0,2.12,0);
 a(s,shell(1.52,1.98,3.5,0,.72),go,0,3.75,.04);for(let i=0;i<8;i++)a(s,new T.TorusGeometry(.17,.028,5,12,P*1.15),'#1d1712',.02,2.35+i*.45,2.06-.062*i,-.12,0,i%2?.6:3.5);
 a(s,shell(1.55,1.55,.55,0,TAU,32),'#d9d6d0',0,5.55,.02);for(const x of[-.52,-.78])a(s,shell(1.6,2.12,3.6,x,.2),(p)=>mix(C('#eceae6'),C('#a9a49c'),.5+.5*Math.sin(p.y*22)),0,3.6,.05);
 for(const e of[-1,1]){const w=new T.Shape([[.14,0],[1.05,0],[1.0,-.25],[.14,-1.45]].map(q=>new T.Vector2(e*q[0],q[1])));a(s,new T.ExtrudeGeometry(w,{depth:.1,bevelEnabled:false}),'#c8202c',0,7.4,1.36,.04);a(s,tube([[e*.14,5.95,1.5],[e*.62,6.75,1.5],[e*1.08,7.42,1.36]],.05,8,5),go);for(const y of[6.15,6.55])a(s,shell(1.63,1.6,.1,e*.85,.8),go,0,y,.02);
  a(s,ball(.62,18,12),sh,e*2,7.05,0);a(s,cyl(.52,.46,2.1,18),sh,e*2,6,0);a(s,cyl(.56,.56,.3,18),go,e*2,6.6,0);a(s,ball(.09,8,6),'#d2222e',e*2,6.6,.56)}
 a(s,cyl(.46,.46,1.7,16),sh,-2,4.75,.7,P/2.3);a(s,cyl(.5,.5,.3,16),go,-2,4.5,1.3,P/2.3);a(s,ball(.46,16,12),'#f1cdb4',-2,4.45,1.75);a(s,lathe([[0,0],[.62,.05],[.6,.2],[.2,.42],[0,.45]],20),go,-2,4.85,1.75);a(s,box(.3,6,.13),(p)=>mix(C('#b98a3a'),C('#efd08a'),smooth(5,11,p.y)),-2,8.1,1.75);a(s,ball(.2,10,8),go,-2,3.95,1.75);
 a(s,cyl(.46,.44,1.6,16),sh,2,4.3,.1);a(s,cyl(.5,.5,.3,16),go,2,3.7,.1);a(s,ball(.46,16,12),'#f1cdb4',2,3.2,.15);
 a(s,tube([[-1.25,7.3,.95],[-.5,6.5,1.62],[.4,5.7,1.68],[1.3,4.9,1.15]],.13,20,6),'#17151a');a(s,box(.42,3.4,.2),(p)=>mix(C('#a97f38'),C('#dcb868'),smooth(1.6,5,p.y)),1.75,3.25,1.2,0,.4,.04);a(s,box(.6,.4,.3),'#17151a',1.72,4.95,1.2,0,.4,0);
 put(g,s,gloss({shine:80,spec:'#666666'}));put(g,f,furry);
 /* brass candelabra */
 const b=new Geo(),br=(p,n)=>mix(C('#6d4a17'),C('#f0cf83'),smooth(-.8,.9,n.y*.6+n.x*-.3+n.z*.3)),fl=[],cx=5.6;a(b,lathe([[0,0],[1.7,0],[1.75,.25],[1.1,.6],[.5,1.3],[.28,2],[.42,2.3],[.24,2.6],[.5,3.1],[.24,3.6],[.36,4],[.22,4.5],[.3,6.4],[.2,6.8]],26),br,cx,0,.6);
 for(const[x,y]of[[-1.75,6.4],[0,7.9],[1.75,6.4]]){if(x)a(b,tube([[cx,5,.6],[cx+x*.55,4.5,.6],[cx+x,5.1,.6],[cx+x,6,.6]],.13,18,8),br);a(b,lathe([[0,-1.2],[.16,-1.2],[.16,-.3],[.72,-.12],[.72,0],[.3,.05],[.28,.5],[.36,.55],[0,.55]],20),br,cx+x,y,.6);a(b,cyl(.24,.24,1.7,14),'#f6efdc',cx+x,y+1.3,.6);fl.push(flame(g,cx+x,y+2.2,.6,.95))}put(g,b,glass);
 const st=[[-9.2,8.6,-1.2],[-5,8.1,-1.2]],q=new Geo();for(const x of[-9,9])a(q,lathe([[0,0],[.7,0],[.5,.5],[.24,.9],[.24,11.6],[.5,11.8],[0,12.6]],16),br,x,0,-2.4);put(g,q,glass);
 const spots=[...swag(-9,11.4,0,15.2,2.2,-2.2,26),...swag(0,15.2,9,11.4,2.2,-2.2,26)];put(g,rope(rope(new Geo(),spots.slice(0,26)),spots.slice(26)));
 return{g,spots,lights:[],tick(s){fl.forEach((k,i)=>k(clamp(s.glow*3.4-i,0,1),s.t));g.rotation.y=.05*Math.sin(s.t*.8)}}}
function drummer(){const g=nut({eye:'#1f7bc2',beard:['#efe9ea','#ffffff'],beardLen:2.3,hair:['#e6e1e2','#ffffff']}),{s,f}=g.userData,go='#d0a34c',gn='#0f5a42',R=rng(8);
 const pl=canvas(64,64,x=>{x.fillStyle='#c3162a';x.fillRect(0,0,64,64);x.fillStyle='rgba(12,8,10,.62)';x.fillRect(0,0,32,64);x.fillRect(0,0,64,32)});pl.wrapS=pl.wrapT=T.RepeatWrapping;const pm=gloss({map:pl,shine:12,spec:'#222222'}),wrap=(geo,u,v)=>{const w=geo.attributes.uv;for(let i=0;i<w.count;i++)w.setXY(i,w.getX(i)*u,w.getY(i)*v);return geo};
 put(g,wrap(lathe([[1.6,4.2],[1.5,5.4],[1.42,5.7],[1.55,6.6],[1.5,7.3],[1.05,7.6]],36),14,5),pm);
 a(s,box(6,.8,4.4),(p,n)=>n.y>.5?C('#17523c'):C('#0d3b2c'),0,.4,.3);a(s,box(6.1,.14,4.5),go,0,.78,.3);
 for(const e of[-1,1]){a(s,cyl(.6,.56,1.9,18),shade(gn,'#072a20'),e*.8,3.7,0);a(s,cyl(.68,.68,.34,18),go,e*.8,2.75,0);a(s,cyl(.6,.58,1.6,18),'#17151a',e*.8,1.85,0);a(s,blob(.6,.42,1).g,'#17151a',e*.8,1.18,.55);
  for(let i=0;i<3;i++)for(const d of[-1,1])a(s,cyl(.025,.025,.62,5),'#eceaf0',e*.8,1.55+i*.36,.62,0,0,d*.85);
  a(s,lathe([[0,.42],[.62,.4],[.68,.2],[.62,0]],22),go,e*2,7.2,0);for(let i=0;i<24;i++){const an=i/24*TAU;a(s,cyl(.045,.055,.95,5),i%2?'#e8c56c':'#b98a2e',e*2+Math.cos(an)*.62,6.8,Math.sin(an)*.62)}
  put(g,wrap(cyl(.48,.46,1.9,18),5,3),pm,e*2,6.1,0);const fa=put(g,wrap(cyl(.44,.44,1.5,16),5,2.4),pm,e*1.72,5.15,.75);fa.rotation.set(1.25,0,e*.35);a(s,cyl(.52,.5,.4,18),go,e*1.45,5.05,1.4,1.25,0,e*.35);a(s,ball(.46,16,12),'#f1cdb4',e*1.32,5.05,1.85);
  a(s,tube([[e*1.1,7.35,1.1],[e*1.05,6.6,1.25],[e*.8,5.9,1.4]],.07,10,6),go);for(const y of[6.95,6.3])a(s,ball(.13,8,6),'#ffab1a',e*.72,y,1.42)}
 a(s,shell(1.52,1.56,.4,0,TAU,30),'#17151a',0,5.55,0);for(const[x,y,w,h]of[[0,5.8,.9,.1],[0,5.3,.9,.1],[-.4,5.55,.1,.55],[.4,5.55,.1,.55]])a(s,box(w,h,.1),'#efcb74',x,y,1.62);
 a(s,lathe([[1.28,7.3],[1.36,7.45],[1.2,7.85]],30),go);for(let i=0;i<17;i++){const t=i/16,an=P*(.14+.72*t);a(s,new T.TorusGeometry(.12,.04,5,10),'#f0c14e',Math.cos(an)*1.95,12.6-1.35*Math.sin(P*t),Math.sin(an)*1.95,0,P/2-an,i%2?.8:0)}
 const dt=canvas(512,128,(x,w,h)=>{x.fillStyle='#0f5a42';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*64,h);x.lineTo(i*64+32,6);x.lineTo(i*64+64,h);x.closePath();x.fillStyle='#d11a24';x.fill();x.strokeStyle='#d0a34c';x.lineWidth=7;x.stroke()}});put(g,new T.CylinderGeometry(1.1,1.1,1.6,32,1,true),gloss({map:dt}),0,3.75,2.35);
 for(const y of[2.95,4.55])a(s,cyl(1.2,1.2,.26,32),go,0,y,2.35);a(s,cyl(1.08,1.08,.05,32),'#e9d7a8',0,4.7,2.35);
 put(g,s,gloss({shine:80,spec:'#666666'}));put(g,f,furry);
 const sticks=[-1,1].map(e=>{const q=new T.Group();q.position.set(e*1.32,5.1,1.9);const m=new Geo();a(m,cyl(.07,.09,1.9,8),go,0,.75,0);a(m,ball(.24,12,9),go,0,1.75,0);put(q,m);g.add(q);return q});
 /* the turquoise fir candle beside him */
 const c=new Geo();a(c,lathe([[1.7,0],[1.4,2],[.7,5.4],[.6,5.8],[0,5.7]],20),'#1c4f4c');for(let i=0;i<130;i++){const t=(i/130)**.9,an=i*2.4,r=1.95*(1-t*.62),y=.2+t*5.3;leaf(c,1.05,.36,-.5,C('#123c3d'),C('#6fc0bb'),new T.Matrix4().makeRotationY(an).multiply(M(0,y+.5,r*.78,2.45,0,0)))}put(g,c,matte,-6.1,0,1);const fl=flame(g,-6.1,6,1,1.1);
 const spots=arch(g,8.6,15.6,-2.2,R,50),bc=['#ff3b4a','#ffd24a','#35c46b','#3c8dff'],lights=spots.map((p,i)=>({p:p.clone().add(V(.45,-.3,.1)),c:bc[i%4]}));let beat=-1;
 return{g,spots,lights,tick(s){const on=s.f>1.6,t=s.t*7;sticks.forEach((q,i)=>{const e=i?1:-1,k=on?Math.abs(Math.sin(t+i*P/2)):.8;q.rotation.set(.5+.55*(1-k),0,e*(.42+.85*(1-k)))});const b=Math.floor(t/P*2);if(on&&s.f<9&&b!==beat){beat=b;sfx.drum(b%4===0)}fl(clamp(s.glow*2,0,1),s.t)}}}

/* ---------- 5 Lady Liberty as a hen ---------- */
function hen(){const g=new T.Group(),s=new Geo(),R=rng(31),A='#66b89d',D='#2c6d5a',sh=shade(A,D);
 const ro=lathe([[2.9,1.4],[2.75,3.4],[2.5,5.4],[2.35,7],[1.9,8.1],[1,8.7]],72),Q=ro.attributes.position;for(let i=0;i<Q.count;i++){const x=Q.getX(i),z=Q.getZ(i),y=Q.getY(i),an=Math.atan2(z,x),k=1+.055*Math.sin(an*11+y*1.1)*smooth(8.2,6,y);Q.setX(i,x*k);Q.setZ(i,z*k)}ro.computeVertexNormals();
 a(s,ro,(p,n)=>{const an=Math.atan2(p.z,p.x);return mix(C(A),C(D),.5-.5*Math.sin(an*11+p.y*1.1)*.9)});
 for(let i=0;i<5;i++)a(s,tube([[-2.2,7.6-i*.42,1.2],[-.6,6.7-i*.55,2.45],[1,5.4-i*.6,2.6],[2.3,4.2-i*.5,1.5]],.24,20,8),i%2?A:'#3c8871');
 const h=new T.Group();h.position.set(0,8.4,0);g.add(h);const k=new Geo();a(k,cyl(.95,1.15,2,24),sh,0,.7,0);for(let i=0;i<60;i++){const an=R()*TAU,y=-.1+R()*1.5;a(k,ball(.07,5,4),'#8cc9b4',Math.cos(an)*1.02,y,Math.sin(an)*1.02)}
 a(k,ball(1.75,30,22),sh,0,2.5,0,0,0,0,1,1.05,.95);for(const e of[-1,1]){a(k,ball(.72,20,14),'#fbf3df',e*1.12,2.85,1.05);a(k,ball(.27,12,9),'#120f0f',e*1.35,2.95,1.68);a(k,ball(.07,6,5),'#fff',e*1.28,3.05,1.92);a(k,blob(.36,.7,.3).g,'#3c8871',e*.55,.95,1.25,0,0,e*.15)}
 a(k,lathe([[1.62,0],[1.72,.25],[1.62,.6]],36),(p)=>mix(C('#8cc9b4'),C(A),.5+.5*Math.sin(Math.atan2(p.z,p.x)*26)),0,3.35,-.1,-.22);for(let i=0;i<7;i++){const an=(i/6-.5)*2.5;a(k,cyl(.02,.27,1.9,8),(p)=>mix(C(A),C('#9ad8c2'),smooth(4,6,p.y)),Math.sin(an)*2.35,3.9+Math.cos(an)*1.35,-.3,-.15,0,-an)}
 put(h,k,gloss({shine:45}));const beak=[1,-1].map(e=>{const b=new T.Group();b.scale.setScalar(1.35);b.position.set(0,2.2,1.3);const m=new Geo(),w=blob(.62,.42,1.05,v=>{if(v.y*e<0)v.y*=.12;v.x*=1-.45*Math.max(0,v.z)});m.add(w.g,(p,n)=>n.y*e<-.5?C('#7a2436'):mix(C('#e9a23a'),C('#c77a1c'),smooth(.6,-1,n.y)));put(b,m,gloss({shine:70}));h.add(b);return b});
 /* torch arm and tablet arm */
 const arm=new T.Group();arm.position.set(-2.1,7.5,.3);g.add(arm);const t=new Geo();a(t,tube([[0,0,0],[-1.5,.5,.3],[-2.1,2,.5],[-1.9,3.7,.6]],.52,22,12),sh);a(t,lathe([[.25,0],[.38,.5],[.3,.9],[.72,1.5],[.78,1.75],[0,1.75]],20),'#3c8871',-1.9,3.8,.6);put(arm,t,gloss({shine:45}));const fire=flame(arm,-1.9,5.4,.6,2.1);
 a(s,tube([[2.1,7.4,.2],[3.3,6.3,.7],[3,5.2,1.7],[2.1,5.3,2.2]],.55,22,12),sh);a(s,box(1.5,2.3,.36),'#8cc9b4',2.5,6.5,2.1,-.15,-.35,-.25);put(g,s,gloss({shine:45}));
 /* skyline and flag band */
 const win=(c,w)=>canvas(64,128,x=>{x.fillStyle=c;x.fillRect(0,0,64,128);for(let i=0;i<8;i++)for(let j=0;j<16;j++){x.fillStyle=w?(((i*7+j*5)%9)<5?'#ffd98a':'#000'):'rgba(0,0,0,.35)';x.fillRect(i*8+2,j*8+2,4,4)}}),em=win('#000',1),bm=['#7d5e52','#3a6fa6','#a07848'].map(c=>gloss({map:win(c),emissiveMap:em,emissive:'#ffffff',emissiveIntensity:.1,shine:20}));
 [[-3.3,3.1,1.5,1.7,0],[-2.5,3.6,4.1,1.6,0],[-.8,4.1,1.7,1.5,1],[.9,4.1,2.1,1.4,2],[2.9,3.3,3.5,1.4,1],[3.6,2.6,2.8,1.4,0],[-4.2,1.6,3.8,1.6,1],[4.4,1.2,4.2,1.5,2],[-4.9,-.3,2.6,1.6,2],[5,-.4,3.2,1.6,0]].forEach(([x,z,hh,w,c])=>{const m=put(g,box(w,hh,w),bm[c],x,1.5+hh/2,z);m.rotation.y=Math.atan2(x,z+2)*.6});
 const sp=new Geo();a(sp,lathe([[.75,0],[.62,.6],[.5,.6],[.4,1.2],[.2,1.3],[.03,2.8]],12),'#4f86bf',-2.5,5.6,3.6);a(sp,lathe([[.6,0],[.42,.5],[.03,2]],12),'#6d8fb5',2.9,5,3.3);put(g,sp);
 const flag=canvas(1024,192,(x,w,h)=>{for(let i=0;i<7;i++){x.fillStyle=i%2?'#fff8ee':'#bf1f33';x.fillRect(0,i*h/7,w,h/7+1)}x.fillStyle='#27467f';x.fillRect(0,0,290,h);x.fillStyle='#fff';for(let i=0;i<9;i++)for(let j=0;j<5;j++){x.beginPath();const cx=24+i*30,cy=22+j*37;for(let q=0;q<10;q++){const r=q%2?4:10,an=-P/2+q*P/5;x.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r)}x.fill()}x.font='900 104px Caprasimo, "Arial Black", sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=20;x.lineJoin='round';x.strokeStyle='#141a2e';x.strokeText('NEW YORK',610,102);x.fillStyle='#fff';x.fillText('NEW YORK',610,102)});
 flag.wrapS=T.RepeatWrapping;const fm=put(g,shell(5.5,5.7,1.9,0,P*1.02,48),gloss({map:flag}),0,.95,0);const bs=new Geo();a(bs,cyl(5.5,5.7,1.88,48),'#27467f',0,.94,-.03);put(g,bs);
 const bk=new Geo(),bc=['#ff5b5b','#59d98c','#ffd36b','#6fb0ff','#ffffff'];for(let i=0;i<80;i++)a(bk,new T.CircleGeometry(.12+R()*.3,14),bc[i%5],(R()-.5)*44,3+R()*17,-9-R()*8);const bl=plain({vertexColors:true,transparent:true,opacity:.55,depthWrite:false});put(g,bk,bl).castShadow=false;
 const spots=[];for(let i=0;i<44;i++){const an=(i/43-.5)*2.9;spots.push(V(Math.sin(an)*5.75,2.05,Math.cos(an)*5.75))}let sq=0;
 return{g,spots,lights:[],tick(s){const call=s.f>3.2&&s.f<4.6||s.f>8.6&&s.f<9.6;if(s.f<1)sq=0;if(call&&sq<(s.f>8?2:1)){sq++;sfx.squawk()}const o=call?.55+.25*Math.sin(s.t*30):.12+.04*Math.sin(s.t*2);beak[0].rotation.x=-o*.7;beak[1].rotation.x=o;h.position.y=8.4+(call?.25*Math.abs(Math.sin(s.t*14)):0);h.rotation.y=.14*Math.sin(s.t*.8);arm.rotation.z=.06*Math.sin(s.t*2.2);fire(.55+.45*s.glow,s.t);bm.forEach(m=>m.emissiveIntensity=.12+.95*s.glow)}}}

/* ---------- 6 the owl in the basket ---------- */
function owl(){const g=new T.Group(),s=new Geo(),f=new Geo(),R=rng(17);
 a(s,lathe([[0,.1],[3.9,.1],[4.7,1.2],[5.3,2.6],[5.6,3.7],[5.35,3.75],[5,2.8]],90),(p)=>{const an=Math.atan2(p.z,p.x);return mix(C('#7a4a22'),C('#c98f4a'),.5+.5*Math.sin(an*34)*Math.sign(Math.sin(p.y*7.5)))},0,0,0,0,0,0,1.06,1,.86);
 for(let j=0;j<3;j++){const pts=[];for(let i=0;i<=26;i++){const an=P*i/26,w=j/3*TAU+i*.8;pts.push([-Math.cos(an)*(5.7+.24*Math.cos(w)),3+Math.max(0,Math.sin(an))**.82*10.4+.24*Math.cos(w)*Math.sin(an),.26*Math.sin(w)])}a(s,tube(pts,.3,120,7),j===1?'#d39a50':j?'#a86f34':'#8a5626')}
 for(let i=0;i<2;i++){const pts=[];for(let q=0;q<28;q++){const an=q/28*TAU;pts.push([Math.cos(an)*(5.75-i*.35),3.7+.16*Math.sin(an*9+i)+i*.15,Math.sin(an)*(4.75-i*.3)])}a(s,tube(pts,.42,120,8,true),i?'#a80f1f':'#c5182a')}
 a(s,blob(5.2,1.3,4.3).g,'#1d3b25',0,3.3,0);
 /* owl */
 const ow=new T.Group();ow.position.set(0,6.9,.3);g.add(ow);const k=new Geo(),w=blob(2.25,2.85,1.95,v=>{v.x*=1-.1*v.y});k.add(w.g,'#a47b62');
 k.fur(1500,w.pick,()=>V(0,-1,0),{len:.62,w:.13,lift:.12,col:(p,n,R)=>{const q=R();return p.y>1&&q<.42?[C('#6d4131'),C('#7e4e3a')]:[C('#b89078'),C(q<.6?'#dcc0a6':'#c7a58a')]}},R);
 for(const e of[-1,1]){const dsk=lathe([[0,0],[.35,.16],[1.12,.02],[1.18,-.12],[0,-.12]],44);a(k,dsk,(p)=>mix(C('#b79b7c'),C('#fbf3e2'),.45+.55*Math.sin(Math.atan2(p.y-.85,p.x-e*1.02)*44)*.5+.25),e*1.02,.85,1.72,P/2,0,-e*.32);
  a(k,ball(.47,18,14),'#b6a43a',e*.98,.86,1.86,0,0,0,1,1,.6);a(k,ball(.27,14,10),'#0f0d0b',e*.96,.87,2.06,0,0,0,1,1,.5);a(k,ball(.07,6,5),'#fff',e*.9,.98,2.2);
  leaf(k,2.5,.5,.3,C('#d9c09c'),C('#fbf3e2'),M(e*.75,1.55,1.35,-.25,0,-e*1.08));a(k,blob(.34,.26,.4).g,'#efe2ca',e*.72,-2.7,1.25)}
 a(k,cyl(.02,.3,.75,8),'#d99a35',0,.42,2.05,P-.35,0,0);put(ow,k,matte);
 a(s,tube([[-3.6,4,1.5],[-1,4.15,1.6],[1.4,4.05,1.6],[3.4,4.3,1.4]],.16,16,7),'#4a2f22');
 /* robin */
 const ro=new T.Group();ro.position.set(-1.1,4.9,3.7);g.add(ro);const q=new Geo();a(q,blob(.98,.98,1.05).g,(p)=>p.y>.32||p.z<-.35?C('#3b5539'):mix(C('#c9251b'),C('#ef5b3a'),smooth(-.8,.3,p.y)));a(q,blob(.72,.4,.66).g,'#35503a',0,.72,.25);for(const e of[-1,1])a(q,ball(.1,8,6),'#0f0d0b',e*.42,.52,.86);a(q,cyl(.01,.17,.5,6),'#2b2a2c',0,.28,1.12,1.75,0,0);leaf(q,1.7,.35,.2,C('#6d5d57'),C('#a3948c'),M(0,.4,-.8,-.45,0,0));put(ro,q,matte);
 for(let i=0;i<30;i++){const an=R()*TAU,r=4.2+R()*1.2,x=Math.cos(an)*r,z=Math.sin(an)*r*.85;fir(f,[[x*.5,4,z*.5],[x*.85,4.7,z*.85],[x*1.2,4.3+R()*1.2,z*1.2]],.95,95,R,{w:.06,tip:'#f7f3ea'})}
 cone(s,-3.1,4.1,3.5,1.05,1);cone(s,1.6,3.95,4.1,.85,1);cone(s,3.7,4.1,2.5,.8,0);
 for(const[x,y,z,r,c]of[[2.9,5.1,2.9,.72,'#d3202c'],[3.9,5.3,1.6,.66,'#c41525'],[4.3,4.6,2.6,.42,'#d8ab45'],[4.6,5.4,.6,.6,'#128a55'],[-2.6,5.4,2.4,.62,'#c41525'],[-4.6,4.7,1.7,.75,'#c9a52c']])a(s,ball(r,16,12),shade(c,'#3a0a10',.6),x,y,z);
 put(g,s,satin);put(g,f,furry);const spots=[];for(let i=0;i<54;i++){const an=.12*P+R()*P*.76,r=4.3+R()*.9;spots.push(V(Math.cos(an)*r*1.08,4.35+R()*1.1,Math.sin(an)*r*.92))}
 return{g,spots,lights:[],tick(s){ow.rotation.y=.35*Math.sin(s.t*.7)*smooth(-.4,.4,Math.sin(s.t*.35));ow.position.y=6.9+.04*Math.sin(s.t*2);ro.rotation.y=.4*Math.sin(s.t*1.7);ro.position.y=4.9+.18*Math.max(0,Math.sin(s.t*5))*(Math.sin(s.t*.9)>0?1:0)}}}

/* ---------- 7 the painted retablo ---------- */
function retablo(){const g=new T.Group(),s=new Geo(),o='#e0461f',R=rng(23);
 const petal=(x,cx,cy,an,l,w,c)=>{x.save();x.translate(cx,cy);x.rotate(an);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w*1.2,-l*.35,-w,-l,0,-l);x.bezierCurveTo(w,-l,w*1.2,-l*.35,0,0);x.fillStyle=c;x.fill();x.strokeStyle='#fffaf0';x.lineWidth=3;for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(i*2,-l*.12);x.quadraticCurveTo(i*w*.13,-l*.4,i*w*.17,-l*(.72-Math.abs(i)*.03));x.stroke()}x.restore()};
 const bloom=(x,cx,cy,r,cs)=>{for(let i=0;i<6;i++)petal(x,cx,cy,i*P/3+.3,r,r*.42,cs[i%cs.length]);for(let i=0;i<7;i++){x.beginPath();x.arc(cx+Math.cos(i*.9)*r*.24,cy+Math.sin(i*.9)*r*.24,r*.1,0,TAU);x.fillStyle='#d44a55';x.fill()}x.beginPath();x.arc(cx,cy,r*.17,0,TAU);x.fillStyle='#f0a01c';x.fill()};
 const door=canvas(256,640,(x,w,h)=>{x.fillStyle='#fdf8ee';x.fillRect(0,0,w,h);x.lineWidth=5;x.strokeStyle='#1d6b45';x.beginPath();x.moveTo(60,h-30);x.bezierCurveTo(220,440,40,300,190,60);x.stroke();for(const[cx,cy,an,c]of[[66,120,-.5,'#1d6b45'],[200,150,.6,'#5a3a78'],[60,520,-2.4,'#1d6b45'],[200,520,2.3,'#5a3a78'],[120,90,.1,'#c5303a'],[140,570,3,'#c5303a']])petal(x,cx,cy,an,92,30,c);bloom(x,128,330,118,['#2a2350','#1d6b45','#5a3a78']);x.strokeStyle=o;x.lineWidth=26;x.strokeRect(0,0,w,h)});
 const gab=canvas(512,256,(x,w,h)=>{x.fillStyle='#fdf8ee';x.fillRect(0,0,w,h);x.strokeStyle='#5b4a42';x.lineWidth=4;for(const e of[-1,1])for(const[cx,cy,r]of[[70,165,34],[135,205,24],[190,218,16]]){x.beginPath();for(let i=0;i<44;i++){const an=i*.32,q=r*(1-i/46);x.lineTo(256+e*(cx+Math.cos(an)*q),cy+Math.sin(an)*q)}x.stroke()}for(let i=0;i<4;i++)petal(x,256,150,i*P/2,82,28,'#14704a');x.beginPath();x.arc(256,150,17,0,TAU);x.fillStyle='#f0a01c';x.fill()});
 const back=canvas(512,640,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0f1c52');q.addColorStop(.6,'#1a4aa0');q.addColorStop(1,'#0c1534');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#e7b44c';for(let i=0;i<90;i++){x.beginPath();x.ellipse(R()*w,R()*h*.62,2.4,4,R()*3,0,TAU);x.fill()}x.beginPath();x.moveTo(256,150);x.lineTo(350,h);x.lineTo(162,h);x.closePath();x.fillStyle='#d99a22';x.fill()});
 /* box, roof, doors */
 a(s,box(9,.7,3.4),o,0,.35,.2);for(const e of[-1,1])a(s,box(.55,9.2,3),o,e*4.1,5.2,0);a(s,box(8.8,.6,3.1),o,0,9.9,.02);a(s,box(8.4,9.2,.2),'#0f1c52',0,5.2,-1.45);
 const tri=new T.Shape([[-4.7,0],[4.7,0],[0,3.5]].map(q=>new T.Vector2(...q)));a(s,new T.ExtrudeGeometry(tri,{depth:2.8,bevelEnabled:false}),o,0,10.15,-1.45);
 const tg=new T.ShapeGeometry(new T.Shape([[-3.75,.28],[3.75,.28],[0,3.05]].map(q=>new T.Vector2(...q)))),uv=tg.attributes.uv,tp=tg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,tp.getX(i)/8+.5,tp.getY(i)/4+.02);put(g,tg,gloss({map:gab}),0,10.15,1.4);put(g,new T.PlaneGeometry(7.7,9.1),gloss({map:back,emissiveMap:back,emissive:'#ffffff',emissiveIntensity:.35}),0,5.25,-1.32);
 for(const e of[-1,1]){const d=new T.Group();d.position.set(e*4.45,5.2,1.45);d.rotation.y=-e*.62;const m=put(d,new T.PlaneGeometry(3.7,9.2),gloss({map:door}),e*1.9,0,.1);m.scale.x=-e;put(d,box(3.72,9.22,.16),gloss({vertexColors:false,color:o}),e*1.9,0,0);g.add(d)}
 /* clay figures */
 const ink=(c,n=9)=>(p,q)=>{const k=Math.sin(Math.atan2(q.z,q.x)*n);return k>.86?C('#1c1510'):mix(C(c),C('#3a2415'),smooth(.2,-1,q.y)*.5)},sk='#b8713e';
 const fig=(x,y,z,h,c,o2={})=>{a(s,lathe([[.52,0],[.46,.6],[.34,1.5],[.36,1.75],[.2,1.95]],22),ink(c),x,y,z,0,0,0,h/2.7);const t=h/2.7;a(s,ball(.3,16,12),sk,x,y+2.18*t,z,0,0,0,t,t*1.15,t);for(const e of[-1,1]){a(s,tube([[e*.32,1.65,.05],[e*.52,1.25,.25],[e*.3,1.15,.5]],.1,8,6),ink(c,3),x,y,z,0,0,0,t);a(s,ball(.1,7,5),sk,x+e*.27*t,y+1.18*t,z+.56*t);a(s,ball(.035,5,4),'#140f0c',x+e*.11*t,y+2.22*t,z+.29*t)}
  if(o2.beard)a(s,blob(.2,.16,.12).g,'#1c1510',x,y+1.98*t,z+.2*t,0,0,0,t);a(s,blob(.35,.34,.33).g,o2.hair||'#1c1510',x,y+2.3*t,z-.08*t,-.25,0,0,t);if(o2.veil)a(s,lathe([[.5,0],[.44,.7],[.36,1],[0,1.15]],18),ink(o2.veil,5),x,y+1.45*t,z-.17*t,0,0,0,t);if(o2.hat)a(s,lathe([[.42,0],[.36,.1],[.3,.3],[0,.42]],16),ink(o2.hat,6),x,y+2.35*t,z,0,0,0,t);
  if(o2.halo)a(s,cyl(.62,.62,.07,24),(p,n)=>mix(C('#c98f2a'),C('#ffe08a'),smooth(.62*t,.1,Math.hypot(p.x-x,p.y-y-2.35*t))),x,y+2.35*t,z-.3*t,P/2,0,0,t)};
 fig(-1.75,2.4,-.5,4.1,'#c9a52c',{halo:1,veil:'#b3262a'});fig(1.75,2.4,-.5,4.3,'#7a6a5c',{halo:1,beard:1});
 a(s,blob(.95,1.15,.5).g,(p,n)=>mix(C('#8a5a1c'),C('#d99a22'),.5+.5*Math.sin(p.y*14+p.x*9)),0,2.6,-.1);a(s,blob(.3,.42,.24).g,sk,0,2.65,.35);a(s,ball(.27,14,10),sk,0,3.25,.4);a(s,blob(.29,.2,.27).g,'#1c1510',0,3.38,.34);a(s,blob(.36,.3,.3).g,'#c5303a',0,2.3,.36);a(s,cyl(.5,.5,.06,22),'#f3c45a',0,3.35,.1,P/2,0,0);for(const e of[-1,1])a(s,ball(.03,5,4),'#140f0c',e*.1,3.28,.66);
 fig(-3.1,1.2,.1,3,'#8f9a24',{veil:'#a5262f',beard:1});fig(3.05,1.2,.1,3.1,'#b3262a',{hat:'#2c4a86',beard:1});fig(2.15,.9,.7,2.7,'#148a63',{hat:'#c98f2a',beard:1});fig(-2.15,.9,.7,2.6,'#8b7f78',{hat:'#e8e0cf'});fig(-1.1,.75,1.05,2.1,'#2f5a48',{hair:'#7a2a1c'});fig(1.15,.75,1.05,2.1,'#a5344a');
 const beast=(x,z,l,c,ear,e)=>{a(s,blob(l*.5,l*.28,l*.24).g,ink(c,10),x,.72+l*.3,z);a(s,blob(l*.2,l*.17,l*.15).g,c,x+e*l*.52,.72+l*.46,z+.12);for(const q of[-1,1])a(s,blob(l*.035,l*ear,l*.03).g,c,x+e*l*.48,.72+l*(.58+ear*.5),z+.12+q*l*.09,q*.25,0,-e*.3);for(const q of[-.3,.3])a(s,cyl(l*.06,l*.05,l*.3,6),c,x+q*l,.72+l*.12,z+.1)};beast(-2.6,1.6,1.7,'#b9893f',.07,1);beast(-.35,1.75,1.15,'#f2ead8',.08,-1);beast(2.6,1.6,1.8,'#8d8a88',.16,-1);
 for(const e of[-1,1]){const x=-e*2.05,y=7.7;a(s,blob(.42,.95,.3).g,ink(e>0?'#e0b92c':'#b0355c',8),x,y,-.95,0,0,-e*.5);a(s,ball(.3,12,9),sk,x+e*.5,y+1,-.85);a(s,blob(.32,.28,.3).g,'#1c1510',x+e*.42,y+1.13,-.95);for(const q of[0,1])a(s,blob(.3,.85,.12).g,(p,n)=>mix(C('#b07f22'),C('#ffdc84'),.5+.5*Math.sin(p.y*12)),x-e*(.45+q*.25),y+.75-q*.35,-1.1,0,0,e*(.5+q*.5))}
 put(g,s,gloss({shine:50}));
 const st=new Geo();for(let i=0;i<8;i++){const an=i*P/4;st.add(lathe([[0,0],[.13,.3],[0,i%2?.85:1.25]],5),'#fff0b0',new T.Matrix4().makeRotationZ(an))}const star=put(g,st,light,0,8.35,-1.05),halo=put(g,new T.PlaneGeometry(6,6),haloM.clone(),0,8.35,-.95);halo.material.onBeforeCompile=bend;halo.castShadow=false;
 const spots=[...swag(-4.9,10.2,0,14,0,1.75,22),...swag(0,14,4.9,10.2,0,1.75,22)];
 return{g,spots,lights:[],tick(s){halo.material.opacity=.2+.7*s.glow;star.scale.setScalar(1+.08*Math.sin(s.t*2.4)+.25*s.glow)}}}

/* ---------- 8 the Santa mouse ---------- */
function mouse(){const g=new T.Group(),s=new Geo(),f=new Geo(),R=rng(41),fu='#eeb871',rd='#d6202c',sh=shade(rd,'#7d0f1c'),wh=(p,n)=>mix(C('#fffdf8'),C('#d8cfdc'),smooth(.3,-1,n.y));
 for(const e of[-1,1])a(s,blob(1.25,.78,1.6).g,shade('#26242a','#0f0e11'),e*1.3,.72,.7,0,e*.35,0);
 a(s,lathe([[2.75,1.6],[2.55,2.6],[2.1,4],[1.85,5],[1.75,6],[1.35,6.7],[.9,7]],40),sh);a(s,new T.TorusGeometry(2.62,.42,12,44),wh,0,1.7,0,P/2,0,0);f.fur(900,R=>{const an=R()*TAU,b=R()*TAU;return{p:V(Math.cos(an)*(2.62+.42*Math.cos(b)),1.7+.42*Math.sin(b),Math.sin(an)*(2.62+.42*Math.cos(b))),n:V(Math.cos(an)*Math.cos(b),Math.sin(b),Math.sin(an)*Math.cos(b))}},(p,n,R)=>V(R()-.5,R()-.5,R()-.5),{len:.22,w:.06,lift:.8,col:()=>[C('#fffdf8'),C('#efe8f0')]},R);
 a(s,shell(2.08,2.16,.62,0,TAU,36),'#1c1a1e',0,3.95,0);for(const[x,y,w,h]of[[0,4.42,1.35,.2],[0,3.48,1.35,.2],[-.6,3.95,.2,1.1],[.6,3.95,.2,1.1]])a(s,box(w,h,.22),'#e2b652',x,y,2.22);for(const y of[5.1,5.85])a(s,ball(.17,10,8),'#e2b652',0,y,1.95-.1*(y-5));
 a(s,new T.TorusGeometry(1.2,.36,10,30),wh,0,6.75,.1,P/2,0,0,1.1,1,1);
 a(s,tube([[-1.6,6.1,.2],[-2.7,5,.7],[-2.2,3.9,1.9]],.62,20,12),sh);a(s,new T.TorusGeometry(.52,.24,8,18),wh,-2.25,4,1.75,.9,.3,0);a(s,ball(.55,14,10),fu,-2.15,3.7,2.25);
 const cn=new Geo();stripes(cn,[[-2.3,.7,2.9],[-2.35,4,2.8],[-2.4,7,2.6],[-2.8,8.4,2.5],[-3.9,8.8,2.5],[-4.7,8,2.5],[-4.75,7,2.5]],.42,'#16905a','#fffaf2',.75,110);put(g,cn,glass);
 const arm=new T.Group();arm.position.set(1.6,6,.2);g.add(arm);const w=new Geo();a(w,tube([[0,0,0],[1.2,-.35,.4],[2.2,.5,.9]],.6,18,12),sh);a(w,new T.TorusGeometry(.52,.24,8,18),wh,2.2,.5,.9,0,.9,.6);a(w,ball(.6,14,10),fu,2.7,.95,1.1);for(let i=0;i<4;i++)a(w,ball(.17,7,5),fu,2.5+i*.2,1.45+.07*Math.sin(i*1.1),1.15);put(arm,w);
 /* head */
 const h=new T.Group();h.position.set(0,9.1,.15);g.add(h);const k=new Geo(),hb=blob(2.35,1.85,1.85,v=>{v.x*=1+.16*Math.max(0,-v.y)});k.add(hb.g,(p,n)=>{const m=smooth(.35,-.25,p.y+.35*Math.abs(p.x)-.35)*smooth(.2,.9,p.z);return mix(C(fu),C('#fffaf3'),m)});
 for(const e of[-1,1]){a(k,blob(1.75,2.05,.42).g,(p,n)=>C('#e2a050'),e*2.85,.95,-.35,0,-e*.3,-e*.22);a(k,blob(1.38,1.68,.3).g,(p,n)=>mix(C('#f2b49a'),C('#fff1e8'),smooth(.2,1.6,Math.hypot(p.x-e*2.6,p.y-.5))),e*2.88,.92,-.1,0,-e*.3,-e*.22);
  a(k,ball(.85,16,12),'#fffaf3',e*.92,-.62,1.35,0,0,0,1,.85,.75);a(k,ball(1,18,14),'#fffdfa',e*.82,.38,1.58,0,e*.28,0,.4,.55,.22);a(k,ball(1,16,12),(p)=>p.y<.35?C('#7fc4e6'):C('#15202a'),e*.79,.42,1.7,0,e*.28,0,.31,.45,.18);a(k,ball(.1,7,5),'#fff',e*.72,.68,1.9);a(k,tube([[e*.42,.9,1.72],[e*.8,1.06,1.62],[e*1.2,.86,1.42]],.05,10,5),'#4a2c18')}
 a(k,ball(.55,16,12),'#fffaf3',0,-.45,1.85,0,0,0,1,.8,.8);a(k,ball(.23,12,9),'#e8868a',0,-.12,2.25,0,0,0,1.15,.9,.8);a(k,new T.TorusGeometry(.32,.05,6,14,P),'#8a3b34',0,-.68,2.2,.25,0,P);a(k,blob(.17,.13,.08).g,'#e8868a',0,-1,2.12);for(let i=0;i<4;i++)leaf(k,.95,.2,.9,C('#fbe3b6'),C(fu),M(-.45+i*.3,1.45,1.35,1.9+.1*i,0,(i-1.5)*.25));
 a(k,new T.TorusGeometry(1.25,.36,12,34),wh,0,1.6,-.05,P/2+.08,0,0,1.05,.95,1);a(k,tube([[0,1.5,-.1],[.1,2.3,-.1],[.5,2.95,-.1],[1.2,3.2,0]],.62,20,14),sh);a(k,lathe([[1.22,0],[1.05,.5],[.6,1.1],[0,1.3]],26),sh,0,1.6,-.05);a(k,ball(.5,16,12),wh,1.65,3.15,.1);put(h,k);
 /* red glass and dark pillar candles */
 const gl=new Geo();a(gl,lathe([[0,0],[1.45,.1],[1.3,.7],[1.75,2.6],[1.65,4.6],[1.95,6.4]],36),'#b80f22',0,0,0);put(g,gl,gloss({shine:140,spec:'#ffb0a0',transparent:true,opacity:.82,emissive:'#8a0a10',emissiveIntensity:.35}),6,0,-.2);const go=new Geo();for(let i=0;i<9;i++){const an=(i%3-1)*.75,y=1.4+(i/3|0)*1.9,q=[];for(let j=0;j<22;j++){const b=j*.5*(i%2?1:-1),r=.72*(1-j/24);const x=an+Math.cos(b)*r*.5;q.push([Math.sin(x)*1.92,y+Math.sin(b)*r,Math.cos(x)*1.92])}go.add(tube(q,.06,40,5),'#f0c14e')}put(g,go,glass,6,0,-.2);const f1=flame(g,6,5.2,-.2,1.3);
 const pi=new Geo();a(pi,lathe([[1.65,0],[1.6,8.6],[1.3,8.9],[0,8.7]],30),(p)=>mix(C('#2b2724'),C('#5a5048'),.5+.5*Math.sin(p.y*2+p.x*3)));const spots=[];for(let i=0;i<22;i++){const an=(R()-.5)*2.4,y=.8+i*.34;leaf(pi,1.5,.3,.1,C('#3c5a40'),C('#7f9f6a'),M(Math.sin(an)*1.62,y,Math.cos(an)*1.62,.1,an,(i%2?1:-1)*(.5+R()*.5)))}for(let i=0;i<24;i++){const an=(R()-.5)*2.3;spots.push(V(-6.1+Math.sin(an)*1.72,1+R()*7.4,-.2+Math.cos(an)*1.72))}put(g,pi,matte,-6.1,0,-.2);const f2=flame(g,-6.1,9,-.2,1.2);
 for(let i=0;i<26;i++){const an=(i/25-.5)*2.7;spots.push(V(Math.sin(an)*4.5,.3,.6+Math.cos(an)*3.6))}put(g,f,furry);put(g,s);
 return{g,spots,lights:[],tick(s){h.rotation.z=.08*Math.sin(s.t*1.5);h.rotation.y=.12*Math.sin(s.t*.8);arm.rotation.z=.22+.3*Math.sin(s.t*5)*(Math.sin(s.t*.8)>-.2?1:0);f1(clamp(s.glow*2,0,1),s.t);f2(clamp(s.glow*2-.6,0,1),s.t)}}}

/* ---------- 9 Santa's boot ---------- */
function boot(){const g=new T.Group(),s=new Geo(),f=new Geo(),R=rng(52),rd='#d3222b',sh=(p,n)=>mix(mix(C(rd),C('#7a0f1a'),smooth(.35,-1,n.y)),C('#8c1420'),.4*smooth(.6,1,Math.sin(p.y*4.2+p.x*1.1))*smooth(3.2,4.4,p.y));
 const ft=blob(3.5,2.15,2.35,v=>{v.y*=v.y<0?.78:1;v.y+=.16*Math.max(0,-v.x)},40,28);a(s,ft.g,sh,1.7,2.45,0);
 const st=lathe([[2.3,1.4],[2.3,3],[2.1,4.4],[2.2,5.4],[2.18,6.4],[2.42,7.6],[2.55,8.2]],44),Q=st.attributes.position;for(let i=0;i<Q.count;i++){const y=Q.getY(i);Q.setX(i,Q.getX(i)-.2*(y-3)*.35+.09*Math.sin(y*5));}st.computeVertexNormals();a(s,st,sh,-.7,0,0);
 a(s,blob(3.75,.5,2.5).g,'#1c1a1e',1.6,.62,0);a(s,box(2.6,1.1,3.6),'#1c1a1e',-1.9,.55,0);
 a(s,new T.TorusGeometry(2.5,.62,14,44),(p,n)=>mix(C('#fdfbf7'),C('#cfc6d2'),smooth(.2,-1,n.y)),-2.1,8.4,0,P/2,.06,0,1.04,1,1.1);
 a(s,blob(2.75,1.75,2.2).g,sh,.15,3.75,0,0,0,-.5);for(const[y,x]of[[5.1,-.9],[5.9,-1.05]])a(s,new T.TorusGeometry(2.12,.3,10,36),sh,x,y,0,P/2,.16,0);a(s,box(2,1.75,.2),'#1c1a1e',1.4,3.75,2.42,-.2,.22,-.2);
 for(const[x,y,w,h]of[[0,.85,2.1,.28],[0,-.85,2.1,.28],[-.95,0,.28,1.95],[.95,0,.28,1.95]])a(s,box(w,h,.3),(p,n)=>mix(C('#a87a28'),C('#ffe29a'),smooth(-.4,1,n.y+n.z*.6)),1.4+x+y*.2,3.75+y-x*.2,2.56-x*.22-y*.18+.02,-.2,.22,-.2);
 for(const[an,x,y]of[[.55,-2.3,6.3],[-2.2,-1.75,5.9],[-.75,-1.5,6.3]])leaf(s,1.9,.72,.15,C('#0d5a36'),C('#2f8f56'),M(x,y,2.2,.1,0,an));for(const[x,y]of[[-2.05,6.35],[-1.7,6.15],[-2.05,5.95]])a(s,ball(.26,12,9),'#e9d3a0',x,y,2.62);
 put(g,s,gloss({shine:90,spec:'#777777'}));
 const c=new Geo();[[-3.7,1.9,-.9],[-2.5,2.75,-.3],[-1.2,2.75,.25],[0,2,.9]].forEach(([x,z,t],i)=>stripes(c,[[x*.86-.3,6.4,z*.35],[x*.95-.1,8.8,z*.7],[x,9.9,z*1.0],[x+t*.3,9.7,z*1.45],[x+t*.4,8.6,z*1.6],[x+t*.45,7.4,z*1.6]],.3,'#d3202c','#fff6f2',.62,70));put(g,c,glass);
 const spots=[],tips=[[-7.6,11.6,.8],[-6.2,14.2,-.4],[-3.8,15.4,.2],[-1.6,15.2,.8],[1.2,14.6,-.2],[3.8,13,.6],[5.6,10.9,.9],[-7.2,9.4,1.5],[4.4,9.2,1.9],[-4.8,12.4,1.9],[.6,12.6,2.1],[-2.4,13,1.7]];
 for(const[x,y,z]of tips){const b=[-2.1+(x+2.1)*.12,8.4,z*.4],m=[-2.1+(x+2.1)*.52,8.4+(y-8.4)*.66,z*.8],p=[[...b],[...m],[x,y,z]];fir(f,p,1.35,420,R,{r:.09,w:.065});const q=curve(p);for(const e of[-1,1])for(const t of[.45,.7]){const o=q.getPoint(t),d=[o.x+e*1.3,o.y+.7,o.z+.25];fir(f,[[o.x,o.y,o.z],[(o.x+d[0])/2,o.y+.45,o.z+.2],d],.95,130,R,{r:.05,w:.055})}for(const t of[.5,.72,.95]){const o=q.getPoint(t);spots.push(V(o.x+(R()-.5)*.5,o.y-.1,o.z+.6))}}
 put(g,f,furry);const pc=new Geo();cone(pc,7,.9,1.2,1.5,0,0,1.35);cone(pc,-6.4,.1,1.6,1.05,1);put(g,pc,matte);
 const lights=spots.map((p,i)=>({p:p.clone().add(V(.5*Math.sin(i*5),.6,.1)),c:['#ffd98a','#fff3cf'][i%2]}));
 return{g,spots,lights,tick(s){g.rotation.z=.008*Math.sin(s.t*1.3)}}}

/* ---------- 10 the Advent wreath ---------- */
function advent(){const g=new T.Group(),s=new Geo(),f=new Geo(),c=new Geo(),R=rng(61),y0=1.4;
 a(s,cyl(8.2,8.4,1.1,60),(p,n)=>n.y>.5?mix(C('#d9ad78'),C('#c08e58'),.5+.5*Math.sin(p.x*2.1+Math.sin(p.z*.7)*1.6)):C('#8a5d34'),0,.55,0);put(g,s,matte);
 f.fur(5200,R=>{const an=R()*TAU,b=R()*P*1.25-.4,rr=5.2+(R()-.5)*.5;return{p:V(Math.cos(an)*(rr+1.35*Math.cos(b)),y0+.1+1.15*Math.max(0,Math.sin(b)),Math.sin(an)*(rr*.9+1.2*Math.cos(b))),n:V(Math.cos(an)*Math.cos(b),Math.sin(b)+.2,Math.sin(an)*Math.cos(b)).normalize()}},(p,n,R)=>V(-p.z+(R()-.5)*9,(R()-.2)*4,p.x+(R()-.5)*9),{len:1.15,w:.075,lift:.45,col:(p,n,R)=>{const q=R();return[C(q<.5?'#1c4227':'#285a33'),C(q<.4?'#3f7a45':q<.85?'#5b9552':'#b9a944')]}},R);
 a(f,new T.TorusGeometry(5.2,1.05,10,50),'#17351f',0,y0+.2,0,P/2,0,0,1,.9,1);for(let i=0;i<14;i++){const an=(i/13)*P*1.1-.16,x=Math.cos(an)*5.8,z=Math.sin(an)*5.2;fir(f,[[x*.9,y0+.8,z*.9],[x*1.15,y0+.5,z*1.15],[x*1.36,.75,z*1.36]],1.1,120,R,{w:.07})}put(g,f,furry);
 const cups=new Geo(),L=[],pu='#5a2fa8';for(const[x,z,r,h,col]of[[-3.7,3.3,.62,5.2,'#f0809c'],[4.9,1.5,.62,5.8,pu],[-5.1,-.9,.62,6.4,pu],[2.5,-4,.62,8,pu],[0,0,.72,11,'#ffffff']]){candle(c,x,y0+.9,z,r,h,col,R);a(cups,lathe([[0,0],[r*1.9,0],[r*2,.16],[r*1.2,.22],[r*1.25,1],[r*1.4,1.1]],24),(p,n)=>mix(C('#8a6420'),C('#ffe6a0'),smooth(-.6,1,n.y+n.z*.4)),x,y0+.75,z);L.push(flame(g,x,y0+.9+h+.22,z,1.35))}
 put(g,c,gloss({shine:40,spec:'#777777',emissive:'#33292f'}));put(g,cups,glass);
 const p=new Geo();cone(p,1.6,y0+.9,4.6,1.05,1);cone(p,-1.4,y0+.9,4.9,.9,1);cone(p,-6,y0+.7,2,.95,1);for(const[x,z]of[[3.4,3.9],[-2.7,5],[6.3,.2]])a(p,blob(.62,.55,.55,v=>{v.multiplyScalar(1+.05*Math.sin(v.x*14)*Math.sin(v.y*11))}).g,(q,n)=>Math.abs(q.x-x)<.05?C('#6d421f'):mix(C('#8f5f33'),C('#cf9a5e'),.5+.5*Math.sin(q.x*16+q.y*11)),x,y0+1.35,z);put(g,p,matte);
 const spots=[];for(let i=0;i<48;i++){const an=(i/47)*P*1.06-.09;spots.push(V(Math.cos(an)*(6.1+.35*Math.sin(i*2.4)),y0+.95+.3*Math.sin(i*1.7),Math.sin(an)*(5.5+.3*Math.sin(i*2.4))))}let lit=0;
 return{g,spots,lights:[],tick(s){if(s.f<1)lit=0;L.forEach((k,i)=>{const on=clamp((s.f-3-i*.85)*2.2,0,1);if(on>0&&lit===i){lit++;sfx.chime(i)}k(on,s.t)})}}}

/* ---------- 11 the carved wall ---------- */
function wall(){const g=new T.Group(),s=new Geo(),R=rng(71),lo=C('#8a4a2a'),hi=C('#fbf0dc'),md=C('#cf9f78'),st=(z0=0,z1=.85)=>(p,n)=>mix(mix(lo,md,smooth(z0,z0+.4,p.z)),hi,smooth(z0+.25,z1,p.z)*(.62+.38*n.y));
 const slab=(x,y,w,h)=>a(s,box(w-.1,h-.1,1.2),(p,n)=>mix(C('#dcc0a0'),C('#b98863'),.35+.35*Math.sin(p.x*1.3+p.y*.8)*Math.sin(p.y*1.7-p.x)),x,y,-.62);
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x0=Math.max(-12.4,-13.8+i*4.6+(j%2?1.3:-.6)),x1=Math.min(12.4,-13.8+(i+1)*4.6+(j%2?1.3:-.6));if(x1-x0>.3)slab((x0+x1)/2,1.9+j*3.8,x1-x0,3.8)}for(let j=0;j<4;j++)if(j%2)slab(-12,1.9+j*3.8,.8,3.8);else slab(12.1,1.9+j*3.8,.6,3.8);a(s,box(24.8,16,.8),'#8a4a2a',0,7.6,-1);a(s,box(25.6,.7,2),st(-1,.9),0,15.5,-.2);a(s,box(25,.5,1.5),st(-1,.7),0,15,-.3);a(s,box(25.6,.8,2.2),st(-1,1),0,.35,0);
 /* relief(): any lathe, pressed flat against the wall */
 const urn=(x,y,k,pts,fl=0)=>{const l=lathe(pts,72),Q=l.attributes.position;if(fl)for(let i=0;i<Q.count;i++){const X=Q.getX(i),Z=Q.getZ(i),an=Math.atan2(Z,X),m=.9+.1*Math.abs(Math.sin(an*fl/2));Q.setX(i,X*m);Q.setZ(i,Z*m)}l.computeVertexNormals();a(s,l,st(),x,y,0,0,0,0,k,k,k*.5)};
 const beads=(x,y,w,n,r)=>{for(let i=0;i<n;i++)a(s,ball(r,10,8),st(),x+(i/(n-1)-.5)*w,y,.62-.5*Math.abs(i/(n-1)-.5)*1.4)};
 const cand=(x,k)=>{urn(x,.7,k,[[1.5,0],[1.55,.3],[.7,.5],[.4,1.2],[.55,1.35]]);urn(x,2.05*k+.0,k,[[.4,0],[.9,.5],[1.35,1.3],[1.45,1.7]],14);urn(x,3.7*k+.05,k,[[1.9,0],[1.95,.18],[1.7,.32],[.9,.4]]);beads(x,4.2*k,1.5*k,7,.19*k);
  for(const e of[-1,1])leaf(s,2.1*k,.5*k,.25,mix(lo,md,.8),hi,M(x+e*.15,4.35*k,.35,.35,0,-e*1.15));urn(x,4.5*k,k,[[.3,0],[.42,.5],[1.5,2.0],[1.55,2.2]],16);beads(x,6.75*k,2.8*k,13,.15*k);urn(x,6.85*k,k,[[1.2,0],[.5,.5],[.35,.95],[.7,1.05],[.7,1.25],[.35,1.35]]);urn(x,8.2*k,k,[[.35,0],[.95,.5],[1.4,1.2],[1.35,1.6],[1.1,1.85]],14);urn(x,10.05*k,k,[[1.95,0],[2.0,.16],[1.7,.36],[.8,.45]]);urn(x,10.45*k,k,[[.9,0],[.98,.7],[.7,1.3],[.3,1.6],[0,1.7]],10)};
 cand(0,1.12);
 const vol=(cx,cy,r,dir,turn,x1,y1)=>{const q=[[x1,y1,.3],[(x1*1.6+cx)/2.6,Math.max(y1,cy+r)+.3,.32]];for(let i=0;i<=30;i++){const t=i/30,an=turn+dir*t*TAU*1.05,rr=r*(1-.62*t);q.push([cx+Math.cos(an)*rr,cy+Math.sin(an)*rr,.32])}a(s,tube(q,.2,90,8),st(0,.55));a(s,ball(r*.34,14,10),st(),cx,cy,.25)};
 const spots=[],grapes=(x,y,e)=>{for(let i=0;i<14;i++){const r=i<5?0:i<9?1:i<12?2:3,c=[5,4,3,2][r],j=i-[0,5,9,12][r];const p=V(x+(j-(c-1)/2)*.52,y-r*.46,.42+.1*((i*3)%2));a(s,ball(.27,10,8),st(),p.x,p.y,p.z);spots.push(p.clone().add(V(0,0,.2)))}for(const q of[-1,1])leaf(s,1.1,.4,.2,md,hi,M(x+q*.2,y+.2,.35,.4,0,-q*.9))};
 for(const e of[-1,1]){const X=x=>e*x;
  /* a feathered bird stooping to the grapes */
  a(s,blob(1.75,1.05,.62,v=>{v.y+=.25*v.x*-e}).g,st(),X(-5.9),6.1,.2,0,0,e*.42);a(s,blob(.72,.62,.55).g,st(),X(-4.1),5,.3);a(s,tube([[X(-5),5.9,.3],[X(-4.35),5.75,.38],[X(-4.05),5.1,.35]],.52,14,10),st());a(s,cyl(.04,.27,.95,8),st(),X(-3.72),4.35,.38,0,0,e*3.0+(e>0?0:P*2));a(s,ball(.12,8,6),lo,X(-4.02),5.12,.86);
  for(let r=0;r<6;r++)for(let i=0;i<6;i++)leaf(s,.72,.24,.1,md,hi,M(X(-7.35+i*.52),6.95-i*.2-r*.24,.62+.12*Math.sin(r+.5)-.05*Math.abs(r-2.5),.35,0,-e*1.95));
  for(let i=0;i<5;i++)leaf(s,2.3-i*.12,.32,.12,mix(lo,md,.7),hi,M(X(-7.1+.12*i),6.7,.25+.05*i,.2,0,e*(.95-i*.24)));
  for(const q of[-6.4,-5.4]){a(s,tube([[X(q),5.3,.35],[X(q-.1),4.4,.4],[X(q+.15),3.6,.4]],.13,10,6),st());for(const t of[-.35,0,.35])a(s,cyl(.03,.1,.6,5),st(),X(q+.15)+t*.7,3.45,.42,0,0,t*2+P)}
  grapes(X(-3.6),3.55,e);
  /* scrolls */
  vol(X(-7.7),13,1.05,e,P/2*1+(e>0?0:0),X(-1.5),12);vol(X(-3.7),8.6,.8,-e,P/2,X(-1.5),6.6);
  /* a helmeted face growing out of the scroll */
  const fx=-5.2,fy=10.6;a(s,blob(.95,1.05,.5).g,st(),X(fx),fy,.25);a(s,blob(.36,.3,.4).g,st(),X(fx+.72),fy-.75,.28);a(s,blob(.2,.34,.34).g,st(),X(fx+1.02),fy-.02,.32,0,0,e*.25);for(const y of[-.4,-.56])a(s,blob(.2,.08,.28).g,st(),X(fx+.92),fy+y,.36);a(s,blob(.24,.1,.2).g,st(),X(fx+.55),fy+.2,.62);a(s,blob(.3,.07,.2).g,st(),X(fx+.58),fy+.42,.62,0,0,e*.15);a(s,new T.TorusGeometry(.2,.07,6,14),st(),X(fx-.25),fy-.05,.68);
  a(s,blob(1.12,.62,.55).g,st(),X(fx-.05),fy+.82,.25,0,0,-e*.18);leaf(s,1.7,.3,.2,md,hi,M(X(fx+.7),fy+.95,.45,.2,0,-e*1.9));for(let i=0;i<3;i++)leaf(s,1.9-i*.25,.26,.2,md,hi,M(X(fx-.7),fy+.75-i*.2,.4+i*.06,.2,0,e*(1.2+i*.16)));for(let i=0;i<7;i++)a(s,ball(.15,8,6),st(),X(fx-.35+i*.2),fy+.55-.02*i,.72);
  a(s,tube([[X(fx-.2),fy-1,.3],[X(-6.6),9.3,.32],[X(-7.7),9.9,.32],[X(-7.9),11.2,.32],[X(-7.2),12.1,.32]],.19,40,8),st(0,.55));
  urn(X(-9.9),.7,.95,[[1.3,0],[1.35,.3],[.5,.6],[.4,1.3],[.9,1.7],[1.2,2.6],[1.0,3.1]],12);urn(X(-9.9),4,.95,[[1.3,0],[1.35,.2],[.9,.35],[1.05,.9],[.6,1.5],[0,1.7]],9);a(s,ball(.62,14,10),st(),X(-7.9),1.9,.2)}
 put(g,s,matte);const R2=rng(9);while(spots.length<58)spots.push(V((R2()-.5)*2.2,12.2+R2()*1.3,.95));let nx=0;
 return{g,spots,lights:[],tick(s){if(s.f<1)nx=5.4;if(s.f>nx&&s.f<26){nx+=.55;sfx.firework((Math.random()-.5)*18,10+Math.random()*7)}}}}

/* name, line for the end card, dusk palette taken from the photo */
const sky=(fog,top,glow,sun,si,hs,hg,hi,far)=>({fog,top,glow,sun,si,hs,hg,hi,far});
return[
 {name:'The big snowman',make:snowman,sky:sky('#c4213a','#a40e2a','#ee5a66','#fff0ea',1.5,'#ffdfe2','#cf6b7c',1.45,'#7f0a20'),day:0},
 {name:'The ceramic tree',make:ceramic,sky:sky('#8f7264','#4f3f42','#f2b77c','#ffdcb4',1.15,'#e3c6ac','#8b6a58',1.3,'#54403c'),day:1},
 {name:'The purple guard',make:guard,sky:sky('#a987ae','#5d4380','#ffd9a0','#ffe0bd',1.35,'#d9c0ee','#957a94',1.35,'#59407a'),day:2},
 {name:'The drummer',make:drummer,sky:sky('#a4604f','#5c2f34','#ffc98a','#ffdcb0',1.35,'#f0cdb6','#96604f',1.35,'#5f3230'),day:0},
 {name:'The Liberty hen',make:hen,sky:sky('#33416e','#131a3a','#8296cf','#d5def8',1.25,'#9fb2ea','#525c8a',1.45,'#1d2648'),day:1},
 {name:'The owl’s basket',make:owl,sky:sky('#dbe0c8','#a9c2ae','#fff1cf','#fff0d6',1.8,'#eef3e6','#cfc4ac',1.35,'#7f9a80'),day:2},
 {name:'The painted retablo',make:retablo,sky:sky('#324680','#141c48','#f0bd66','#f6dcb4',1.35,'#aebcec','#6a628a',1.4,'#1c2756'),day:0},
 {name:'The Santa mouse',make:mouse,sky:sky('#ecd0c2','#c79ea2','#fff0d6','#ffeeda',1.75,'#fae8ea','#d8b8ae',1.35,'#a97f80'),day:1},
 {name:'Santa’s boot',make:boot,sky:sky('#86ab9d','#38625a','#fde5b2','#ffefcf',1.5,'#d3ebe0','#7c9a8a',1.35,'#31564e'),day:2},
 {name:'The Advent wreath',make:advent,sky:sky('#54427a','#241a46','#f3a888','#f4d2d6',1.0,'#b3a0e0','#6c5684',1.35,'#33265a'),day:0},
 {name:'The carved wall',make:wall,lift:.25,sky:sky('#efc699','#c08d80','#fff2c8','#ffe6bf',1.85,'#f8e4d6','#cfa07c',1.3,'#a9765c'),day:1},
];
};
