import React,{useState,useEffect} from 'react'
import {photosOf,put,strip,MOMENTS} from './store.js'
import Icon from './Icon.jsx'
const STAGES=['Uploaded','Selecting','Submitted','Designing','Delivered']
const fmtDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):(d||'')
export default function ClientDetail({ev,cover,onBack,onReopen,onCopy,onPreview}){
 const [photos,setPhotos]=useState([])
 useEffect(()=>{photosOf(ev.id).then(setPhotos)},[ev.id])
 const picked=photos.filter(p=>p.mark==='Select')
 const download=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([picked.map(p=>p.name).join('\n')]));a.download=ev.code+'-selected.txt';a.click()}
 const moment=(p,m)=>{const n={...p,moment:m};put(strip(n));setPhotos(l=>l.map(x=>x.id===p.id?n:x))}
 return <>
  <div className="sd-banner">{cover&&<img src={cover} alt=""/>}<div>
   <div><h2>{ev.name}</h2><span className={'sd-pill s'+ev.stage}>{STAGES[ev.stage]}</span></div>
   <button className="sd-btn glass" onClick={onBack}><Icon n="back" size={16}/>Back to clients</button></div></div>
  <div className="sd-panel"><div className="sd-ph"><h3>Client details</h3>
   <div className="sd-chips"><button className="sd-btn sm" onClick={()=>onCopy(ev.code,'Event code')}><Icon n="copy" size={14}/>Copy code</button><button className="sd-btn sm" onClick={()=>onCopy(ev.pin,'PIN')}><Icon n="copy" size={14}/>Copy PIN</button></div></div>
   <div className="sd-kv">{[['Client code',ev.code],['PIN',ev.pin],['Phone',ev.phone||'Not added'],['Event date',fmtDate(ev.date)],['Status',STAGES[ev.stage]],['Selected',`${picked.length} of ${ev.limit}`],['Photos',photos.length],['Folders',Object.entries(ev.folders).map(([k,v])=>k+' '+v).join(', ')]].map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
   <div className="sd-chips" style={{marginTop:18}}>
    <button className="sd-btn wis" onClick={()=>onPreview(ev.id)}><Icon n="eye" size={16}/>Preview as client</button>
    <button className="sd-btn" disabled={!picked.length} onClick={download}>Export selected list</button>
    <button className="sd-btn" disabled={ev.stage<2} onClick={onReopen}>Reopen selection</button>
    <a className="sd-btn" target="_blank" rel="noreferrer" href={'https://wa.me/?text='+encodeURIComponent(`${ev.name}: your code is ${ev.code}, PIN ${ev.pin}`)}><Icon n="share" size={16}/>Share login on WhatsApp</a></div></div>
  <div className="sd-panel"><div className="sd-ph"><h3>Photos</h3><span>{photos.length} uploaded</span></div>
   {!photos.length&&<p className="sd-empty">No photos yet. Upload some from the Upload page.</p>}
   <div className="sd-cards" style={{gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))'}}>{photos.map(p=><figure key={p.id} className="sd-photo" style={{margin:0}}><img src={p.url} alt={p.name}/><small>{p.name}: {p.mark||'Not marked'}{p.tag&&', '+p.tag}</small>
    <select aria-label="Moment" value={p.moment||''} onChange={e=>moment(p,e.target.value)}><option value="">Tag moment</option>{MOMENTS.map(m=><option key={m}>{m}</option>)}</select>{p.audio&&<audio controls src={p.audio}/>}</figure>)}</div></div>
 </>}
