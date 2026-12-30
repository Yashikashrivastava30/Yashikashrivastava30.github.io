'use strict';
(()=>{
const intro=document.querySelector('#galaxy-intro'),shell=document.querySelector('#portfolio-shell'),launch=document.querySelector('#enter-universe'),skip=document.querySelector('#skip-intro'),replay=document.querySelector('#replay-intro'),progress=document.querySelector('.warp-progress i'),status=document.querySelector('#warp-status'),canvas=document.querySelector('#flight'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width:680px)');
const FLIGHT_TIME=2550;
let state='closed',start=0,frame=0,finishTimer=0,w=0,h=0,dpr=1,px=0,py=0,mx=0,my=0,last=0;
let stars=[],seed=43;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function resetStar(s,far=false){const a=random()*Math.PI*2,r=.025+Math.sqrt(random())*1.4;s.x=Math.cos(a)*r;s.y=Math.sin(a)*r;s.z=far?2.5:.25+random()*2.25;s.c=['#e0ebff','#a5c5ff','#faf1db','#c7b5ff','#adf0ff'][Math.floor(random()*5)];s.r=.35+random()*.8;s.phase=random()*Math.PI*2;return s}
function resize(){const rect=intro.getBoundingClientRect();w=rect.width;h=rect.height;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:mobile.matches?190:450},()=>resetStar({}));if(state==='idle'&&reduced.matches)render(performance.now())}
window.addEventListener('resize',resize);
intro.addEventListener('pointermove',e=>{
 if(state!=='idle'||reduced.matches)return;
 const r=intro.getBoundingClientRect();px=(e.clientX-r.left-r.width/2)/r.width;py=(e.clientY-r.top-r.height/2)/r.height;
 intro.style.setProperty('--par-x',(-px*47)+'px');intro.style.setProperty('--par-y',(-py*35)+'px');
});
intro.addEventListener('pointerleave',()=>{px=py=0;intro.style.setProperty('--par-x','0px');intro.style.setProperty('--par-y','0px')});
function drawIdle(t){
 const cx=w*.5+mx*20,cy=h*.5+my*20;const f=Math.min(w,h)*.63;
 for(let i=0;i<stars.length;i++){const s=stars[i],x=cx+s.x*f/s.z,y=cy+s.y*f/s.z;
 if(x<-4||y<-4||x>w+4||y>h+4)continue;
 ctx.globalAlpha=.17+.58*(.5+.5*Math.sin(t*.0011+s.phase));ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(x,y,Math.max(.45,s.r*.9/s.z),0,Math.PI*2);ctx.fill();
 if(!reduced.matches){s.z-=.00015;if(s.z<.15)resetStar(s,true)}
 }
 ctx.globalAlpha=1;
}
const rays=Array.from({length:310},(_,i)=>({a:(i%3)*2.094+(random()-.5)*(i%4?1.22:4),d:random(),speed:.7+random()*.6,size:random()**4,shade:i%3===2?'255,186,117':i%3?'88,196,255':'138,238,255'}));
function drawWarp(t,p){
 const R=Math.hypot(w,h),run=p*.6+p*p*2.8, bend=Math.sin(p*Math.PI);
 const cx=w*(.5+.135*bend),cy=h*(.5-.09*bend);
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle='rgba(1,5,14,'+Math.min(.98,.18+p*3)+')';ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='lighter';
 function glow(x,y,r,c,alpha){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+c+','+alpha+')');g.addColorStop(.34,'rgba('+c+','+alpha*.32+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
 glow(cx,cy,R*.38,'29,127,190',.48);
 function point(z,a){
 const r=.012*R/(.018+z),angle=a+1.39*Math.log(1+z*11)+.37*run;
 return [cx+r*Math.cos(angle)+w*.12*bend*Math.sin(z*7),cy+r*Math.sin(angle)-h*.08*bend*Math.sin(z*5)];
 }
 for(const s of rays){
 const z=(s.d+5-run*s.speed)%1,alpha=Math.min(1,p*7,(1-z)*6);
 const length=(.012+.27*s.size)*(.4+p);
 ctx.beginPath();
 for(let j=0;j<=13;j++){const q=point(z+length*j/13,s.a);if(!j)ctx.moveTo(...q);else ctx.lineTo(...q)}
 const width=Math.min(10,(.08+s.size*.6)/(.09+z));
 ctx.strokeStyle='rgba('+s.shade+','+alpha*.07+')';ctx.lineWidth=width*5;ctx.stroke();
 ctx.strokeStyle='rgba('+s.shade+','+alpha*(.18+s.size*.48)+')';ctx.lineWidth=width;ctx.stroke();
 }
 for(const s of stars){const z=(s.phase+6-run*1.5)%1,a=s.phase*23;const x=point(z,a),y=point(z+.008+p*.022,a);ctx.strokeStyle=s.c;ctx.globalAlpha=Math.min(.85,p*6)*(.2+s.r*.5);ctx.lineWidth=Math.min(2.6,.21/(z+.05));ctx.beginPath();ctx.moveTo(...x);ctx.lineTo(...y);ctx.stroke()}
 ctx.globalAlpha=1;const end=Math.max(0,(p-.83)/.17)**3;
 glow(cx,cy,R*(.065+end*.55),'90,206,255',.94);glow(cx,cy,R*(.019+end*.15),'255,244,216',1);
 ctx.restore();progress.style.width=p*100+'%';
}
function render(t){
 if(state==='closed'||state==='finishing')return;
 const dt=Math.min(3,Math.max(.5,(t-(last||t-16.7))/16.7));last=t;
 mx+=(px-mx)*.07;my+=(py-my)*.07;
 if(state==='idle'){ctx.clearRect(0,0,w,h);drawIdle(t)}
 if(state==='warp'){let p=Math.min(1,(t-start)/FLIGHT_TIME);drawWarp(t,p,dt);if(p>=1){arrive(true);return}}
 if(!reduced.matches)frame=requestAnimationFrame(render);
}
function openIntro(){
 clearTimeout(finishTimer);cancelAnimationFrame(frame);state='idle';last=0;px=py=mx=my=0;
 intro.hidden=false;intro.classList.remove('warping','departing');intro.style.removeProperty('--par-x');intro.style.removeProperty('--par-y');
 shell.inert=true;shell.setAttribute('aria-hidden','true');document.body.classList.add('intro-active');status.hidden=true;launch.disabled=false;progress.style.width='0%';skip.disabled=false;
 window.scrollTo({top:0,behavior:'instant'});resize();if(!reduced.matches)frame=requestAnimationFrame(render);launch.focus({preventScroll:true})
}
function arrive(animated=false){
 if(state==='closed'||state==='finishing')return;
 clearTimeout(finishTimer);cancelAnimationFrame(frame);state='finishing';shell.inert=false;shell.removeAttribute('aria-hidden');document.body.classList.remove('intro-active');
 shell.classList.remove('arrival-animate');void shell.offsetWidth;if(animated&&!reduced.matches)shell.classList.add('arrival-animate');
 const done=()=>{intro.hidden=true;intro.classList.remove('warping','departing');state='closed';const target=location.hash&&document.getElementById(location.hash.slice(1));if(target&&target.id!=='home')target.scrollIntoView({behavior:'instant'});else window.scrollTo({top:0,behavior:'instant'});document.querySelector('.brand').focus({preventScroll:true})};
 if(animated&&!reduced.matches){intro.classList.add('departing');finishTimer=setTimeout(done,490)}else done();
}
function startWarp(){
 if(state!=='idle')return;
 if(reduced.matches){arrive(false);return}
 state='warp';start=performance.now();launch.disabled=true;skip.focus({preventScroll:true});status.hidden=false;intro.classList.add('warping');ctx.clearRect(0,0,w,h);
 // Provide a fallback when the tab is throttled.
 clearTimeout(finishTimer);finishTimer=setTimeout(()=>{if(state==='warp')arrive(true)},FLIGHT_TIME+300);
}
launch.addEventListener('click',startWarp);skip.addEventListener('click',()=>arrive(false));replay.addEventListener('click',openIntro);document.querySelector('#replay-footer').addEventListener('click',openIntro);
intro.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();arrive(false)}else if(e.key==='Tab'){const els=[skip,launch].filter(x=>!x.disabled&&!(state==='warp'&&x.classList.contains('photo-credit')));if(!els.includes(document.activeElement)){e.preventDefault();els[0].focus()}else if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}});
reduced.addEventListener('change',e=>{if(e.matches&&state==='warp')arrive(false);else if(state==='idle'){cancelAnimationFrame(frame);render(performance.now())}});
const hero=document.querySelector('.hero');hero.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=hero.getBoundingClientRect();hero.style.setProperty('--ax',((e.clientX-r.left-r.width/2)/r.width*-32)+'px');hero.style.setProperty('--ay',((e.clientY-r.top-r.height/2)/r.height*-22)+'px')});hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--ax','0px');hero.style.setProperty('--ay','0px')});
// A direct section link does not block a recruiter with the intro.
if(!location.hash||location.hash==='#home')openIntro();
})();
