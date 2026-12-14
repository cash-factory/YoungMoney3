// Prices use integral tick offsets from the fictional fill. One risk unit is ten ticks.
export const examples=[
 {symbol:'EURUSD',session:'London',entry:108450,precision:5,tick:10,side:1,setup:'Range reclaim',
 rule:'Wait for a close above the range, then enter on the first retest.',
 evidence:'The candle closed above the range. The order filled on the pullback, with the stop set below the retest.',
 lesson:'I can repeat the wait for the retest. The next fill may have a different outcome.',
 path:[-28,-22,-23,-17,-20,-14,-16,-21,-19,-24,-18,-11,-14,-8,-9,-3,-5,6,3,0,-3,5,2,9,12,8,13,17,11,16,20], followed:true},
 {symbol:'XAUUSD',session:'New York',entry:265240,precision:2,tick:25,side:1,setup:'Failed breakout',
 rule:'Wait for price to return inside the range and close above the lower boundary.',
 evidence:'The candle closed back inside the range. The entry followed on the next candle. The original stop stayed in place.',
 lesson:'The stop did its job. Keep this example with the other valid entries when reviewing the setup.',
 path:[22,19,23,17,20,16,12,15,11,12,8,13,7,6,1,3,-4,-5,2,0,4,6,3,7,3,-1,1,-3,-7,-5,-10], followed:true},
 {symbol:'GBPUSD',session:'London',entry:127600,precision:5,tick:10,side:-1,setup:'Resistance test',
 rule:'Wait for a candle to close below the marked level before selling.',
 evidence:'The sell order filled while the candle was still forming. The first close below the level came after the fill.',
 lesson:'Record the candle close time alongside the fill. A winning outcome can hide an early entry.',
 path:[-33,-28,-31,-24,-21,-27,-20,-18,-23,-17,-15,-9,-13,-10,-6,-2,-4,-3,-3,0,2,-3,1,6,9,7,12,10,14,11,15], followed:false}
];
export const price=(t,n)=>((t.entry+n*t.tick*t.side)/10**t.precision).toFixed(t.precision);
export const result=t=>(t.path.at(-1)>0?'+':'−')+Math.abs(t.path.at(-1)/10)+'R';
export const direction=t=>t.side===1?'Long':'Short';
export const ENTRY=38;
export function series(t){
 return t.path.flatMap((n,i)=>{
   if(i===0)return [n];
   // The final completed candle before the fill is part of the entry record.
   if(i*2===ENTRY)return [t.path[i-1],n];
   return [Math.round((t.path[i-1]+n)*.5)+[1,-1,0,2,-2][i%5],n];
 });
}
export const clock=i=>i===60?'10:00':'09:'+String(i).padStart(2,'0');
export function candles(t,cut=60,blind=false,partial=false){
 const path=series(t), limit=blind?ENTRY:60;
 const units=path.slice(0,limit+1).map(n=>n*t.side);
 const low=Math.min(...units,-10*t.side)-4,high=Math.max(...units,-10*t.side)+5;
 const x=i=>8+i*(528/limit),y=v=>27+(high-v)*232/(high-low);
 const line=(a,b,c,d,cls)=>`<path class="${cls}" d="M${a} ${b} L${c} ${d}"/>`;
 const grid=Array.from({length:6},(_,i)=>line(0,27+i*46.4,545,27+i*46.4,'mesh')+`<text x="557" y="${31+i*46.4}">${price(t,(high-i*(high-low)/5)*t.side)}</text>`).join('');
 const bars=units.slice(1,cut+1).map((v,i)=>{
   const a=units[i],b=i+1,width=blind?8.5:5.8;
   const wick=1+(i%3)*.6;
   let hi=Math.max(a,v)+wick,lo=Math.min(a,v)-wick;
   // No simulated wick can trigger a stop before its recorded exit.
   if(b>ENTRY){
     const stop=b===60?10:9.8;
     if(t.side===1)lo=Math.max(lo,-stop);
     else hi=Math.min(hi,stop);
   }
   const cursor=t.threshold===undefined?'':`<g class="probe">${line(x(b),27,x(b),259,'hair')}<circle cx="${x(b)}" cy="${y(v)}" r="5"/></g>`;
   return `<g class="${v>=a?'upbar':'downbar'}"><path d="M${x(b)} ${y(hi)}V${y(lo)}"/><rect x="${x(b)-width/2}" y="${Math.min(y(a),y(v))}" width="${width}" height="${Math.max(1,Math.abs(y(a)-y(v)))}"/>${cursor}</g>`;
 }).join('');
 const time=Array.from({length:5},(_,i)=>{const k=Math.round(i*limit/4);return line(x(k),27,x(k),260,'mesh')+`<text x="${x(k)}" y="285" text-anchor="${i?'middle':'start'}">${clock(k)}</text>`}).join('');
 const marker=(k,label)=>{
   const center=y(units[k]);
   // Keep the entry flag clear of the candles being inspected.
   const top=blind?16-center:units[k]<0?26:-17;
   const leader=blind?line(0,top+5,0,-8,'level'):'';
   return `<g transform="translate(${x(k)} ${center})">${leader}<circle r="5" class="pin"/><text class="flag" text-anchor="${k>48?'end':'middle'}" x="${k>48?-7:0}" y="${top}">${label}</text></g>`;
 };
 return `<svg class="candles" viewBox="0 0 620 302" role="img" aria-label="Illustrative ${t.symbol} one-minute candles through ${clock(cut)}. Last price ${price(t,path[cut])}.">${grid+time}
 ${t.threshold!==undefined?line(0,y(t.threshold*t.side),545,y(t.threshold*t.side),'rule-price'):cut>=ENTRY?line(x(ENTRY),y(0),545,y(0),'level'):''}
 ${bars}${cut>=ENTRY?marker(ENTRY,'ENTRY'):''}${partial&&cut>=48?marker(48,'½ EXIT'):''}${cut===60?marker(60,'EXIT'):''}</svg>`;
}
