import React,{useEffect,useRef} from 'react'
import * as THREE from 'three'
import './arbor.css'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
const rnd=(a=1,b=0)=>b+Math.random()*(a-b)
// procedural sprite: hanging cluster, wide at top, tapering down
function sprite(cols,n,r,taper=true){
 const c=document.createElement('canvas');c.width=128;c.height=192;const g=c.getContext('2d')
 for(let i=0;i<n;i++){const t=i/n,w=taper?48*(1-t)+5:46,x=64+rnd(w,-w),y=14+t*160
  const gr=g.createRadialGradient(x-2,y-2,1,x,y,r);gr.addColorStop(0,cols[1]);gr.addColorStop(1,cols[0])
  g.fillStyle=gr;g.beginPath()
  for(let k=0;k<5;k++){const a=k*1.2566+i;g.moveTo(x,y);g.arc(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.55,0,7)}g.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const KINDS=[[['#6E4FC8','#DCC8FF'],190,6,.3],[['#D8466E','#FFC2DE'],120,7,.26],[['#F0A060','#FFD8A8'],90,8,.1],[['#4E2860','#762648'],60,12,.34]]
const VS=`uniform float uT,uBurst,uScroll,uPx,uAsp;uniform vec2 uM;attribute vec3 away;attribute float s;varying float vF,vG,vS,vB;
void main(){vec3 p=position;p.z=mod(p.z+uScroll+60.,64.)-60.;
p.x+=sin(uT*.8+s*20.)*.15;float b=uBurst*uBurst*(3.-2.*uBurst);p=mix(p,away,b);
vec4 mv=modelViewMatrix*vec4(p,1.);vec4 c=projectionMatrix*mv;vec2 d=c.xy/c.w-uM;d.x*=uAsp;
float h=smoothstep(.3,0.,length(d))*(1.-b);c.xy+=normalize(d+.001)*h*.07*c.w;
gl_Position=c;gl_PointSize=min(256.,uPx*(.45+s*.55)/-mv.z)*(1.-b*.75);vF=smoothstep(60.,12.,-mv.z)*smoothstep(1.,5.,-mv.z);vG=h;vB=clamp((9.+mv.z)*.7,0.,4.)+clamp((-mv.z-30.)*.09,0.,2.5);vS=sin(uT+s*30.)*.12;}`
const FS=`uniform sampler2D map;uniform float uBurst;varying float vF,vG,vS,vB;
void main(){vec2 q=gl_PointCoord-.5;float c=cos(vS),n=sin(vS);vec2 uv=mat2(c,n,-n,c)*q;uv.x*=1.5;uv+=.5;
vec4 t=texture2D(map,vec2(uv.x,1.-uv.y),vB);if(uv.x<0.||uv.x>1.)t.a=0.;
float orb=smoothstep(.5,0.,length(q));vec4 col=mix(t,vec4(max(t.rgb,vec3(.9,.55,.45)),orb),uBurst);
if(col.a<.05)discard;gl_FragColor=vec4(col.rgb*(.78+vG*1.2)*vF,col.a*vF);
#include <colorspace_fragment>
}`

export default function Arbor({burst}){
 const host=useRef(),pet=useRef(),want=useRef(burst);want.current=burst
 useEffect(()=>{
  const el=host.current,cv=pet.current,g=cv.getContext('2d')
  const R=new THREE.WebGLRenderer({antialias:true});el.appendChild(R.domElement);R.setClearColor('#050308')
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,100)
  const comp=new EffectComposer(R);comp.addPass(new RenderPass(scene,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(512,512),.22,.3,.8));comp.addPass(new OutputPass())
  const U={uT:{value:0},uBurst:{value:0},uScroll:{value:0},uPx:{value:600},uAsp:{value:1},uM:{value:new THREE.Vector2(9,9)}}
  const small=innerWidth<820
  const layers=KINDS.map(([cols,n,r,share],k)=>{
   const N=Math.round((small?5000:13000)*share),P=[],A=[],S=[]
   for(let i=0;i<N;i++){
    // arch: top and sides only, open centre
    const a=rnd(Math.PI*1.25,-Math.PI*.25),z=rnd(4,-60),rad=rnd(9,4.8)+Math.sin(z*.35+a*3)*1.1+(Math.random()<.12?rnd(0,-3):0)
    P.push(Math.cos(a)*rad*(small?.7:1.35),Math.sin(a)*rad*.8+rnd(.6,-.6)-1,z)
    A.push(rnd(30,-30),rnd(20,-20),rnd(0,-40));S.push(Math.random())}
   const geo=new THREE.BufferGeometry()
   geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('away',new THREE.Float32BufferAttribute(A,3));geo.setAttribute('s',new THREE.Float32BufferAttribute(S,1))
   const m=new THREE.ShaderMaterial({uniforms:{...U,map:{value:sprite(cols,n,r,k!==3)}},vertexShader:VS,fragmentShader:FS,transparent:true,alphaTest:.05})
   const pts=new THREE.Points(geo,m);pts.frustumCulled=false;scene.add(pts);return pts})
  let W,H,petals
  const make=top=>({x:rnd(W),y:top?rnd(-60,-330):rnd(H),z:Math.random(),f:rnd(7),c:['#ffc2de','#ffd0d9','#e0cbff','#ffdcb4'][rnd(4)|0]})
  const size=()=>{W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio);R.setPixelRatio(d);R.setSize(W,H);comp.setPixelRatio(d);comp.setSize(W,H)
   cam.aspect=W/H;cam.updateProjectionMatrix();U.uPx.value=H*d*.7;U.uAsp.value=W/H;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)
   petals=Array.from({length:Math.min(80,Math.max(30,W*H/18000|0))},()=>make())}
  size()
  let target=0,mx=9,my=9,ty=null,last=0,raf
  const move=e=>{mx=e.clientX/W*2-1;my=1-e.clientY/H*2}
  const wheel=e=>{target+=e.deltaY*.008}
  const tstart=e=>{ty=e.touches[0].clientY}
  const tmove=e=>{const y=e.touches[0].clientY;target+=(ty-y)*.04;ty=y}
  const on=[['pointermove',move],['wheel',wheel],['touchstart',tstart],['touchmove',tmove],['resize',size]]
  on.forEach(([n,f])=>addEventListener(n,f,{passive:true}))
  const tick=now=>{const dt=Math.min(.05,(now-last)/1000);last=now
   const b=U.uBurst.value;U.uBurst.value=b+((want.current?1:0)-b)*Math.min(1,dt*(want.current?2.5:3))
   if(!want.current)target+=dt*.5
   U.uScroll.value+=(target-U.uScroll.value)*Math.min(1,dt*4);U.uT.value=now/1000;U.uM.value.lerp(new THREE.Vector2(mx,my),.12)
   cam.rotation.x=Math.sin(now/4000)*.015;comp.render()
   g.clearRect(0,0,W,H)
   petals.forEach((p,i)=>{const gust=U.uBurst.value,s=5+p.z*p.z*22
    p.y+=(18+p.z*46)*(1+gust*.6)*dt;p.x+=Math.sin(now/900+p.f)*20*dt+Math.sign(p.x-W/2)*260*gust*p.z*dt
    if(p.y>H+40||p.x<-40||p.x>W+40)petals[i]=make(true)
    g.save();g.translate(p.x,p.y);g.rotate(Math.sin(now/1500+p.f));g.scale(.25+.75*Math.abs(Math.cos(now/600+p.f)),1)
    g.globalAlpha=.6+p.z*.4;g.fillStyle=p.c;g.beginPath();g.moveTo(0,s/2);g.bezierCurveTo(-s*.6,0,-s*.3,-s*.6,0,-s*.35);g.bezierCurveTo(s*.3,-s*.6,s*.6,0,0,s/2);g.fill();g.restore()})
   raf=requestAnimationFrame(tick)}
  raf=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(raf);on.forEach(([n,f])=>removeEventListener(n,f));layers.forEach(l=>{l.geometry.dispose();l.material.uniforms.map.value.dispose();l.material.dispose()});comp.dispose();R.dispose();el.innerHTML=''}
 },[])
 return <><div ref={host} className="valley" aria-hidden="true"/><canvas ref={pet} className="petals" aria-hidden="true"/></>
}
