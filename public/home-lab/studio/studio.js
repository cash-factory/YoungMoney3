import { $,all,designs,url,icon,logo,poster,reduce } from './core.js';
const root=$('main');
const key=new URLSearchParams(location.search).get('concept')||document.body.dataset.default;
const index=designs.findIndex(d=>[d.slug,d.id,String(+d.id)].includes(key));
const study=designs[index];
function gallery(){
 document.body.className='gallery';
 root.innerHTML=`<div class="wrap">
   <header class="bar">${logo()}<div class="micro">Home Lab &nbsp; / &nbsp; Design collection</div><a class="gallery-home" href="/">Main site ${icon('up',16)}</a></header>
   <div class="gallery-lead"><h1>Home Lab<span>.</span></h1><p>Five ways into the same trading journal. Pick a design and try its interactive example.</p></div>
   <div class="shelf">${designs.map(d=>`<a class="study" href="${url(d.id)}"><div class="poster p-${d.art}">${poster(d)}<span>${d.id}</span><b>${icon('up',20)}</b></div><h2>${d.name}</h2><p>${d.idea}</p></a>`).join('')}</div>
   <div class="gallery-note"><span>${icon('grid',15)} Use Home Lab on any page to switch designs.</span><span>All examples use fictional data.</span></div>
 </div>`;
}
function navigation(){
 const next=designs[(index+1)%designs.length];
 document.body.insertAdjacentHTML('beforeend',`<footer class="lab-footer"><div class="wrap"><a href="/home-lab/">${icon('grid')} All designs</a><span>${study.id} &nbsp; / &nbsp; ${study.name}</span><a href="${url(next.id)}">Next <b>${next.name}</b> ${icon('arrow')}</a></div></footer>
 <dialog class="picker" aria-labelledby="picker-title"><div class="picker-head"><a id="picker-title" href="/home-lab/">Home Lab ${icon('up')}</a><button aria-label="Close designs">${icon('x')}</button></div>
 ${designs.map(d=>`<a class="pick" href="${url(d.id)}" ${d===study?'aria-current="page"':''}><span class="swatch p-${d.art}">${poster(d,true)}</span>
   <span><strong>${d.name}</strong><small>${d.idea}</small></span>${icon(d===study?'check':'up')}</a>`).join('')}</dialog>`);
 const dialog=$('.picker');
 all('[data-lab]').forEach(button=>button.onclick=()=>dialog.showModal());
 $('button',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
 });
}
async function start(){
 if(!study){gallery();return}
 document.title=study.name+' — YM-FX Home Lab';
 document.body.className=study.slug;
 root.dataset.design=study.id;
 const style=document.createElement('link');
 style.rel='stylesheet';style.href='./studio/'+study.slug+'.css';
 const stylesReady=new Promise((resolve,reject)=>{style.onload=resolve;style.onerror=reject});
 document.head.appendChild(style);
 const [page]=await Promise.all([import('./'+study.slug+'.js'),stylesReady]);
 page.mount(root);
 navigation();
 if('IntersectionObserver' in window && !reduce.matches){
   const watcher=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
     if(isIntersecting){
       target.animate([{transform:'translateY(20px)',opacity:.25},{transform:'none',opacity:1}],{duration:580,easing:'cubic-bezier(.17,.67,.28,1)'});
       watcher.unobserve(target);
     }
   }),{rootMargin:'0px 0px 35px'});
   all('[data-rise]').forEach(el=>watcher.observe(el));
 }
 document.body.dataset.ready='true';
 const anchor=document.getElementById(location.hash.slice(1));
 if(anchor) requestAnimationFrame(()=>anchor.scrollIntoView({behavior:'instant'}));
}
start().catch(error=>{
 console.error(error);
 root.innerHTML='<div class="wrap fallback">This design couldn’t load. <a href="/home-lab/">Return to Home Lab</a></div>';
});
