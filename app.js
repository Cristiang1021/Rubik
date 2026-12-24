(()=>{
'use strict';
document.documentElement.classList.add('js');
const cv=document.getElementById('rubik'),ctx=cv.getContext('2d'),journey=document.getElementById('inicio'),stage=document.getElementById('stage'),scenes=[...document.querySelectorAll('.scene')],buttons=[...document.querySelectorAll('[data-jump]')],fill=document.getElementById('progress-fill'),pct=document.getElementById('progress-number'),stageLabel=document.getElementById('stage-label');
const clamp=(a,min=0,max=1)=>Math.max(min,Math.min(max,a)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/Math.hypot(...a)),smooth=x=>x*x*(3-2*x);
const faces=[
{n:[1,0,0],c:'#c92639'},{n:[-1,0,0],c:'#ff962d'},
{n:[0,1,0],c:'#f5f1e6'},{n:[0,-1,0],c:'#ffd22f'},
{n:[0,0,1],c:'#9d6aff'},{n:[0,0,-1],c:'#2679e6'}
];
const specs={R:[0,1,-1],L:[0,-1,1],U:[1,1,-1],D:[1,-1,1],F:[2,1,-1],B:[2,-1,1]};
const scramble=["R","U","F'","L","D","B'","R2","U'","F","D'","L2","B","U2","R'"];
const invert=m=>m.endsWith('2')?m:m.endsWith("'")?m[0]:m+"'";
const solution=scramble.slice().reverse().map(invert),N=solution.length;
function parse(m){let [axis,layer,sign]=specs[m[0]];return {axis,layer,angle:sign*(m.endsWith("'")?-1:m.endsWith('2')?2:1)*Math.PI/2}}
function rot(v,a,theta){let [x,y,z]=v,c=Math.cos(theta),s=Math.sin(theta);return a===0?[x,y*c-z*s,y*s+z*c]:a===1?[x*c+z*s,y,-x*s+z*c]:[x*c-y*s,x*s+y*c,z]}
function turn(cube,move){const {axis,layer,angle}=parse(move);return cube.map(c=>c.p[axis]!==layer?c:{p:rot(c.p,axis,angle).map(Math.round),stickers:c.stickers.map(s=>({n:rot(s.n,axis,angle).map(Math.round),c:s.c}))})}
let initial=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(x||y||z){const p=[x,y,z];initial.push({p,stickers:faces.filter(f=>dot(p,f.n)===1).map(f=>({n:f.n,c:f.c}))})}
let cube=initial;for(let m of scramble)cube=turn(cube,m);const steps=[cube];for(let m of solution){cube=turn(cube,m);steps.push(cube)}
if(!steps[N].every(c=>c.stickers.every(s=>faces.find(f=>dot(f.n,s.n)===1).c===s.c)))throw Error('Cube did not solve');


let W=0,H=0,progress=0,visualPhase=0,targetPhase=0,target=0,eye,right,up,zScale,centerY,raf=0,section=-1;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function resize(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75);W=cv.width=Math.max(1,Math.round(r.width*d));H=cv.height=Math.max(1,Math.round(r.height*d));calculate();draw()}
new ResizeObserver(resize).observe(cv);
function P(p){const depth=dot(p,eye),f=zScale*9/(9-depth);return [W*.5+dot(p,right)*f,centerY-dot(p,up)*f,depth]}
function rounded(points,r=.12){ctx.beginPath();for(let i=0;i<points.length;i++){let a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length],s=[b[0]+(a[0]-b[0])*r,b[1]+(a[1]-b[1])*r],e=[b[0]+(c[0]-b[0])*r,b[1]+(c[1]-b[1])*r];i?ctx.lineTo(...s):ctx.moveTo(...s);ctx.quadraticCurveTo(b[0],b[1],...e)}ctx.closePath()}
function shade(hex,k){let raw=parseInt(hex.slice(1),16),a=[raw>>16,(raw>>8)&255,raw&255];return 'rgb('+a.map(x=>Math.round(clamp(x*k,0,255))).join(',')+')'}
function facePoints(n,size,offset){let u=Math.abs(n[1])>.5?[1,0,0]:[0,1,0],v=cross(n,u);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>add(mul(n,offset),add(mul(u,a*size),mul(v,b*size))))}
function draw(){
if(!W||!H)return;
ctx.clearRect(0,0,W,H);
const d=Math.min(W,H)/720,phase=visualPhase,az=.65+phase*(Math.PI*2-.38)+.23*Math.sin(phase*Math.PI*10)*(1-phase*.45),el=.44+.12*Math.sin(phase*Math.PI*6);
eye=norm([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]);right=norm(cross([0,1,0],eye));up=cross(eye,right);const mobile=window.innerWidth<=760;centerY=H*(.48+.015*Math.sin(phase*Math.PI*10));zScale=mobile?Math.min(W*.17,H*.163):Math.min(W*.17,H*.162);zScale*=(1-.035*(1-smooth(clamp(phase/.14))))*(1+.035*Math.sin(phase*Math.PI*10));
const dark=section===5;
const sh=ctx.createRadialGradient(W*.5,H*.86,0,W*.5,H*.86,Math.min(W,H)*.38);sh.addColorStop(0,dark?'rgba(0,0,0,.65)':'rgba(35,27,48,.26)');sh.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.translate(0,H*.86);ctx.scale(1,.25);ctx.translate(0,-H*.86);ctx.fillStyle=sh;ctx.fillRect(0,0,W,H*1.5);ctx.restore();
const current=Math.min(N-1,Math.floor(progress)),frac=progress>=N?1:progress-current,m=progress>=N?null:parse(solution[current]),cubes=steps[progress>=N?N:current],theta=m?m.angle*smooth(frac):0;
let patches=[];
for(const cubie of cubes){
 const moving=m&&cubie.p[m.axis]===m.layer;
 const transform=v=>moving?rot(v,m.axis,theta):v;
 const exploded=(1-smooth(clamp(phase/.16)))*.19;const shift=transform(mul(cubie.p,exploded));const world=v=>add(transform(v),shift);const cp=world(cubie.p);
 for(const f of faces){
  const normal=transform(f.n),fc=add(cp,mul(normal,.49));
  if(dot(normal,add(mul(eye,9),mul(fc,-1)))<=0)continue;
  const base=facePoints(f.n,.486,.486).map(v=>P(world(add(cubie.p,v))));
  const s=cubie.stickers.find(x=>dot(x.n,f.n)>.99);
  const sticker=s?facePoints(f.n,.413,.493).map(v=>P(world(add(cubie.p,v)))):null;
  patches.push({base,sticker,color:s?s.c:null,depth:dot(fc,eye),normal});
 }
}
patches.sort((a,b)=>a.depth-b.depth);
for(const f of patches){
 const light=clamp(.74+.29*dot(f.normal,norm([-.45,.98,.9])),.48,1.07);
 rounded(f.base,.115);const ys0=f.base.map(v=>v[1]);const plastic=ctx.createLinearGradient(0,Math.min(...ys0),0,Math.max(...ys0)+.1);plastic.addColorStop(0,shade('#33383e',light));plastic.addColorStop(1,shade('#111518',light));ctx.fillStyle=plastic;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.085)';ctx.lineWidth=1.25*d;ctx.stroke();
 if(f.sticker){
  let ys=f.sticker.map(v=>v[1]),minY=Math.min(...ys),maxY=Math.max(...ys);
  let g=ctx.createLinearGradient(0,minY,0,maxY+.1);
  g.addColorStop(0,shade(f.color,Math.min(1.17,light*1.15)));g.addColorStop(.48,shade(f.color,light));g.addColorStop(1,shade(f.color,light*.81));
  rounded(f.sticker,.15);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1.15*d;ctx.stroke();
 }
}
}


function update(){const value=Math.round(progress/N*100);fill.style.width=(progress/N*100)+'%';pct.textContent=String(value).padStart(2,'0')+'%';const local=clamp(visualPhase*5-section+.5);stage.style.setProperty('--ghost-shift',((local-.5)*52)+'px');stage.style.setProperty('--ghost-scale',(.96+local*.07).toFixed(3));stage.style.setProperty('--orbit-rot',(visualPhase*115-15)+'deg');const active=scenes[Math.max(0,section)];active.querySelectorAll('.piece').forEach((el,i)=>el.style.setProperty('--piece',reduced?1:smooth(clamp((local-i*.12)/.48))));stage.classList.toggle('complete',progress>N-.025&&section===5)}
function sceneAt(index){if(index===section)return;section=index;scenes.forEach((s,i)=>{s.classList.toggle('active',i===index);s.setAttribute('aria-hidden',String(i!==index));s.querySelectorAll('a').forEach(a=>a.tabIndex=i===index?0:-1)});buttons.forEach((b,i)=>{b.classList.toggle('selected',i===index);if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});const active=scenes[index];stage.style.setProperty('--accent',active.dataset.color);stage.dataset.scene=String(index);document.querySelector('.nav').classList.toggle('final-nav',index===5&&window.scrollY<journey.offsetHeight-stage.offsetHeight+20);stageLabel.textContent=active.dataset.stage;}
function travel(){return Math.max(1,journey.offsetHeight-stage.offsetHeight)}
function calculate(){const top=journey.getBoundingClientRect().top+window.scrollY;const distance=window.scrollY-top;document.querySelector('.nav').classList.toggle('final-nav',section===5&&distance<travel()+20);targetPhase=clamp(distance/travel());target=N*clamp((targetPhase-.012)/.928);if(reduced){visualPhase=targetPhase;progress=target;sceneAt(Math.round(visualPhase*5));draw();update()}else if(!raf)raf=requestAnimationFrame(tick)}
function tick(){raf=0;let a=targetPhase-visualPhase,b=target-progress;visualPhase=Math.abs(a)<.0003?targetPhase:visualPhase+a*.23;progress=Math.abs(b)<.004?target:progress+b*.23;sceneAt(Math.round(visualPhase*5));draw();update();if(visualPhase!==targetPhase||progress!==target)raf=requestAnimationFrame(tick)}
buttons.forEach((b,i)=>b.addEventListener('click',e=>{if(e.detail>0)b.blur();window.scrollTo({top:journey.getBoundingClientRect().top+window.scrollY+travel()*(i===5?.945:i/5),behavior:reduced?'instant':'smooth'})}));
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const node=document.querySelector(a.getAttribute('href'));if(!node)return;e.preventDefault();const top=node.getBoundingClientRect().top+window.scrollY;window.scrollTo({top,behavior:reduced?'instant':'smooth'});history.replaceState(null,'',a.getAttribute('href'))}));
window.addEventListener('scroll',calculate,{passive:true});window.addEventListener('resize',calculate);resize();calculate();sceneAt(0);update();
if('IntersectionObserver' in window&&!reduced){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.13});document.querySelectorAll('.reveal').forEach(e=>io.observe(e))}else document.querySelectorAll('.reveal').forEach(e=>e.classList.add('visible'));
const form=document.getElementById('brief-form'),result=document.getElementById('brief-result'),out=document.getElementById('brief-copy'),copy=document.getElementById('copy');
form.addEventListener('submit',e=>{e.preventDefault();out.value='BRIEF CREATIVO — '+document.getElementById('brand').value+'\n\nObjetivo: '+document.getElementById('goal').value+'\n\nIdea inicial: '+document.getElementById('idea').value;result.hidden=false;copy.textContent='Copiar brief';});
copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out.value);copy.textContent='Brief copiado'}catch{out.select();copy.textContent='Seleccionado, pulsa Ctrl+C para copiar'}});

})();
