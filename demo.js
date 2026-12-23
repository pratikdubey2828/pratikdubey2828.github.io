const $=id=>document.getElementById(id)
const pause=$('motion')
function paused(on){
 document.body.classList.toggle('still',on)
 pause.textContent=on?'▶':'Ⅱ'
 pause.title=on?'Play animation':'Pause animation'
 pause.setAttribute('aria-label',pause.title)
}
paused(matchMedia('(prefers-reduced-motion: reduce)').matches)
pause.onclick=()=>paused(!document.body.classList.contains('still'))
function lines(status){
 $('calls').replaceChildren(...['Mumbai','Pune','Delhi'].map((city,i)=>{
 let row=document.createElement('div'), text=document.createElement('span')
 row.append(city,text)
 text.textContent=status
 return row
 }))
}
lines('Ready')
$('run').onclick=()=>{
 let run=$('run')
 run.disabled=true
 lines('Calling…')
 $('report').textContent='Testing 3 trunks'
 let list=[...document.querySelectorAll('#calls span')]
 list.forEach((el,i)=>setTimeout(()=>{
 el.textContent='Connected'
 if(i===2){$('report').textContent='3 calls logged · 3 connected';run.disabled=false;run.textContent='Run again'}
 },650+i*450))
}
document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-route]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
 $('route').textContent='Call routed to '+b.dataset.route+' · Ext. '+(b.dataset.route==='Sales'?'101':'102')
})
const network=document.querySelector('.network')
$('run').addEventListener('click',()=>{
 network.classList.add('testing')
 setTimeout(()=>network.classList.remove('testing'),1600)
})
$('shell').onclick=()=>{
 $('shell').disabled=true
 $('consoleOut').textContent='Running sample checks…'
 setTimeout(()=>{
 $('consoleOut').textContent='Disk: 18 GB of 64 GB used (28%)\nUptime: 12 days, 4 hours'
 $('shell').disabled=false
 $('shell').textContent='Replay'
 },700)
}
for(let i=0;i<44;i++){
 const bar=document.createElement('b')
 bar.style.height=15+80*Math.abs(Math.cos(i*.29)*Math.sin(i*1.4))+'%'
 bar.style.animationDelay=-i*.14+'s'
 document.querySelector('.wave').append(bar)
}
for(let i=0;i<25;i++){
 const ring=document.createElement('b')
 ring.style.setProperty('--a',i*7.2+'deg')
 document.querySelector('.rings').append(ring)
}
function rect(parent,x,y,w,h,fill){
 let el=document.createElementNS('http://www.w3.org/2000/svg','rect')
 Object.entries({x,y,width:w,height:h,fill}).forEach(([k,v])=>el.setAttribute(k,v))
 $(parent).append(el)
}
for(let j=0;j<2;j++)for(let i=0;i<29;i++){
 let x=i*18,h=35+Math.abs(Math.sin(i*4.8+j)*Math.cos(i*2))*92-j*23
 rect('city',x,210-h,17,h,j?'#15132c':'#352459')
 if(i%3)rect('city',x,210-h,17,h,'url(#lights)')
}
rect('water',0,207,500,63,'#0c0c16')
for(let i=0;i<120;i++)rect('water',(i*157)%460,211+i%51,7+i%29,1,i%3?'#514684':'#358c96')
const localTime=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
function tick(){$('clock').textContent=localTime.format(new Date())+' IST'}
tick();setInterval(tick,10000)

