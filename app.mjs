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
  for (let index=1;index<route.nodes.length;index++) {
    line(places[route.nodes[index-1]],places[route.nodes[index]],color,width,dash);
  }
}
function draw(data) {
  map.fillStyle='#0a1426';
  map.fillRect(0,0,720,370);
  for(let x=0;x<=720;x+=24) line({x,y:0},{x,y:370},'#16243b',1);
  for(let y=0;y<=370;y+=24) line({x:0,y},{x:720,y},'#16243b',1);
  map.lineCap='round';
  for (const [a,b] of paths) line(places[a],places[b],'#374d6b',4);
  if (data) {
    plot(data.recommended,'#97f6cc',8);
    if (!data.sameRoute) plot(data.direct,'#ffbc91',3,[6,7]);
  }
  for (const [id,{x,y,name}] of Object.entries(places)) {
    map.font='600 15px system-ui';
    const w=map.measureText(name).width+18;
    map.fillStyle='#182b45';map.fillRect(x-w/2,y-34,w,22);
    map.fillStyle='#edf5fe';map.fillText(name,x-w/2+9,y-18);
    map.beginPath();map.arc(x,y,id===from.value||id===to.value?7:4,0,Math.PI*2);
    map.fillStyle=id===from.value||id===to.value?'#97f6cc':'#a4b6ce';map.fill();
  }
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
    results.innerHTML=card(data.sameRoute?'Shortest route recommended':'Recommended route',data.recommended,notes[weather]);
    if (!data.sameRoute) results.innerHTML+=card('Shortest alternative',data.direct,'The shortest option by distance.',true);
  } catch(error) {
    if (request!==latestRequest) return;
    draw();
    results.textContent=error.message;
  }
}
document.querySelector('.controls').addEventListener('change',update);
update();
