import React,{useState,useEffect} from 'react'
import './client.css'
import Icon from './Icon.jsx'
import {load,patch,photosOf,put,strip,MOMENTS} from './store.js'
const fmtDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}):(d||'')
function Clock(){const [s,setS]=useState(0);useEffect(()=>{const t=setInterval(()=>setS(x=>x+1),1000);return()=>clearInterval(t)},[]);return <b>{Math.floor(s/60)}:{String(s%60).padStart(2,'0')}</b>}
export default function Gallery({eventId,onExit,preview}){
 const [ev,setEv]=useState(()=>load().find(e=>e.id===eventId)),[photos,setPhotos]=useState(null)
 const [folder,setFolder]=useState(Object.keys(ev.folders)[0]),[rec,setRec]=useState(null),[msg,setMsg]=useState('')
 const [big,setBig]=useState(null),[confirm,setConfirm]=useState(false),[delId,setDelId]=useState(null)
 useEffect(()=>{photosOf(eventId).then(setPhotos).catch(()=>setMsg('Could not read photos in this browser.'))},[])
 useEffect(()=>{const k=e=>e.key==='Escape'&&setBig(null);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
 if(!photos) return <div className="cg"><p className="cg-load">{msg||'Loading your photos...'}</p></div>
 const locked=ev.stage>=2||!!preview, picked=photos.filter(p=>p.mark==='Select'), extra=Math.max(0,picked.length-ev.limit)
 const update=(id,change)=>setPhotos(list=>list.map(p=>{if(p.id!==id)return p;const n={...p,...change};put(strip(n));
  const done=list.map(x=>x.id===id?n:x).filter(x=>x.mark==='Select').length;patch(eventId,{done,stage:done?1:0});return n}))
 const voice=async id=>{if(rec){rec.r.stop();return}
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),r=new MediaRecorder(st),parts=[]
   r.ondataavailable=e=>parts.push(e.data)
   r.onstop=()=>{const v=new Blob(parts,{type:r.mimeType});update(id,{voice:v,audio:URL.createObjectURL(v)});st.getTracks().forEach(t=>t.stop());setRec(null)}
   r.start();setRec({id,r})}catch{setMsg('Microphone is not available. Allow access and try again.')}}
 const removeVoice=p=>{if(p.audio)URL.revokeObjectURL(p.audio);update(p.id,{voice:null,audio:null});setDelId(null)}
 const submit=()=>{patch(eventId,{stage:2,done:picked.length});setEv({...ev,stage:2});setConfirm(false)}
 const pct=Math.min(1,picked.length/ev.limit),R=22,C=2*Math.PI*R, cover=photos[0]?.url
 const inFolder=photos.filter(p=>p.folder===folder)
 return <div className="cg">
  {preview&&<div className="cg-preview"><span>Preview mode. This is exactly what your client sees. Selecting is switched off here.</span><button onClick={onExit}>Back to studio</button></div>}
  <header className="cg-hero" style={cover?{backgroundImage:`linear-gradient(180deg,#1a0f2699,#1a0f26f2),url(${cover})`}:undefined}>
   <div className="cg-top"><b className="cg-brand">✺ Studio demo</b>{!preview&&<button className="cg-out" onClick={onExit}><Icon n="logout" size={16}/>Sign out</button>}</div>
   <div><p className="cg-kicker">{fmtDate(ev.date)}</p><h1>{ev.name}</h1><p className="cg-lead">Your photos are ready. Mark the ones you love, add a note if you like, and submit when you are done.</p></div>
  </header>

  <div className="cg-wrap">
   <div className="cg-bar">
    <svg className="cg-ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r={R} className="trk"/><circle cx="26" cy="26" r={R} className="val" strokeDasharray={C} strokeDashoffset={C*(1-pct)} transform="rotate(-90 26 26)"/></svg>
    <div className="cg-count"><b>{picked.length} of {ev.limit} selected</b>{extra>0?<span className="warn">{extra} extra = {Math.ceil(extra/4)} sheet(s), ₹{Math.ceil(extra/4)*250}</span>:<span>{Math.max(0,ev.limit-picked.length)} left in your album</span>}</div>
    {confirm?<div className="cg-confirm"><span>Submit {picked.length} photos? You cannot change them after this.</span><button className="ghost" onClick={()=>setConfirm(false)}>Cancel</button><button className="main" onClick={submit}>Yes, submit</button></div>
     :<button className="main" disabled={locked||!picked.length} onClick={()=>setConfirm(true)}>{ev.stage>=2?<><Icon n="lock" size={16}/>Submitted and locked</>:'Submit selection'}</button>}
   </div>
   {ev.stage>=2&&!preview&&<p className="cg-done"><Icon n="tick"/>Your selection is with the studio. We will start designing your album.</p>}
   {msg&&<p className="cg-alert" role="alert">{msg}</p>}

   <div className="cg-tabs">{Object.keys(ev.folders).map(f=>{const n=picked.filter(p=>p.folder===f).length,t=photos.filter(p=>p.folder===f).length
    return <button key={f} aria-pressed={folder===f} onClick={()=>setFolder(f)}>{f}<small>{n}/{t}</small></button>})}</div>
   {MOMENTS.some(m=>photos.some(p=>p.moment===m))&&<p className="cg-rituals">{MOMENTS.filter(m=>photos.some(p=>p.moment===m)).map(m=>{const ok=picked.some(p=>p.moment===m);return <span key={m} className={ok?'ok':''}>{ok?'✓ ':'Missing: '}{m}</span>})}</p>}

   {!inFolder.length&&<div className="cg-empty"><Icon n="image" size={34}/><b>No photos in {folder} yet</b><span>The studio has not uploaded photos to this folder. Check back soon.</span></div>}
   <div className="cg-grid">{inFolder.map(p=><figure key={p.id} className={'cg-card '+(p.mark||'')}>
    <button className="cg-img" onClick={()=>setBig(p)} aria-label={'View '+p.name+' larger'}><img src={p.url} alt={p.name}/>{p.mark&&<span className={'cg-badge '+p.mark}>{p.mark}</span>}</button>
    <div className="cg-seg">{['Select','Maybe','Reject'].map(m=><button key={m} disabled={locked} aria-pressed={p.mark===m} className={m} onClick={()=>update(p.id,{mark:p.mark===m?'':m})}>{m}</button>)}</div>
    <div className="cg-more">
     <select aria-label="Photo purpose" disabled={locked} value={p.tag||''} onChange={e=>update(p.id,{tag:e.target.value})}>{['','Album cover','Frame','Parents album','Thank-you card'].map(t=><option key={t} value={t}>{t||'Purpose tag'}</option>)}</select>
     <button className={'cg-mic'+(rec?.id===p.id?' on':'')} disabled={locked||(rec&&rec.id!==p.id)} onClick={()=>voice(p.id)}><Icon n="mic" size={15}/>{rec?.id===p.id?'Stop':p.audio?'Re-record':'Voice note'}</button></div>
    {rec?.id===p.id&&<p className="cg-rec" role="status"><i/>Recording <Clock/><span>Tap Stop to save</span></p>}
    {p.audio&&rec?.id!==p.id&&<div className="cg-voice"><audio controls src={p.audio}/>
     {delId===p.id?<span className="cg-ask"><button className="yes" onClick={()=>removeVoice(p)}>Delete</button><button onClick={()=>setDelId(null)}>Keep</button></span>
      :<button className="cg-del" disabled={locked} aria-label="Delete voice note" title="Delete voice note" onClick={()=>setDelId(p.id)}><Icon n="trash" size={16}/></button>}</div>}
   </figure>)}</div>
  </div>
  {big&&<div className="cg-lightbox" onClick={()=>setBig(null)} role="dialog" aria-label={big.name}><img src={big.url} alt={big.name}/><button aria-label="Close" onClick={()=>setBig(null)}><Icon n="x"/></button></div>}
 </div>}
