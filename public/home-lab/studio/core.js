export const designs = [
  ['kinetic','Kinetic Desk','Replay the execution','carbon'],
  ['atelier','The Practice Atelier','Leave a field note','atelier'],
  ['continuum','The Living Desk','Trace a position from plan to close','bull'],
  ['classic','YM-FX Classic','Explore a week at the desk','ridges'],
  ['astra','GPT-6.3 Astra','Review with the result hidden','astra']
].map(([slug,name,idea,art],i)=>({slug,name,idea,art,id:'0'+(i+1)}));
export const $ = (s,root=document)=>root.querySelector(s);
export const all = (s,root=document)=>Array.from(root.querySelectorAll(s));
export const openDesk = '/?from=home-lab&enter=journal';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)');
export const url = id=>'/home-lab/?concept='+id;
const icons={
  arrow:'M4 12h16m-6-6 6 6-6 6',up:'M5 19 19 5M6 5h13v13',back:'M20 12H4m6-6-6 6 6 6',
  down:'M12 4v16m-6-6 6 6 6-6',play:'M6 4v16l14-8z',pause:'M7 5v14m10-14v14',
  menu:'M3 7h18M3 17h18',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  x:'M5 5l14 14M19 5 5 19',plus:'M3 12h18M12 3v18',check:'m3 12 6 6L21 5',
  target:'M12 2v5m0 10v5M2 12h5m10 0h5M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M11 12h2',
  chart:'M3 3v18h18M6 15l5-6 4 3 6-8',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  edit:'m4 15 13-13 5 5L9 20l-6 1zM14 5l5 5',clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2',
  link:'m9 15 6-6m-5-3 2-2a5.66 5.66 0 0 1 8 8l-2 2m-4 4-2 2a5.66 5.66 0 0 1-8-8l2-2',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3', moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  sun:'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  replay:'M3 11a9 9 0 1 1 2 7M3 4v7h7',eye:'M2 12Q12-3 22 12 12 27 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  sound:'M3 9v6m5-10v14m5-17v20m5-15v10m4-8v6',mute:'M3 9v6m5-10v14m5-17v20M17 9l5 6m0-6-5 6',
  calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h1m4 0h1'
};
export function icon(key,size=18){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
}
export const brand = `<svg aria-hidden="true" viewBox="0 0 104 80" width="38" height="29" fill="currentColor"><path d="M1 3h20l19 22L59 3h21L23 71V45ZM27 71l27-32 11 11 20-26h19v48H84V47L65 73 53 59 43 71Z"/></svg>`;
export const logo = (word='YM-FX')=>`<a href="#top" class="brand" aria-label="YoungMoney FX, back to top">${brand}<span>${word}</span></a>`;
export const action = (text,href=openDesk,symbol='up',cls='')=>`<a href="${href}" class="action ${cls}">${text}${icon(symbol)}</a>`;
export const labButton = `<button class="lab-key" data-lab aria-haspopup="dialog" aria-label="Switch designs in Home Lab" title="Switch designs">${icon('grid',17)}<span>Home Lab</span></button>`;
export const links = list=>`<nav class="sections" aria-label="On this page">${list.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')}</nav>`;
export function controls(node,callback){
 const buttons=all('button',node);
 function select(i){
   buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
   callback(i);
 }
 buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
 select(0);
 return select;
}
export function appear(el){
 if(!reduce.matches)el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
}
export function saveText(text,name){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 link.download=name+'.txt';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
export function poster({art},lazy=false){
 const preview=art==='atelier'||art==='bull'?art+'-preview':art;
 if(art!=='carbon')return `<img src="./studio/art/${preview}.webp" alt="" class="poster-image" ${lazy?'loading="lazy"':''}>`;
 return `<svg aria-hidden="true" class="speed-art" viewBox="0 0 240 330" preserveAspectRatio="xMidYMid slice">
  <path fill="#bbff46" d="M-10 215 250 4v46L-10 260zM-10 271 250 61v36L-10 307zM-10 318 250 108v19L-10 337z"/>
  <path d="M0 168h240M117 0v330" stroke="#e4ffbb" opacity=".42" stroke-dasharray="2 6"/>
  <path fill="#101511" d="M90 108v114l86-57z"/>
  <path fill="none" stroke="white" stroke-width="2" d="M79 96v138l108-69Z"/>
 </svg>`;
}
