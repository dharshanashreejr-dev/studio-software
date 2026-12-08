import React,{useState,useMemo} from 'react'
import Icon from './Icon.jsx'
const FOLDERS=['Engagement','Mehendi','Haldi','Muhurtham','Seer','Reception']
const newPin=()=>String(1000+Math.random()*9000|0)
export default function NewEvent({onCreate,onCancel}){
 const [f,setF]=useState({name:'',type:'Wedding',date:'',phone:'',limit:200,amount:'',pin:newPin()})
 const [folders,setFolders]=useState(['Muhurtham','Reception']),[files,setFiles]=useState([]),[err,setErr]=useState('')
 const thumbs=useMemo(()=>files.slice(0,8).map(x=>URL.createObjectURL(x)),[files])
 const field=(k,label,props={})=><label>{label}<input value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} {...props}/></label>
 const save=e=>{e.preventDefault()
  if(!f.name.trim()||!f.date||!folders.length||!/^\d{4}$/.test(f.pin)||!(+f.limit>0)) return setErr('Enter event name, date, a 4-digit PIN, a selection limit and at least one folder.')
  onCreate(f,folders,files)}
 const code=(f.name.trim()?f.name.trim().toUpperCase().replace(/[^A-Z0-9]+/g,'-'):'EVENT-NAME')+'-•••'
 return <form className="sd-new" onSubmit={save} noValidate>
  <div className="sd-form">
   <section className="sd-panel"><div className="sd-ph"><h3>Event details</h3><span>What the shoot is</span></div>
    <div className="sd-fields">{field('name','Event name',{placeholder:'Ravi weds Sita'})}
     <label>Event type<select value={f.type} onChange={e=>setF({...f,type:e.target.value})}>{['Wedding','Engagement','Baby shower','Birthday'].map(t=><option key={t}>{t}</option>)}</select></label>
     {field('date','Event date',{type:'date'})}{field('amount','Package amount (₹)',{type:'number',min:0})}</div></section>
   <section className="sd-panel"><div className="sd-ph"><h3>Client access</h3><span>Created together with the event</span></div>
    <div className="sd-fields">{field('phone','Client phone',{type:'tel',placeholder:'For the WhatsApp share'})}{field('limit','Selection limit',{type:'number',min:1})}
     <label>Client PIN<div className="sd-pinrow"><input value={f.pin} maxLength={4} inputMode="numeric" onChange={e=>setF({...f,pin:e.target.value.replace(/\D/g,'')})}/><button type="button" className="sd-btn" onClick={()=>setF({...f,pin:newPin()})}><Icon n="refresh" size={16}/>New PIN</button></div></label></div></section>
   <section className="sd-panel"><div className="sd-ph"><h3>Folders</h3><span>Pick the ceremonies you shot</span></div>
    <div className="sd-chips">{FOLDERS.map(x=><button type="button" className="sd-chip" key={x} aria-pressed={folders.includes(x)} onClick={()=>setFolders(folders.includes(x)?folders.filter(y=>y!==x):[...folders,x])}>{x}</button>)}</div></section>
   <section className="sd-panel"><div className="sd-ph"><h3>Photos</h3><span>Optional. The first photo becomes the cover and all go to the first folder</span></div>
    <label className="sd-drop" style={{minHeight:150,padding:28}}><Icon n="image" size={30}/>Choose photos<input type="file" accept="image/*" multiple onChange={e=>setFiles([...e.target.files])}/></label>
    {files.length>0&&<div className="sd-thumbs" style={{marginTop:14}}>{thumbs.map((u,i)=><img key={i} alt="" src={u}/>)}<span>{files.length} chosen</span></div>}</section>
   {err&&<p className="sd-err" role="alert">{err}</p>}
   <div className="sd-chips"><button className="sd-btn gold" style={{padding:'13px 26px'}}>Save event</button><button type="button" className="sd-btn" onClick={onCancel}>Cancel</button></div>
  </div>
  <div className="sd-sticky"><div className="sd-access">
   <span className="sd-sub"><Icon n="key" size={16}/>Client login preview</span>
   <h3>{f.name.trim()||'Your event name'}</h3>
   <p>This is what your client gets the moment you save. No extra setup, the login works straight away.</p>
   <div className="sd-cred"><div><span>Event code</span><code>{code}</code></div></div>
   <div className="sd-cred"><div><span>4-digit PIN</span><code>{f.pin||'----'}</code></div></div>
   <div className="sd-chips">{folders.map(x=><span key={x}>{x}</span>)}</div></div></div>
 </form>}
