import React from 'react'
const C=[['#ff9a76','#6a1b4d'],['#ffd166','#0f5e63'],['#8ec5ff','#2a2370'],['#f7a1c4','#4b1248'],['#b8e986','#12493b']]
export default function Art({n=0}){const [a,b]=C[n%5],k=n%3
 return <svg className="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="400" height="300" fill={b}/><circle cx={120+(n*53)%160} cy="120" r="90" fill={a}/>
  {Array.from({length:14},(_,i)=><circle key={i} cx={(i*97+n*31)%400} cy={(i*43+n*17)%190} r={4+i%4*3} fill="#fff" opacity=".25"/>)}
  {k===0&&<path d="M70 300V150a130 130 0 01260 0v150h-24V150a106 106 0 00-212 0v150z" fill="#1b1030"/>}
  {k===2&&<path d="M0 240Q100 180 200 240T400 230V300H0z" fill="#1b1030"/>}
  <g fill="#1b1030">{(k===2?[110,170,230,290]:[170,232]).map((x,i)=><g key={x}><circle cx={x} cy={168+i%2*8} r="21"/><path d={`M${x-34} 300q4-110 34-110t34 110z`}/></g>)}</g></svg>}
