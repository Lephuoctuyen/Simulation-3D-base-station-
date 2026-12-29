{
const T=THREE,$=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180;
const stage=$('stage'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Dữ liệu trạm (đơn vị mét, y hướng lên, bắc là -z) ---------- */
const AZ=[85,200,280],H5=29,H4=28,HGPS=6,TILT=['0/6','0/6','0/6'];
const GR={p:['Nguồn DC','#d8352a'],t:['Tiếp địa','#6aa51e'],s:['GPS, đồng bộ','#e07a1f'],f:['Quang','#1f6fe0'],r:['RF, AISG','#8a3fd1']};

/* ---------- Khung vẽ ---------- */
let ren=null;
try{ren=new T.WebGLRenderer({antialias:true});stage.prepend(ren.domElement);ren.domElement.setAttribute('aria-hidden','true')}catch(e){$('wait').textContent='Trình duyệt không vẽ được 3D. Bản đồ dây và bảng đấu nối vẫn xem được.'}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.01,400);
if(ren){ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.95;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap}
function cnv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const skyTex=cnv(16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#5f9fce'],[.36,'#a9cbdd'],[.49,'#dfe7e6'],[.54,'#d5dfe0'],[.62,'#b9bfae'],[1,'#7f8573']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,w,h)});
const sky=new T.Mesh(new T.SphereGeometry(900,32,24),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));scene.add(sky);
scene.fog=new T.Fog('#5b6c62',60,520);
if(ren){const s2=new T.Scene();s2.add(new T.Mesh(sky.geometry,sky.material));const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(s2,0,.1,2000).texture}
const hemi=new T.HemisphereLight('#eef6ff','#8d8a78',.12);scene.add(hemi);
const sun=new T.DirectionalLight('#fff3dc',1.55),SUN=V(.45,.75,.62).normalize();sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const dome=new T.DirectionalLight('#7fb0b6',.55);dome.castShadow=true;dome.shadow.mapSize.set(2048,2048);scene.add(sun,sun.target,dome,dome.target);
const lamps=[new T.PointLight('#ffce8a',2.6,9,1.6),new T.PointLight('#ffb66b',1.1,14,1.5)];scene.add(...lamps);const S={};

const mats={};
const M=(c,r=.6,m=0)=>mats[c+r+m]||(mats[c+r+m]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,metalness:m,envMapIntensity:.8}));
const STEEL=()=>M('#aeb5b9',.45,.6),DARK=()=>M('#2a2d31',.55),GOLD=()=>M('#d3a53a',.3,.9),NICK=()=>M('#c9cdd0',.28,.9),BLK=()=>M('#1b1d20',.6);
const world=new T.Group();scene.add(world);
function mesh(g,m,p,par=world){const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;par.add(o);return o}
const box=(w,h,d,m,p,par)=>mesh(new T.BoxGeometry(w,h,d),m,p,par);
const UP=V(0,1,0);
function rod(a,b,r,m,par=world,n=12){const d=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r,r,d.length(),n),m,null,par);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());return o}

/* ---------- Mặt đất ---------- */
{const noise=(base,vars,n)=>cnv(512,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){x.fillStyle=vars[i%vars.length];const r=1+R()*3;x.fillRect(R()*w,R()*h,r,r)}});
const tex=(t,k)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(k,k);return new T.MeshStandardMaterial({map:t,roughness:1,envMapIntensity:.3})};
const g=mesh(new T.CircleGeometry(800,64),tex(noise('#7d8262',['#70775a','#8b8f70','#676d50','#979a7c'],16000),330));g.rotation.x=-Math.PI/2;g.position.y=-.03;g.castShadow=false;
const y=mesh(new T.PlaneGeometry(15,10),tex(noise('#a8a59b',['#98958b','#bab7ad','#8b887f','#c6c3b9'],20000),6),[2.8,-.012,0]);y.rotation.x=-Math.PI/2;y.castShadow=false;
box(3.2,.3,3.2,M('#b9b8b1',.95),[0,.02,0]);
/* hàng rào */
const mt=cnv(128,128,(x)=>{x.strokeStyle='#8d959a';x.lineWidth=5;x.beginPath();for(let i=-128;i<=128;i+=32){x.moveTo(i,0);x.lineTo(i+128,128);x.moveTo(i+128,0);x.lineTo(i,128)}x.stroke()});mt.wrapS=mt.wrapT=T.RepeatWrapping;
[[-4.7,-5,10.3,-5],[-4.7,-5,-4.7,5],[10.3,-5,10.3,5]].forEach(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1),n=Math.round(L/2.5);for(let i=0;i<=n;i++)rod(V(x1+(x2-x1)*i/n,0,z1+(z2-z1)*i/n),V(x1+(x2-x1)*i/n,2,z1+(z2-z1)*i/n),.03,STEEL(),world,8);
const t=mt.clone();t.needsUpdate=true;t.repeat.set(L*5,9.5);const f=mesh(new T.PlaneGeometry(L,1.9),new T.MeshStandardMaterial({map:t,alphaTest:.35,side:T.DoubleSide,roughness:.6}),[(x1+x2)/2,1,(z1+z2)/2]);if(x1===x2)f.rotation.y=Math.PI/2;f.castShadow=false});
/* cây */
let s=11;const R=()=>(s=(s*48271)%2147483647)/2147483647,leaf=['#4f7038','#5c7d40','#446233'],G=new T.IcosahedronGeometry(1,1);
for(let i=0;i<38;i++){const a=R()*6.283,d=24+R()*70,h=2.2+R()*3.5,x=Math.cos(a)*d,z=Math.sin(a)*d;rod(V(x,-.1,z),V(x,h,z),.13,M('#6b5a44',1),world,6);for(let k=0;k<4;k++){const o=mesh(G,M(leaf[(i+k)%3],1),[x+(R()-.5)*2,h+R()*1.6,z+(R()-.5)*2]);o.scale.setScalar(1.1+R()*.9);o.rotation.set(R()*3,R()*3,0)}}}

/* ---------- Cột giàn 31 m ---------- */
const half=y=>y>22?.4:1.2-(1.2-.4)*y/22;
{const seg=[],add=(a,b,r)=>seg.push([a,b,r]),C=[[1,1],[1,-1],[-1,-1],[-1,1]],pt=(i,y)=>{const h=half(y);return V(C[i%4][0]*h,y,C[i%4][1]*h)};
const ys=[.15];while(ys[ys.length-1]<30.9){const y=ys[ys.length-1];ys.push(Math.min(31,y+(y<22?2.4-y*.05:1)))}
for(let i=0;i<4;i++)for(let k=0;k<ys.length-1;k++){const a=ys[k],b=ys[k+1];add(pt(i,a),pt(i,b),.05);add(pt(i,b),pt(i+1,b),.024);add(pt(i,a),pt(i+1,b),.02);add(pt(i+1,a),pt(i,b),.02)}
add(V(0,31,0),V(0,34,0),.018);[0,1].forEach(i=>add(pt(i,31),pt(i+2,31),.03));
const im=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),STEEL(),seg.length),q=new T.Quaternion(),m=new T.Matrix4();
seg.forEach(([a,b,r],i)=>{const d=b.clone().sub(a),l=d.length();q.setFromUnitVectors(UP,d.divideScalar(l));m.compose(a.clone().add(b).multiplyScalar(.5),q,V(r,l,r));im.setMatrixAt(i,m)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;world.add(im)}
/* thang cáp: trong nhà, ngoài trời, dọc cột */
const YL=2.4,XT=.3;
function ladder(a,b,side){const m=M('#c3c8cb',.45,.6),d=b.clone().sub(a),n=Math.round(d.length()/.3);[-1,1].forEach(k=>rod(a.clone().addScaledVector(side,k*.22),b.clone().addScaledVector(side,k*.22),.014,m,world,6));
const im=new T.InstancedMesh(new T.CylinderGeometry(.008,.008,.44,6),m,n),q=new T.Quaternion().setFromUnitVectors(UP,side),mm=new T.Matrix4();for(let i=0;i<n;i++){mm.compose(a.clone().addScaledVector(d,(i+.5)/n),q,V(1,1,1));im.setMatrixAt(i,mm)}im.castShadow=true;im.frustumCulled=false;world.add(im)}
ladder(V(7.55,YL,0),V(XT,YL,0),V(0,0,1));ladder(V(XT,.6,0),V(XT,30,0),V(0,0,1));
[1.7,3].forEach(x=>rod(V(x,0,-.2),V(x,YL,-.2),.03,STEEL()));

/* ---------- Phòng máy cắt mở ---------- */
const FZ=.45,RX=6,shell=[];
{const wall=M('#e4e3dc',.95),x0=4.2,x1=7.8,z0=-.95,z1=1.65;box(3.6,.16,2.6,M('#a9a8a1',.95),[6,.0,.35]);
const fl=box(3.44,.01,2.5,M('#8f979b',.7),[6,.086,.35]);fl.castShadow=false;
box(3.6,2.75,.08,wall,[6,1.45,z0]);box(.08,2.75,.7,wall,[x0,1.45,z0+.35]);box(.08,2.75,1.4,wall,[x0,1.45,.95]);box(.08,2.15,.5,wall,[x0,1.15,0]);box(.08,.25,.5,wall,[x0,2.7,0]);
const rf=new T.Mesh(new T.BoxGeometry(3.8,.06,.9),wall);rf.position.set(6,2.86,-.5);rf.castShadow=true;world.add(rf)}
const tag=(t,w=512,h=96,bg='#fff',fg='#141414',f=52)=>new T.MeshStandardMaterial({map:cnv(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`700 ${f}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2)}),roughness:.7});
/* rack 19 inch */
{const m=M('#33373b',.5,.3);[-1,1].forEach(a=>[FZ-.012,-.15].forEach(z=>box(.045,1.97,.025,m,[RX+a*.262,1.08,z-.006])));[.1,2.05].forEach(y=>{[FZ-.02,-.15].forEach(z=>box(.6,.05,.04,m,[RX,y,z]));[-1,1].forEach(a=>box(.04,.05,.6,m,[RX+a*.28,y,.15]))})}
/* tủ nguồn */
const CAB={4:5.02,5:6.98};
for(const g of[4,5]){const x=CAB[g];box(.6,1.75,.55,M('#d9dbd8',.6),[x,.965,FZ-.275]);const d=M('#3b4045',.55);box(.5,.3,.012,d,[x,1.55,FZ+.004]);
for(let i=0;i<6;i++){box(.05,.12,.03,M('#e9e9e6',.5),[x-.17+i*.068,1.56,FZ+.022]);box(.016,.035,.02,BLK(),[x-.17+i*.068,1.57,FZ+.044])}
for(let i=0;i<3;i++){box(.5,.16,.012,M('#4a5056',.55),[x,1.28-i*.18,FZ+.004]);for(let k=0;k<3;k++)box(.14,.12,.008,M('#20242a',.6),[x-.165+k*.165,1.28-i*.18,FZ+.013])}
[.62,.32].forEach(y=>{for(let k=0;k<4;k++)box(.115,.22,.01,M('#454a50',.6),[x-.18+k*.12,y,FZ+.005]);});
const p=mesh(new T.PlaneGeometry(.34,.064),tag('TỦ NGUỒN '+g+'G'),[x,1.775,FZ+.002]);p.castShadow=false}
/* ODF truyền dẫn */
box(.3,.4,.12,M('#dcdedb',.6),[7.45,1.75,-.84]);mesh(new T.PlaneGeometry(.24,.05),tag('ODF'),[7.45,1.86,-.777]).castShadow=false;
/* thanh tiếp địa */
const BAR={x:5.4,y:2.2,z:.2};box(.62,.05,.008,M('#c0703a',.35,.85),[BAR.x,BAR.y,BAR.z]);for(let i=0;i<10;i++)rod(V(5.13+i*.06,BAR.y,BAR.z),V(5.13+i*.06,BAR.y,BAR.z+.014),.007,NICK(),world,6);
[-.25,.25].forEach(k=>rod(V(BAR.x+k,BAR.y+.02,BAR.z),V(BAR.x+k,YL,BAR.z),.006,STEEL(),world,6));

/* ---------- Thiết bị trong rack ---------- */
const YB=1.45,YM=1.378,YR=1.56,Y4=1.745,Y5=1.84,kx=.4826/1118*.912,ky=.0445/126;
const bb=(px,py,z=0)=>V(RX+(px-559)*kx,YB+(63-py)*ky,FZ+z/1000),gm=(px,z=0)=>V(RX+(px-559)*kx,YM-.002,FZ+z/1000);
const panel=(y,h,dep,body,draw)=>{const m=M(body,.5,.35),f=new T.MeshStandardMaterial({map:cnv(2048,Math.round(2048*h/.4826),draw),roughness:.55});const o=mesh(new T.BoxGeometry(.4826,h,dep),[m,m,m,m,f,m],[RX,y,FZ-dep/2]);return o};
const ears=(x,w,h)=>{x.fillStyle='#0008';[[22,.25],[22,.75],[w-22,.25],[w-22,.75]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,h*b,13,9,0,0,7);x.fill()})};
{/* BBU: mặt trước là ảnh trong tài liệu */
box(.44,.0437,.5,M('#a9b0b6',.45,.5),[RX,YB,FZ-.255]);
if(ren){const t=new T.TextureLoader().load(window.TRAM_BBU,()=>S.draw&&S.draw());t.encoding=T.sRGBEncoding;t.anisotropy=8;const f=mesh(new T.PlaneGeometry(.44,.0445),new T.MeshStandardMaterial({map:t,roughness:.6,envMapIntensity:.5}),[RX,YB,FZ]);f.castShadow=false}
[-1,1].forEach(k=>box(.0213,.0437,.003,M('#b8bdc2',.4,.5),[RX+k*.2306,YB,FZ-.002]));
const hd=(px)=>{const c=new T.CatmullRomCurve3([bb(px+14,28),bb(px+4,30,16),bb(px,62,19),bb(px+4,94,16),bb(px+12,104)]);mesh(new T.TubeGeometry(c,24,.0026,8),NICK())};hd(20);hd(120);
[[178],[203]].forEach(([px])=>box(.0085,.021,.013,M('#d4d8db',.6),bb(px,72,6.5).toArray()));
box(.031,.0009,.02,STEEL(),bb(948,57,1).toArray())}
panel(YM,.0437,.2,'#1d2024',(x,w,h)=>{x.fillStyle='#1b1d21';x.fillRect(0,0,w,h);ears(x,w,h);const X=px=>w/2+(px-559)*kx/.4826*w;x.fillStyle='#d9dcde';x.fillRect(X(648),h*.07,X(922)-X(648),h*.86);x.fillStyle='#22262b';x.font='700 19px Arial';x.textAlign='center';[['RJ45',693],['RF IN',755],['RF OUT',808],['DC IN',850],['GND',888]].forEach(([t,p])=>x.fillText(t,X(p),h*.27));x.fillStyle='#0c0d0f';[668,694].forEach(p=>x.fillRect(X(p),h*.38,X(24)-X(0),h*.33));x.fillStyle='#8d939a';x.font='700 26px Arial';x.fillText('MODULE BẢO VỆ GPS',X(330),h*.58)});
panel(YR,.0437,.3,'#4b5157',(x,w,h)=>{x.fillStyle='#525960';x.fillRect(0,0,w,h);ears(x,w,h);x.fillStyle='#e8eaeb';x.font='700 30px Arial';x.fillText('SITE ROUTER',90,h*.6);for(let i=0;i<12;i++){x.fillStyle='#14161a';x.fillRect(560+i*88,h*.2,72,h*.26);x.fillRect(560+i*88,h*.56,72,h*.26);x.fillStyle=i%3?'#4bd06a':'#e9b72c';x.fillRect(562+i*88,h*.49,8,6)}x.fillStyle='#14161a';x.fillRect(1680,h*.22,200,h*.55)});
const srt=i=>V(RX-.2413+(596+i*88)/2048*.4826,YR+.0065,FZ);
/* DCDU: vị trí Load theo ảnh tài liệu */
const L4=[-131,-97,-70,-43,-15,13,40],L5=[-116,-89,-68,-48,-27,-7,13];
function dcdu(y,L,n){panel(y,.0437,.28,'#2b3036',(x,w,h)=>{const X=mm=>w/2+mm/482.6*w;x.fillStyle=n===4?'#2f3a42':'#17191c';x.fillRect(0,0,w,h);ears(x,w,h);x.fillStyle='#fff';x.font='700 24px Arial';x.textAlign='center';L.forEach((a,i)=>x.fillText(i+1,X(a),h*.17));x.font='700 21px Arial';x.fillText('DCDU '+n+'G',X(n===4?165:-175),h*.24);if(n===4){x.fillStyle='#e8eaeb';x.fillRect(X(170),h*.42,46,46);x.fillStyle='#3aa35a';x.fillRect(X(186),h*.42,90,44)}else{x.fillStyle='#e8eaeb';x.fillRect(X(-205),h*.4,120,34);x.font='700 18px Arial';x.fillText('-48V',X(196),h*.34);x.fillText('RTN',X(218),h*.34)}});
L.forEach((a,i)=>{const w=i?.0185:.026;box(w,.026,.02,M('#15171a',.5),[RX+a/1000,y-.004,FZ+.01]);box(w*.8,.009,.012,M(i?'#6d747b':'#9aa1a7',.5),[RX+a/1000,y-.0125,FZ+.022]);const l=mesh(new T.SphereGeometry(.0013,8,6),new T.MeshBasicMaterial({color:'#38e06a'}),[RX+a/1000+w*.32,y+.012,FZ+.0005]);l.castShadow=false})
for(let i=0;i<3;i++)box(.025,.036,.006,M('#1f2429',.55),[RX+(n===4?67+i*27:45+i*30)/1000,y,FZ+.003])}
dcdu(Y4,L4,4);dcdu(Y5,L5,5);
const IN4=[-203,-190],IN5=[196,218];
box(.045,.04,.03,M('#22272c',.5),[RX-.196,Y4,FZ+.015]);box(.05,.04,.03,M('#22272c',.5),[RX+.207,Y5,FZ+.015]);
const load=(y,L,i)=>V(RX+L[i-1]/1000,y+.004,FZ+.02);

/* ---------- Khung sector ---------- */
const DP=1.5,sec=AZ.map((a,i)=>{const g=new T.Group();g.rotation.y=Math.PI-rad(a);world.add(g);g.updateMatrixWorld(true);
const s=STEEL();[26.45,28.3].forEach(y=>{rod(V(-.85,y,DP-.08),V(.85,y,DP-.08),.035,s,g);[-.32,.32].forEach(x=>rod(V(x,y,.3),V(x,y,DP-.08),.028,s,g));rod(V(0,y+.02,.3),V(0,y+.02,DP-.11),.012,s,g)});[-.32,.32].forEach(x=>rod(V(x,26.45,.4),V(x,28.3,DP-.1),.02,s,g));
rod(V(.65,26.3,DP),V(.65,29.62,DP),.038,s,g,20);rod(V(-.65,25.45,DP),V(-.65,29.45,DP),.03,s,g,20);
[[.65,.038],[-.65,.03]].forEach(([x,r])=>[26.45,28.3].forEach(y=>{box(.13,.09,.012,s,[x,y,DP+r+.004],g);[-1,1].forEach(k=>rod(V(x+k*.052,y,DP-.14),V(x+k*.052,y,DP+r+.03),.006,s,g,6))}));
box(.26,.045,.007,M('#c0703a',.35,.85),[.16,26.33,DP-.04],g);
const L=(x,y,z)=>g.localToWorld(V(x,y,z)),D=(x,y,z)=>V(x,y,z).transformDirection(g.matrixWorld);
return{g,L,D,a:(x,y,z)=>L(.65+x/1000,H5-.34+z/1000,DP+.2975-y/1000),n:(x,y,z)=>L(-.65+x/1000,H4-1.289+z/1000,DP+.15-y/1000),r:(x,y,z)=>L(-.65+x/1000,25.72+z/1000,DP+.243-y/1000)}});
const details=[],doors=[];
/* GPS theo bản vẽ hãng: vòm, đế gân, 4 vít tiếp địa, đầu N, giá chữ L và đai chữ U */
const GP=V(3.72,0,-.62),GA=V(GP.x+.13,HGPS,GP.z);
{rod(V(GP.x,0,GP.z),V(GP.x,HGPS+.12,GP.z),.024,STEEL(),world,16);const g=new T.Group();g.position.copy(GA);world.add(g);
const w=M('#f3f3ef',.45),pr=[[0,.115],[.012,.112],[.026,.095],[.038,.062],[.045,.03],[.046,.024]].map(a=>new T.Vector2(...a));mesh(new T.LatheGeometry(pr.reverse(),32),w,[0,0,0],g);
mesh(new T.CylinderGeometry(.049,.049,.02,36),M('#3a3e42',.6),[0,.014,0],g);for(let i=0;i<36;i++){const a=i/36*6.283;box(.003,.02,.004,M('#2a2d30',.6),[Math.cos(a)*.0495,.014,Math.sin(a)*.0495],g).rotation.y=-a}
mesh(new T.CylinderGeometry(.043,.043,.004,32),STEEL(),[0,.002,0],g);
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>mesh(new T.CylinderGeometry(.004,.004,.006,6),NICK(),[a*.024,-.004,b*.024],g));
mesh(new T.CylinderGeometry(.008,.008,.03,20),NICK(),[0,-.015,0],g);
box(.09,.003,.07,STEEL(),[-.05,-.0015,0],g);box(.003,.085,.07,STEEL(),[-.096,.04,0],g);
[-1,1].forEach(k=>rod(V(-.17,.045,k*.03),V(-.085,.045,k*.03),.004,NICK(),g,8));const u=mesh(new T.TorusGeometry(.03,.004,8,16,Math.PI),NICK(),[-.13-.0,.045,0],g);u.rotation.set(Math.PI/2,0,Math.PI/2);u.position.x=-.155}

/* ---------- Đầu nối: gốc tại mặt cổng, +y cắm vào, dây ra ở -y, đơn vị mm ---------- */
const cy=(g,r,h,y,m,n=24,r2=r)=>{const o=mesh(new T.CylinderGeometry(r2,r,h,n),m,[0,y,0],g);return o};
const CON={
sma:g=>{cy(g,4.6,8,-4,GOLD(),6);cy(g,3.9,2,-9,GOLD());cy(g,2.6,9,-14,GOLD());cy(g,2.3,12,-23,BLK());return 28},
n:g=>{cy(g,10.2,16,-8,NICK(),32);for(let i=0;i<5;i++)cy(g,10.6,1,-3-i*2.6,NICK(),40);cy(g,8,12,-22,NICK(),6);cy(g,6,26,-40,BLK());return 52},
ntape:g=>{cy(g,10.5,34,-17,BLK());for(let i=0;i<6;i++)cy(g,11.3,3,-3-i*5.6,M('#121315',.8));cy(g,8,26,-46,BLK(),24,10.5);return 58},
rf:g=>{cy(g,13.6,15,-7.5,NICK(),6);cy(g,14.4,3,-13,NICK(),40);cy(g,10,14,-22,NICK());cy(g,9.2,42,-49,BLK(),24,10.4);return 70},
aisg:g=>{cy(g,10.4,14,-7,NICK(),32);for(let i=0;i<4;i++)cy(g,10.9,1.2,-3-i*3,NICK(),40);cy(g,9,26,-27,BLK());cy(g,5,16,-47,BLK(),20,7.5);return 54},
lc10:g=>sfp(g,'#24272b'),lc25:g=>{const b=box(18.4,8.6,16,M('#b9bec2',.35,.8),[0,-8,0],g);b.position.y=-6;box(12,2,26,M('#d7dadc',.5),[0,-22,5.4],g);const s=new T.Group();s.position.y=-14;g.add(s);return sfp(s,'#7d8287')+14},
lcout:g=>{box(30,3,30,DARK(),[0,-1.5,0],g);cy(g,11.5,34,-19,BLK());cy(g,12.6,8,-14,DARK(),12);cy(g,5,26,-48,BLK(),20,9);return 60},
lcin:g=>{lc(g,0);return 32},
usba:g=>{box(12,8,4.5,NICK(),[0,-3,0],g);box(16,26,8,M('#c9cccf',.6),[0,-19,0],g);cy(g,3.4,12,-38,M('#c9cccf',.6));return 43},
usbb:g=>{box(8.4,6,7.8,NICK(),[0,-2,0],g);box(11.5,24,10.5,M('#c9cccf',.6),[0,-17,0],g);cy(g,3.4,12,-34,M('#c9cccf',.6));return 39},
lug:g=>{const r=mesh(new T.TorusGeometry(4,1.6,6,20),NICK(),[0,0,1],g);r.scale.z=.45;const s=cy(g,2.6,4,0,NICK(),6);s.rotation.x=Math.PI/2;s.position.z=3;box(4.4,7,1.2,NICK(),[0,-7,1],g);cy(g,3.1,13,-15,M('#f0c419',.6));return 21},
biglug:g=>{const s=cy(g,5,6,0,NICK(),6);s.rotation.x=Math.PI/2;s.position.z=4;box(12,14,2.4,NICK(),[0,-4,1.4],g);cy(g,5.5,20,-19,BLK());return 28},
cb:g=>{box(15,20,13,BLK(),[0,-10,0],g);box(11,6,10,M('#4b5157',.6),[0,-21,0],g);return 24},
term:g=>{cy(g,1.8,9,-3,NICK());cy(g,2.6,7,-9,M('#e6e7e8',.6));return 12},
dcr:g=>{cy(g,15.5,24,-12,NICK(),36);for(let i=0;i<5;i++)cy(g,16.2,1.6,-4-i*4,NICK(),40);cy(g,12,14,-31,NICK(),6);cy(g,8,20,-47,BLK(),24,10.5);return 57},
gland:g=>{cy(g,8.6,24,-8,BLK());cy(g,9.6,5,-4,DARK());return 20},none:()=>0};
function lc(g,y){[-3.2,3.2].forEach(x=>{box(4.6,13,4.8,M('#1f6fd6',.45),[x,y-6,0],g);box(3,8,1,M('#1f6fd6',.45),[x,y-9,3],g);cy(g,1.7,14,y-19,M('#f4f4f2',.6)).position.x=x});box(11,3,6,M('#1f6fd6',.45),[0,y-11,0],g);cy(g,2.6,8,y-28,M('#26292c',.6))}
function sfp(g,c){box(13.6,14,8.6,NICK(),[0,-5,0],g);box(12,7,1.6,M(c,.5),[0,-13,4.6],g);lc(g,-11);return 43}
/* mm nhóm -> mét; into: hướng cắm, face: pháp tuyến phía "lưng" (trục z của đầu nối) */
function plug(kind,p,into,face,par){const g=new T.Group(),len=CON[kind](g);const y=into.clone().normalize(),z=(face||(Math.abs(y.y)>.9?V(0,0,1):V(0,1,0))).clone();z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);
g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));g.position.copy(p);g.scale.setScalar(.001);par.add(g);return p.clone().addScaledVector(y,-len/1000)}

/* ---------- Ống dây: bo góc, dày tối thiểu theo điểm ảnh khi nhìn xa ---------- */
const uPx={value:.001};
function round(P,r){const o=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],ab=a.clone().sub(b),cb=c.clone().sub(b),la=ab.length(),lc=cb.length();if(la<1e-4||lc<1e-4)continue;const k=Math.min(r,la*.49,lc*.49),s=b.clone().addScaledVector(ab,k/la),e=b.clone().addScaledVector(cb,k/lc);for(let j=0;j<=7;j++){const t=j/7;o.push(s.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(b,2*t*(1-t)).addScaledVector(e,t*t))}}o.push(P[P.length-1]);return o}
function tube(P,r,m){const n=P.length,k=8,pos=[],nor=[],idx=[];let N=null,pt=null;for(let i=0;i<n;i++){const t=P[Math.min(n-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize();if(!N){N=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0)}else{const q=new T.Quaternion().setFromUnitVectors(pt,t);N.applyQuaternion(q)}N.addScaledVector(t,-N.dot(t)).normalize();const B=t.clone().cross(N);pt=t;
for(let j=0;j<k;j++){const a=j/k*6.2832,v=N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a));nor.push(v.x,v.y,v.z);pos.push(P[i].x+v.x*r,P[i].y+v.y*r,P[i].z+v.z*r)}if(i)for(let j=0;j<k;j++){const a=(i-1)*k+j,b=(i-1)*k+(j+1)%k,c=i*k+j,d=i*k+(j+1)%k;idx.push(a,b,c,b,d,c)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;return o}
function wireMat(c,r){const m=new T.MeshStandardMaterial({color:c,roughness:.55,envMapIntensity:.6});m.userData.w={value:1};m.toneMapped=false;m.onBeforeCompile=s=>{s.uniforms.uPx=uPx;s.uniforms.uW=m.userData.w;s.uniforms.uR={value:r};s.vertexShader='uniform float uPx,uW,uR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat dd=-(modelViewMatrix*vec4(position,1.)).z;transformed+=normal*max(0.,dd*uPx*uW-uR);')};return m}
const lin=c=>new T.Color(c).convertSRGBToLinear();

/* ---------- Danh sách dây ---------- */
const W=[];const DOC='Theo tài liệu và bảng bạn gửi',GUESS='Có phần phỏng đoán',ADD='Bổ sung theo thông lệ';
/* e: đầu dây {k loại đầu nối, p điểm, i hướng cắm, f mặt, n tên cổng, c tên đầu nối, v hướng nhìn, R tầm nhìn}; via: các điểm đi dây */
const add=(o)=>{o.runs=o.runs||[[o.a,o.via,o.b,o.r,o.col]];W.push(o)};
const F=V(0,0,-1),U=V(0,1,0),Dn=V(0,-1,0),VF=V(.35,.35,1),lane=i=>-.17+.0262*i;
const e=(k,p,i,n,c,o={})=>({k,p,i,n,c,...o});
/* từ mặt rack lên thang, ra cột, lên cao độ h, ra giá sector s */
const climb=(s,ln,x,z,h,off)=>[V(x,YL+.03,z),V(x-.02,YL+.03,lane(ln)),V(XT+.03,YL+.03,lane(ln)),V(XT+.03,h,lane(ln)),sec[s].L(off,h,.5),sec[s].L(off,h,DP-.08)];
const ORDER=[2,3,4];
const RTN='#17191c',NEG='#2456b8',YG='#a3bf2b';
for(const g of[4,5]){const x=CAB[g],y=g===4?Y4:Y5,IN=g===4?IN4:IN5,k=g===4?1:-1,bx=x+k*.17;const mk=(j)=>{const p=V(bx-k*.012+j*k*.024,1.62,FZ+.03),q=V(RX+IN[g===4?j:1-j]/1000,y,FZ+.03);return[e('biglug',p,Dn,'',''),[p.clone().add(V(0,.07,.0)),V(p.x,1.9-j*.03,FZ+.06),V(RX-k*(.33-j*.02),1.9-j*.03,FZ+.07),V(RX-k*(.31-j*.02),y,FZ+.1)],e('biglug',q,V(k,0,0),'','',{f:V(0,0,1)}),.0055,j?RTN:NEG]};
add({id:g===4?'P1':'P2',g:'p',name:`Tủ nguồn ${g}G cấp Smart DCDU ${g}G`,from:`Tủ nguồn ${g}G, CB ≥ 100 A`,to:`Smart DCDU ${g}G, cực vào -48V và RTN`,wire:'Cáp DC hai sợi, qua CB từ 100 A',ca:'Đầu cốt, bắt vào CB',cb:'Đầu cốt, bắt vít cực vào',sam:'dcpair',src:DOC,note:'Đóng CB sau cùng, khi đã đo đúng cực. Kiểu đầu cốt và màu lõi là phỏng đoán.',runs:[mk(0),mk(1)],va:VF,vb:VF,Ra:.5,Rb:.35})}
for(let i=0;i<3;i++){const p=load(Y5,L5,i+2),q=sec[i].a(140,86,30);
add({id:'P3.'+(i+1),g:'p',name:`DCDU 5G cấp AAU sector ${i+1}`,from:`Smart DCDU 5G, Load ${i+2}`,to:`AAU ${i+1}, giắc tròn 2 chân ở đáy`,wire:'Cáp DC 2 lõi ngoài trời, Smart CB 63 A',ca:'Giắc cắm CB hai cực',cb:'Giắc tròn kim loại 2 chân',sam:'dcaau',src:DOC,note:'Giắc tròn thấy trong ảnh AAU của bạn. Tên thương mại của giắc cần tra tài liệu.',
a:e('cb',p,F),via:[p.clone().add(V(0,.0,.05)),V(p.x,1.96+i*.012,FZ+.07),V(5.66-i*.012,1.98+i*.012,FZ+.07),...climb(i,i,5.66-i*.012,FZ+.07,28.36,-.04+i*.0),sec[i].L(.7,28.36,DP-.08),sec[i].L(.79,28.42,DP+.1),sec[i].L(.79,28.5,DP+.2115)],b:e('dcr',q,U,'','',{f:sec[i].D(0,0,1)}),r:.0065,col:'#202327',va:VF,Ra:.3,vb:sec[i].D(.35,-.75,-.55),Rb:.55})}
for(let i=0;i<3;i++){const p=load(Y4,L4,i+2),S=sec[i],q=S.r(157,82,14);
add({id:'P4.'+(i+1),g:'p',name:`DCDU 4G cấp RRU sector ${i+1}`,from:`Smart DCDU 4G, Load ${i+2}`,to:`RRU ${i+1}, giắc DC trong khoang đấu nối`,wire:'Cáp DC 2 lõi ngoài trời, Smart CB 63 A',ca:'Giắc cắm CB hai cực',cb:'Giắc đen 2 cực (+, -), dây qua đệm cao su',sam:'dcrru',src:DOC,note:'Mở khoang bên hông RRU mới thấy giắc này.',door:1,
a:e('cb',p,F),via:[p.clone().add(V(0,0,.05)),V(p.x,1.79,FZ+.08),V(5.61-i*.012,1.79+i*.012,FZ+.08),...climb(i,i+3,5.61-i*.012,FZ+.08,26.52,.0),S.L(-.41,26.52,DP-.09),S.L(-.41,25.52,DP-.02),S.L(-.493,25.52,DP+.161)],b:e('gland',q,U),r:.006,col:'#202327',va:VF,Ra:.3,vb:S.D(.9,-.25,.35),Rb:.6})}
{const p=load(Y4,L4,5),q=bb(203,100,7),q2=bb(178,100,7),R=5.7;const path=(d,q)=>[p.clone().add(V(d,0,.05)),V(p.x+d,1.7,FZ+.075),V(R+d,1.69,FZ+.075),V(R+d,1.405,FZ+.065),V(q.x-.01,1.405,FZ+.05),V(q.x,1.415,FZ+.012)];
add({id:'P5',g:'p',name:'DCDU 4G cấp nguồn BBU',from:'Smart DCDU 4G, Load 5',to:'Card nguồn BBU, cọc RTN và -48V',wire:'Cáp 3 lõi: RTN đen, -48V trắng, G1 xanh-vàng',ca:'Giắc cắm CB hai cực',cb:'Lõi trần/đầu kim vào cọc bấm',sam:'dcbbu',src:DOC,note:'Màu lõi theo ảnh trong tài liệu: RTN đen, -48V trắng. Đo cực trước khi cắm.',
runs:[[e('cb',p,F),path(-.004,q2),e('term',q2,U),.0028,RTN],[e('none',p.clone().add(V(0,0,.024)),F),path(.004,q),e('term',q,U),.0028,'#f2f2ee']],va:VF,vb:V(-.3,.25,1),Ra:.3,Rb:.22});
const g1=bb(243,40,3),b1=V(5.55,BAR.y,BAR.z+.012);
add({id:'G1',g:'t',name:'Tiếp địa card nguồn BBU',from:'Card nguồn BBU, vít GND_PW',to:'Thanh tiếp địa',wire:'Lõi xanh-vàng, đi chung cáp 3 lõi với P5',ca:'Đầu cốt tròn, vỏ vàng',cb:'Đầu cốt tròn',sam:'gnd',src:DOC,note:'Bảng ghi "xuống đất". Điểm bắt cuối trên thanh tiếp địa là phỏng đoán.',
a:e('lug',g1,U,'','',{f:V(0,0,1)}),via:[bb(243,100,10),V(5.88,1.41,FZ+.055),V(5.692,1.41,FZ+.058),V(5.692,2.1,FZ+.05),V(5.55,2.1,FZ-.1)],b:e('lug',b1,U,'','',{f:V(0,0,1)}),r:.0028,col:YG,va:V(.2,.3,1),vb:V(.2,-.1,1),Ra:.2,Rb:.35});
const g2=bb(510,31,2),b2=V(5.43,BAR.y,BAR.z+.012);
add({id:'G2',g:'t',name:'Tiếp địa thân máy BBU',from:'Thân BBU, vít GND_BBU',to:'Thanh tiếp địa dưới thang cáp',wire:'Cáp tiếp đất, đầu cốt M4',ca:'Đầu cốt tròn M4',cb:'Đầu cốt tròn',sam:'gnd',src:DOC,note:'Đây là đường độc lập với G1. Đấu trước khi cấp nguồn.',
a:e('lug',g2,U,'','',{f:V(0,0,1)}),via:[bb(512,95,14),V(5.95,1.412,FZ+.04),V(5.682,1.412,FZ+.045),V(5.682,2.07,FZ+.04),V(5.43,2.07,FZ-.12)],b:e('lug',b2,U,'','',{f:V(0,0,1)}),r:.0035,col:YG,va:V(.2,.35,1),vb:V(.2,-.1,1),Ra:.2,Rb:.35})}
/* đồng bộ */
{const p=V(GA.x,HGPS-.03,GA.z),q=gm(755,1);
add({id:'S1',g:'s',name:'Anten GPS về module bảo vệ',from:'Anten GPS, đầu N dưới đáy',to:'Module bảo vệ GPS, RF IN',wire:'Feeder 1/4 inch',ca:'Đầu N, quấn băng chống nước kín cả cổ nối',cb:'Đầu N',sam:'feeder',src:DOC,note:'Bản vẽ của anten yêu cầu băng chống nước phủ kín giữa đầu nối và anten.',
a:e('ntape',p,U),via:[V(GA.x,HGPS-.2,GA.z),V(GP.x+.035,HGPS-.4,GP.z+.02),V(GP.x+.035,YL+.05,GP.z+.02),V(GP.x+.2,YL+.03,lane(13)),V(5.64,YL+.03,lane(13)),V(5.66,YL-.05,FZ+.05),V(5.66,1.335,FZ+.05),V(q.x-.02,1.335,FZ+.075),V(q.x,q.y,FZ+.09)],b:e('n',q,F),r:.0045,col:'#17191b',va:V(.6,-.35,.8),vb:V(.25,.2,1),Ra:.5,Rb:.25});
const a2=gm(808,1),b2=bb(832,80,1);
add({id:'S2',g:'s',name:'Module GPS vào card dưới',from:'Module bảo vệ GPS, RF OUT',to:'BBU card dưới, SMA bên phải',wire:'SMA–SMA, 1 m',ca:'SMA đực',cb:'SMA đực',sam:'sma',src:DOC,note:'Dây dài 1 m nên phải cuộn gọn phần thừa. Mô hình vẽ đoạn ngắn hơn để dễ nhìn.',
a:e('sma',a2,F),via:[a2.clone().add(V(.0,0,.045)),a2.clone().add(V(.03,-.03,.06)),a2.clone().add(V(.055,.02,.06)),b2.clone().add(V(.02,-.02,.05)),b2.clone().add(V(0,0,.04))],b:e('sma',b2,F),r:.0013,col:'#c08a5c',va:V(.3,.2,1),vb:V(.3,.25,1),Ra:.22,Rb:.18});
const a3=bb(805,80,1),b3=bb(1005,31,1);
add({id:'S3',g:'s',name:'Đồng bộ từ card dưới lên card trên',from:'BBU card dưới, SMA ngoài cùng trái',to:'BBU card trên, SMA ngoài cùng phải',wire:'SMA–SMA, 0,15 m',ca:'SMA đực',cb:'SMA đực',sam:'sma15',src:DOC,note:'Thiếu dây này card trên (4G) không nhận đồng bộ qua đường này.',
a:e('sma',a3,F),via:[a3.clone().add(V(0,0,.036)),a3.clone().add(V(.015,.004,.05)),b3.clone().add(V(-.018,-.006,.052)),b3.clone().add(V(0,0,.036))],b:e('sma',b3,F),r:.0013,col:'#c08a5c',va:V(.2,.35,1),vb:V(.2,.35,1),Ra:.2,Rb:.2});
const a4=bb(432,62,1),b4=gm(850,1);
add({id:'S4',g:'s',name:'BBU cấp nguồn module GPS',from:'BBU, cổng USB',to:'Module bảo vệ GPS, cổng ghi DC IN',wire:'USB A–B',ca:'USB-A',cb:'USB-B',sam:'usb',src:DOC,note:'Cáp này cấp nguồn cho module, không phải để truyền dữ liệu.',
a:e('usba',a4,F),via:[a4.clone().add(V(0,0,.055)),a4.clone().add(V(.02,-.05,.075)),V(b4.x-.04,YM-.035,FZ+.075),b4.clone().add(V(0,-.015,.07)),b4.clone().add(V(0,0,.05))],b:e('usbb',b4,F),r:.0021,col:'#c3c7ca',va:V(-.2,.3,1),vb:V(.3,.2,1),Ra:.25,Rb:.2})}
/* quang */
const LOW=[1004,948,893],UPP=[902,870,838];
for(let i=0;i<3;i++){const p=bb(LOW[i],81,1),S=sec[i],q=S.a(-37,86,48);
add({id:'F'+(i+1),g:'f',name:`Quang AAU cell ${i+1} (5G)`,from:`BBU card dưới, cổng ${i+1}`,to:`AAU ${i+1}, cổng OPT0`,wire:'Quang LC đôi, SFP28 25G',ca:'Bộ chuyển QSFP28 sang SFP28, module SFP28 25G, LC đôi',cb:'LC đôi trong vỏ chống nước, module SFP28 25G',sam:'f25',src:DOC,note:'Trong ảnh AAU, chữ dưới nắp bị mờ. OPT0 đặt ở nắp sát tấm đèn, cần xác nhận.',
a:e('lc25',p,F),via:[p.clone().add(V(0,0,.075)),p.clone().add(V(0,-.028-.002*i,.095)),V(5.67-i*.007,1.4+i*.004,FZ+.095),...climb(i,i+6,5.67-i*.007,FZ+.095,28.36,.035),S.L(.6,28.36,DP-.08),S.L(.613,28.42,DP+.1),S.L(.613,28.5,DP+.2115)],b:e('lcout',q,U,'','',{f:S.D(0,0,1)}),r:.0022,col:'#e6b800',va:V(.3,.4,1),Ra:.2,vb:S.D(-.3,-.75,-.55),Rb:.5})}
for(let i=0;i<3;i++){const p=bb(UPP[i]+8,31,1),S=sec[i],dir=S.D(-.55,.83,0),q=S.r(160,46,104);
add({id:'F'+(i+4),g:'f',name:`Quang RRU cell ${i+1} (4G)`,from:`BBU card trên, cổng ${i+1}`,to:`RRU ${i+1}, cổng OP1`,wire:'Quang LC đôi, SFP 10G',ca:'Module SFP 10G, LC đôi',cb:'Module SFP 10G, LC đôi',sam:'f10',src:DOC,note:'RRU trong ảnh là Comba nên cắm OP1. Nếu là Zillnk thì cắm SFP0.',door:1,
a:e('lc10',p,F),via:[p.clone().add(V(0,0,.06)),p.clone().add(V(-.004,-.05-.002*i,.105)),V(5.648-i*.007,1.408+i*.004,FZ+.105),...climb(i,i+9,5.648-i*.007,FZ+.105,26.52,.035),S.L(-.36,26.52,DP-.06),S.L(-.36,25.5,DP),S.L(-.494,25.5,DP+.19),S.r(156,46,8),S.r(164,46,40)],b:e('lcin',q,dir,'','',{f:S.D(.83,.55,0)}),r:.002,col:'#e6b800',va:V(.3,.5,1),Ra:.2,vb:S.D(1,-.12,.3),Rb:.5})}
{const p=bb(942,31,1),q=srt(9);add({id:'F7',g:'f',name:'BBU ra Site Router',from:'BBU card trên, cổng TĐ (ngoài cùng bên phải)',to:'Site Router, cổng 10GE',wire:'Dây nhảy quang LC đôi, 10GE',ca:'Module SFP 10G, LC đôi',cb:'Module SFP 10G, LC đôi',sam:'f10',src:DOC,note:'Cổng cụ thể trên router tùy cấu hình trạm.',
a:e('lc10',p,F),via:[p.clone().add(V(0,0,.06)),p.clone().add(V(.03,.03,.085)),q.clone().add(V(.03,-.04,.085)),q.clone().add(V(0,0,.06))],b:e('lc10',q,F),r:.0016,col:'#e6b800',va:V(.3,.4,1),Ra:.2,vb:V(.3,.3,1),Rb:.22});
const a=srt(11),o=V(7.45,1.95,-.82);add({id:'F8',g:'f',name:'Site Router ra mạng truyền dẫn',from:'Site Router, cổng uplink',to:'ODF, ra mạng truyền dẫn',wire:'Quang',ca:'LC đôi',cb:'Đầu quang tại ODF',sam:'f10',src:GUESS,note:'Dây này thấy trong ảnh hiện trường, trích đoạn không vẽ. ODF và đường đi là phỏng đoán.',
a:e('lc10',a,F),via:[a.clone().add(V(0,0,.06)),V(6.31,YR,FZ+.09),V(6.33,YL+.03,FZ),V(6.36,YL+.03,.1),V(7.45,YL+.03,.05),V(7.45,YL,-.82)],b:e('none',o,Dn),r:.002,col:'#e6b800',va:V(.4,.3,1),Ra:.22,vb:V(-.2,.1,1),Rb:1})}
/* RF, AISG */
for(let i=0;i<3;i++){const S=sec[i],PX=[-115,-55,55,115],CX=[-66,-26,54,98];
add({id:'R1.'+(i+1),g:'r',name:`Jumper RRU ra anten sector ${i+1}`,from:`RRU ${i+1}, ANT1 đến ANT4`,to:`Anten 4G 700 sector ${i+1}, 4 cổng dưới đáy`,wire:'4 jumper RF 1/2 inch',ca:'Đầu RF 4.3-10 (phỏng đoán)',cb:'Đầu RF 4.3-10 (phỏng đoán)',sam:'jumper',src:GUESS,note:'Tài liệu chỉ ghi "Jumper". Số sợi, loại đầu và thứ tự cổng cần đối chiếu thiết bị.',
runs:[0,1,2,3].map(k=>{const a=S.r(CX[k],136,-24),b=S.n(PX[k],-68,-22),x=-.94-.035*(3-k),yb=25.53-.03*(3-k),z=DP+.107;return[e('rf',a,U),[S.L(-.65+CX[k]/1000,yb,z),S.L(x,yb,z+.02),S.L(x,26.5-.035*(3-k)+.0,DP+.2),S.L(-.65+PX[k]/1000,26.5-.035*(3-k),DP+.218)],e('rf',b,U),.0068,'#17191b']}),va:S.D(-.35,-.75,.6),Ra:.62,vb:S.D(-.4,-.7,.65),Rb:.75});
const a=S.r(-124,82,-14),b=S.n(-17.5,-22,-12);add({id:'R2.'+(i+1),g:'r',name:`AISG chỉnh tilt điện sector ${i+1}`,from:`RRU ${i+1}, cổng điều khiển RET`,to:`Anten 4G 700 sector ${i+1}, AISG IN`,wire:'Cáp AISG 8 chân',ca:'Đầu tròn AISG 8 chân',cb:'Đầu tròn AISG 8 chân',sam:'aisg',src:DOC,note:'Dùng để chỉnh tilt điện từ xa (sơ đồ ghi 4°).',
a:e('aisg',a,U),via:[S.L(-.774,25.58,DP+.161),S.L(-.885,25.58,DP+.161),S.L(-.885,26.42,DP+.17),S.L(-.6675,26.52,DP+.172)],b:e('aisg',b,U),r:.0042,col:'#24282c',va:S.D(-.45,-.6,.6),Ra:.45,vb:S.D(.1,-.75,.65),Rb:.45})}
/* tiếp địa bổ sung */
for(let i=0;i<3;i++){const S=sec[i],bar=x=>S.L(x,26.33,DP-.034),f=S.D(0,0,1);
add({id:'T1.'+(i+1),g:'t',name:`Tiếp địa AAU sector ${i+1}`,from:`AAU ${i+1}, vít tiếp địa bên hông`,to:'Thanh tiếp địa trên cột',wire:'Cáp tiếp đất xanh-vàng',ca:'Đầu cốt tròn',cb:'Đầu cốt tròn',sam:'gnd',src:ADD,note:'Hai vít bên hông AAU thấy trong ảnh của bạn.',a:e('lug',S.a(204,86,112),U,'','',{f:S.D(1,0,0)}),via:[S.L(.856,28.62,DP+.2115),S.L(.72,28.42,DP+.05),S.L(.71,26.55,DP),S.L(.6,26.2,DP-.03),S.L(.24,26.2,DP-.034)],b:e('lug',bar(.24),U,'','',{f}),r:.004,col:YG,va:S.D(1,-.1,-.3),vb:S.D(.4,-.2,1),Ra:.5,Rb:.5});
add({id:'T2.'+(i+1),g:'t',name:`Tiếp địa RRU sector ${i+1}`,from:`RRU ${i+1}, tai tiếp địa dưới đáy`,to:'Thanh tiếp địa trên cột',wire:'Cáp tiếp đất xanh-vàng',ca:'Đầu cốt tròn',cb:'Đầu cốt tròn',sam:'gnd',src:ADD,note:'Tai tiếp địa có hai vít, thấy trong ảnh RRU của bạn.',a:e('lug',S.r(26,78,-24),U,'','',{f:S.D(0,0,1)}),via:[S.L(-.624,25.6,DP+.17),S.L(-.45,25.6,DP+.02),S.L(-.3,26.1,DP-.03),S.L(.08,26.15,DP-.034)],b:e('lug',bar(.08),U,'','',{f}),r:.004,col:YG,va:S.D(.1,-.6,.8),vb:S.D(.4,-.2,1),Ra:.5,Rb:.5})}
add({id:'T3',g:'t',name:'Tiếp địa hai DCDU',from:'Vít tiếp địa trên tai DCDU 5G và 4G',to:'Thanh tiếp địa dưới thang cáp',wire:'Cáp tiếp đất xanh-vàng',ca:'Đầu cốt tròn',cb:'Đầu cốt tròn',sam:'gnd',src:ADD,note:'Vị trí vít theo ký hiệu tiếp địa trên ảnh DCDU.',runs:[Y5,Y4].map((y,j)=>[e('lug',V(RX+.234,y,FZ+.003),V(-1,0,0),'','',{f:V(0,0,1)}),[V(6.29+j*.01,y,FZ+.03),V(6.3+j*.01,2.13+j*.02,FZ+.02),V(5.31-j*.06,2.13+j*.0,FZ-.12)],e('lug',V(5.31-j*.06,BAR.y,BAR.z+.012),U,'','',{f:V(0,0,1)}),.0035,YG]),va:V(.6,.3,1),vb:V(.2,-.1,1),Ra:.35,Rb:.35});
add({id:'T4',g:'t',name:'Tiếp địa anten GPS',from:'Anten GPS, một trong 4 vít tiếp địa',to:'Hệ thống tiếp đất của trạm',wire:'Cáp tiếp đất, đầu cốt tròn',ca:'Đầu cốt bắt vít đế anten',cb:'Bắt vào cọc tiếp đất',sam:'gnd',src:ADD,note:'Bản vẽ anten cho phép nối qua vỏ cáp hoặc một trong bốn vị trí vít.',a:e('lug',V(GA.x-.024,HGPS-.008,GA.z+.024),V(1,0,0),'','',{f:Dn}),via:[V(GA.x-.06,HGPS-.05,GA.z+.03),V(GP.x+.034,HGPS-.3,GP.z+.045),V(GP.x+.034,.05,GP.z+.045)],b:e('none',V(GP.x+.034,-.02,GP.z+.045),Dn),r:.003,col:YG,va:V(.3,-.6,.9),vb:V(.4,.5,1),Ra:.35,Rb:1.2});
{const p=gm(888,3);add({id:'T5',g:'t',name:'Tiếp địa module bảo vệ GPS',from:'Module bảo vệ GPS, vít GND',to:'Thanh tiếp địa dưới thang cáp',wire:'Cáp tiếp đất, đầu cốt vỏ vàng',ca:'Đầu cốt tròn',cb:'Đầu cốt tròn',sam:'gnd',src:ADD,note:'Thiếu đường này thì xung sét từ feeder không có chỗ thoát.',a:e('lug',p,U,'','',{f:V(0,0,1)}),via:[V(p.x,1.325,FZ+.03),V(5.65,1.322,FZ+.035),V(5.65,2.04,FZ+.03),V(5.19,2.04,FZ-.12)],b:e('lug',V(5.19,BAR.y,BAR.z+.012),U,'','',{f:V(0,0,1)}),r:.003,col:YG,va:V(.2,.1,1),vb:V(.2,-.1,1),Ra:.22,Rb:.35});
add({id:'T6',g:'t',name:'Dây thoát sét dọc cột',from:'Kim thu sét và thanh tiếp địa trên cột',to:'Hệ thống tiếp đất của trạm',wire:'Cáp đồng thoát sét',ca:'Kẹp cáp',cb:'Cọc tiếp đất',sam:'gnd',src:ADD,note:'Vị trí và tiết diện theo thiết kế chống sét của trạm.',
runs:[[e('none',V(0,33.9,.02),U),[V(.0,31.05,.03),V(-.42,31,.42),V(-.44,22,.44),V(-1.24,.3,1.24)],e('none',V(-1.7,-.02,1.7),Dn),.006,'#b3673a'],...sec.map(S=>[e('none',S.L(.03,26.32,DP-.03),Dn),[S.L(.03,26.22,DP-.05),S.L(-.03,26.2,.4),V(-.36,26.1,.36)],e('none',V(-.42,25.8,.42),Dn),.005,'#b3673a'])],va:V(.4,-.1,1),vb:V(.4,.5,1),Ra:3,Rb:2.5})}

/* dựng dây */
const cables=new T.Group();world.add(cables);
W.forEach((w,i)=>{w.i=i;w.o=new T.Group();w.m=[];w.pts=[];w.runs.forEach(([a,via,b,r,col])=>{const p=plug(a.k,a.p,a.i,a.f,w.o),q=plug(b.k,b.p,b.i,b.f,w.o),lead=(p0,d)=>p0.clone().addScaledVector(d.clone().normalize(),-Math.max(.008,r*2.2));
const P=round([p,lead(p,a.i),...via,lead(q,b.i),q],r<.002?.02:/^(P1|P2|G|T3|T5|S)/.test(w.id)?.035:.07),m=wireMat(lin(col),r);m.userData.col=lin(col);w.m.push(m);w.pts.push(P);w.o.add(tube(P,r,m))});
w.A=w.runs[0][0].p.clone();w.B=w.runs[0][2].p.clone();if(w.runs.length>1&&w.g==='r'){w.A.lerp(w.runs[3][0].p,.5);w.B.lerp(w.runs[3][2].p,.5)}cables.add(w.o)});

/* ---------- Nắp che khi chưa có mô hình; nạp lưới CAD ---------- */
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function build(d){const mk=(L)=>L.map(p=>{const q=new Uint16Array(b64(p.pos)),n=new Int8Array(b64(p.nor)),f=new Float32Array(q.length);for(let i=0;i<q.length;i+=3){const x=q[i]*p.sc+p.lo[0],y=q[i+1]*p.sc+p.lo[1],z=q[i+2]*p.sc+p.lo[2];f[i]=x/1000;f[i+1]=z/1000;f[i+2]=-y/1000}
const nn=new Int8Array(n.length);for(let i=0;i<n.length;i+=3){nn[i]=n[i];nn[i+1]=n[i+2];nn[i+2]=-n[i+1]}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(nn,3,true));const ix=b64(p.idx);g.setIndex(new T.BufferAttribute(p.v>65535?new Uint32Array(ix):new Uint16Array(ix),1));
const metal=/^#(b[0-9a-c]|a[0-9a-f]|9[0-9a-f]|8b)/.test(p.color),gold=p.color==='#c9a24a';return{g,m:gold?GOLD():M(p.color,metal?.42:.6,metal?.55:0),part:p.part}});
const K={aau:mk(d.aau),rru:mk(d.rru),ant:mk(d.ant)};
sec.forEach(S=>{const put=(k,x,y,z)=>{const G=new T.Group();G.position.set(x,y,z);S.g.add(G);const sub={};K[k].forEach(p=>{let par=G;if(p.part==='door'||p.part==='lever'){par=sub[p.part];if(!par){par=sub[p.part]=new T.Group();const c=p.part==='door'?[.175,.2125]:[.164,-.0065];par.position.set(c[0],c[1],0);par.userData.c=c;G.add(par)}}
const o=mesh(p.g,p.m,null,par);if(par!==G)o.position.set(-par.userData.c[0],-par.userData.c[1],0);if(p.part==='detail')details.push(o)});if(sub.door)doors.push(sub);return G};
put('aau',.65,H5-.34,DP+.2975);put('ant',-.65,H4-1.289,DP+.15);const R=put('rru',-.65,25.72,DP+.243);
/* hai lồng quang trong khoang RRU, miệng hướng xuống như trong ảnh */
const bd=box(.0015,.058,.048,M('#c9cdd0',.45,.4),null,R);bd.position.set(.147,.134,-.063);[104,140].forEach((z,j)=>{const c=box(.0145,.03,.0105,NICK(),null,R),dx=-.55,dy=.83;c.position.set(.160+dx*.013,z/1000+dy*.013,-.046);c.rotation.z=Math.atan2(-dx,dy);c.rotation.order='ZXY';if(j){const h=box(.0125,.002,.0085,BLK(),null,R);h.position.set(.160-dx*.0025,z/1000-dy*.0025,-.046);h.rotation.z=c.rotation.z}})});
setDoor(0)}
function setDoor(k){S.door=k;const a=Math.min(1,k*2),b=Math.max(0,k*2-1);doors.forEach(d=>{d.lever.rotation.z=-rad(105)*a;d.door.rotation.z=rad(100)*b})}

/* ---------- Gộp lưới tĩnh cho nhẹ máy; tách nhóm để ẩn hiện ---------- */
function merge(L,par){const inv=new T.Matrix4().copy(par.matrixWorld).invert(),by=new Map(),out=[];L.forEach(o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||Array.isArray(m)||m.map||m.transparent||o.children.length){out.push(o);return}const k=m.uuid+o.castShadow+o.receiveShadow;by.has(k)||by.set(k,[]);by.get(k).push(o)});
by.forEach(A=>{if(A.length<2){out.push(...A);return}let nv=0,ni=0;A.forEach(o=>{const g=o.geometry,c=g.attributes.position.count;nv+=c;ni+=g.index?g.index.count:c});const P=new Float32Array(nv*3),N=new Float32Array(nv*3),I=new Uint32Array(ni),v=new T.Vector3(),mt=new T.Matrix4(),nm=new T.Matrix3();let a=0,b=0;
A.forEach(o=>{const g=o.geometry,p=g.attributes.position,n=g.attributes.normal;mt.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mt);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mt).toArray(P,(a+i)*3);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(N,(a+i)*3)}if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.getX(i)+a;else for(let i=0;i<p.count;i++)I[b++]=a+i;a+=p.count;o.parent.remove(o)});
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(I,1));const o=new T.Mesh(g,A[0].material);o.castShadow=A[0].castShadow;o.receiveShadow=A[0].receiveShadow;par.add(o);out.push(o)});return out}
world.updateMatrixWorld(true);
const SET={nat:[],fence:[],yard:[],wall:[],rest:[]};{const wm=M('#e4e3dc',.95);
[...world.children].forEach(c=>{if(c===cables||c.isGroup)return;const g=c.geometry,t=g.type,p=g.parameters||{},far=Math.hypot(c.position.x,c.position.z)>20;
if(t!=='CircleGeometry'&&far&&!c.isInstancedMesh&&(c.position.z>16||Math.hypot(c.position.x,c.position.z)>70))world.remove(c);
else if(t==='CircleGeometry'||t==='IcosahedronGeometry'||(t==='CylinderGeometry'&&!c.isInstancedMesh&&far))SET.nat.push(c);
else if((c.material&&c.material.alphaTest>.3)||(t==='CylinderGeometry'&&p.radiusTop===.03&&p.height===2))SET.fence.push(c);
else if(t==='PlaneGeometry'&&p.width===15)SET.yard.push(c);
else if(c.material===wm||(t==='BoxGeometry'&&c.position.y<.12&&c.position.x>4&&p.width>3))SET.wall.push(c);else SET.rest.push(c)});
for(const k in SET)SET[k]=merge(SET[k],world);
W.forEach(w=>{const tubes=new Set(w.m),L=[];w.o.traverse(o=>{if(o.isMesh&&!tubes.has(o.material))L.push(o)});merge(L,w.o)});
sec.forEach(s=>merge([...s.g.children],s.g))}
Object.assign(S,{T,$,V,rad,stage,still,ren,scene,cam,sky,sun,dome,hemi,lamps,world,cables,mesh,box,rod,cnv,lin,M,mats,W,GR,AZ,H5,H4,HGPS,sec,DP,RX,FZ,YB,YM,YR,Y4,Y5,YL,XT,CAB,BAR,GA,L4,L5,UPP,LOW,bb,gm,NEG,RTN,YG,DOC,GUESS,ADD,uPx,tube,plug,details,doors,setDoor,build,SET,door:0});
window.TRAM=S;
}
