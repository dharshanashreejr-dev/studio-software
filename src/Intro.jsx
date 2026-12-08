import React,{useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import './intro.css'
const NAMES=['Muhurtham','Seer','Haldi','Mehendi','Reception','Engagement']
const TONE=['#7a1f2b','#8a5a12','#a77b00','#2f5d34','#1f3f6d','#6d2455']
// Real photos: public/photos/muhurtham-1.jpg ... engagement-4.jpg
function card(i,n){
 const c=document.createElement('canvas');c.width=512;c.height=320;const g=c.getContext('2d')
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace
 g.fillStyle=TONE[i];g.fillRect(0,0,512,320);g.fillStyle='#fff';g.font='44px serif';g.textAlign='center';g.fillText(NAMES[i],256,175)
 const img=new Image()
 img.onload=()=>{const s=Math.max(512/img.width,320/img.height),w=img.width*s,h=img.height*s;g.drawImage(img,(512-w)/2,(320-h)/2,w,h);t.needsUpdate=true}
 img.src=`/photos/${NAMES[i].toLowerCase()}-${n}.jpg`
 return t}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

export default function Intro({onDone}){
 const host=useRef(),[slide,setSlide]=useState(-1)
 useEffect(()=>{
  const el=host.current,R=20
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));el.appendChild(renderer.domElement)
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.1,200)
  const tex=NAMES.flatMap((_,i)=>[1,2,3,4].map(n=>card(i,n)))
  const geo=new THREE.PlaneGeometry(2.7,1.7),mats=tex.map(map=>new THREE.MeshBasicMaterial({map}))
  for(let col=0;col<42;col++)for(let row=0;row<6;row++){
   const a=col/42*Math.PI*2,m=new THREE.Mesh(geo,mats[(col*5+row*7)%mats.length])
   m.position.set(Math.sin(a)*R,row*1.95+1,Math.cos(a)*R);m.lookAt(0,m.position.y,0);scene.add(m)}
  const floor=new THREE.Mesh(new THREE.CircleGeometry(R-1,64),new THREE.MeshBasicMaterial({color:'#8d7f66'}));floor.rotation.x=-Math.PI/2;scene.add(floor)
  const big=new THREE.Mesh(new THREE.PlaneGeometry(8,5),new THREE.MeshBasicMaterial({map:tex[0]}));big.visible=false;scene.add(big)
  const size=()=>{renderer.setSize(el.clientWidth,el.clientHeight);cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix()}
  size();addEventListener('resize',size)
  const A=new THREE.Vector3(),B=new THREE.Vector3(),look=new THREE.Vector3()
  let raf,start,last=-1,done=false
  const tick=now=>{start??=now;const t=(now-start)/1000
   if(t<4.5){ // glide along the curved wall
    const a=t*.32;cam.position.set(Math.sin(a)*14,5,Math.cos(a)*14);look.set(Math.sin(a+.9)*18,5.5,Math.cos(a+.9)*18)
   }else if(t<7){ // rise overhead, then settle facing the wall
    const up=ease((t-4.5)/1.2),down=ease((t-5.9)/1.1),a=1.44
    A.set(Math.sin(a)*14,5,Math.cos(a)*14).lerp(B.set(0,24,.1),up).lerp(B.set(0,5,2),down);cam.position.copy(A)
    A.set(Math.sin(a+.9)*18,5.5,Math.cos(a+.9)*18).lerp(B.set(0,0,0),up).lerp(B.set(0,5,20),down);look.copy(A)
   }else{ // pull cards off the wall one by one
    const k=Math.min(NAMES.length-1,Math.floor((t-7)/1.8)),p=ease((t-7-k*1.8)/.8)
    if(k!==last){last=k;big.material.map=tex[k*4];big.visible=true;setSlide(k)}
    cam.position.set(0,5,2);look.set(0,5,20)
    big.position.set(2.2*p,5.4,19-8*p);big.scale.setScalar(.35+.65*p);big.rotation.y=Math.PI+.18*p
   }
   cam.lookAt(look);renderer.render(scene,cam)
   if(t>7+NAMES.length*1.8&&!done){done=true;onDone()}
   raf=requestAnimationFrame(tick)}
  raf=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);tex.forEach(t=>t.dispose());renderer.dispose();el.innerHTML=''}
 },[])
 return <div className="intro">
  <div ref={host} className="stage"/>
  <b className="brand">Studio demo</b>
  {slide>=0&&<div key={slide} className="title"><h1>{NAMES[slide]}</h1><p>{slide+1} / {NAMES.length}</p></div>}
  <button onClick={onDone}>Skip to login</button>
 </div>
}
