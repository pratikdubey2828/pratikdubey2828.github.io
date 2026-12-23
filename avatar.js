(()=>{
const canvas=document.getElementById('avatar'),gl=canvas.getContext('webgl',{alpha:true,antialias:true})
if(!gl)return
const prog=gl.createProgram()
function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(prog,s)
}
shader(gl.VERTEX_SHADER,`attribute vec3 p,n;
uniform mat3 rot;
uniform vec3 pos,size;
varying vec3 normal;
void main(){
 vec3 w=rot*(p*size)+pos;
 normal=rot*(n/size);
 gl_Position=vec4(w.xy,-w.z*.25,3.55-w.z*.15);
}`)
shader(gl.FRAGMENT_SHADER,`precision mediump float;
uniform vec3 color;
varying vec3 normal;
void main(){
 vec3 N=normalize(normal);
 float key=max(0.,dot(N,normalize(vec3(-.55,.8,.65))));
 float rim=pow(1.-abs(N.z),2.);
 float spec=pow(max(0.,dot(N,normalize(vec3(-.34,.52,1.)))),32.);
 vec3 c=color*(.66+.42*key)+vec3(.08,.05,.12)*key+vec3(.45,.29,.88)*rim*max(0.,N.x)+vec3(.16,.65,.6)*rim*max(0.,-N.x)+.19*spec;
 gl_FragColor=vec4(c,1.);
}`)
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return
gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
const {sin,cos,PI}=Math,U=k=>gl.getUniformLocation(prog,k),R=U('rot'),P=U('pos'),S=U('size'),C=U('color')
const attr=['p','n'].map(k=>gl.getAttribLocation(prog,k))
function mesh(e){
 let data=[],idx=[],power=(x,k)=>Math.sign(x)*Math.abs(x)**k
 for(let i=0;i<=24;i++)for(let j=0;j<=40;j++){
 let a=PI*(i/24-.5),b=2*PI*j/40,k=i*41+j
 let v=[cos(a)*cos(b),sin(a),cos(a)*sin(b)]
 data.push(...v.map(x=>power(x,e)),...v.map(x=>power(x,2-e)))
 if(i<24&&j<40)idx.push(k,k+1,k+41,k+41,k+1,k+42)
 }
 const buf=(type,d)=>{let b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,d,gl.STATIC_DRAW);return b}
 return [buf(gl.ARRAY_BUFFER,new Float32Array(data)),buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx)),idx.length]
}
const sphere=mesh(1),soft=mesh(.75),box=mesh(.22)
const vec=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[i+3]*v[1]+m[i+6]*v[2])
const mul=(m,b)=>[0,3,6].flatMap(i=>vec(m,b.slice(i,i+3)))
const turn=(x=0,y=0,z=0)=>mul([cos(y),0,-sin(y),0,1,0,sin(y),0,cos(y)],mul([1,0,0,0,cos(x),sin(x),0,-sin(x),cos(x)],[cos(z),sin(z),0,-sin(z),cos(z),0,0,0,1]))
let basis,origin,last
const palette={}
function shape(color,x,y,z,w,h,d,geo=sphere,angle){
 if(geo!==last){
 gl.bindBuffer(gl.ARRAY_BUFFER,geo[0]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,geo[1])
 attr.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)});last=geo
 }
 gl.uniformMatrix3fv(R,false,angle?mul(basis,angle):basis)
 gl.uniform3fv(P,vec(basis,[x,y,z]).map((a,i)=>a+origin[i]))
 gl.uniform3f(S,w,h,d)
 gl.uniform3fv(C,palette[color]??=color.match(/../g).map(n=>parseInt(n,16)/255))
 gl.drawElements(gl.TRIANGLES,geo[2],gl.UNSIGNED_SHORT,0)
}
function tube(path,r){
 const data=[],idx=[]
 for(let i=0;i<=96;i++){
 const a=i/96,[x,y,z]=path(a),[u,v]=path(a+.001),[l,m]=path(a-.001),len=Math.hypot(u-l,v-m)
 for(let j=0;j<=12;j++){
 const b=j*PI/6,nx=(v-m)/len*cos(b),ny=(l-u)/len*cos(b),nz=sin(b),k=i*13+j
 data.push(x+r*nx,y+r*ny,z+r*nz,nx,ny,nz)
 if(i<96&&j<12)idx.push(k,k+1,k+13,k+13,k+1,k+14)
 }}
 const buf=(type,d)=>{let b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,d,gl.STATIC_DRAW);return b}
 return [buf(gl.ARRAY_BUFFER,new Float32Array(data)),buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx)),idx.length]
}
const band=tube(a=>[1.59*cos(a*PI),.15+2.02*sin(a*PI),-.1],.13)
const smile=tube(a=>{let x=a*2-1;return [x*.32,-.72+.11*x*x,1.115-.038*x*x]},.031)
const ink='171427',hair='191627',skin='cf865b',mint='59fada',purple='01819a'
function draw(t,x,y){
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let breath=.035*sin(t*2),blink=1-.97*Math.exp(-((t%4-3)**2)*130)
 basis=turn(0,.11*x);origin=[0,0,0]
 shape('26223f',0,-2.72,0,2.29,.17,1.34,soft)
 shape(purple,0,-1.72+breath,0,1.38,1.03,.77,soft)
 shape('005068',0,-.96+breath,0,1.1,.46,.8)
 shape(skin,0,-.78,0,.51,.49,.46)
 for(let side of [-1,1])shape('009db4',side*.5,-.99+breath,.68,.44,.22,.13,soft,turn(0,0,side*.53))
 for(let side of [-1,1]){
 let beat=.07*sin(t*13+side*1.6)
 shape(purple,side*1.32,-1.82,.28,.52,.84,.48,soft,turn(0,0,side*.36))
 shape('006581',side*1.35,-2.14+beat,.82,.44,.33,.71)
 shape(skin,side*1.41,-2.15+beat,1.25,.43,.23,.36)
 for(let i=0;i<3;i++)shape(skin,side*(1.61-i*.16),-2.15+beat+.06*sin(12*t+i),1.51,.104,.13,.23)
 }
 origin=[0,.78+breath,0];basis=turn(.11+y*.23,x*.45+.07*sin(t*.77),.034*sin(t))
 shape(skin,0,0,0,1.31,1.56,1.17,soft)
 shape(hair,0,.95,-.29,1.46,1.07,1.31,soft)
 for(let i=-1;i<=1;i+=2){
 shape(hair,i*1.17,.54,.16,.21,.83,.68)
 shape('211e39',i*1.43,0,0,.37,.71,.68,soft)
 shape('7855db',i*1.61,0,0,.3,.63,.59,soft)
 shape(mint,i*1.685,.01,.03,.23,.51,.51,soft)
 shape('282445',i*1.73,.02,.04,.22,.45,.46,soft)
 }
 shape('292444',0,0,0,1,1,1,band)
 shape(hair,.98,1.1,.54,.39,.65,.48,sphere,turn(0,0,.46))
 for(let j=0;j<5;j++)shape(j%2?'252337':hair,-.31+.056*j,1.31+.097*j,.88-.035*j,.99-.048*j,.235,.39,sphere,turn(0,0,.25))
 shape(hair,-1.03,1.06,.56,.28,.57,.38,sphere,turn(0,0,-.49))
 for(let i of [-1,1]){
 shape(hair,i*.52,.36,1.15,.302,.053,.051,sphere,turn(0,0,i*.035))
 shape('fff1d9',i*.51,.03,1.15,.246,.149*blink,.081)
 shape('442523',i*.51+x*.059,.03-y*.03,1.221,.123,.138*blink,.045)
 shape(ink,i*.51+x*.059,.03-y*.03,1.256,.083,.099*blink,.025)
 shape('ffffff',i*.51+x*.059-.04,.075-y*.03,1.28,.029,.028*blink,.016)
 shape('734032',i*.17,-.526,1.151,.155,.021,.023,sphere,turn(0,0,-i*.16))
 }
 shape('cc7950',0,-.27,1.15,.147,.135,.175)
 shape('843e36',0,-.683,1.127,.315,.09,.044)
 shape('fff6e9',0,-.67,1.166,.221,.035,.02)
 shape('602e28',0,-.039,.079,1,1,1,smile)
 basis=turn(.0,.07*x);origin=[0,0,0]
 shape('4b4967',0,-2.54,1.22,1.58,.079,.76,box)
 shape('262743',0,-1.77,1.83,1.34,.835,.09,box,turn(.17))
 shape('454669',0,-1.76,1.86,1.32,.81,.095,box,turn(.17))
 for(let i of [-1,1])for(let j of [-1,1])shape(mint,.24*i,-1.77+.063*j,1.99,.102,.026,.023,box,turn(.17,0,-i*j*.71))
 shape(mint,0,-1.77,1.99,.025,.17,.024,box,turn(.17,0,-.32))
}
let x=0,y=0,tx=0,ty=0,t=0,prev=0,visible=true
const motionOff=()=>document.body.classList.contains('still')
function frame(now){
 if(canvas.hidden||!visible||motionOff())return
 if(now-prev>=32){
 t+=Math.min(.05,(now-prev)/1000);prev=now;x+=(tx-x)*.16;y+=(ty-y)*.16;draw(t,x,y)
 }
 requestAnimationFrame(frame)
}
function resize(){let w=Math.min(1000,Math.round(canvas.clientWidth*(devicePixelRatio||1)));if(w&&canvas.width!==w){canvas.width=canvas.height=w;gl.viewport(0,0,w,w);draw(t,x,y)}}
const mode=document.getElementById('mode')
mode.hidden=false
mode.onclick=()=>{
 canvas.hidden=!canvas.hidden
 mode.textContent=canvas.hidden?'Try 3D avatar':'Show portrait'
 if(!canvas.hidden){resize();draw(t,x,y)}
}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)requestAnimationFrame(frame)}).observe(canvas)
document.getElementById('motion').addEventListener('click',()=>{if(!motionOff())requestAnimationFrame(frame)})
canvas.onpointermove=canvas.onpointerdown=e=>{let b=canvas.getBoundingClientRect();tx=2*(e.clientX-b.left)/b.width-1;ty=2*(e.clientY-b.top)/b.height-1}
canvas.onpointerleave=()=>tx=ty=0
canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;mode.hidden=true})
})()


