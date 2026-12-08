import {load,ready,resetDemo} from './store.js'
import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import './theme.css'
import Dashboard from './Dashboard.jsx'
import Gallery from './Gallery.jsx'

import Arbor from './Arbor.jsx'
import LoginPanel from './LoginPanel.jsx'
const SEED={studio:['demo@studio.com','studio123'],client:['ARUN-PRIYA','1234']}
const PRINTS=['Muhurtham','Reception','Engagement','Family','Candid']
function App(){
  const [form,setForm]=useState(false),[burst,setBurst]=useState(false)
  const [preview,setPreview]=useState(null),[showPw,setShowPw]=useState(false),[mode,setMode]=useState('studio'),[id,setId]=useState(''),[pw,setPw]=useState(''),[done,setDone]=useState(false),[opening,setOpening]=useState(false),[err,setErr]=useState('')
  const client=mode==='client', need=client?4:6
  const pick=m=>{setMode(m);setId('');setPw('');setErr('')}
  const submit=e=>{e.preventDefault()
    if(!id.trim()||pw.length<need) return setErr(client?'Enter the event code and 4-digit PIN.':'Enter your email and a password of 6 or more characters.')
    const found=client&&load().find(x=>x.code===id.trim().toUpperCase()&&x.pin===pw)
    if(client?!found:(id.trim()!==SEED.studio[0]||pw!==SEED.studio[1])) return setErr('Wrong login. Check the code and password.')
    setErr('');setOpening(true)
    Promise.all([ready,new Promise(r=>setTimeout(r,650))]).then(()=>{setOpening(false);setDone(true)})}
  if(done&&!client&&preview) return <Gallery eventId={preview} preview onExit={()=>setPreview(null)}/>
  if(done&&!client) return <Dashboard onPreview={setPreview} onExit={()=>{sessionStorage.removeItem('sd-page');setDone(false);pick('studio')}}/>
  if(done) return <Gallery eventId={load().find(x=>x.code===id.trim().toUpperCase()).id} onExit={()=>{setDone(false);pick('client')}}/>
  return <main className="arbor">
    <Arbor burst={burst}/>
    <div className="ui">
      <header><b>Studio demo</b><nav><button onClick={()=>{pick('studio');setForm(true)}}>Studio</button><button onClick={()=>{pick('client');setForm(true)}}>Client</button><button className="pill" onClick={()=>setForm(!form)}>{form?'Back':'Sign in'}</button></nav></header>
      <span className="corner">Scroll to wander</span>
      {!form?<section>
        <h1>Hung with light.</h1>
        <p className="cap">Your wedding memories, ready to choose.<br/>Sign in to open the album.</p>
        <button className="go" aria-label="Open login" onPointerEnter={e=>e.pointerType==='mouse'&&setBurst(true)} onPointerLeave={()=>setBurst(false)} onClick={()=>{setBurst(false);setForm(true)}}>&rarr;</button>
      </section>:
      <>
        <section className="lg-aside">
          <p className="lg-kicker">Studio demo</p>
          <h2>Memories,<br/>ready to choose.</h2>
          <p className="lg-copy">Sign in to open your album or manage events. Your photos stay private until you share them.</p>
        </section>
        <LoginPanel client={client} mode={mode} onPick={pick} id={id} setId={setId} pw={pw} setPw={setPw} showPw={showPw} setShowPw={setShowPw} err={err} opening={opening} onSubmit={submit}
          demo={SEED[mode].join(' / ')} onDemo={()=>{setId(SEED[mode][0]);setPw(SEED[mode][1]);setErr('')}} onReset={resetDemo}/>
      </>}
    </div>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
