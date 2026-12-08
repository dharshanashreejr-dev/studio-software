// Demo photos for every event. Built in the browser from the four sample photos in /assets
// (different crops and tones), so no extra image files are needed and nothing is pre-selected.
import p1 from './assets/p1.png'
import p2 from './assets/p2.png'
import p3 from './assets/p3.png'
import p4 from './assets/p4.png'
const SRC=[p1,p2,p3,p4]
const VIEWS=[[1,.5,.5],[1.6,.3,.4],[1.9,.7,.4],[1.3,.5,.3],[2.2,.45,.35],[1.5,.2,.5],[1.8,.8,.55],[1.15,.5,.6]] // zoom, centre x, centre y
const TONES=['','sepia(.16) saturate(1.15)','contrast(1.06) saturate(1.2)','brightness(1.05) saturate(.95)']
export const PER_FOLDER=VIEWS.length
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u})
const jpeg=(i,z,cx,cy,tone)=>new Promise(ok=>{
 const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d')
 const w=Math.min(i.width,i.height*4/3)/z,h=w*3/4
 const x=Math.max(0,Math.min(i.width-w,cx*i.width-w/2)),y=Math.max(0,Math.min(i.height-h,cy*i.height-h/2))
 if(tone)g.filter=tone
 g.drawImage(i,x,y,w,h,0,0,640,480);c.toBlob(ok,'image/jpeg',.82)})
export async function demoPhotos(eventId,eventIndex,folders){
 const imgs=await Promise.all(SRC.map(img)),rows=[]
 for(const [fi,folder] of folders.entries())
  for(let n=0;n<PER_FOLDER;n++){
   const k=eventIndex*3+fi*2+n,[z,cx,cy]=VIEWS[n]
   const blob=await jpeg(imgs[k%4],z,cx,cy,TONES[(k+n)%4])
   rows.push({id:crypto.randomUUID(),eventId,folder,name:`${folder.toLowerCase()}-${n+1}.jpg`,blob})}
 return rows}
