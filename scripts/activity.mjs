import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const file='scripts/push-days.json', user='SasaDecoy'
const iso=d=>d.toISOString().slice(0,10)
const today=new Date(process.env.AS_OF || Date.now())
const pushes=new Set(JSON.parse(fs.readFileSync(file,'utf8')))
// Historical default-branch commit dates in public repositories. Includes automation.
const commits=new Set(['2026-04-26','2026-04-27','2026-12-21','2026-12-22','2026-12-23'])
if(!process.argv.includes('--offline')){
  const data=execFileSync('gh',['api','--paginate','--slurp','users/'+user+'/events/public?per_page=100'],{encoding:'utf8',maxBuffer:16000000})
  for(const e of JSON.parse(data).flat()){
    if(e.type==='PushEvent' && e.public===true && e.actor.login===user) pushes.add(iso(new Date(e.created_at)))
  }
  fs.writeFileSync(file,JSON.stringify([...pushes].sort(),null,2)+'\n')
}
const year=today.getUTCFullYear(), start=today.getUTCMonth()-11
const month=i=>Date.UTC(year,start+i,1)
const names='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
const stamp=d=>names[d.getUTCMonth()]+' '+d.getUTCFullYear()
const range=stamp(new Date(month(0)))+' – '+stamp(today)
for(const mobile of [false,true]){
 const W=mobile?540:1050,H=mobile?608:410
 const png=fs.readFileSync('scripts/'+(mobile?'mobile':'desktop')+'.png','base64')
 const text=(x,y,size,s)=>`<text x="${x}" y="${y}" font-size="${size}">${s}</text>`
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>Public pushes and historical repository commits through ${iso(today)} UTC</title>
<style>
text{font-family:monospace;fill:#b2b78a}
@media (prefers-reduced-motion:no-preference){
.spider{animation:lower 8s ease-in-out infinite}
@keyframes lower{50%{transform:translateY(${mobile?44:32}px)}}
.light{animation:glow 4s ease-in-out infinite}
@keyframes glow{50%{opacity:.48}}
.dust{animation:float 8s ease-in-out infinite}
@keyframes float{50%{transform:translate(7px,-10px);opacity:.08}}
}
</style>
<defs>
<radialGradient id="halo"><stop stop-color="#fab44e" stop-opacity=".85"/><stop offset="1" stop-color="#fab44e" stop-opacity="0"/></radialGradient>
<g id="commit"><path d="M0-10 1.5-1.6 7 0 1.5 1.6 0 10 -1.5 1.6 -7 0 -1.5-1.6Z" fill="#ffe5ac"/></g>
<g id="push"><circle cy="-1.5" r="7" fill="#ffe1a0"/><rect x="-4" y="1" width="8" height="6" rx="1" fill="#ffe1a0"/><circle cx="-3" cy="-2" r="2"/><circle cx="3" cy="-2" r="2"/><path d="M0 1L-1 3H1Z M-1.5 5V7 M1.5 5V7" stroke="black" stroke-width=".8"/></g>
<path id="legs" d="M3 3L10-12 14-21 M3 3L15-6 23-12 M3 3L15 5 22 15 M3 3L9 12 15 22" fill="none" stroke="#eadabc" stroke-width="1.3"/>
<clipPath id="line"><rect x="-4" y="0" width="8" height="64"/></clipPath>
</defs>
<image width="${W}" height="${H}" xlink:href="data:image/png;base64,${png}"/>
${text(42,85,mobile?14:16,range+'  /  PUBLIC REPOSITORIES')}
<g transform="translate(${W-(mobile?71.4:105)} ${mobile?54.6:60.84})">
<g clip-path="url(#line)"><g class="spider"><path stroke="#a7a18b" d="M0-60V8"/></g></g>
<g class="spider"><g transform="translate(0 8)">
<use xlink:href="#legs"/><use xlink:href="#legs" transform="scale(-1 1)"/>
<ellipse cy="-4" rx="6.5" ry="9" stroke="#eadabc" fill="#5d5840"/><path d="M-3-8L0-3 3-8" fill="none" stroke="#e5b674"/><circle cy="5" r="5" stroke="#eadabc"/><circle cx="-2" cy="6" r="1" fill="#eadabc"/><circle cx="2" cy="6" r="1" fill="#eadabc"/></g></g></g>`
 const marks=[]
 for(let row=0;row<(mobile?2:1);row++){
   const first=month(row*6),end=month(mobile?(row+1)*6:12)
   const step=mobile?16.7:17.6,x0=mobile?66:80,y0=mobile?172+199*row:164
   for(let i of [0,2,4,6])svg+=text(x0-27,y0+step*i+4,13,'MWFS'[i/2])
   let k=(new Date(first).getUTCDay()+6)%7
   for(let d=first;d<end&&d<=today.getTime();d+=86400000,k++){
     const date=new Date(d),day=iso(date),x=+(x0+Math.floor(k/7)*step).toFixed(1),y=+(y0+k%7*step).toFixed(1)
     if(date.getUTCDate()===1)svg+=text(x-5,y0-21,14,names[date.getUTCMonth()])
     const type=pushes.has(day)?'push':commits.has(day)?'commit':''
     if(type){marks.push(`<g transform="translate(${x} ${y})"><title>${day} ${type}</title><circle class="light" r="19" fill="url(#halo)"/><use xlink:href="#${type}"/></g>`);continue}
     const v=31+Math.floor(5+5*Math.sin(d/86400000*17))
     svg+=`<g transform="translate(${x} ${y})"><title>${day}</title><rect x="-6" y="-6" width="12" height="12" rx="1.6" stroke="#59594b" stroke-width=".78" fill="rgb(${v},${v+1},${v-4})"/>${v>35?'<path d="M-5 4L3-5" stroke="#484739" stroke-width=".65"/>':''}</g>`
   }
 }
 svg+=marks.join('')
 for(let j=0;j<20;j++)svg+=`<circle class="dust" cx="${j*71%W}" cy="${H-32-j*23%64}" r="${j%3?.8:1.4}" fill="#eadabc" opacity=".46" style="animation-delay:-${j%8}s"/>`
 fs.writeFileSync('assets/activity'+(mobile?'-mobile':'')+'.svg',svg+'</svg>\n')
}
