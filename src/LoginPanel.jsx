import React,{useRef} from 'react'
import Icon from './Icon.jsx'

// Aperture seal: six blades that turn when you switch between Studio and Client, and spin while the album opens
function Seal({turn}){
 const blades=Array.from({length:6},(_,k)=>{const a=k*Math.PI/3,b=a+Math.PI/3*1.15
  return <path key={k} d={`M${24+Math.cos(a)*7} ${24+Math.sin(a)*7}L${24+Math.cos(b)*16.5} ${24+Math.sin(b)*16.5}`}/>})
 return <svg className="lg-seal" viewBox="0 0 48 48" aria-hidden="true">
  <defs><linearGradient id="lgSeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e8dff5"/><stop offset=".55" stopColor="#b8a4d8"/><stop offset="1" stopColor="#8a74b8"/></linearGradient></defs>
  <circle cx="24" cy="24" r="23" fill="url(#lgSeal)"/><circle cx="24" cy="24" r="19.5" fill="none" stroke="#1a1228" strokeOpacity=".35" strokeWidth="1"/>
  <g className="lg-blades" style={{transform:`rotate(${turn}deg)`}} fill="none" stroke="#1a1228" strokeWidth="1.7" strokeLinecap="round">{blades}<circle cx="24" cy="24" r="16.8" strokeWidth="1.2" strokeOpacity=".55"/></g></svg>}

// Four cells for the 4-digit PIN. Auto-advances, supports backspace, arrows and paste.
function Pin({value,onChange,show}){
 const refs=useRef([]),latest=useRef(value);latest.current=value
 const focus=i=>refs.current[Math.max(0,Math.min(3,i))]?.focus()
 // keep the ref in step with what was just typed, so the focus handler never reads a stale value
 const set=v=>{latest.current=v;onChange(v)}
 const key=(e,i)=>{const v=latest.current
  if(e.key==='Backspace'){e.preventDefault();if(i<v.length)set(v.slice(0,i)+v.slice(i+1));else if(i>0){set(v.slice(0,i-1));focus(i-1)}}
  else if(e.key==='ArrowLeft'){e.preventDefault();focus(i-1)}
  else if(e.key==='ArrowRight'){e.preventDefault();focus(i+1)}}
 const type=(e,i)=>{const d=e.target.value.replace(/\D/g,'').slice(-1);if(!d)return
  const v=latest.current;set((v.slice(0,i)+d+v.slice(i+1)).slice(0,4));focus(i+1)}
 const paste=e=>{e.preventDefault();const d=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,4);set(d);focus(d.length)}
 return <div className="lg-pin" onPaste={paste}>{[0,1,2,3].map(i=><input key={i} id={'lg-pin-'+i} ref={el=>refs.current[i]=el}
  className={value[i]?'full':''} type={show?'text':'password'} inputMode="numeric" autoComplete="off" aria-label={'PIN digit '+(i+1)}
  value={value[i]||''} onChange={e=>type(e,i)} onKeyDown={e=>key(e,i)} onFocus={()=>{if(i>latest.current.length)focus(latest.current.length)}}/>)}</div>}

export default function LoginPanel({client,mode,onPick,id,setId,pw,setPw,showPw,setShowPw,err,opening,onSubmit,demo,onDemo,onReset}){
 return <div className={'lg'+(opening?' opening':'')}>
  <form className="lg-main" onSubmit={onSubmit} noValidate>
   <div className="lg-head"><Seal turn={(client?60:0)+(opening?240:0)}/>
    <div><h1>{client?'Your album is ready':'Welcome back'}</h1>
     <p className="lg-sub">{client?'Enter the event code and 4-digit PIN your photographer sent you.':'Sign in to manage events, photos and client logins.'}</p></div></div>

   <div className={'lg-tabs'+(client?' c':'')} role="tablist">
    {['studio','client'].map(m=><button type="button" key={m} role="tab" aria-selected={mode===m} aria-pressed={mode===m} onClick={()=>onPick(m)}><Icon n={m==='studio'?'dashboard':'heart'} size={16}/>{m==='studio'?'Studio':'Client'}</button>)}<i/></div>

   <div className="lg-row"><label htmlFor="lg-id">{client?'Event code':'Email'}</label>
    <span className="lg-field"><input id="lg-id" className={client?'code':''} value={id} autoComplete={client?'off':'username'} autoCapitalize={client?'characters':'off'} spellCheck="false" onChange={e=>setId(e.target.value)} placeholder={client?'ARUN-PRIYA':'you@studio.com'}/></span></div>

   <div className="lg-row"><div className="lg-lab"><label htmlFor={client?'lg-pin-0':'lg-pw'}>{client?'4-digit PIN':'Password'}</label><button type="button" className="lg-peek" onClick={()=>setShowPw(!showPw)}>{showPw?'Hide':'Show'}</button></div>
    {client?<Pin value={pw} onChange={setPw} show={showPw}/>
     :<span className="lg-field"><input id="lg-pw" type={showPw?'text':'password'} autoComplete="current-password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Your password"/></span>}</div>

   {err&&<p className="lg-err" role="alert">{err}</p>}
   <button className="lg-submit" disabled={opening}>{opening?'Opening...':client?'Open my album':'Enter the studio'}{!opening&&<Icon n="arrow" size={18}/>}</button>
  </form>
  <div className="lg-stub"><div><span>Just looking around?</span><b>{demo}</b></div>
   <button type="button" onClick={onDemo}>Use demo login</button>
   <button type="button" className="lg-reset" onClick={onReset}>Reset demo data</button></div>
 </div>}
