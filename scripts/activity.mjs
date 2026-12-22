import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const user='SasaDecoy', file='scripts/push-days.json'
const iso=d=>d.toISOString().slice(0,10)
const now=new Date()
const history=['2026-04-26','2026-04-27','2026-12-21'] // public repository commits before push tracking, UTC
const days=new Set(JSON.parse(fs.readFileSync(file,'utf8')))
if(!process.argv.includes('--offline')){
  const data=execFileSync('gh',['api','--paginate','--slurp','users/'+user+'/events/public?per_page=100'],{encoding:'utf8',maxBuffer:16000000})
  for(const e of JSON.parse(data).flat()){
    if(e.type==='PushEvent' && e.public && e.actor.login===user) days.add(iso(new Date(e.created_at)))
  }
  fs.writeFileSync(file,JSON.stringify([...days].sort(),null,2)+'\n')
}
function web(x,y,flip=1,scale=1){
  let points=[[0,227],[40,182],[89,151],[140,107],[199,83],[248,38],[316,0]]
  let lines=points.map(([a,b])=>'M0 0L'+a+' '+b).join('')
  for(const f of [.13,.25,.39,.54,.71,.89,1]){
    lines+='M0 '+Math.round(227*f)
    for(let i=1;i<points.length;i++){
      if((i===3&&f===.71)||(i===5&&f===1)){lines+='M'+points[i].map(p=>Math.round(p*f)).join(' ');continue}
      const [a,b]=points[i-1], [c,d]=points[i]
      lines+='Q'+[f*((a+c)/2-9),f*((b+d)/2-16),f*c,f*d].map(Math.round).join(' ')
    }
  }
  return '<path transform="translate('+x+' '+y+') scale('+flip*scale+' '+scale+')" d="'+lines+'" fill="none" stroke="#c2c0ac" opacity=".52" stroke-width="1.45"/>'
}
const labels='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
for(const mobile of [false,true]){
 const cols=mobile?3:6,w=mobile?760:1774,step=mobile?227:258,dy=mobile?242:248
 const h=mobile?1330:904, start=mobile?235:254, left=(w-cols*step)/2
 const text=(x,y,size,v,kind='')=>`<text x="${x}" y="${y}" class="${kind}" font-size="${size}">${v}</text>`
 const first=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-11,1))
 const range=[first,now].map(d=>labels[d.getUTCMonth()]+' '+d.getUTCFullYear()).join('  —  ')
 let s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}">
<title>GitHub activity — ${range}. Public push days and earlier public repository commit dates in UTC.</title>
<style>text{font-family:monospace;fill:#aaa99a;letter-spacing:3px;text-anchor:middle}.title{font:bold ${mobile?50:78}px Georgia,serif;letter-spacing:0;fill:#ded8c7}.key{font-family:Arial,sans-serif;letter-spacing:0;fill:#bbb9aa;text-anchor:start}.month{fill:#bcbba9}</style>
<defs>
<g id="push"><circle r="24" fill="url(#dust)"/><path fill="#fff0c9" stroke="#141512" stroke-width="1.4" d="M-10 0C-17-17 17-17 10 0Q10 5 6 5L5 11H-5L-6 5Z"/><path fill="#191a15" d="M-8 -3Q-1 -5 -2 1Q-9 4 -8 -3M8 -3Q1 -5 2 1Q9 4 8 -3M0 1L2 5H-2ZM-3 8h1v4h-1M2 8h1v4H2"/></g>
<radialGradient id="dust"><stop stop-color="#f7e1a0" stop-opacity=".64"/><stop offset="1" stop-color="#e9cb84" stop-opacity="0"/></radialGradient>
<g id="star"><circle r="19" fill="url(#dust)"/><path fill="#fff1d1" d="M0-14Q2-2 13 0Q2 2 0 14Q-2 2-13 0Q-2-2 0-14"/></g>
<rect id="idle" x="-8" y="-8" width="16" height="16" rx="2" fill="#242621" stroke="#484940"/>
<path id="legs" d="M2 -2L13 -12L16 -22M4 0L18 -5L24 -14M4 3L17 6L20 16M3 5L11 12L10 24" fill="none" stroke="#c5bfaa" stroke-width="1.7"/>
</defs>
<rect width="100%" height="100%" fill="#0b0b0b"/>
${web(0,0,1,mobile?.48:.97)}${web(w,0,-1,mobile?.53:1.18)}
${text(w/2,mobile?107:113,70,'GitHub activity','title')}
${text(w/2,mobile?161:179,mobile?20:26,'03 / 04  ·  '+range)}
<g transform="translate(${w-(mobile?48:106)} ${mobile?155:193}) scale(${mobile?.8:1.15})"><path stroke="#888779" d="M0 -160V0"/><use xlink:href="#legs"/><use xlink:href="#legs" transform="scale(-1 1)"/><ellipse cy="-5" rx="7" ry="10" fill="#aea892"/><circle cy="5" r="5" fill="#d0cab3"/><path d="M-3 -8L0 -1L3 -8" stroke="#525044" fill="none"/></g>`
 for(let i=0;i<12;i++){
   const x=left+step*(i%cols+.5),y=start+dy*Math.floor(i/cols)
   const date=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+i,1)),month=date.getUTCMonth()
   s+=text(x,y,mobile?25:26,labels[month],'month')
   for(let k=(date.getUTCDay()+6)%7;date.getUTCMonth()===month;k++,date.setUTCDate(date.getUTCDate()+1)){
     const d=iso(date),id=days.has(d)?'push':history.includes(d)?'star':'idle'
     s+='<use xlink:href="#'+id+'" x="'+(x+(k%7-3)*28)+'" y="'+(y+35+28*Math.floor(k/7))+'"><title>'+d+'</title></use>'
   }
 }
 const base=h-100, offset=w/2-260
 s+=`<path stroke="#555745" d="M${left} ${base-59}H${w-left}"/>
 <g transform="translate(${offset} ${base})"><use xlink:href="#push" transform="scale(1.6)"/>${text(33,10,29,'Public push','key')}
 <use xlink:href="#star" transform="translate(260 0) scale(1.4)"/>${text(294,10,29,'Earlier commit','key')}</g>
 ${text(w/2,h-31,mobile?18:21,'MON – SUN   ·   UTC')}
 ${web(0,h,1,mobile?.36:.8).replace('scale(', 'scale(1 -1) scale(')}
 ${web(w,h,-1,mobile?.32:.52).replace('scale(', 'scale(1 -1) scale(')}</svg>\n`
 fs.writeFileSync('assets/activity'+(mobile?'-mobile':'')+'.svg',s)
}
