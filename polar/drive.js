const T=THREE,$=id=>document.getElementById(id),hud=$('hud'),g=hud.getContext('2d')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.85,720)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
let W,H
function resize(){
 W=hud.width=innerWidth;H=hud.height=innerHeight;camera.aspect=W/H;camera.updateProjectionMatrix()
 renderer.setSize(W,H)
}
onresize=resize;resize()
scene.background=new T.Color(0xc5deef);scene.fog=new T.FogExp2(0xc5deef,.0046)
const ambient=new T.HemisphereLight(0xfffaff,0x939fc6,1.8);scene.add(ambient)
const sun=new T.DirectionalLight(0xffdfb8,2);sun.position.set(-80,65,20);scene.add(sun)
function box(parent,x,y,z,w,h,d,color){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
 o.position.set(x,y,z);parent.add(o);return o
}
// Analytic world coordinates keep adjacent tiles and multiplayer clients in sync.
function elevation(x,z){
 const airport=T.MathUtils.smoothstep(Math.hypot(x+6750,z-2100),1900,3100)
 const open=T.MathUtils.smoothstep(Math.abs(x),1800,5500)
 return airport*((8+open*6)*Math.sin(x/248+Math.sin(z/433))+
  6*Math.sin(z/172-x/537)+2.4*Math.cos(x/103+z/145)+
  (1.3+open*1.6)*Math.sin(x/83)*Math.cos(z/69))
}
function upAt(x,z){
 return new T.Vector3((elevation(x-1,z)-elevation(x+1,z))/2,1,(elevation(x,z-1)-elevation(x,z+1))/2).normalize()
}
function placeVehicle(o){
 const p=o.position,az=o.rotation.y
 p.y=elevation(p.x,p.z)
 const n=upAt(p.x,p.z),s=Math.sin(az),c=Math.cos(az)
 o.rotation.set(Math.atan(n.x*s+n.z*c),az,Math.atan(n.z*s-n.x*c),'YXZ')
}
function grainTexture(){
 const size=256,data=new Uint8Array(size*size*4)
 let seed=8077
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const grids=[4,8,16,32,64,128].map(n=>({n,a:Float32Array.from({length:n*n},rnd)}))
 function sample({n,a},u,v){
  const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y)
  const at=(p,q)=>a[(p%n)+(q%n)*n]
  return T.MathUtils.lerp(T.MathUtils.lerp(at(i,j),at(i+1,j),x-i),T.MathUtils.lerp(at(i,j+1),at(i+1,j+1),x-i),y-j)
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=4*(x+y*size),f=grids.map(g=>sample(g,x/size,y/size))
  data[i]=255*(.45*f[0]+.25*f[1]+.2*f[2]+.1*f[3])
  data[i+1]=255*(.24*f[3]+.28*f[4]+.23*f[5]+.25*rnd())
  data[i+2]=255*Math.abs(2*f[2]-1);data[i+3]=255
 }
 const map=new T.DataTexture(data,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
const ground={material:new T.MeshLambertMaterial({color:0xd3e4f6})}
const grain=grainTexture()
ground.material.onBeforeCompile=shader=>{
 shader.uniforms.uGrain={value:grain}
 const vary='varying vec3 hillWorld; varying vec3 hillNormal;\n'
 shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 hillWorld=(modelMatrix*vec4(position,1.)).xyz;
 hillNormal=normal;`)
 shader.fragmentShader='uniform sampler2D uGrain;\n'+vary+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 weights=pow(abs(normalize(hillNormal)),vec3(2.0));
 weights/=max(dot(weights,vec3(1.)),0.0001);
 vec3 pos=hillWorld*.085;
 vec3 detail=texture2D(uGrain,pos.zy).rgb*weights.x
            +texture2D(uGrain,pos.xz).rgb*weights.y
            +texture2D(uGrain,pos.xy).rgb*weights.z;
 float patches=texture2D(uGrain,hillWorld.xz*.011).r;
 float stone=smoothstep(.058,.155,length(hillNormal.xz)+.035*(detail.r-.5));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.265,.245),stone*.78);
 diffuseColor.rgb*=.55+.38*detail.r+.35*detail.g+.2*patches+.09*stone*detail.b;`)
}
const hills=new Map()
function loadHills(p){
 for(const [key,o] of hills)if(Math.hypot(o.position.x-p.x,o.position.z-p.z)>1260){
  scene.remove(o);o.geometry.dispose();hills.delete(key)
 }
 for(let i=Math.floor(p.x/400)-3;i<=Math.floor(p.x/400)+3;i++)
 for(let j=Math.floor(p.z/400)-3;j<=Math.floor(p.z/400)+3;j++){
  const x=i*400+200,z=j*400+200,key=i+','+j
  if(hills.has(key)||Math.hypot(x-p.x,z-p.z)>1090)continue
  const geo=new T.PlaneGeometry(400,400,50,50).rotateX(-Math.PI/2)
  const {position,normal}=geo.attributes
  for(let k=0;k<position.count;k++){
   const X=x+position.getX(k),Z=z+position.getZ(k)
   position.setY(k,elevation(X,Z)-.23)
   const n=upAt(X,Z);normal.setXYZ(k,n.x,n.y,n.z)
  }
  const mesh=new T.Mesh(geo,ground.material);mesh.position.set(x,0,z);scene.add(mesh);hills.set(key,mesh)
 }
}
function route3D(path){
 const pts=[]
 for(let i=0;i<path.length;i++){
  const a=path[i],b=path[i+1]||a,n=Math.max(1,Math.ceil(distance(a,b)/10))
  for(let j=0;j<n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   pts.push(new T.Vector3(x,elevation(x,z)+.16,z))
  }
 }
 return pts
}
let baseY=null

let batches={}
function tri(type,color,a,b,c){
 if(type==='water'){
  const mesh=batches.water??={p:[],indices:[],lookup:new Map()}
  for(const [x,y,z] of [a,b,c]){
   const key=Math.round(x*100)*10000000+Math.round(z*100)
   let index=mesh.lookup.get(key)
   if(index===undefined){
    index=mesh.p.length/3;mesh.lookup.set(key,index)
    mesh.p.push(x,y+elevation(x,z),z)
   }
   mesh.indices.push(index)
  }
  return
 }
 const m=batches[type]??={p:[],uv:[],rgb:[]},col=new T.Color(color)
 for(const [x,y,z,u=0,v=0] of [a,b,c]){m.p.push(x,y+(baseY??elevation(x,z)),z);m.uv.push(u,v);m.rgb.push(col.r,col.g,col.b)}
}
function quad(type,color,a,b,c,d){tri(type,color,a,b,c);tri(type,color,c,d,a)}
function conform(a,b,c,color,depth=0){
 const mid=(p,q)=>p.map((v,i)=>(v+q[i])/2)
 const sq=(p,q)=>(p[0]-q[0])**2+(p[2]-q[2])**2
 const d=[sq(a,b),sq(b,c),sq(c,a)],maximum=Math.max(...d)
 const wet=season!=='winter'&&color===colors[3]
 if(depth>=10||maximum<=(wet?3.5:14)**2){tri(wet?'water':'flat',color,a,b,c);return}
 if(d[1]===maximum)[a,b,c]=[b,c,a]
 else if(d[2]===maximum)[a,b,c]=[c,a,b]
 const m=mid(a,b)
 conform(a,m,c,color,depth+1);conform(m,b,c,color,depth+1)
}
function roof(p,h,color){
 const pts=p.map(([x,z])=>new T.Vector2(x,z))
 for(const face of T.ShapeUtils.triangulateShape(pts,[])){
  const v=face.map(i=>[p[i][0],h,p[i][1]])
  if(baseY===null)conform(...v,color)
  else tri('flat',color,...v)
 }
}
// Approximate palettes from in-fas.ru/obekty.php. Patterns are stylized.
const known={
 'Ленинградский проспект 4':[0xf3f3ef,0x365a78,0x9caab2],
 'Ленинградский проспект 17':[0xf9fafb,0x707982,0xaab3b9],
 'проспект Губкина 11':[0xfffdfa,0xc33139,0x286399]
}
// Illustrative finishes for addresses without photo references.
const finishes=[
 [0xedd9b8,0xad4937,0xb38b71],[0xe4eff5,0x236b99,0x7192b1],
 [0xe8e5d8,0x378377,0x829c99],[0xf4debb,0xe68c31,0x847775],
 [0xe5d5c9,0x893e52,0xac8388],[0xe5e6e9,0x566589,0x919fb8],
 [0xf8eaca,0xb99431,0xb7a58d],[0xe8ebed,0x55616f,0x9aa9b4],
 [0xd6e5ec,0x158aac,0x59818e],[0xf8e2d5,0xcd6041,0x997268],
 [0xe5e9d8,0x679444,0x809988],[0xeae2f0,0x806798,0x9e9ab3]]
const signs=[],walls=[],tiles=new Map()
let currentTile=null
function tile(x,z){
 const key=Math.floor(x/400)+','+Math.floor(z/400)
 if(!tiles.has(key))tiles.set(key,{x:Math.floor(x/400)*400+200,z:Math.floor(z/400)*400+200,houses:[],edges:[],water:[],foot:[],green:[],trees:[]})
 return tiles.get(key)
}
function board(text,x,y,z,width,height,rot){
 const cv=document.createElement('canvas');cv.width=512;cv.height=96
 const b=cv.getContext('2d');b.fillStyle='#132a43';b.fillRect(0,0,512,96)
 b.fillStyle='#fff9eb';b.textAlign='center';b.font='900 72px Arial';b.fillText(text.toUpperCase(),256,74,485)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
 o.position.set(x,y,z);o.rotation.y=rot;currentTile.add(o)
}
function dome(x,z,y,r){
 const gold=0xffc448
 const shape=[[.05,0],[.74,0],[1,.45],[.96,.79],[.67,1.08],[.25,1.5],[.04,1.97],[0,2]]
 const d=new T.Mesh(new T.LatheGeometry(shape.map(([a,b])=>new T.Vector2(a*r,b*r)),20),new T.MeshLambertMaterial({color:gold}))
 d.position.set(x,y,z);currentTile.add(d)
 box(currentTile,x,y+2.25*r,z,.16,r,.16,gold)
 box(currentTile,x,y+2.4*r,z,.72*r,.15,.15,gold)
}
function buildHouse([l,p,streetName,num,kind,name]){
 const prior=currentTile.children.length
 baseY=Math.max(...p.map(([x,z])=>elevation(x,z)))
 const church=kind==='cathedral'||kind==='church',mall=kind==='mall'||kind==='terminal'||kind==='train_station',store=mall||['retail','supermarket','commercial'].includes(kind)
 const big=name==='Гудзон'||name==='Новый Уренгой'
 const h=big?18:church?kind==='cathedral'?15:9:mall?Math.max(11,l*5):store?l*4.6:l*3.1+.6
 const area=p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
 const facing=area>0?1:-1
 const longest=Math.max(...p.map(([x,z],i)=>Math.hypot(x-p[(i+1)%p.length][0],z-p[(i+1)%p.length][1])))
 const center=p.reduce((v,[x,z])=>[v[0]+x/p.length,v[1]+z/p.length],[0,0])
 if(church){
  const [x,z]=center,r=kind==='cathedral'?4.2:2.6
  box(currentTile,x,h+2,z,r*2.1,5,r*2.1,0xfff1de);dome(x,z,h+4.5,r)
  if(kind==='cathedral')for(const k of [-1,1])for(const j of [-1,1])dome(x+k*6,z+j*5,h,1.9)
  else dome(x-10,z,h,1.7)
 }
 if(name==='Новый Уренгой'){
  const group=new T.Group();group.position.set(-6447,h,1898);group.rotation.y=-.315;currentTile.add(group)
  for(const k of [-1,1])box(group,k*28,3,32,59,1.2,86,0xdbeaf4).rotation.z=-k*.19
 }
 let signed=false

 roof(p,h,colors[7])
 const palette=known[streetName+' '+num]
 const id=Math.abs(Math.round(p[0][0]*31+p[0][1]*17))
 const [base,accent,secondary]=palette||finishes[id%finishes.length]
 const anchors=[]
 for(let j=0;j<p.length;j++){
  const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],u=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/3.3))/4
  walls.push([x,z,X,Z])
  quad('flat',0x66707a,[x,-.4+elevation(x,z)-baseY,z],[X,-.4+elevation(X,Z)-baseY,Z],[X,.02,Z],[x,.02,z])
  const span=Math.hypot(X-x,Z-z)
  if(num&&streetName&&span>=5)anchors.push(new T.Vector3((x+X)/2,Math.min(h-.3,6),(z+Z)/2))
  const count=u*4
  const point=(k,y)=>[x+(X-x)*k/count,y,z+(Z-z)*k/count,k/4,y*l/(4*h)]
  function panel(a,b,y,top,c){
   quad('wall',c,point(a,y),point(b,y),point(b,top),point(a,top))
  }
  const nx=facing*(Z-z)/span,nz=facing*(x-X)/span
  function layer(a,b,y,top,c,d=0){
   function v(t,Y){return [x+(X-x)*t+nx*d,Y,z+(Z-z)*t+nz*d]}
   quad('flat',c,v(a,y),v(b,y),v(b,top),v(a,top))
  }
  if(name&&span>=5&&(!signed&&span>=longest-.01||big&&span>32||mall&&span>38)){
   const size=Math.min(span*.86,big?38:mall?24:16)
   board(name,(x+X)/2+nx*.24,h*.78,(z+Z)/2+nz*.24,size,Math.min(h*.28,size*.2),Math.atan2(nx,nz))
   signed=true
  }
  if(store){
   const brand=name==='Гудзон'?0xe84e22:kind==='terminal'?0xc5deed:accent
   layer(0,1,0,h,0x245370)
   layer(0,1,h*.63,h,brand,.065)
   layer(0,1,h*.59,h*.63,0xffefca,.09)
   layer(0,1,h*.29,h*.31,0x152d42,.09)
   for(let k=0;k<count;k++)layer(k/count,(k+.07)/count,0,h*.6,0xb7d2de,.04)
   if(span>14){
    layer(.41,.59,0,3.8,0x102338,.12)
    layer(.495,.505,0,3.8,0xd9ecf7,.14)
    const awning=box(currentTile,(x+X)/2+nx,4,(z+Z)/2+nz,span*.24,.45,2.4,brand)
    awning.rotation.y=Math.atan2(nx,nz)
   }
  }else if(church){
   layer(0,1,0,h,0xffefd6);layer(0,1,h-.7,h,0x38677a,.04)
   for(let k=0;k<count;k++)layer((k+.32)/count,(k+.68)/count,h*.29,h*.78,0x405670,.05)
  }else if(['garages','garage','warehouse','industrial','storage_tank','shed'].includes(kind)){
   layer(0,1,0,h,secondary);layer(0,1,h*.86,h,accent,.05)
   if(span>4)layer(.12,.43,0,h*.72,0x46566a,.04)
  }else if(palette){
   for(let k=0;k<count;k++){
    const c=k%6===1?accent:k%6===4?secondary:base
    panel(k,k+1,0,h/l,secondary)
    panel(k,k+1,h/l,h,c)
   }
  }else{
   const plinth=l===1?h*.23:h/l
   panel(0,count,0,plinth,secondary)
   if(count<3||id%3===0){
    panel(0,count,plinth,h*.82,span<8?accent:base)
    panel(0,count,h*.82,h,accent)
   }else{
    const band=id%3===1?0:Math.floor(count/2)
    if(band)panel(0,band,plinth,h,base)
    panel(band,band+1,plinth,h,accent)
    panel(band+1,count,plinth,h,base)
   }
  }
  if(!store&&!church&&span>9&&l>=2){
   layer(0,1,h-.28,h,0xf5f9ff,.045)
   layer(.43,.57,0,2.55,0x293848,.09)
   layer(.405,.595,2.5,2.85,accent,.32)
   if(l>=4)for(let k=1;k<count;k+=4){
    layer((k-.15)/count,(k+.82)/count,3,h-.42,0x4f7086,.18)
    for(let floor=1;floor<l;floor++)layer((k-.15)/count,(k+.82)/count,h*floor/l,h*floor/l+.88,secondary,.26)
   }
  }
 }
 for(let i=prior;i<currentTile.children.length;i++)currentTile.children[i].position.y+=baseY
 for(const a of anchors)a.y+=baseY
 baseY=null
 if(anchors.length)signs.push({anchors,text:streetName.replace('улица ','ул. ').replace('проспект','пр-т')+', '+num,known:!!palette})
}
for(const house of houses)tile(...house[1][0]).houses.push(house)
const graph=new Map(),edges=[],lanes=[]
function vertex(x,z){
 const k=x+','+z
 if(!graph.has(k))graph.set(k,{x,z,next:[]})
 return graph.get(k)
}
function strip(a,b,w,y,col,offset=0){
 const d=Math.hypot(a.x-b.x,a.z-b.z)||1,nx=(b.z-a.z)/d,nz=(a.x-b.x)/d
 const v=(p,k)=>[p.x+nx*k,y,p.z+nz*k]
 const wet=season!=='winter'&&col===colors[3]
 const spacing=wet?(w>50?5:2):8
 const n=Math.ceil(d/spacing),m=Math.ceil(w/(wet?spacing/2:5))
 for(let i=0;i<n;i++){
  const at=k=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})
  const A=at(i),B=at(i+1)
  for(let j=0;j<m;j++){
   const l=offset-w+2*w*j/m,r=l+2*w/m
   quad(wet?'water':'flat',col,v(A,l),v(A,r),v(B,r),v(B,l))
  }
 }
}
for(const [name,width,p] of roads){
 const path=p.map(v=>vertex(...v))
 if(width>=8&&path.length>3)lanes.push(path)
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],d=Math.hypot(b.x-a.x,b.z-a.z)
  if(!d)continue
  const cost=d*(width<8?1.8:1)
  a.next.push([b,cost]);b.next.push([a,cost]);edges.push({a,b,width,name})
  tile((a.x+b.x)/2,(a.z+b.z)/2).edges.push({a,b,width,d})
 }
}
function drawRoad({a,b,width,d}){
  strip(a,b,width/2+.7,-.085,0xa8b5c3)
  strip(a,b,width/2,0,0x455063)
  if(width>=8){
   for(const k of [-1,1])strip(a,b,.11,.052,0xf4eee1,k*(width/2-.4))
   if(width>8)for(let j=0;j<d-3;j+=8){
    const at=s=>({x:a.x+(b.x-a.x)*s/d,z:a.z+(b.z-a.z)*s/d})
    strip(at(j),at(j+3),.14,.052,0xfff7ce)
   }
  }
}
const tex=document.createElement('canvas');tex.width=tex.height=256
const brush=tex.getContext('2d')
for(let i=0;i<16;i++){
 const x=i%4*64,y=(i>>2)*64
 brush.fillStyle='#eee';brush.fillRect(x,y,64,64);brush.fillStyle='#fff';brush.fillRect(x+1,y+1,63,63)
 brush.fillStyle='#435369';brush.fillRect(x+14,y+16,36,32)
 brush.fillStyle=i%5?'#7594af':'#ffdc88';brush.fillRect(x+16,y+18,32,28)
 brush.fillStyle='#eee';brush.fillRect(x+34,y+17,2,30);brush.fillRect(x+11,y+47,42,4)
}
const texture=new T.CanvasTexture(tex);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace
const climates={
 winter:[0xd3e4f6,0xc5deef,0xb7d4d7,0x89bcd6,0x325957,0xe6f6ff,0xa9aeb6,0xf1f7ff],
 spring:[0x9ab770,0xb4dcf0,0x8bc560,0x378cad,0x5ca752,0xc0df78,0xd7c8a9,0x94a1aa],
 summer:[0x81ac5e,0x99d5fa,0x65a953,0x2887bc,0x246842,0x53a542,0xe1c79f,0x8997a1],
 autumn:[0xc0a164,0xfad7b1,0xaf924f,0x497e99,0xb95221,0xf4b636,0xd7b18b,0x988883]
}
let season='winter',colors=climates.winter
function changeSeason(key){
 if(!Object.hasOwn(climates,key)||season===key)return
 season=key;colors=climates[key]
 ground.material.color.set(colors[0]);scene.background.set(colors[1]);scene.fog.color.set(colors[1])
 sun.color.set(key==='autumn'?0xffc388:key==='summer'?0xfff2d5:0xffdfb8)
 for(const t of [...active])unload(t)
 terrain(car.position);ax=Infinity
}
const walkers=new Map()
function walkNode(x,z){
 const key=x+','+z
 if(!walkers.has(key))walkers.set(key,{x,z})
 return walkers.get(key)
}
function registerLine(pts,width,kind,name){
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[X,Z]=pts[i],d=Math.hypot(X-x,Z-z)
  if(d<.1)continue
  const n=Math.ceil(d/110)
  for(let k=0;k<n;k++){
   const at=f=>walkNode(x+(X-x)*f/n,z+(Z-z)*f/n)
   const a=at(k),b=at(k+1),t=tile((a.x+b.x)/2,(a.z+b.z)/2)
   t[kind].push({a,b,width,d:d/n,foot:kind==='foot',name})
  }
 }
}
for(const [w,p] of walks)registerLine(p,w,'foot','')
for(const [n,w,p] of rivers)registerLine(p,w,'water',n)
const greenNames={}
function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
for(const [name,p] of parks){
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 const x0=Math.min(...xs),z0=Math.min(...zs),x1=Math.max(...xs),z1=Math.max(...zs)
 const x=(x0+x1)/2,z=(z0+z1)/2
 if(name)greenNames[name]=[x,z]
 tile(x,z).green.push(p)
 let seed=Math.floor(Math.abs(x0*137+z0*941))
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=x0;i<x1;i+=13)for(let j=z0;j<z1;j+=13){
  const u=i+random()*11,v=j+random()*11
  if(!inside(u,v,p))continue
  const t=tile(u,v),pos={x:u,z:v}
  if([...t.foot,...t.edges,...t.water].some(({a,b,width})=>segment(a.x,a.z,b.x,b.z,pos)<(width/2+2)**2))continue
  t.trees.push([u,v,4+random()*4,random()])
 }
}
function landscape(t){
 for(const p of t.green)roof(p,-.193,colors[2])
 for(const {a,b,width} of t.water){
  strip(a,b,width/2,-.13,colors[3])
  const r=width*.5
  for(let i=0;i<8;i++){
   const v=k=>[a.x+Math.cos(k*Math.PI/4)*r,-.13,a.z+Math.sin(k*Math.PI/4)*r]
   conform([a.x,-.13,a.z],v(i),v(i+1),colors[3])
  }
 }
 for(const {a,b,width} of t.foot)strip(a,b,width/2,-.059,colors[6])
 for(const [x,z,h,k] of t.trees){
  function ring(y,r,top,R,c){
   const v=(i,Y,D)=>[x+Math.sin(i*Math.PI/3)*D,Y,z+Math.cos(i*Math.PI/3)*D]
   for(let i=0;i<6;i++)quad('flat',i%3===0?new T.Color(c).multiplyScalar(.77):c,v(i,y,r),v(i+1,y,r),v(i+1,top,R),v(i,top,R))
  }
  ring(-.22,.19,h*.49,.14,0x573f32)
  if(k<.45||season==='winter'){
   ring(h*.22,h*.32,h*.82,0,season==='autumn'?0x335942:colors[4])
   ring(h*.48,h*.26,h,0,season==='autumn'?0x497542:colors[5])
  }else{
   ring(h*.29,h*.13,h*.65,h*.39,colors[4])
   ring(h*.65,h*.39,h,.38,k>.68?colors[5]:colors[4])
  }
 }
}

// Fixed world phases let separate tiles share the same wave field.
const waveClock={value:0},waterLight={value:1},waterColor={value:new T.Color()},sunDir={value:new T.Vector3()}
// Analytic single scattering approximation, shared by sky and water reflections.
// Seamless volume stored as 32 padded slices, including for mobile WebGL.
function cloudField(){
 const n=32,w=34*8,h=34*4,data=new Uint8Array(w*h*4)
 let seed=903
 const values=Float32Array.from({length:n*n*n},()=>((seed=seed*16807%2147483647)/2147483647))
 for(let i=0;i<32;i++)for(let y=0;y<34;y++)for(let x=0;x<34;x++){
  const p=4*((i>>3)*34*w+(i%8)*34+y*w+x)
  data[p]=Math.round(255*values[i*1024+((y+31)%32)*32+(x+31)%32])
  data[p+3]=255
 }
 const tex=new T.DataTexture(data,w,h)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
const cloudUniforms={uVolume:{value:cloudField()},uWind:waveClock,uLow:{value:0}}
const cloudsGLSL=`
uniform sampler2D uVolume;
uniform float uWind,uLow;
vec2 layerUV(float i,vec2 xy){
 i=mod(i,32.);
 return (vec2(mod(i,8.),floor(i/8.))*34.+1.5+xy)/vec2(272.,136.);
}
float volumeNoise(vec3 p){
 vec3 q=mod(p,32.);
 float i=floor(q.z);
 return mix(texture2D(uVolume,layerUV(i,q.xy)).r,
            texture2D(uVolume,layerUV(i+1.,q.xy)).r,fract(q.z));
}
float cloudDensity(vec3 p){
 float h=(p.y-95.)/77.;
 float edge=smoothstep(.0,.25,h)*(1.-smoothstep(.54,1.,h));
 vec3 q=p*vec3(.012,.022,.012);
 float field=volumeNoise(q)*.63+volumeNoise(q*2.35+5.)*.26+volumeNoise(q*5.4)*.11;
 return smoothstep(.44,.67,field-.24*(1.-edge))*edge;
}
vec3 skyWithClouds(vec3 dir,vec3 eye,float quality){
 vec3 sky=skyRadiance(dir);
 if(dir.y<.048)return sky;
 float steps=quality*(1.-.33*uLow);
 float stride=77./(steps*dir.y);
 vec3 ray=eye+dir*((95.-eye.y)/dir.y+stride*.5);
 ray.xz-=vec2(2.6,.69)*uWind;
 float transmit=1.;
 vec3 light=vec3(0.);
 float silver=pow(max(0.,dot(dir,uSun)),7.);
 for(int i=0;i<14;i++){
  if(float(i)>=floor(steps)||transmit<.035)break;
  float d=cloudDensity(ray);
  if(d>.005){
   float shadow=cloudDensity(ray+uSun*23.);
   float lit=exp(-2.3*shadow);
   float height=clamp((ray.y-95.)/77.,0.,1.);
   vec3 tint=mix(vec3(.135,.095,.17),vec3(.52,.32,.32),height);
   tint+=vec3(1.,.51,.22)*lit*(.45+.66*silver);
   float opacity=1.-exp(-d*stride*.044);
   light+=transmit*opacity*tint;
   transmit*=1.-opacity;
  }
  ray+=dir*stride;
 }
 float haze=smoothstep(.048,.205,dir.y);
 return mix(sky,light+sky*transmit,haze);
}`

const atmosphere=`
vec3 skyRadiance(vec3 dir){
 float up=clamp(dir.y,0.,1.);
 float mu=clamp(dot(dir,uSun),-1.,1.);
 float rayleigh=.75*(1.+mu*mu);
 float g=.79;
 float mie=(1.-g*g)/pow(max(.01,1.+g*g-2.*g*mu),1.5);
 float airMass=1./max(.09,up+.09);
 vec3 scatter=1.-exp(-vec3(.055,.122,.255)*airMass);
 float daylight=smoothstep(-.12,.06,uSun.y);
 vec3 sunlight=exp(-vec3(.015,.083,.20)/max(.055,uSun.y+.05));
 vec3 base=mix(uSky,vec3(.012,.07,.21)+scatter*rayleigh*.81,smoothstep(0.,.54,up)*uDay);
 vec3 halo=sunlight*(.018*mie+2.6*smoothstep(.99978,.99996,mu))*daylight;
 return base+halo;
}`
const domeSky=new T.Mesh(new T.SphereGeometry(550,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{...cloudUniforms,uDay:waterLight,uSun:sunDir,uSky:{value:scene.background}},
 vertexShader:`varying vec3 vRay;
 void main(){vRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uDay;uniform vec3 uSun,uSky;varying vec3 vRay;
 ${atmosphere}
 ${cloudsGLSL}
 void main(){
  gl_FragColor=vec4(skyWithClouds(normalize(vRay),cameraPosition,14.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
}))
domeSky.renderOrder=100;scene.add(domeSky)
const fxTime={value:0},fxCenter={value:new T.Vector3()},fxDrive={value:new T.Vector3()},fxWinter={value:1}
function particles(kind,count){
 const geo=new T.BufferGeometry(),seeds=new Float32Array(count*3)
 for(let i=0;i<seeds.length;i++)seeds[i]=Math.random()
 geo.setAttribute('position',new T.BufferAttribute(seeds,3))
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{uTime:fxTime,uDay:waterLight,uCenter:fxCenter,uDrive:fxDrive,uIce:fxWinter,uKind:{value:kind}},
  vertexShader:`
  uniform float uTime,uDay,uKind,uIce;
  uniform vec3 uCenter,uDrive;
  varying vec4 vTint;
  void main(){
   vec3 s=position;
   vec3 world;
   float size;
   vec3 tint=vec3(.91,.97,1.);
   float alpha;
   if(uKind<.5){
    vec3 fall=vec3(.9+.45*s.y,-1.45-1.6*s.x,.42);
    vec3 span=vec3(48.,27.,48.);
    vec3 drift=fall*uTime+vec3(sin(s.z*18.+uTime)*.32,0.,0.);
    vec3 local=mod(s*span+drift-uCenter+span*.5,span)-span*.5;
    world=uCenter+local;
    alpha=.84*(1.-smoothstep(15.,23.,length(local.xz)));
    size=23.+26.*s.y;
   }else if(uKind<1.5){
    float age=fract(s.y+uTime*1.35);
    vec2 side=vec2(uDrive.y,-uDrive.x);
    vec2 offset=side*((s.z>.5?1.:-1.)*(.92+age*s.x*1.8));
    world=uCenter+vec3(offset.x,.23+age*(.5+s.x),offset.y);
    world.xz-=uDrive.xy*(2.1+age*min(11.,abs(uDrive.z)*.64));
    tint=mix(vec3(.64,.50,.31),tint,uIce);
    size=36.+age*128.;
    alpha=.34*(1.-age)*smoothstep(3.,16.,abs(uDrive.z));
   }else{
    float age=fract(s.z+uTime*1.6);
    world=modelMatrix[3].xyz+vec3((s.x-.5)*6.,age*(1.-age)*(1.+s.x),s.y-.5);
    alpha=.67*(1.-age);
    size=39.;
   }
   vec4 eye=viewMatrix*vec4(world,1.);
   gl_Position=projectionMatrix*eye;
   gl_PointSize=clamp(size/max(1.,-eye.z),1.,30.);
   vTint=vec4(tint*(.29+.71*uDay),alpha*smoothstep(.9,2.4,-eye.z));
  }`,
  fragmentShader:`varying vec4 vTint;
  void main(){
   float a=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(vTint.rgb,vTint.a*a);
   #include <colorspace_fragment>
  }`
 })
 const o=new T.Points(geo,material);o.frustumCulled=false;scene.add(o);return o
}
const flakes=particles(0,3200),dust=particles(1,270),spray=particles(2,120)
function effects(p){
 domeSky.position.copy(camera.position)
 fxCenter.value.copy(p);fxTime.value=time;fxWinter.value=season==='winter'?1:0
 fxDrive.value.set(Math.sin(angle),Math.cos(angle),speed)
 flakes.visible=season==='winter';dust.visible=drive&&speed>3
 for(const o of [flakes,dust,spray])o.geometry.setDrawRange(0,Math.floor(o.geometry.attributes.position.count*(Math.min(W,H)<600?.45:1)))
 spray.visible=false
 if(season==='winter')return
 let best=52
 for(const t of active)for(const e of t.water){
  const {a,b,width,d}=e
  const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
  const u=Math.max(0,Math.min(d,(p.x-a.x)*dx+(p.z-a.z)*dz))
  const k=((p.x-a.x)*dz-(p.z-a.z)*dx>0?1:-1)*width*.46
  const x=a.x+dx*u+dz*k,z=a.z+dz*u-dx*k
  const dist=Math.hypot(x-p.x,z-p.z)
  if(dist<best){best=dist;spray.position.set(x,elevation(x,z)-.1,z);spray.visible=true}
 }
}

const waveGLSL=`
void swell(vec2 p,vec2 D,float wavelength,float amplitude,float phase,
           inout vec3 delta,inout vec3 tx,inout vec3 tz){
  D=normalize(D);
  float k=6.2831853/wavelength;
  float f=k*dot(p,D)-sqrt(9.81*k)*uTime+phase;
  float s=sin(f),c=cos(f);
  delta+=amplitude*vec3(D.x*c,s,D.y*c);
  vec3 gradient=k*amplitude*vec3(-D.x*s,c,-D.y*s);
  tx+=D.x*gradient;
  tz+=D.y*gradient;
}
void sea(vec2 p,out vec3 delta,out vec3 tx,out vec3 tz){
  delta=vec3(0.0);tx=vec3(1.,0.,0.);tz=vec3(0.,0.,1.);
  swell(p,vec2(.82,.43),10.4,.032,0.,delta,tx,tz);
  swell(p,vec2(-.28,.96),6.2,.018,1.3,delta,tx,tz);
  swell(p,vec2(.94,-.3),3.7,.009,2.7,delta,tx,tz);
}`
const waterMaterial=new T.ShaderMaterial({
 side:T.DoubleSide,
 uniforms:{...cloudUniforms,uTime:waveClock,uSky:{value:scene.background},uWater:waterColor,uDay:waterLight,uSun:sunDir},
 vertexShader:`
 uniform float uTime;
 varying vec3 vSurface;
 varying vec2 vBase;
 ${waveGLSL}
 void main(){
  vec3 disp,tx,tz;
  vBase=position.xz;
  sea(vBase,disp,tx,tz);
  vSurface=position+disp;
  gl_Position=projectionMatrix*viewMatrix*vec4(vSurface,1.);
 }`,
 fragmentShader:`
 uniform float uTime,uDay;
 uniform vec3 uSky,uWater,uSun;
 ${atmosphere}
 ${cloudsGLSL}
 varying vec3 vSurface;
 varying vec2 vBase;
 ${waveGLSL}
 void main(){
  vec3 disp,tx,tz;
  sea(vBase,disp,tx,tz);
  swell(vBase,vec2(-.67,.31),1.25,.009,1.6,disp,tx,tz);
  swell(vBase,vec2(.18,.95),.54,.003,2.4,disp,tx,tz);
  vec3 normalSea=normalize(cross(tz,tx));
  vec3 viewDir=normalize(cameraPosition-vSurface);
  vec3 reflected=reflect(-viewDir,normalSea);
  float cosV=clamp(dot(viewDir,normalSea),0.,1.);
  float fresnel=.02037+.97963*pow(1.-cosV,5.);
  float horizon=1.-smoothstep(.0,.68,reflected.y);
  vec3 sky=skyWithClouds(reflected,vSurface,7.)*(.86+.14*horizon);
  // Resolve the solar disc and broaden the broken trail along the viewing axis.
  float alignSun=clamp(dot(reflected,uSun),0.,1.);
  float disc=smoothstep(.99915,.9999,alignSun);
  float horizontal=dot(normalize(reflected.xz+vec2(.00001)),normalize(uSun.xz));
  float trailLight=pow(clamp(horizontal,0.,1.),350.)*exp(-abs(reflected.y-uSun.y)*7.);
  float glint=disc*2.1+pow(alignSun,820.)*.85+trailLight*.48;
  vec3 body=uWater*(.12+.78*uDay)*(.75+.25*dot(normalSea,uSun));
  vec3 lit=mix(body,sky,fresnel)+glint*vec3(1.,.54,.18)*(.6+2.2*fresnel);
  float fogDist=length(cameraPosition-vSurface)*.0046;
  gl_FragColor=vec4(mix(lit,uSky,1.-exp(-fogDist*fogDist)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
})

const active=new Set()
const lights=[],nightSky=new T.Color(0x091535),evening=new T.Color(0xe28b73)
const hour=18
let nightLevel=0
function glowMaterial(color){
 const data=new Uint8Array(64*64*4)
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const i=(y*64+x)*4
  data[i]=data[i+1]=data[i+2]=255
  data[i+3]=255*Math.max(0,1-Math.hypot(x-31.5,y-31.5)/32)**2
 }
 const map=new T.DataTexture(data,64,64);map.magFilter=T.LinearFilter;map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0})
}
const beams=glowMaterial(0xfff6cf),pools=glowMaterial(0xffb257)
const lampBulb=new T.MeshBasicMaterial({color:0xffe6ae})
function lamps(geo,mat){
 const obj=new T.InstancedMesh(geo,mat,160);obj.count=0;obj.frustumCulled=false;scene.add(obj);return obj
}
const posts=lamps(new T.BoxGeometry(.15,7,.15),new T.MeshLambertMaterial({color:0x485669}))
const bulbs=lamps(new T.BoxGeometry(.72,.32,.72),lampBulb)
const halos=lamps(new T.PlaneGeometry(23,23).rotateX(-Math.PI/2),pools)
function streetLamps(p){
 const m=new T.Matrix4(),taken=new Set()
 let i=0
 for(const t of active)for(const {a,b,d,width} of t.edges){
  if(width<8||d<5)continue
  const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
  for(let f=Math.min(13,d/2);f<d&&i<160;f+=32){
   const x=a.x+f*dx,z=a.z+f*dz
   if(Math.hypot(x-p.x,z-p.z)>265)continue
   const key=Math.floor(x/19)+','+Math.floor(z/19)
   if(taken.has(key))continue
   taken.add(key)
   const k=(width/2+.92)*(Math.floor((x+z)/32)%2===0?1:-1)
   const X=x+dz*k,Z=z-dx*k
   posts.setMatrixAt(i,m.makeTranslation(X,3.35+elevation(X,Z),Z))
   bulbs.setMatrixAt(i,m.makeTranslation(X,6.9+elevation(X,Z),Z))
   const hx=x+dz*k*.65,hz=z-dx*k*.65
   m.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),upAt(hx,hz)))
   halos.setMatrixAt(i,m.setPosition(hx,.11+elevation(hx,hz),hz))
   i++
  }
 }
 for(const o of [posts,bulbs,halos]){o.count=i;o.instanceMatrix.needsUpdate=true}
}
const roadTint=new T.Color(),skyTint=new T.Color()
function daylight(){
 const sunHeight=Math.cos((hour-12)*Math.PI/12)
 const day=T.MathUtils.smoothstep(sunHeight,-.31,.27)
 nightLevel=1-T.MathUtils.smoothstep(sunHeight,-.12,.11)
 const dusk=4*day*(1-day)
 skyTint.set(colors[1])
 scene.background.copy(nightSky).lerp(skyTint,day).lerp(evening,dusk*.69)
 scene.fog.color.copy(scene.background)
 waterColor.value.set(colors[3]);waterLight.value=day
 cloudUniforms.uLow.value=Math.min(W,H)<600?1:0
 sunDir.value.set(-.423,.146,-.906).normalize()
 sun.position.copy(sunDir.value).multiplyScalar(100);scene.fog.density=.0039+.0015*dusk+.0009*(1.-day);
 sun.intensity=2*day;ambient.intensity=.36+1.44*day
 ambient.color.set(0x789ddf).lerp(skyTint.set(0xfffaff),day)
 roadTint.set(0x415779).lerp(skyTint.set(0xffffff),day)
 for(const t of active)if(t.flat)t.flat.color.copy(roadTint)
 beams.opacity=nightLevel*.92;pools.opacity=nightLevel*.72
 halos.visible=nightLevel>0
 lampBulb.color.set(0x7e8993).lerp(skyTint.set(0xffe1a1),nightLevel)
 for(const [lamp,power] of lights)lamp.material.emissiveIntensity=power*nightLevel
}

function unload(t){
  scene.remove(t.group)
  t.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==waterMaterial){if(o.material.map&&o.material.map!==texture)o.material.map.dispose();o.material.dispose()}})
  active.delete(t);t.group=null
}
function terrain(p){
 loadHills(p)
 for(const t of active)if(Math.hypot(t.x-p.x,t.z-p.z)>1060)unload(t)
 for(const t of tiles.values()){
  if(active.has(t)||Math.hypot(t.x-p.x,t.z-p.z)>865)continue
  t.group=currentTile=new T.Group();scene.add(currentTile);active.add(t)
  batches={};walls.length=0;signs.length=0
  t.houses.forEach(buildHouse);t.edges.forEach(drawRoad);landscape(t)
  t.walls=walls.slice();t.signs=signs.slice()
  for(const [kind,pts] of airfield)for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[X,Z]=pts[i]
   if(tile((x+X)/2,(z+Z)/2)!==t)continue
   const a={x,z},b={x:X,z:Z}
   strip(a,b,kind==='runway'?24:10,.03,0x526071)
   strip(a,b,.3,.045,0xffdf8a)
  }
  for(const pts of lakes)if(tile(...pts[0])===t)roof(pts,-.13,colors[3])
 for(const [type,m] of Object.entries(batches)){
 const geo=new T.BufferGeometry()
 if(type==='water'){
  geo.setAttribute('position',new T.Float32BufferAttribute(m.p,3));geo.setIndex(m.indices)
  currentTile.add(new T.Mesh(geo,waterMaterial));m.lookup.clear()
  continue
 }
 for(const [key,data,n] of [['position',m.p,3],['uv',m.uv,2],['color',m.rgb,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
 geo.computeVertexNormals()
 currentTile.add(new T.Mesh(geo,type==='wall'?new T.MeshLambertMaterial({side:T.DoubleSide,map:texture,vertexColors:true}):new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 if(type==='flat')t.flat=currentTile.children.at(-1).material
 m.p=m.rgb=m.uv=null
}
 }
 streetLamps(p)
 walls.length=0;signs.length=0
 for(const t of active)if(Math.hypot(t.x-p.x,t.z-p.z)<565){
  walls.push(...t.walls);signs.push(...t.signs)
 }
}
function vehicle(color){
 const o=new T.Group();scene.add(o)
 box(o,0,.7,0,1.92,.8,4.35,color);box(o,0,1.28,-.15,1.73,.63,2.38,0x162c41)
 box(o,0,1.62,-.15,1.78,.11,2.42,color);box(o,0,.5,-2.19,1.88,.18,.1,0x172334)
 for(const k of [-1,1]){
  const rear=box(o,k*.69,.87,-2.2,.46,.21,.08,0x942424),front=box(o,k*.69,.87,2.2,.46,.21,.08,0xdbe3df)
  rear.material.emissive.set(0xff1508);front.material.emissive.set(0xfff6ce)
  lights.push([rear,1],[front,2])
  const beam=new T.Mesh(new T.PlaneGeometry(7.5,26),beams)
  beam.rotation.x=-Math.PI/2;beam.position.set(k*1.1,.083,10);o.add(beam)
  box(o,k*.88,1.3,-.24,.06,.65,.14,color)
  for(const z of [-1.4,1.4])box(o,k*.94,.37,z,.22,.74,.72,0x151b26)
 }
 box(o,0,.035,0,2.16,.015,4.61,0x303c4b)
 return o
}
const car=vehicle(0xff5420),cop=vehicle(0xe4efff),siren=box(cop,0,1.78,0,1.3,.19,.3,0xff0000)
const headlights=new T.SpotLight(0xfff1cc,0,45,.48,.48,1.25)
headlights.position.set(0,1.12,2.25);headlights.target.position.set(0,0,18)
car.add(headlights,headlights.target)
const man=new T.Group();scene.add(man);box(man,0,1,0,.65,.9,.42,0xd9471b);box(man,0,1.64,0,.44,.47,.45,0x233349)
for(let k of [-1,1])box(man,k*.17,.32,0,.24,.64,.34,0x15233a)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function nearest(x,z,list=graph.values()){
 let best=Infinity,node
 for(const n of list){let d=(x-n.x)**2+(z-n.z)**2;if(d<best){best=d;node=n}}
 return node
}
const start=nearest(-59.8,788.4),stops=[[189,738],[706,257],[427,-23],[267,-866],[-536,885],[-60,788]].map(([x,z])=>nearest(x,z))
function route(start,end){
 const prev=new Map(),cost=new Map([[start,0]]),queue=[start]
 while(queue.length){
  queue.sort((a,b)=>cost.get(b)-cost.get(a))
  const a=queue.pop();if(a===end)break
  for(const [b,d] of a.next){
   const f=d+cost.get(a)
   if(f<(cost.get(b)??Infinity)){cost.set(b,f);prev.set(b,a);queue.push(b)}
  }
 }
 let out=[end];while(prev.has(out[0]))out.unshift(prev.get(out[0]))
 return out
}
const marker=new T.Mesh(new T.CylinderGeometry(4,4,30,24),new T.MeshBasicMaterial({color:0x00ffca,transparent:true,opacity:.38}));scene.add(marker)
let path=[],line,goal=0,cash=500,live=false,drive=true,angle=0,speed=0,view=0,time=0,heat=0,trail=[],cool=0,refresh=0
const keys={},player=()=>drive?car:man
// Restrict destinations to the connected street network.
const connected=new Set([start])
for(const node of connected)for(const [next] of node.next)connected.add(next)
let custom=null,mapOpen=false
const destination=()=>custom||stops[goal]
let previousNode,previousTarget
function gps(){
 const p=player().position,target=destination()
 const node=nearest(p.x,p.z,connected)
 if(previousNode===node&&previousTarget===target)return
 previousNode=node;previousTarget=target
 const ahead=path.indexOf(node)
 path=ahead>=0&&path.at(-1)===target?path.slice(ahead):route(node,target);marker.position.set(target.x,15+elevation(target.x,target.z),target.z)
 if(line){scene.remove(line);line.geometry.dispose();line.material.dispose()}
 line=new T.Line(new T.BufferGeometry().setFromPoints(route3D(path)),new T.LineBasicMaterial({color:0x00ffce}));scene.add(line)
}
function reset(n){
 const p=player().position
 n=n||nearest(p.x,p.z,edges.filter(e=>e.width>=8).map(e=>e.a))
 p.set(n.x,0,n.z);speed=0;gps()
 const next=path[1]||n.next[0][0];angle=Math.atan2(next.x-n.x,next.z-n.z);player().rotation.y=angle
}
reset(start);terrain(car.position)
const shop={x:-58,z:775}
const kiosk=new T.Group();scene.add(kiosk);kiosk.position.set(shop.x,elevation(shop.x,shop.z),shop.z)
box(kiosk,0,1.8,-2,8,3.6,4,0x26374a)
box(kiosk,0,3.65,-1.7,8.5,.25,5,0xf3fcff)
box(kiosk,0,1.3,.05,6.8,2.4,.15,0x92c9dc)
box(kiosk,0,1.2,.17,1.4,2.4,.13,0x162533)
currentTile=kiosk;board('GUN SHOP',0,3.02,.16,7,1,0)

let armed=false,ammo=0,attackDelay=0,hitTime=0,msg='',msgTime=0,stun=0,localEdges=[],localWalks=[],lastPopulation=null
const say=s=>{msg=s;msgTime=2.3}
const arm=box(man,-.4,1.2,.19,.2,.22,.59,0xe05b1d)
box(man,.39,1.1,0,.2,.62,.22,0xe05b1d)
const pistol=box(man,-.4,1.36,.62,.15,.19,.48,0x172638)
const flash=box(scene,0,0,0,.06,.06,1,0xffdb55)
flash.visible=false
const traffic=Array.from({length:24},(_,i)=>({o:vehicle([0x293848,0xb63839,0x819dba,0xe6e5dc,0xeab747,0x22585a][i%6]),pace:7+i%8}))
const crowd=Array.from({length:68},(_,i)=>({i,position:new T.Vector3(),pace:1.1+(i%6)*.12,down:0}))
const bodies=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),crowd.length*7)
bodies.frustumCulled=false;scene.add(bodies)
const dummy=new T.Object3D(),tint=new T.Color()
function drawPeople(){
 let index=0
 for(const a of crowd){
  if(!a.edge)continue
  const p=a.position,level=elevation(p.x,p.z),walk=a.down>0?0:Math.sin(time*8+a.i)*.19
  function part(x,y,z,w,h,d,c){
   if(a.down>0){
    z+=y-.86;y=.25;const original=h;h=d;d=original
   }
   dummy.position.set(p.x+x*Math.cos(a.rot)+z*Math.sin(a.rot),y+level,p.z-x*Math.sin(a.rot)+z*Math.cos(a.rot))
   dummy.rotation.y=a.rot;dummy.scale.set(w,h,d);dummy.updateMatrix()
   bodies.setMatrixAt(index,dummy.matrix);bodies.setColorAt(index++,tint.set(c))
  }
  const coat=[0xc94532,0x3e668c,0x217c81,0xdd9c39,0x69598e,0x395339,0x22273d][a.i%7]
  part(0,1,0,.54,.79,.38,coat);part(0,1.55,0,.38,.38,.36,0xeab989)
  part(0,1.78,0,.45,.22,.44,0x25304b)
  for(const k of [-1,1]){
   part(.14*k,.34,k*walk,.22,.68,.26,0x233145)
   part(.33*k,1.05,-k*walk,.15,.58,.21,coat)
  }
 }
 bodies.count=index;bodies.instanceMatrix.needsUpdate=true
 if(bodies.instanceColor)bodies.instanceColor.needsUpdate=true
}
function onEdge(a){
 const {a:v,b:w,width,d}=a.edge
 const x=(w.x-v.x)/d,z=(w.z-v.z)/d
 const offset=a.edge.foot?a.side*Math.min(.45,width*.22):a.i===undefined?-width*.21*a.dir:(width/2+1.25)*a.side
 a.rot=Math.atan2(x*a.dir,z*a.dir)
 a.position.set(v.x+x*a.along+z*offset,0,v.z+z*a.along-x*offset)
 if(a.o)a.o.rotation.y=a.rot
}
function populate(p,dt){
 if(shared){followWorld(dt);collisions(p);drawPeople();return}
 if(!lastPopulation||distance(p,lastPopulation)>65){
  lastPopulation=p.clone();localEdges=[];localWalks=[]
  for(const t of active)for(const e of t.foot)if(segment(e.a.x,e.a.z,e.b.x,e.b.z,p)<190**2)localWalks.push(e)
  for(const t of active)for(const e of t.edges)if(e.d>7&&segment(e.a.x,e.a.z,e.b.x,e.b.z,p)<190**2)localEdges.push(e)
 }
 for(const a of [...traffic,...crowd]){
  const network=!a.o&&localWalks.length&&(a.i%4!==0||!localEdges.length)?localWalks:localEdges
  if(a.o)a.position=a.o.position
  if(a.down>0){a.down-=dt;continue}
  if(!a.edge||distance(a.position,p)>245){
   a.edge=null
   if(a.o)a.o.visible=false
   for(let j=0;j<12&&network.length;j++){
    a.edge=network[Math.floor(Math.random()*network.length)]
    a.along=Math.random()*a.edge.d;a.dir=Math.random()<.5?1:-1;a.side=Math.random()<.5?1:-1
    onEdge(a)
    if(distance(a.position,p)>(a.o?24:9)&&distance(a.position,p)<220&&(!a.o||!traffic.some(b=>b!==a&&b.edge&&distance(b.position,a.position)<7)))break
    a.edge=null
   }
   if(!a.edge)continue
   if(a.o)a.o.visible=true
  }
  a.along+=a.dir*dt*a.pace
  if(a.along<0||a.along>a.edge.d){
   const end=a.dir>0?a.edge.b:a.edge.a
   const candidates=network.filter(e=>e!==a.edge&&(e.a===end||e.b===end))
   if(candidates.length){
    a.edge=candidates[Math.floor(Math.random()*candidates.length)]
    a.dir=a.edge.a===end?1:-1
   }else a.dir*=-1
   a.along=a.dir>0?0:a.edge.d
  }
  onEdge(a)
 }
 collisions(p);drawPeople()
}
const marks=Array.from({length:16},()=>{
 const o=new T.Mesh(new T.CircleGeometry(.5,12),new T.MeshBasicMaterial({color:0x9b1424,transparent:true,opacity:.88,depthWrite:false}))
 o.rotation.x=-Math.PI/2;o.visible=false;scene.add(o);return {o,life:0}
})
let markId=0
function injure(a,local=true){
 a.down=4
 const m=marks[markId++%marks.length];m.life=6;m.o.visible=true
 m.o.position.set(a.position.x,.09+elevation(a.position.x,a.position.z),a.position.z)
 if(local){
  wanted(26);say('Вызван патруль')
  if(online)send({type:'hit',i:a.i,p:[a.position.x,a.position.z,a.rot]})
 }
}
function collisions(p){
 if(!drive||Math.abs(speed)<3)return
 for(const a of crowd){
  if(!a.edge||a.down>0)continue
  const x=a.position.x-p.x,z=a.position.z-p.z
  if(Math.abs(x*Math.cos(angle)-z*Math.sin(angle))<1.23&&Math.abs(x*Math.sin(angle)+z*Math.cos(angle))<2.45){
   injure(a);speed*=.83
  }
 }
 for(const a of traffic){
  if(a.edge&&cool<=0&&Math.abs(speed)>4&&distance(a.position,p)<2.7){
   speed*=-.25;cool=4;wanted(14)
  }
 }
}
function wanted(seconds){
 if(heat<=0){
  const p=player().position
  cop.position.copy(p);cop.position.x+=42*Math.sin(angle);cop.position.z+=42*Math.cos(angle)
  trail=[];stun=0
 }
 heat=Math.max(heat,seconds)
}
function buy(){
 if(mapOpen)return
 if(drive||distance(man.position,shop)>17)return say('Пешком подойди к Gun Shop')
 const price=armed?100:500
 if(cash<price)return say('Не хватает денег')
 cash-=price;ammo+=12;armed=true;say('Пистолет · +12 патронов')
}
function action(shoot){
 if(drive||attackDelay>0||mapOpen)return
 if(shoot&&(!armed||!ammo))return say('Зайди в Gun Shop за пистолетом и патронами')
 attackDelay=shoot?.32:.5;hitTime=.17
 const p=man.position
 let range=shoot?48:2.6,target=null
 const candidates=crowd.filter(a=>a.edge&&a.down<=0)
 if(heat>0)candidates.push(cop)
 for(const a of candidates){
  const x=a.position.x-p.x,z=a.position.z-p.z,d=Math.hypot(x,z)
  const front=x*Math.sin(angle)+z*Math.cos(angle)
  if(d<range&&front>(shoot?.94:.05)*d){
   const blocked=walls.some(([X,Z,U,V])=>{
    const f=x*(V-Z)-z*(U-X)
    if(!f)return false
    const t=((X-p.x)*(V-Z)-(Z-p.z)*(U-X))/f
    const b=((X-p.x)*z-(Z-p.z)*x)/f
    return t>0&&t<1&&b>=0&&b<=1
   })
   if(!blocked){range=d;target=a}
  }
 }
 if(shoot){
  ammo--;wanted(26)
  const theta=target?Math.atan2(target.position.x-p.x,target.position.z-p.z):angle
  flash.position.set(p.x+Math.sin(theta)*range/2,p.y+1.32,p.z+Math.cos(theta)*range/2)
  flash.rotation.y=theta;flash.scale.z=range;flash.visible=true
 }
 if(target===cop){stun=3.5;say('Патруль остановлен на 3 секунды')}
 else if(target)injure(target)
 else if(!shoot)say('Подойди ближе к прохожему')
}
function interactions(dt){
 for(const m of marks)if(m.life>0){
  m.life-=dt;m.o.material.opacity=Math.max(0,Math.min(.88,m.life));m.o.visible=m.life>0
 }
 attackDelay-=dt;hitTime-=dt;msgTime-=dt;stun-=dt
 if(hitTime<.09)flash.visible=false
 pistol.visible=armed;arm.position.z=hitTime>0?.55:.19
 $('actions').hidden=drive
 const nearby=!drive&&distance(man.position,shop)<=17
 $('buy').hidden=!nearby
 $('buy').textContent=armed?'Патроны 100 ₽':'Пистолет 500 ₽'
 $('shoot').hidden=!armed
 if(!drive&&keys.g)action(true)
}
$('punch').onclick=()=>action(false)
$('shoot').onclick=()=>action(true)
$('buy').onclick=buy
function enter(){
 if(!live||mapOpen)return
 if(Math.abs(speed)>2)return say('Остановись, чтобы выйти')
 if(drive){
  let free=false
  for(const side of [1,-1]){
   man.position.copy(car.position);man.position.x+=side*2*Math.cos(angle);man.position.z-=side*2*Math.sin(angle)
   if(!walls.some(w=>segment(...w,man.position)<.2)){free=true;break}
  }
  if(!free)return say('Нет места для выхода')
 }
 else if(distance(man.position,car.position)>5)return say('Подойди к оранжевой машине')
 else angle=car.rotation.y
 speed=0;drive=!drive;document.querySelector('[data-k=e]').textContent=drive?'Выйти':'Сесть';gps()
}
const key=e=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',Space:'brake'}[e.code]||e.code.slice(3).toLowerCase())
onkeydown=e=>{if(!live)return;let k=key(e);if(e.repeat)return
 if(k==='m'||(mapOpen&&e.code==='Escape')){showMap(!mapOpen);return}
 if(mapOpen)return
 keys[k]=true;if(k==='f')action(false);if(k==='b')buy();if(k==='r')reset();if(k==='e')enter();if(k==='c')view=1-view}
onkeyup=e=>keys[key(e)]=false
onblur=()=>Object.keys(keys).forEach(k=>keys[k]=false)
for(const b of document.querySelectorAll('#pad button')){
 let k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;if(k==='e')enter()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[k]=false
}
$('season').onchange=e=>changeSeason(e.target.value)
$('go').onclick=()=>startDrive()
function startDrive(){
 changeSeason($('season').value)
 const location=pins[$('spawn').value]
 reset(location?nearest(...location,connected):start)
 if($('spawn').value==='Берег Варенгаяхи')car.rotation.y=angle=Math.atan2(1243-car.position.x,1423.3-car.position.z)
 if(online&&!host){
  car.position.x-=6*Math.sin(angle);car.position.z-=6*Math.cos(angle)
 }
 terrain(car.position);refresh=0
 live=true;$('intro').remove();$('reset').style.display='block';$('openMap').style.display='block'}
$('reset').onclick=()=>reset()
function segment(x,z,X,Z,p){
 const dx=X-x,dz=Z-z,k=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1)))
 return (x+dx*k-p.x)**2+(z+dz*k-p.z)**2
}
let street='',steer=0
function step(dt){
 const o=player(),p=o.position,u=Number(!!keys.w)-Number(!!keys.s),turn=Number(!!keys.a)-Number(!!keys.d)
 speed=drive?Math.max(-10,Math.min(38,(speed+u*13*dt)*Math.exp(-dt*(keys.brake?6:u?.18:1)))):u*5
 steer=drive?steer+(turn-steer)*(1-Math.exp(-11*dt)):turn
 angle+=steer*dt*(drive?Math.max(-1,Math.min(1,speed/3))*1.65:2.6)
 o.rotation.y=angle;const old=p.clone()
 p.x+=Math.sin(angle)*speed*dt;p.z+=Math.cos(angle)*speed*dt
 if(Math.abs(p.x-shop.x)<4.4&&p.z>770.6&&p.z<775.4){p.copy(old);speed=0}
 for(const [x,z,X,Z] of walls){
 if(segment(x,z,X,Z,p)<(drive?2:.12)){p.copy(old);speed*=-.2;break}
 }
 refresh-=dt;cool-=dt
 if(refresh<0){
  refresh=1;terrain(p);gps();let best=Infinity
  for(const {a,b,name} of edges)if(name){let d=segment(a.x,a.z,b.x,b.z,p);if(d<best){street=name;best=d}}
  if(best>150**2)street='Вне основной дороги'
 }
 populate(p,dt);interactions(dt)
 if(heat>0){
 heat-=dt;const q=cop.position;if(!trail.length||distance(trail.at(-1),p)>2)trail.push(p.clone())
 const a=cop.rotation.y=Math.atan2(trail[0].x-q.x,trail[0].z-q.z);if(stun<=0){q.x+=Math.sin(a)*dt*14;q.z+=Math.cos(a)*dt*14}
 if(distance(q,trail[0])<1)trail.shift()
 siren.material.color.set(Math.sin(time*20)>0?0xff0000:0x0044ff)
 if(stun<=0&&distance(q,p)<3){heat=0;cash=Math.max(0,cash-300);speed=0;say('Патруль задержал тебя · штраф 300 ₽')}
 }
 if(custom){if(distance(p,custom)<12){custom=null;gps()}}
 else if(drive&&heat<=0&&distance(p,stops[goal])<12){cash+=500;goal=(goal+1)%stops.length;gps()}
}
const atlas=document.createElement('canvas');atlas.width=atlas.height=640
let ax=Infinity,az=Infinity
function basemap(ctx,x,z,w,h,scale){
 const visible=(X,Z,r=0)=>Math.abs(x-X)<w/2+r&&Math.abs(z-Z)<h/2+r
 for(const t of tiles.values()){
  if(!visible(t.x,t.z,560))continue
  for(const poly of t.green){
   ctx.fillStyle='#378566';ctx.beginPath();for(const [X,Z] of poly)ctx.lineTo(X,Z);ctx.fill()
  }
  ctx.lineCap='round'
  for(const e of t.water){
   ctx.strokeStyle='#3188b6';ctx.lineWidth=Math.max(e.width,1.35/scale)
   ctx.beginPath();ctx.moveTo(e.a.x,e.a.z);ctx.lineTo(e.b.x,e.b.z);ctx.stroke()
  }
  if(scale>.20){
   ctx.strokeStyle='#d5bc8a';ctx.lineWidth=Math.max(2,1/scale);ctx.beginPath()
   for(const e of t.foot){ctx.moveTo(e.a.x,e.a.z);ctx.lineTo(e.b.x,e.b.z)}
   ctx.stroke()
  }
 }
 ctx.lineCap='butt'
 if(scale>.13){
  ctx.fillStyle='#29465b'
  for(const [,pts] of houses)if(visible(...pts[0],160)){
   ctx.beginPath();for(const [X,Z] of pts)ctx.lineTo(X,Z);ctx.fill()
  }
 }
 for(const [kind,pts] of airfield){
  ctx.beginPath();for(const [X,Z] of pts)ctx.lineTo(X,Z)
  ctx.strokeStyle='#bacfe1';ctx.lineWidth=kind==='runway'?45:13;ctx.stroke()
 }
 for(const width of [5,8,14]){
  if(scale<.035&&width===5)continue
  ctx.beginPath()
  for(const e of edges)if(e.width===width&&visible(e.a.x,e.a.z,900)){
   ctx.moveTo(e.a.x,e.a.z);ctx.lineTo(e.b.x,e.b.z)
  }
  ctx.strokeStyle=width===5?'#486078':width===8?'#748aa5':'#acc0cc';ctx.lineWidth=Math.max(width,1/scale);ctx.stroke()
 }
}
function mini(p){
 if(Math.hypot(ax-p.x,az-p.z)<140)return
 ax=p.x;az=p.z
 const ctx=atlas.getContext('2d');ctx.setTransform(1,0,0,1,320-ax,320-az)
 ctx.clearRect(ax-320,az-320,640,640);basemap(ctx,ax,az,640,640,1)
}
function addresses(p){
 const labels=[]
 for(const sign of signs){
  let best=120,a
  for(const v of sign.anchors){
   const d=distance(v,p)
   if(d<best){
    const screen=v.clone().project(camera)
    if(screen.z>0&&screen.z<1&&Math.abs(screen.x)<1- Math.min(.85,(sign.text.length*7+24)/W)){best=d;a=v}
   }
  }
  if(!a)continue
  const q=a.clone().project(camera)
  if(q.z<0||q.z>1||Math.abs(q.x)>1)continue
  const x=(q.x+1)*W/2,y=(1-q.y)*H/2
  if(y<115||y>H-90)continue
  const dx=a.x-camera.position.x,dz=a.z-camera.position.z
  const blocked=walls.some(([x,z,X,Z])=>{
   const det=dx*(Z-z)-dz*(X-x)
   if(!det)return false
   const u=x-camera.position.x,v=z-camera.position.z
   const t=(u*(Z-z)-v*(X-x))/det,b=(u*dz-v*dx)/det
   return t>0&&t<.999&&b>=0&&b<=1
  })
  if(!blocked)labels.push({...sign,x,y,best})
 }
 const used=[]
 g.font='bold 13px system-ui'
 for(const {text,x,y,known} of labels.sort((a,b)=>a.best-b.best)){
  const w=g.measureText(text).width+18,left=x-w/2
  if(left<3||left+w>W-3||used.some(r=>Math.abs(r.y-y)<30&&Math.abs(r.x-x)<(r.w+w)/2+6))continue
  g.fillStyle='#102f50ed';g.fillRect(left,y-14,w,25)
  g.fillStyle=known?'#69ffdf':'#f3f8ff';g.fillText(text,left+9,y+3)
  used.push({x,y,w});if(used.length===3)break
 }
}
function ui(p){
 g.clearRect(0,0,W,H)
 if(!live)return
 addresses(p)
 if(msgTime>0||!drive){
  g.fillStyle='#0b1c34ee';g.fillRect(12,107,Math.min(W-24,350),31)
  g.fillStyle='#fff';g.font='bold 13px system-ui'
  g.fillText(msgTime>0?msg:'F · Удар   B · Магазин   '+(armed?'G · Огонь   '+ammo+' патр.':'Gun Shop · '+Math.round(distance(p,shop))+' м'),21,127,W-45)
 }
 if(!drive){g.fillStyle='white';g.fillRect(W/2-2,H/2-2,4,4)}
 const r=Math.min(88,W*.19,H*.17)
 g.save();g.translate(r+16,H-r-116);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#0a1c31ed';g.fill();g.clip()
 g.rotate(angle+Math.PI);g.scale(.9,.9)
 mini(p);g.drawImage(atlas,ax-p.x-320,az-p.z-320)
 g.beginPath();g.moveTo(0,0);for(const n of path)g.lineTo(n.x-p.x,n.z-p.z)
 g.lineWidth=4;g.strokeStyle='#52ffdb';g.stroke()
 g.fillStyle='#ffcc55';g.fillRect(shop.x-p.x-4,shop.z-p.z-4,8,8)
 if(remote){
  const b=buddyPos(),k=Math.min(1,(r-10)/(.9*distance(b,p)||1))
  g.fillStyle='#22ebff';g.fillRect((b.x-p.x)*k-5,(b.z-p.z)*k-5,10,10)
 }
 if(!drive){g.fillStyle='#ff7433';g.fillRect(car.position.x-p.x-4,car.position.z-p.z-4,8,8)}
 if(heat>0){g.fillStyle='#ff3344';g.fillRect(cop.position.x-p.x-4,cop.position.z-p.z-4,8,8)}
 g.restore()
 g.fillStyle='#fff';g.font='bold 20px system-ui';g.fillText('▲',r+7,H-r-109)
 if(remote){g.fillStyle='#082334ee';g.fillRect(12,143,156,26);g.fillStyle='#57faff';g.font='bold 14px system-ui';g.fillText('Друг · '+Math.round(distance(p,buddyPos()))+' м',22,161)}
 g.fillStyle='#071c32e8';g.fillRect(12,12,Math.min(W-96,325),90)
 g.fillStyle='#69ffdf';g.font='bold 12px system-ui';g.fillText('НОВЫЙ УРЕНГОЙ   ·   ЗАКАТ   ·   '+cash+' ₽',24,34,W-124)
 g.fillStyle='white';g.font='bold 16px system-ui';g.fillText(street||'Ленинградский проспект',24,60,W-126)
 g.font='bold 13px system-ui';g.fillStyle=heat>0?'#ff8b89':'#d6efff'
 g.fillText(heat>0?'★ Розыск · '+Math.ceil(heat)+' с':(custom?'Маршрут':'Цель '+(goal+1)+'/6')+'   ·   '+Math.round(distance(p,destination()))+' м   ·   '+(drive?Math.round(Math.abs(speed)*3.6)+' км/ч':'Пешком'),24,85)
}
let last=0
function animate(ms){
 let dt=Math.min(.04,(ms-last)/1000);last=ms;time+=dt;waveClock.value+=dt
 if(live)sync(ms,dt)
 if(mapOpen){requestAnimationFrame(animate);return}
 if(live)step(dt)
 man.visible=!drive;cop.visible=heat>0
 const p=player().position,a=live?angle:angle+.55+.13*Math.sin(time*.4),back=live?(drive?view?18:8:5):11
 for(const o of [car,cop,buddyCar,buddyCop])placeVehicle(o)
 for(const npc of traffic)if(npc.o.visible)placeVehicle(npc.o)
 for(const o of [man,buddyMan])o.position.y=elevation(o.position.x,o.position.z)
 const eyeX=p.x-back*Math.sin(a),eyeZ=p.z-back*Math.cos(a)
 camera.position.set(eyeX,elevation(eyeX,eyeZ)+(live?(drive?view?11:4:2.7):4),eyeZ)
 const aheadX=p.x+5*Math.sin(a),aheadZ=p.z+5*Math.cos(a)
 camera.lookAt(aheadX,elevation(aheadX,aheadZ)+1.1,aheadZ)
 daylight();effects(p);headlights.intensity=nightLevel*60
 renderer.render(scene,camera);ui(p);requestAnimationFrame(animate)
}
requestAnimationFrame(animate)

const pins={...greenNames,'Берег Варенгаяхи':[1252.9,1444.3],'Gun Shop':[-58,775],'Аэропорт':[-6446,1890],'Гудзон':[103,-2705],'ТРЦ Проспект':[701,557],'Богоявленский собор':[-557,805],'Храм Серафима':[405,-2156],'Вокзал':[953,22],'Лимбяяха':districts['Лимбяяха'],'Коротчаево':districts['Коротчаево']}
const overview={'Северная часть':[0,-3200],'Южная часть':[0,700],'Аэропорт':pins['Аэропорт'],'Лимбяяха':pins['Лимбяяха'],'Коротчаево':pins['Коротчаево']}
const chart=$('cityMap'),pen=chart.getContext('2d')
let cx=0,cz=0,zoom=.4,drag=null,chosen=null,preview=[]
function drawMap(){
 chart.width=W;chart.height=H
 pen.save();pen.translate(W/2,H/2);pen.scale(zoom,zoom);pen.translate(-cx,-cz)
 basemap(pen,cx,cz,W/zoom,H/zoom,zoom)
 const p=player().position
 pen.beginPath();pen.moveTo(p.x,p.z)
 for(const n of preview)pen.lineTo(n.x,n.z)
 pen.lineWidth=4/zoom;pen.strokeStyle='#48ffda';pen.stroke()
 pen.restore()
 const sx=x=>W/2+(x-cx)*zoom,sy=z=>H/2+(z-cz)*zoom
 const used=[],seen=new Set()
 pen.font='bold 12px system-ui';pen.textAlign='center'
 const labels=zoom<.075?overview:{...pins,...districts}
 for(const [name,[X,Z]] of Object.entries(labels)){
  const x=sx(X),y=sy(Z)
  if(x<22||x>W-22||y<50||y>H-55)continue
  const txt=name.replace('микрорайон ','')
  const width=pen.measureText(txt).width+14
  const left=Math.max(5,Math.min(W-width-5,x-width/2))
  const row=[y-22,y+22,y-45,y+45].find(v=>v>55&&v<H-55&&!used.some(a=>Math.abs(a.y-v)<21&&Math.abs(a.x-left-width/2)<(a.width+width)/2))
  if(!row)continue
  const col=pins[name]?'#ffcd76':'#bcf7ff'
  pen.fillStyle=col;pen.fillRect(x-2,y-2,5,5)
  pen.fillStyle='#0a1c30e8';pen.fillRect(left,row-10,width,20)
  pen.fillStyle=col;pen.fillText(txt,left+width/2,row+4)
  used.push({x:left+width/2,y:row,width})
 }
 if(zoom>.04)for(const t of tiles.values()){
  if(Math.abs(t.x-cx)>W/zoom/2+300||Math.abs(t.z-cz)>H/zoom/2+300)continue
  for(const {a,name} of t.water){
   if(!name||seen.has(name))continue
   const x=sx(a.x),y=sy(a.z)
   if(x<55||x>W-55||y<85||y>H-85||used.some(v=>Math.abs(v.x-x)<112&&Math.abs(v.y-y)<26))continue
   seen.add(name);used.push({x,y,width:120})
   pen.strokeStyle='#102b45';pen.lineWidth=4;pen.strokeText(name,x,y);pen.fillStyle='#73dfff';pen.fillText(name,x,y)
  }
 }
 if(zoom>.32)for(const {a,name} of edges){
  if(!name||seen.has(name))continue
  const x=sx(a.x),y=sy(a.z)
  if(x<70||x>W-70||y<75||y>H-75||used.some(v=>Math.abs(v.x-x)<170&&Math.abs(v.y-y)<35))continue
  used.push({x,y});seen.add(name)
  pen.lineWidth=4;pen.strokeStyle='#112437';pen.strokeText(name,x,y);pen.fillStyle='#d5e7ff';pen.fillText(name,x,y)
 }
 if(zoom>1.3)for(const sign of signs){
  const v=sign.anchors[0];pen.fillStyle='#a5c2d4';pen.fillText(sign.text.split(', ').pop(),sx(v.x),sy(v.z))
 }
 for(const [n,col,msg] of [...(remote?[[buddyPos(),'#22ebff','Друг']]:[]),[chosen,'#60ffda','Цель'],[p,'#ffb54d','Ты']]){
  pen.beginPath();pen.arc(sx(n.x),sy(n.z),8,0,7);pen.fillStyle=col;pen.fill()
  pen.strokeStyle='#071425';pen.strokeText(msg,sx(n.x),sy(n.z)-15);pen.fillText(msg,sx(n.x),sy(n.z)-15)
 }
}
function selectPoint(n){
 chosen=n
 const p=player().position
 preview=route(nearest(p.x,p.z,connected),n)
 let length=0,last=p
 for(const v of preview){length+=distance(last,v);last=v}
 $('hint').textContent='По дорогам ≈ '+Math.round(length)+' м · Нажми для смены цели'
 drawMap()
}
function centerOnPlayer(){
 const p=player().position;cx=p.x;cz=p.z;zoom=Math.max(.24,Math.min(W,H)/1150);drawMap()
}
function showMap(open){
 mapOpen=open;$('navigation').hidden=!open;drag=null;onblur()
 if(!open){fingers.clear();gap=0;return}
 chosen=destination();centerOnPlayer();selectPoint(chosen)
}
$('openMap').onclick=()=>showMap(true)
$('closeMap').onclick=()=>showMap(false)
$('centerMap').onclick=centerOnPlayer
$('navigate').onclick=()=>{custom=chosen===stops[goal]?null:chosen;gps();showMap(false)}
$('cancelRoute').onclick=()=>{custom=null;gps();showMap(false)}
function scaleChart(k,x=W/2,y=H/2){
 const old=zoom;zoom=Math.max(.002,Math.min(4,zoom*k))
 cx+=(x-W/2)*(1/old-1/zoom);cz+=(y-H/2)*(1/old-1/zoom);drawMap()
}
$('plus').onclick=()=>scaleChart(1.6)
$('minus').onclick=()=>scaleChart(1/1.6)
chart.onwheel=e=>{e.preventDefault();scaleChart(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)}
$('whole').onclick=()=>{cx=30200;cz=6500;zoom=Math.min((W-60)/83500,(H-160)/34000);drawMap()}
$('places').onchange=e=>{
 const name=e.target.value;if(!pins[name])return
 const [x,z]=pins[name];cx=x;cz=z;zoom=.56
 selectPoint(nearest(x,z,connected));e.target.value=''
}
const fingers=new Map()
let gap=0
function pinch(){
 const [a,b]=fingers.values()
 const d=Math.hypot(a.x-b.x,a.y-b.y)
 if(gap&&d)scaleChart(d/gap,(a.x+b.x)/2,(a.y+b.y)/2)
 gap=d;drag=null
}
chart.onpointerdown=e=>{
 chart.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(fingers.size>1)return pinch()
 drag={x:e.clientX,y:e.clientY,cx,cz,moved:false}
}
chart.onpointermove=e=>{
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(fingers.size>1)return pinch()
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>5)drag.moved=true
 if(drag.moved){cx=drag.cx-dx/zoom;cz=drag.cz-dy/zoom;drawMap()}
}
chart.onpointerup=e=>{
 fingers.delete(e.pointerId);gap=0
 if(drag&&!drag.moved)selectPoint(nearest(cx+(e.clientX-W/2)/zoom,cz+(e.clientY-H/2)/zoom,connected))
 drag=null
}
chart.onpointercancel=()=>{drag=null;gap=0;fingers.clear()}
onresize=()=>{resize();if(mapOpen)drawMap()}

// Shared street simulation near the host. Players keep their own car, cash and wanted level.
const buddyCar=vehicle(0x14cede),buddyCop=vehicle(0xe4efff),buddyMan=man.clone()
scene.add(buddyMan)
buddyMan.children[0].material=new T.MeshLambertMaterial({color:0x00cddd})
box(buddyCop,0,1.78,0,1.3,.19,.3,0x125fff)
const friend={car:buddyCar,man:buddyMan,cop:buddyCop}
for(const o of Object.values(friend))o.visible=false
let peer=null,wire=null,host=false,online=false,remote=null,shared=false,roomTimer,version=0,lastSent=0,worldFrame=null
const lobby=$('lobby'),info=$('info')
const list=[...crowd,...traffic]
function stopRoom(message){
 version++;clearTimeout(roomTimer)
 const old=peer;peer=null;wire=null;online=false;remote=null;worldFrame=null;shared=false
 if(old)old.destroy()
 for(const o of Object.values(friend))o.visible=false
 for(const a of list)if(a.edge===true)a.edge=null
 if(live){say('Друг отключился · продолжаешь один');return}
 info.textContent=message
 $('make').disabled=$('join').disabled=$('spawn').disabled=$('season').disabled=false
}
function send(data){if(wire?.open)wire.send(data)}
function room(create){
 const code=create?String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000):$('code').value.trim()
 if(!/^\d{6}$/.test(code)){info.textContent='Введи шесть цифр';return}
 stopRoom('Подключение…');host=create
 const token=version,id='polar89-duo-v2-'+code
 const fail=msg=>{if(token===version)stopRoom(msg)}
 $('make').disabled=$('join').disabled=$('spawn').disabled=$('season').disabled=true
 roomTimer=setTimeout(()=>fail('Нет ответа. Проверь сеть и повтори.'),20000)
 try{
 const server=peer=new Peer(create?id:undefined,{debug:0})
 function attach(conn){
  if(token!==version||wire){conn.close();return}
  wire=conn
  clearTimeout(roomTimer);roomTimer=setTimeout(()=>fail('Соединение не установлено. Попробуй другую сеть.'),20000)
  conn.on('error',()=>fail('Ошибка связи. Попробуй другую сеть.'))
  conn.on('close',()=>fail('Соединение закрыто'))
  conn.on('open',()=>{
   if(token!==version)return
   clearTimeout(roomTimer)
   roomTimer=setTimeout(()=>fail('Нет ответа от друга'),12000)
   if(create)send({type:'spawn',place:$('spawn').value,season})
  })
  conn.on('data',d=>{
   if(token!==version||!d)return
   if(!live&&!create&&d.type==='spawn'&&typeof d.place==='string'){
    $('spawn').value=d.place;$('season').value=Object.hasOwn(climates,d.season)?d.season:'winter'
    send({type:'ready'});return
   }else if(!live&&create&&d.type==='ready'){send({type:'start'})}
   else if(!live&&!create&&d.type==='start'){clearTimeout(roomTimer)}
   else if(live){receive(d);return}
   else return
   clearTimeout(roomTimer);online=true;startDrive()
  })
 }
 server.on('connection',conn=>{if(create)attach(conn);else conn.close()})
 server.on('error',e=>fail(e.type==='peer-unavailable'?'Комната не найдена. Проверь код.':'Нет соединения. Создай комнату заново.'))
 server.on('open',()=>{
  if(token!==version)return
  if(create){clearTimeout(roomTimer);info.textContent='Код '+code+' · Ждём друга';$('code').value=code}
  else attach(server.connect(id,{reliable:true,serialization:'json'}))
 })
 server.on('disconnected',()=>{if(token===version&&!wire?.open)fail('Связь прервалась. Попробуй ещё раз.')})
 }catch{fail('Сетевая игра недоступна в этом браузере')}
}
$('duo').onclick=()=>{lobby.hidden=false;$('go').hidden=$('duo').hidden=$('keys').hidden=true}
$('back').onclick=()=>{stopRoom('');lobby.hidden=true;$('go').hidden=$('duo').hidden=$('keys').hidden=false}
$('code').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,6)}
$('make').onclick=()=>room(true)
$('join').onclick=()=>room(false)
function point(o){return [o.position.x,o.position.z,o.rotation.y]}
function validPoint(a){return Array.isArray(a)&&a.length===3&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<150000)}
function receive(d){
 if(d.type==='hit'&&Number.isInteger(d.i)&&validPoint(d.p)){
  const a=crowd[d.i]
  if(a&&a.edge&&distance(a.position,{x:d.p[0],z:d.p[1]})<9)injure(a,false)
  return
 }
 if(d.type!=='frame'||!validPoint(d.car)||!validPoint(d.man)||!validPoint(d.cop))return
 remote=d
 if(!host&&Number.isFinite(d.wave)&&Math.abs(d.wave-waveClock.value)>.2)waveClock.value=d.wave
 if(!host&&Array.isArray(d.world)&&d.world.length===list.length)worldFrame=d.world
}
function smooth(o,data,alpha){
 const [x,z,r]=data
 const k=Math.hypot(o.position.x-x,o.position.z-z)>12?1:alpha
 o.position.x+=(x-o.position.x)*k;o.position.z+=(z-o.position.z)*k
 o.rotation.y+=Math.atan2(Math.sin(r-o.rotation.y),Math.cos(r-o.rotation.y))*k
}
function buddyPos(){return remote?.foot?buddyMan.position:buddyCar.position}
function sync(ms,dt){
 if(!online)return
 if(remote){
  const k=1-Math.exp(-dt*20)
  for(const key of ['car','man','cop'])smooth(friend[key],remote[key],k)
  buddyCar.visible=true;buddyMan.visible=!!remote.foot;buddyCop.visible=!!remote.wanted
  const nearby=!host&&worldFrame&&distance(buddyPos(),player().position)<175
  if(shared&&!nearby){for(const a of list)a.edge=null;worldFrame=null}
  shared=!!nearby
 }
 if(ms-lastSent<65||!wire?.open||wire.dataChannel?.bufferedAmount>48000)return
 lastSent=ms
 const frame={type:'frame',wave:waveClock.value,car:point(car),man:point(man),cop:point(cop),foot:!drive,wanted:heat>0}
 if(host&&(!remote||distance(player().position,buddyPos())<220))frame.world=list.map(a=>a.edge?[+a.position.x.toFixed(2),+a.position.z.toFixed(2),+a.rot.toFixed(2),a.down>0]:null)
 send(frame)
}
function followWorld(dt){
 for(let i=0;i<list.length;i++){
  const a=list[i],v=worldFrame[i]
  if(a.o)a.position=a.o.position
  if(!Array.isArray(v)||!validPoint(v.slice(0,3))){a.edge=null;if(a.o)a.o.visible=false;continue}
  const k=a.edge&&Math.hypot(a.position.x-v[0],a.position.z-v[1])<10?1-Math.exp(-dt*22):1
  a.position.x+=(v[0]-a.position.x)*k;a.position.z+=(v[1]-a.position.z)*k
  a.rot=v[2];a.edge=true
  if(a.o){a.o.visible=true;a.o.rotation.y=a.rot}
  else a.down=v[3]?.23:Math.max(0,(a.down||0)-dt)
 }
}
