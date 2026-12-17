export const places = {
  hostel: {name:'North Hostel', x:72,y:290},
  library: {name:'Library',x:648,y:120},
  gate: {name:'East Gate',x:649,y:277},
  mess: {name:'Dining Hall',x:284,y:83},
  court: {name:'Central quad',x:302,y:222},
  arcade: {name:'Covered arcade',x:474,y:83},
  lantern: {name:'Lit promenade',x:475,y:277}
};

// [start, end, metres, covered, lit]
const paths = [
  ['hostel','court',235,false,false], ['court','library',330,false,false],
  ['hostel','mess',340,true,true], ['mess','arcade',170,true,true],
  ['arcade','library',185,true,true], ['hostel','lantern',420,false,true],
  ['lantern','gate',155,false,true], ['gate','library',145,false,true],
  ['court','lantern',185,false,true], ['arcade','lantern',195,true,true],
  ['court','mess',155,false,true]
];
export { paths };

const penalties = {clear:[0,0], cold:[0.75,0.12], fog:[0.2,1.7]};

function best(from,to,[exposure, darkness]) {
  const pending = [{nodes:[from], distance:0, covered:0, lit:0, cost:0}];
  const visited = new Set();
  while (pending.length) {
    pending.sort((a,b)=>a.cost-b.cost);
    const route = pending.shift();
    const node = route.nodes.at(-1);
    if (visited.has(node)) continue;
    if (node === to) return {...route, minutes:Math.max(1, Math.ceil(route.distance/78))};
    visited.add(node);
    for (const [a,b,d,covered,lit] of paths) {
      if (a !== node && b !== node) continue;
      pending.push({
        nodes:[...route.nodes,node===a?b:a], distance:route.distance+d,
        covered:route.covered+(covered?d:0), lit:route.lit+(lit?d:0),
        cost:route.cost+d*(1+(covered?0:exposure)+(lit?0:darkness))
      });
    }
  }
}

export function compare({from,to,weather}) {
  if (!Object.hasOwn(places,from) || !Object.hasOwn(places,to) || from===to)
    throw new Error('Choose two different campus locations.');
  if (!Object.hasOwn(penalties,weather)) throw new Error('Choose a supported scenario.');
  const direct = best(from,to,penalties.clear);
  const recommended = best(from,to,penalties[weather]);
  return {recommended,direct,sameRoute:recommended.nodes.join('/')===direct.nodes.join('/')};
}

export const handler = async (event) => {
  try {
    return {statusCode:200,headers:{'content-type':'application/json'},body:JSON.stringify(compare(event.queryStringParameters ?? {}))};
  } catch (error) {
    return {statusCode:400,headers:{'content-type':'application/json'},body:JSON.stringify({error:error.message})};
  }
};
