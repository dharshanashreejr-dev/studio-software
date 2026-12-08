import React,{useState,useEffect,useRef} from 'react'
import './studio.css'
import NewEvent from './NewEvent.jsx'
import ClientDetail from './ClientDetail.jsx'
import Icon from './Icon.jsx'
import {load,save,addPhotos,photosOf} from './store.js'
import p1 from './assets/p1.png'
import p2 from './assets/p2.png'
import p3 from './assets/p3.png'
import p4 from './assets/p4.png'

const COVER={1:p2,2:p1,3:p4,4:p3}
const STAGES=['Uploaded','Selecting','Submitted','Designing','Delivered']
const CLOUD=[['Cloudflare R2',1391],['Backblaze B2',644],['Wasabi',741],['AWS S3',2132]]
const NAV=[['Workspace',['Dashboard','Events','Clients','Selections','Upload']],['Business',['Payments','Storage','Team','Settings']]]
const ICON={Dashboard:'dashboard',Events:'calendar',Clients:'heart',Selections:'check',Upload:'upload',Payments:'card',Storage:'cloud',Team:'users',Settings:'sliders'}
const SUB={Events:'Create shoots, manage folders and client logins',Clients:'Every client and their album login',Selections:'See what each client has picked',Upload:'Add photos to an event folder',Payments:'Package amounts and balances',Storage:'Cloud usage and monthly cost',Team:'People who can use this studio',Settings:'Studio profile and demo logins'}

const sum=a=>a.reduce((x,y)=>x+y,0)
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN')
const fmtDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):(d||'')
const initials=n=>n.split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()
const photoCount=e=>sum(Object.values(e.folders))
const amountOf=(e,i)=>e.amount??15000+i*5000
const Bar=({v,max})=><div className="sd-bar"><i style={{width:Math.min(100,max?v/max*100:0)+'%'}}/></div>
const Pill=({stage})=><span className={'sd-pill s'+stage}>{STAGES[stage]}</span>

function Access({e,onCopy,onPreview}){
 return <div className="sd-access">
  <span className="sd-sub"><Icon n="key" size={16}/>Client login</span>
  <h3>{e.name}</h3>
  <p>Your client opens the sign-in page, taps the Client tab and enters this code and PIN to see their photos.</p>
  {[['Event code',e.code],['4-digit PIN',e.pin]].map(([k,v])=><div className="sd-cred" key={k}>
   <div><span>{k}</span><code>{v}</code></div>
   <button className="sd-iconbtn" aria-label={'Copy '+k} onClick={()=>onCopy(v,k)}><Icon n="copy" size={16}/></button></div>)}
  <div className="sd-actions">
   <a className="sd-btn gold" target="_blank" rel="noreferrer" href={'https://wa.me/?text='+encodeURIComponent(`${e.name}: your code is ${e.code}, PIN ${e.pin}`)}><Icon n="share" size={16}/>Share on WhatsApp</a>
   <button className="sd-btn glass" onClick={()=>onPreview(e.id)}><Icon n="eye" size={16}/>Preview as client</button>
  </div>
 </div>}

export default function Dashboard({onExit,onPreview}){
 const [page,setPage]=useState(()=>sessionStorage.getItem('sd-page')||'Dashboard'),[events,setEvents]=useState(load),[view,setView]=useState(null),[covers,setCovers]=useState({}),[open,setOpen]=useState(1)
 const [target,setTarget]=useState({id:1,folder:'Muhurtham'}),[job,setJob]=useState(null)
 const [msg,setMsg]=useState(''),[paid,setPaid]=useState({}),[studio,setStudio]=useState('Studio demo'),[q,setQ]=useState(''),[hq,setHq]=useState('')
 const [cloud,setCloud]=useState(0),[tb,setTb]=useState(1),[team,setTeam]=useState([['Owner','Full access'],['Photographer','Upload only']]),[member,setMember]=useState('')
 const [creating,setCreating]=useState(false),[made,setMade]=useState(null),[shown,setShown]=useState({}),[toast,setToast]=useState('')
 const mainRef=useRef()
 useEffect(()=>{mainRef.current?.scrollTo(0,0)},[page,creating,made,view])
 const used=sum(events.map(e=>e.gb)), ev=events.find(e=>e.id===open)||events[0], tev=events.find(e=>e.id===target.id)||events[0]
 const coverOf=e=>covers[e.id]||COVER[e.id]
 useEffect(()=>{save(events);events.forEach(e=>{if(!COVER[e.id]&&!covers[e.id])photosOf(e.id).then(l=>l[0]&&setCovers(c=>({...c,[e.id]:l[0].url})))})},[events])
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2200);return()=>clearTimeout(t)},[toast])
 const go=p=>{setPage(p);setView(null);if(p!=='Events'){setCreating(false);setMade(null)};sessionStorage.setItem('sd-page',p)}
 const openEvent=id=>{setOpen(id);go('Events')}
 const startCreate=()=>{go('Events');setCreating(true)}
 const copy=(t,label)=>{navigator.clipboard?.writeText(t).catch(()=>{});setToast(label+' copied')}
 const store=async(id,folder,files)=>{await addPhotos(id,folder,files);setEvents(l=>l.map(e=>e.id===id?{...e,gb:e.gb+files.reduce((a,x)=>a+x.size,0)/1e9,folders:{...e.folders,[folder]:e.folders[folder]+files.length}}:e))}
 const create=(f,folders,files)=>{const id=Date.now(),code=f.name.trim().toUpperCase().replace(/[^A-Z0-9]+/g,'-')+'-'+String(id).slice(-3)
  setEvents(l=>[...l,{id,name:f.name,type:f.type,date:f.date,phone:f.phone,amount:+f.amount||0,code,pin:f.pin,stage:0,done:0,limit:+f.limit,gb:0,folders:Object.fromEntries(folders.map(x=>[x,0]))}])
  if(files.length)setTimeout(()=>store(id,folders[0],files).catch(()=>setMsg('Photos could not be saved.')))
  setOpen(id);setCreating(false);setMade(id)}
 const upload=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;setJob({pct:50})
  try{await store(target.id,target.folder,files);setMsg(`${files.length} photos added to ${target.folder}`)}catch{setMsg('Upload failed: browser storage may be full.')}
  setJob(null)}
 const hour=new Date().getHours(),greet=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening'
 const today=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})
 const feat=events.find(e=>e.stage<4)||events[0], madeEv=made&&events.find(e=>e.id===made)
 const aside=page==='Dashboard'||page==='Events'
 const bal=(e,i)=>paid[e.id]?0:amountOf(e,i), total=sum(events.map(amountOf)), due=sum(events.map(bal))
 const cover=(e,children)=><div className="sd-cover">{coverOf(e)?<img src={coverOf(e)} alt=""/>:<b>{initials(e.name)}</b>}{children}</div>

 return <div className={'sd'+(aside?' has-aside':'')}>
  <div className="sd-side">
   <div className="sd-brand"><span className="sd-mark">✺</span><div><b>{studio}</b><small>Photo studio</small></div></div>
   {NAV.map(([g,items])=><React.Fragment key={g}><div className="sd-group">{g}</div>
    {items.map(p=><button key={p} className="sd-item" aria-current={page===p?'page':undefined} onClick={()=>go(p)}><Icon n={ICON[p]}/>{p}
     {p==='Selections'&&events.some(e=>e.stage===2)&&<span className="sd-badge">{events.filter(e=>e.stage===2).length}</span>}</button>)}</React.Fragment>)}
   <div className="sd-user"><span className="sd-av sm">{initials(studio)}</span><div><b>Owner</b><span>demo@studio.com</span></div><button aria-label="Sign out" onClick={onExit}><Icon n="logout" size={16}/></button></div>
  </div>

  <main className="sd-main" ref={mainRef}>
   <header className="sd-top">
    <div><h1>{page==='Dashboard'?`${greet}, ${studio}`:page}</h1><p>{page==='Dashboard'?'Here is where your studio stands today.':SUB[page]}</p></div>
    <div className="sd-top-r"><span className="sd-date">{today}</span>
     <button className="sd-btn gold" onClick={startCreate}><Icon n="plus" size={16}/>New event</button>
     <button className="sd-btn sd-out-m" onClick={onExit}>Sign out</button></div>
   </header>

   {page==='Dashboard'&&<>
    <section className="sd-hero">
     <div className="sd-feature">
      {coverOf(feat)&&<img src={coverOf(feat)} alt=""/>}
      <span className="sd-tag"><Icon n="spark" size={14}/>Up next</span>
      <h2>{feat.name}</h2>
      <p>{fmtDate(feat.date)} · {Object.keys(feat.folders).join(', ')} · {photoCount(feat)} photos uploaded</p>
      <div className="sd-prog"><span>{feat.done} of {feat.limit} selected</span><Bar v={feat.done} max={feat.limit}/><Pill stage={feat.stage}/></div>
      <div className="sd-actions"><button className="sd-btn gold" onClick={()=>openEvent(feat.id)}>Open event</button><button className="sd-btn glass" onClick={()=>{setTarget({id:feat.id,folder:Object.keys(feat.folders)[0]});go('Upload')}}><Icon n="upload" size={16}/>Upload photos</button></div>
     </div>
     <Access e={feat} onCopy={copy} onPreview={onPreview}/>
    </section>

    <section className="sd-stats">
     {[['Active events',events.filter(e=>e.stage<4).length,'calendar','#efe8fc','#6a49c0'],['Waiting on client',events.filter(e=>e.stage<2).length,'heart','#fbefd6','#a8680e'],['Submitted',events.filter(e=>e.stage===2).length,'check','#e1f4ea','#1d8a5a'],['Storage used',used.toFixed(1)+' GB','cloud','#fde6ec','#b3345a']].map(([k,v,i,bg,fg])=>
      <div className="sd-stat" key={k}><span className="sd-chipi" style={{background:bg,color:fg}}><Icon n={i} size={22}/></span><div><strong>{v}</strong><span>{k}</span></div></div>)}
    </section>

    <section className="sd-panel"><div className="sd-ph"><h3>Event pipeline</h3><span>{events.length} events in total</span></div>
     <div className="sd-pipe">{STAGES.map((s,i)=>{const list=events.filter(e=>e.stage===i);return <div key={s} className={'sd-stage'+(list.length?' on':'')}><strong>{list.length}</strong><b>{s}</b><small>{list.length?list.slice(0,2).map(e=>e.name).join(', ')+(list.length>2?` +${list.length-2}`:''):'Nothing here'}</small></div>})}</div></section>

    <section className="sd-cols">
     <div className="sd-panel"><div className="sd-ph"><h3>Selection progress</h3><button className="sd-btn sm" onClick={()=>go('Selections')}>See all</button></div>
      {events.slice(0,4).map(e=><div className="sd-prow" key={e.id}><div><b>{e.name}</b><span>{e.done} / {e.limit}</span></div><Bar v={e.done} max={e.limit}/></div>)}</div>
     <div className="sd-panel"><div className="sd-ph"><h3>Payments</h3><button className="sd-btn sm" onClick={()=>go('Payments')}>Open payments</button></div>
      <div style={{display:'grid',gap:4}}><span style={{color:'#6b6178',fontSize:13}}>Balance due</span><strong className="sd-big">{inr(due)}</strong></div>
      <div style={{margin:'16px 0 6px'}}><Bar v={total-due} max={total}/></div>
      <span style={{color:'#6b6178',fontSize:13}}>{inr(total-due)} collected of {inr(total)}</span>
      {events.slice(0,2).map((e,i)=><div className="sd-prow" key={e.id} style={{marginTop:i?0:14}}><div><b>{e.name}</b><span>{inr(bal(e,i))} left</span></div></div>)}</div>
    </section>

    <section><div className="sd-ph"><h3>Recent events</h3><button className="sd-btn sm" onClick={()=>go('Events')}>View all events</button></div>
     <div className="sd-cards">{[...events].reverse().slice(0,4).map(e=><button key={e.id} className="sd-card" onClick={()=>openEvent(e.id)}>
      {cover(e,<Pill stage={e.stage}/>)}<div className="sd-cbody"><b>{e.name}</b><span>{fmtDate(e.date)} · {photoCount(e)} photos</span></div></button>)}</div></section>
   </>}

   {page==='Events'&&(creating?<NewEvent onCreate={create} onCancel={()=>setCreating(false)}/>:<>
    {madeEv&&<div className="sd-ok"><Icon n="tick"/>{madeEv.name} is created. The client login is ready below, share it and they can sign in right away.<button aria-label="Dismiss" onClick={()=>setMade(null)}><Icon n="x" size={16}/></button></div>}
    <div className="sd-cards">{events.map(e=><button key={e.id} className="sd-card" aria-pressed={open===e.id} onClick={()=>setOpen(e.id)}>
     {cover(e,<Pill stage={e.stage}/>)}<div className="sd-cbody"><b>{e.name}</b><span>{fmtDate(e.date)} · {photoCount(e)} photos</span></div></button>)}
     <button className="sd-card" onClick={startCreate} style={{alignItems:'center',justifyContent:'center',minHeight:230,gap:10,borderStyle:'dashed',color:'#6a49c0',fontWeight:600}}><Icon n="plus" size={26}/>Create new event</button></div>
    <div className="sd-split">
     <div className="sd-panel"><div className="sd-ph"><h3>{ev.name}</h3><Pill stage={ev.stage}/></div>
      <p style={{color:'#6b6178',marginBottom:16}}>{[ev.type,fmtDate(ev.date),ev.phone].filter(Boolean).join(' · ')||'Event folders'}</p>
      <div className="sd-folders">{Object.entries(ev.folders).map(([f,n])=><div className="sd-folder" key={f}>
       <div><span className="fi"><Icon n="folder"/></span><div style={{display:'block'}}><b>{f}</b><span>{n} photos</span></div></div>
       <button className="sd-btn sm" onClick={()=>{setTarget({id:ev.id,folder:f});setMsg('');go('Upload')}}><Icon n="upload" size={14}/>Upload here</button></div>)}</div></div>
     <Access e={ev} onCopy={copy} onPreview={onPreview}/>
    </div></>)}

   {page==='Clients'&&(view?<ClientDetail ev={events.find(e=>e.id===view)} cover={coverOf(events.find(e=>e.id===view))} onCopy={copy} onPreview={onPreview} onBack={()=>setView(null)} onReopen={()=>setEvents(l=>l.map(e=>e.id===view?{...e,stage:1}:e))}/>:
    <div className="sd-panel flush">
     <div className="sd-ph pad"><label className="sd-search" style={{margin:0}}><Icon n="search" size={16}/><input placeholder="Search client" value={q} onChange={e=>setQ(e.target.value)}/></label><span>{events.length} clients</span></div>
     <div style={{marginTop:16}}>
      <div className="sd-tr head"><span>Client</span><span>Event code</span><span>PIN</span><span>Status</span><span>Selected</span><span/></div>
      {events.filter(e=>e.name.toLowerCase().includes(q.toLowerCase())).map(e=><div className="sd-tr" key={e.id}>
       <div className="sd-who"><span className="sd-av">{initials(e.name)}</span><div><b>{e.name}</b><span>{fmtDate(e.date)}</span></div></div>
       <span><span className="sd-code">{e.code}</span></span>
       <span className="sd-pin">{shown[e.id]?e.pin:'••••'}<button aria-label={shown[e.id]?'Hide PIN':'Show PIN'} onClick={()=>setShown({...shown,[e.id]:!shown[e.id]})}><Icon n="eye" size={16}/></button></span>
       <span><Pill stage={e.stage}/></span>
       <div><small style={{color:'#6b6178'}}>{e.done} / {e.limit}</small><Bar v={e.done} max={e.limit}/></div>
       <button className="sd-btn sm" onClick={()=>setView(e.id)}>View details</button></div>)}
      {!events.some(e=>e.name.toLowerCase().includes(q.toLowerCase()))&&<div className="sd-empty">No client matches “{q}”.</div>}
     </div></div>)}

   {page==='Selections'&&<div className="sd-two">{events.map(e=><div className="sd-panel" key={e.id} style={{display:'grid',gap:14}}>
    <div className="sd-ph" style={{margin:0}}><h3>{e.name}</h3><Pill stage={e.stage}/></div>
    <div><span className="sd-big">{e.done}</span><span style={{color:'#6b6178'}}> of {e.limit} photos selected</span></div>
    <Bar v={e.done} max={e.limit}/>
    <span style={{color:'#6b6178',fontSize:13}}>{e.stage>=2?'The client has submitted this selection.':e.done?'The client is still choosing.':'The client has not started yet.'}</span></div>)}</div>}

   {page==='Upload'&&<div className="sd-split" style={{alignItems:'stretch'}}>
    <div className="sd-panel sd-step"><h3>Where should these photos go?</h3>
     <label>Event<select value={target.id} onChange={e=>{const x=events.find(v=>v.id===+e.target.value);setTarget({id:x.id,folder:Object.keys(x.folders)[0]})}}>{events.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
     <div><span style={{color:'#6b6178',fontSize:12.5,fontWeight:600}}>Folder</span><div className="sd-chips" style={{marginTop:8}}>{Object.keys(tev.folders).map(f=><button key={f} className="sd-chip" aria-pressed={target.folder===f} onClick={()=>setTarget({...target,folder:f})}>{f} · {tev.folders[f]}</button>)}</div></div>
     {job?<><span>Uploading {job.pct}%</span><Bar v={job.pct} max={100}/></>:msg&&<p className="sd-ok" role="status"><Icon n="tick"/>{msg}</p>}</div>
    <label className="sd-drop"><Icon n="upload" size={40}/>{job?`Uploading ${job.pct}%`:'Choose photos to upload'}<small>JPG or PNG, you can pick many at once</small><input type="file" accept="image/*" multiple disabled={!!job} onChange={upload}/></label></div>}

   {page==='Payments'&&<>
    <div className="sd-sum">{[['Total packages',inr(total)],['Collected',inr(total-due)],['Balance due',inr(due)]].map(([k,v])=><div className="sd-panel" key={k}><span>{k}</span><strong className="sd-big">{v}</strong></div>)}</div>
    <div className="sd-panel flush">{events.map((e,i)=><div className="sd-tr" style={{gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto'}} key={e.id}>
     <div className="sd-who"><span className="sd-av">{initials(e.name)}</span><div><b>{e.name}</b><span>Package {inr(amountOf(e,i))}</span></div></div>
     <span>Balance {inr(bal(e,i))}</span><span><span className={'sd-pill '+(paid[e.id]?'s4':'s1')}>{paid[e.id]?'Paid':'Pending'}</span></span>
     <button className="sd-btn sm" disabled={paid[e.id]} onClick={()=>setPaid({...paid,[e.id]:true})}>{paid[e.id]?'Paid':'Mark paid'}</button></div>)}</div></>}

   {page==='Storage'&&<div className="sd-cols">
    <div className="sd-panel" style={{display:'grid',gap:18}}><h3>Cloud storage plan</h3>
     <div className="sd-plans">{CLOUD.map(([n,r],i)=><button className="sd-plan" key={n} aria-pressed={cloud===i} onClick={()=>setCloud(i)}><b>{n}</b><span>about {inr(r)} per TB a month</span></button>)}</div>
     <label>Storage needed: {tb} TB<input type="range" min="1" max="10" value={tb} onChange={e=>setTb(+e.target.value)}/></label>
     <p style={{color:'#6b6178'}}>Estimated storage cost <b style={{color:'#1c1527'}}>{inr(CLOUD[cloud][1]*tb)}</b> a month. Download, request charges and tax are extra.</p></div>
    <div className="sd-panel"><div className="sd-ph"><h3>{used.toFixed(2)} GB of 10 GB</h3></div><Bar v={used} max={10}/>
     <div style={{marginTop:14}}>{events.map(e=><div className="sd-prow" key={e.id}><div><b>{e.name}</b><span>{e.gb.toFixed(2)} GB · {e.stage===4?'Ready to archive':'Active'}</span></div></div>)}</div></div></div>}

   {page==='Team'&&<div className="sd-split">
    <div className="sd-panel flush">{team.map(([r,a],i)=><div className="sd-tr" style={{gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr) auto'}} key={i}>
     <div className="sd-who"><span className="sd-av">{r[0].toUpperCase()}</span><b>{r}</b></div><span className="sd-pill s0" style={{justifySelf:'start'}}>{a}</span>
     <button className="sd-btn sm" onClick={()=>setTeam(team.filter((_,j)=>j!==i))}><Icon n="trash" size={14}/>Remove</button></div>)}</div>
    <div className="sd-panel sd-step"><h3>Add a member</h3><label>Member name<input placeholder="Member name" value={member} onChange={e=>setMember(e.target.value)}/></label>
     <button className="sd-btn dark" onClick={()=>{if(member.trim()){setTeam([...team,[member,'View only']]);setMember('')}}}><Icon n="plus" size={16}/>Add member</button></div></div>}

   {page==='Settings'&&<div className="sd-split">
    <div className="sd-panel sd-step"><h3>Studio profile</h3><label>Studio name<input value={studio} onChange={e=>setStudio(e.target.value)}/></label></div>
    <div className="sd-panel sd-step"><h3>Demo logins</h3>
     <div className="sd-kv"><div><span>Studio login</span><b>demo@studio.com / studio123</b></div><div><span>Client login</span><b>ARUN-PRIYA / 1234</b></div></div></div></div>}
  </main>

  {aside&&<aside className="sd-aside"><div className="sd-panel grow">
   <h3>Event history</h3>
   <label className="sd-search" style={{margin:'12px 0 0',maxWidth:'none'}}><Icon n="search" size={16}/><input placeholder="Search events" value={hq} onChange={e=>setHq(e.target.value)}/></label>
   <div className="sd-feed">{events.filter(e=>e.name.toLowerCase().includes(hq.toLowerCase())).map(e=><button key={e.id} onClick={()=>openEvent(e.id)}>
    <span className="sd-thumb">{coverOf(e)?<img src={coverOf(e)} alt=""/>:initials(e.name)}</span><div><b>{e.name}</b><span>{STAGES[e.stage]} · {e.done} of {e.limit}</span></div></button>)}</div></div>
   <div className="sd-panel"><h3>Quick actions</h3><div className="sd-quick">
    {[['calendar','Create an event',startCreate],['upload','Upload photos',()=>go('Upload')],['check','Check selections',()=>go('Selections')]].map(([i,t,fn])=><button key={t} onClick={fn}><i><Icon n={i} size={16}/></i>{t}</button>)}</div></div></aside>}
  {toast&&<div className="sd-toast" role="status">{toast}</div>}
 </div>}
