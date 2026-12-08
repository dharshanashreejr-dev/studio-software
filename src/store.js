import {demoPhotos,PER_FOLDER} from './demo.js'
const ev=(id,name,date,code,pin,limit,names)=>({id,name,date,code,pin,limit,stage:0,done:0,gb:0,folders:Object.fromEntries(names.map(n=>[n,0]))})
const SEED=[ev(1,'Arun weds Priya','22 Nov','ARUN-PRIYA','1234',250,['Engagement','Muhurtham','Reception']),ev(2,'Karthik weds Divya','15 Nov','KARTHIK-DIVYA','2345',200,['Muhurtham','Reception']),
 ev(3,'Meena baby shower','02 Nov','MEENA-SHOWER','3456',80,['Ceremony']),ev(4,'Vijay weds Anitha','28 Oct','VIJAY-ANITHA','4567',300,['Muhurtham','Reception'])]
export const load=()=>{try{return JSON.parse(localStorage.getItem('events-v2'))||SEED}catch{return SEED}}
export const save=l=>localStorage.setItem('events-v2',JSON.stringify(l))
export const patch=(id,p)=>save(load().map(e=>e.id===id?{...e,...p}:e))
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('studio-demo',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
const run=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('photos',mode),r=fn(t.objectStore('photos'));t.oncomplete=()=>{d.close();ok(r?.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})}
export const put=p=>run('readwrite',s=>s.put(p))
export const photosOf=async eventId=>{await ready;await need(eventId);return (await run('readonly',s=>s.getAll())).filter(p=>p.eventId===eventId).map(p=>({...p,url:URL.createObjectURL(p.blob),audio:p.voice&&URL.createObjectURL(p.voice)}))}
export const addPhotos=(eventId,folder,files)=>run('readwrite',s=>{files.forEach(f=>s.put({id:crypto.randomUUID(),eventId,folder,name:f.name,blob:f}))})
export const strip=({url,audio,...p})=>p
export const MOMENTS=['Ring exchange','Thali','Seer','Paal-pazham','Family group']

// ---- demo data: fresh photos for every event, no old selections or voice notes ----
// Photos are built per event: the one a client opens is made first, the rest follow in the background.
const FLAG='demo-seed-v4',PEND='demo-pending-v4',jobs=new Map()
const pend=()=>{try{return JSON.parse(localStorage.getItem(PEND))||[]}catch{return[]}}
const need=id=>{
 if(!pend().includes(id)) return Promise.resolve()
 if(!jobs.has(id)){const events=load(),i=events.findIndex(e=>e.id===id)
  jobs.set(id,demoPhotos(id,i,Object.keys(events[i].folders))
   .then(rows=>run('readwrite',s=>{rows.forEach(r=>s.put(r))}))
   .then(()=>localStorage.setItem(PEND,JSON.stringify(pend().filter(x=>x!==id))))
   .catch(err=>{jobs.delete(id);console.warn('Demo photos could not be created',err)}))}
 return jobs.get(id)}
export const ready=(async()=>{
 try{
  if(!localStorage.getItem(FLAG)){
   const all=await run('readonly',s=>s.getAll())
   // clear selections, tags and recorded voice notes left over from earlier testing
   if(all.length) await run('readwrite',s=>{all.forEach(({mark,tag,voice,moment,...rest})=>s.put(rest))})
   const have=new Set(all.map(p=>p.eventId)),events=load().map(e=>({...e,stage:0,done:0})),todo=[]
   events.forEach(e=>{if(!have.has(e.id)){todo.push(e.id);e.folders=Object.fromEntries(Object.keys(e.folders).map(f=>[f,PER_FOLDER]));e.gb=Object.keys(e.folders).length*PER_FOLDER*4e-5}})
   save(events);localStorage.setItem(PEND,JSON.stringify(todo));localStorage.setItem(FLAG,'1')}
  ;(async()=>{for(const id of pend()) await need(id)})()
 }catch(err){console.warn('Demo setup failed',err)}
})()
// wipe this browser's demo events, photos, selections and voice notes, then start again
export const resetDemo=()=>{[ 'events-v2',FLAG,PEND].forEach(k=>localStorage.removeItem(k));sessionStorage.removeItem('sd-page')
 const r=indexedDB.deleteDatabase('studio-demo');r.onsuccess=r.onerror=r.onblocked=()=>location.reload()}
