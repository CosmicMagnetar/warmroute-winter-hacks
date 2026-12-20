import {places, paths} from './routing.mjs';

const from = document.querySelector('#from');
const to = document.querySelector('#to');
const results = document.querySelector('#results');
const canvas = document.querySelector('#map');
const map = canvas.getContext('2d');
for (const [id, location] of Object.entries(places)) {
  from.add(new Option(location.name,id));
  to.add(new Option(location.name,id));
}
from.value = 'hostel';
to.value = 'library';

function line(a,b,color,width,dash=[]) {
  map.beginPath();
  map.strokeStyle=color;
  map.lineWidth=width;
  map.setLineDash(dash);
  map.moveTo(a.x,a.y);
  map.lineTo(b.x,b.y);
  map.stroke();
}
function plot(route,color,width,dash) {
  map.beginPath();
  map.strokeStyle=color;
  map.lineWidth=width;
  map.setLineDash(dash ?? []);
  route.nodes.forEach((id,index)=>{
    const {x,y}=places[id];
    if (index) map.lineTo(x,y);
    else map.moveTo(x,y);
  });
  map.stroke();
}
function draw(data) {
  map.fillStyle='#111e23';
  map.fillRect(0,0,720,370);
  map.setLineDash([]);
  map.lineWidth=1;
  map.strokeStyle='#23343a';
  for(let i=0;i<9;i++) {
    map.beginPath();
    map.ellipse(115,88,36+i*14,22+i*11,-.35,0,Math.PI*2);
    map.stroke();
  }
  for(let i=0;i<8;i++) {
    map.beginPath();
    map.ellipse(285,384,49+i*20,15+i*8,-.2,0,Math.PI*2);
    map.stroke();
  }
  map.lineCap='round';
  for (const [a,b] of paths) line(places[a],places[b],'#4f6669',4);
  if (data) {
    plot(data.recommended,'#14251f',14);
    plot(data.recommended,'#c0f4a5',7);
    if (!data.sameRoute) plot(data.direct,'#f8c993',3,[7,8]);
  }
  for (const [id,{x,y,name}] of Object.entries(places)) {
    map.font='600 15px system-ui';
    const w=map.measureText(name).width+18;
    map.fillStyle='#203239';map.fillRect(x-w/2,y-34,w,22);
    map.fillStyle='#edf5fe';map.fillText(name,x-w/2+9,y-18);
    map.beginPath();map.arc(x,y,id===from.value||id===to.value?7:4,0,Math.PI*2);
    map.fillStyle=id===from.value||id===to.value?'#c0f4a5':'#bfd0d0';map.fill();
  }
}
function tradeoff(data) {
  if (data.sameRoute) return '<p class="tradeoff">The recommended and shortest routes match.</p>';
  const minutes=data.recommended.minutes-data.direct.minutes;
  const extra=minutes ? `About ${minutes} min longer` : 'Same estimated time';
  const key=document.querySelector('input:checked').value==='cold'?'covered':'lit';
  const gain=data.recommended[key]-data.direct[key];
  return `<p class="tradeoff">${extra} · ${gain>0?`+${gain} m ${key}`:'see distance, shelter and lighting below'}</p>`;
}
function card(title,route,note,alternate=false) {
  const stops=route.nodes.map(id=>places[id].name).join(' → ');
  return `<article class="${alternate?'alternate':''}"><h3>${title}</h3><div class="metrics"><b>${route.minutes} min</b><span>${route.distance} m total</span><span>${route.covered} m covered</span><span>${route.lit} m lit</span></div><p>${note}</p><p>${stops}</p></article>`;
}
const notes={clear:'Clear conditions favor the shortest distance.',cold:'Cold conditions favor covered paths.',fog:'Fog conditions favor lit paths.'};
let latestRequest=0;
async function update() {
  const request=++latestRequest;
  const weather=document.querySelector('input:checked').value;
  const query={from:from.value,to:to.value,weather};
  try {
    const api = new URLSearchParams(query);
    const response=await fetch('/compare?'+api);
    const data=await response.json();
    if (!response.ok) throw new Error(data.error ?? 'Route comparison failed.');
    if (request!==latestRequest) return;
    draw(data);
    results.innerHTML=tradeoff(data)+card(data.sameRoute?'Shortest route recommended':'Recommended route',data.recommended,notes[weather]);
    if (!data.sameRoute) results.innerHTML+=card('Shortest alternative',data.direct,'The shortest option by distance.',true);
  } catch(error) {
    if (request!==latestRequest) return;
    draw();
    results.textContent=error.message;
  }
}
document.querySelector('.controls').addEventListener('change',update);
update();
