import * as d3 from 'd3';
import './style.css';

const groups = [
 {id:'school',name:'SCHOOL SYSTEM',x:60,y:70,w:340,h:690,color:'#9db9d5'},
 {id:'talent',name:'ATHLETE PATHWAY',x:440,y:70,w:340,h:690,color:'#b5a1d8'},
 {id:'capacity',name:'CAPACITY & HEALTH',x:820,y:70,w:340,h:690,color:'#8dbdb0'},
 {id:'money',name:'MONEY & GOVERNANCE',x:1200,y:70,w:340,h:690,color:'#d5b27d'}
];
const nodes = [
 {id:'academic',label:'Academic pressure\n& workload',x:140,y:165,g:'school'},
 {id:'time',label:'Time available\nfor sport',x:140,y:285,g:'school'},
 {id:'pe',label:'Qualified PE teacher\ncapacity',x:300,y:165,g:'school'},
 {id:'curriculum',label:'Structured PE\ncurriculum',x:300,y:285,g:'school'},
 {id:'infra',label:'School sports facilities\n& equipment',x:140,y:430,g:'school'},
 {id:'participation',label:'Student sports\nparticipation',x:300,y:560,g:'school'},
 {id:'fitness',label:'Student physical\nfitness',x:140,y:670,g:'school'},
 {id:'integratedGap',label:'Absence of an integrated\nsports + academics\nschool model',x:230,y:800,g:'school',special:true},
 {id:'accessGap',label:'Unequal access to\nstructured sport',x:540,y:165,g:'talent'},
 {id:'grassroots',label:'Grassroots\ntalent pool',x:700,y:285,g:'talent'},
 {id:'identify',label:'Talent identification\n& assessment',x:540,y:430,g:'talent'},
 {id:'pathway',label:'Athlete development\npathway',x:700,y:560,g:'talent'},
 {id:'retention',label:'Athlete\nretention',x:540,y:670,g:'talent'},
 {id:'dropout',label:'Athlete\ndropout',x:700,y:800,g:'talent'},
 {id:'coachGap',label:'Fragmented coaching\n& progression',x:920,y:165,g:'capacity'},
 {id:'training',label:'Training load\n& competition demand',x:1080,y:285,g:'capacity'},
 {id:'conflict',label:'Academic–sport\nconflict',x:920,y:430,g:'capacity'},
 {id:'injuries',label:'Injuries, burnout\n& overtraining',x:1080,y:560,g:'capacity'},
 {id:'support',label:'Sports science, nutrition\n& recovery support',x:920,y:670,g:'capacity'},
 {id:'healthGap',label:'Gaps in athlete health\n& recovery support',x:1080,y:800,g:'capacity'},
 {id:'budget',label:'Public sports\nbudget',x:1300,y:165,g:'money'},
 {id:'elite',label:'Elite funding\nshare',x:1460,y:285,g:'money'},
 {id:'grassFunding',label:'Grassroots & school\nsports funding',x:1300,y:430,g:'money'},
 {id:'cost',label:'Out-of-pocket\nfamily cost',x:1460,y:560,g:'money'},
 {id:'security',label:'Post-career financial\n& employment support',x:1300,y:670,g:'money'},
 {id:'governance',label:'Transparency &\naccountability',x:1460,y:800,g:'money'}
];

const loops = [
 {id:'R1',name:'School participation & fitness',type:'Reinforcing',desc:'Better PE capacity and curriculum increase participation; participation improves fitness, which can encourage continued participation. This is a local school-level reinforcing loop.'},
 {id:'R2',name:'Grassroots talent development',type:'Reinforcing',desc:'Participation expands the grassroots pool; identification and development improve retention; a stronger pathway can increase the visibility and value of grassroots sport. Dropout reduces the pool.'},
 {id:'R3',name:'Funding & implementation',type:'Reinforcing',desc:'Public investment can improve school and grassroots facilities. Usable facilities support participation and strengthen the case for continued investment. Implementation delays and maintenance gaps weaken this mechanism.'},
 {id:'R4',name:'Career viability & retention',type:'Reinforcing',desc:'Post-career support can improve perceived career viability, supporting retention and strengthening the athlete pathway. This loop needs evidence on the actual support mechanisms and athlete perceptions.'},
 {id:'B1',name:'Academic pressure constraint',type:'Balancing',desc:'Academic pressure reduces time available for sport, constraining participation and the grassroots pipeline.'},
 {id:'B2',name:'Training load & injury constraint',type:'Balancing',desc:'Higher training load can increase injury and burnout risk; this can reduce retention and constrain the talent pathway. Recovery support moderates the risk.'},
 {id:'B3',name:'Elite funding concentration',type:'Balancing',desc:'A greater share of funding concentrated at elite level can reduce resources available to grassroots and school sport, constraining the future talent base.'},
 {id:'B4',name:'Accountability response',type:'Balancing',desc:'Non-merit selection can trigger public pressure; stronger transparency and accountability can reduce non-merit selection. The strength and delay of this response require evidence.'}
];

const links = [
 // R1: school participation and fitness
 ['pe','curriculum','R1','+'],['curriculum','participation','R1','+'],['time','participation','R1','+'],['infra','participation','R1','+'],['participation','fitness','R1','+'],['fitness','participation','R1','+'],
 // R2: talent development
 ['participation','grassroots','R2','+'],['grassroots','identify','R2','+'],['identify','pathway','R2','+'],['pathway','retention','R2','+'],['retention','dropout','R2','−'],['dropout','grassroots','R2','−'],
 // R3: investment and usable provision, shown as a hypothesised loop
 ['budget','grassFunding','R3','+'],['grassFunding','infra','R3','+'],['infra','participation','R3','+'],['participation','budget','R3','+','hypothesis'],
 // R4: career viability, do not imply support automatically creates jobs
 ['security','retention','R4','+'],['retention','pathway','R4','+'],['pathway','security','R4','+','hypothesis'],
 // B1 academic pressure
 ['academic','time','B1','−'],['time','participation','B1','+'],['participation','grassroots','B1','+'],
 // B2 injury / load
 ['pathway','training','B2','+'],['training','injuries','B2','+'],['injuries','retention','B2','−'],['support','injuries','B2','−'],
 // B3 elite concentration
 ['elite','grassFunding','B3','−'],['grassFunding','grassroots','B3','+'],['grassroots','elite','B3','+','hypothesis'],
 // B4 accountability
 ['governance','retention','B4','+','hypothesis'],
 // Cross-system constraints
 ['conflict','dropout','B1','+'],['coachGap','retention','R2','−'],['healthGap','injuries','B2','+'],
 // New structural problem: absence of integrated sports-academic school model
 ['integratedGap','accessGap','NEW','+','hypothesis'],
 ['integratedGap','conflict','NEW','+','hypothesis'],
 ['integratedGap','coachGap','NEW','+','hypothesis'],
 ['integratedGap','healthGap','NEW','+','hypothesis'],
 ['accessGap','participation','NEW','−','hypothesis'],
 ['coachGap','pathway','NEW','−','hypothesis'],
 ['healthGap','retention','NEW','−','hypothesis']
].map(([source,target,loop,sign,flag])=>({source,target,loop,sign,flag:flag||'documented'}));

const nodeById=new Map(nodes.map(d=>[d.id,d]));
const svg=d3.select('#causal-map').attr('viewBox','0 0 1600 920').attr('preserveAspectRatio','xMidYMid meet');
const defs=svg.append('defs');
defs.append('marker').attr('id','arrow-positive').attr('viewBox','0 -5 10 10').attr('refX',9).attr('refY',0).attr('markerWidth',5).attr('markerHeight',5).attr('orient','auto').append('path').attr('d','M0,-5L10,0L0,5').attr('fill','#a6c69a');
defs.append('marker').attr('id','arrow-negative').attr('viewBox','0 -5 10 10').attr('refX',9).attr('refY',0).attr('markerWidth',5).attr('markerHeight',5).attr('orient','auto').append('path').attr('d','M0,-5L10,0L0,5').attr('fill','#df8b7b');
defs.append('marker').attr('id','arrow-hypothesis').attr('viewBox','0 -5 10 10').attr('refX',9).attr('refY',0).attr('markerWidth',5).attr('markerHeight',5).attr('orient','auto').append('path').attr('d','M0,-5L10,0L0,5').attr('fill','#d6b76d');

const root=svg.append('g').attr('class','zoom-root');
const groupG=root.append('g').selectAll('g').data(groups).join('g').attr('class','group-frame');
groupG.append('rect').attr('x',d=>d.x).attr('y',d=>d.y).attr('width',d=>d.w).attr('height',d=>d.h).attr('rx',12).attr('stroke',d=>d.color);
groupG.append('text').attr('x',d=>d.x+18).attr('y',d=>d.y+28).text(d=>d.name);

const nodeW=142,nodeH=58;
function pathFor(d){
 const a=nodeById.get(d.source),b=nodeById.get(d.target);
 const dx=b.x-a.x,dy=b.y-a.y;
 const sx=a.x+(dx===0?0:Math.sign(dx)*nodeW*.43), sy=a.y+(dy===0?nodeH/2:Math.sign(dy)*nodeH*.28);
 const tx=b.x-(dx===0?0:Math.sign(dx)*nodeW*.43), ty=b.y+(dy===0?-nodeH/2:-Math.sign(dy)*nodeH*.28);
 const bend=Math.max(28,Math.min(150,Math.abs(dx)*.28));
 return `M${sx},${sy} C${sx+Math.sign(dx||1)*bend},${sy} ${tx-Math.sign(dx||1)*bend},${ty} ${tx},${ty}`;
}
const linkLayer=root.append('g').attr('class','links');
const link=linkLayer.selectAll('path').data(links).join('path')
 .attr('class',d=>`causal-link ${d.flag==='hypothesis'?'hypothesis':''}`)
 .attr('d',pathFor)
 .attr('stroke',d=>d.flag==='hypothesis'?'#d6b76d':d.sign==='+'?'#a6c69a':'#df8b7b')
 .attr('marker-end',d=>d.flag==='hypothesis'?'url(#arrow-hypothesis)':d.sign==='+'?'url(#arrow-positive)':'url(#arrow-negative)');
const polarity=linkLayer.selectAll('text').data(links).join('text').attr('class','polarity').attr('x',d=>(nodeById.get(d.source).x+nodeById.get(d.target).x)/2).attr('y',d=>(nodeById.get(d.source).y+nodeById.get(d.target).y)/2-7).text(d=>d.sign);
const nodeLayer=root.append('g').attr('class','nodes');
const nodeG=nodeLayer.selectAll('g').data(nodes).join('g').attr('class',d=>`node ${d.special?'problem-node':''} group-${d.g}`).attr('transform',d=>`translate(${d.x-nodeW/2},${d.y-nodeH/2})`);
nodeG.append('rect').attr('width',nodeW).attr('height',nodeH).attr('rx',8);
nodeG.append('text').attr('x',nodeW/2).attr('y',d=>d.label.split('\n').length===3?17:23).each(function(d){d3.select(this).selectAll('tspan').data(d.label.split('\n')).join('tspan').attr('x',nodeW/2).attr('dy',(v,i)=>i===0?0:15).text(v=>v);});
nodeG.append('title').text(d=>d.label.replaceAll('\n',' '));

const list=d3.select('#loop-list');
loops.forEach(l=>{
 const b=list.append('button').attr('class','loop-item').attr('data-loop',l.id);
 b.html(`<span class="loop-id">${l.id}</span><span><b>${l.name}</b><small>${l.type}</small></span><span class="loop-chevron">↗</span>`);
 b.on('click',()=>selectLoop(l.id));
});
list.append('button').attr('class','loop-item problem-filter').attr('data-loop','NEW').html('<span class="loop-id">!</span><span><b>Integrated-school gap</b><small>Structural problem · proposed causal links</small></span><span class="loop-chevron">↗</span>').on('click',()=>selectLoop('NEW'));

let active=null;
function selectLoop(id){
 active=active===id?null:id;
 link.classed('dimmed',d=>!!active&&d.loop!==active).classed('active',d=>!!active&&d.loop===active);
 polarity.classed('dimmed',d=>!!active&&d.loop!==active);
 nodeG.classed('dimmed',d=>!!active&&!links.some(l=>l.loop===active&&(l.source===d.id||l.target===d.id)));
 d3.selectAll('.loop-item').classed('selected',function(){return this.dataset.loop===active;});
 const l=loops.find(d=>d.id===active);
 d3.select('#diagram-status').text(active==='NEW'?'STRUCTURAL PROBLEM / INTEGRATED-SCHOOL GAP':l?active+' / '+l.name.toUpperCase():'ALL RELATIONSHIPS');
 d3.select('#detail-title').text(active==='NEW'?'Absence of an integrated sports-academic school model':l?l.name:'How to read this system');
 d3.select('#detail-copy').text(active==='NEW'?'This is an additional structural problem for the proposed intervention. The causal links are hypotheses to test: without an integrated institution, access, academic scheduling, coaching coordination and health support may remain fragmented. The proposed school model is intended to address these gaps; its effectiveness must be tested.':l?l.desc:'Choose a loop or the integrated-school gap to inspect its mechanism. Dashed amber links are proposed causal hypotheses, not established findings.');
}
d3.select('#reset-diagram').on('click',()=>{active=null;selectLoop('');});
d3.select('#reset-diagram').on('click',()=>{link.classed('dimmed',false).classed('active',false);polarity.classed('dimmed',false);nodeG.classed('dimmed',false);d3.selectAll('.loop-item').classed('selected',false);d3.select('#diagram-status').text('ALL RELATIONSHIPS');d3.select('#detail-title').text('How to read this system');d3.select('#detail-copy').text('Choose a loop or the integrated-school gap to inspect its mechanism. Dashed amber links are proposed causal hypotheses, not established findings.');});
const zoom=d3.zoom().scaleExtent([.55,2.5]).on('zoom',e=>root.attr('transform',e.transform));
svg.call(zoom);
d3.select('#zoom-in').on('click',()=>svg.transition().call(zoom.scaleBy,1.25));
d3.select('#zoom-out').on('click',()=>svg.transition().call(zoom.scaleBy,.8));
d3.select('#fit-view').on('click',()=>svg.transition().call(zoom.transform,d3.zoomIdentity));
d3.select('#download-svg').on('click',()=>{
 const clone=document.querySelector('#causal-map').cloneNode(true);
 clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
 const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sports-ecosystem-causal-loop.svg';a.click();URL.revokeObjectURL(url);
});
d3.select('#toggle-hypotheses').on('click',function(){const hidden=link.classed('hypothesis-hidden');link.classed('hypothesis-hidden',!hidden);polarity.classed('hypothesis-hidden',!hidden);this.textContent=hidden?'HIDE HYPOTHESES':'SHOW HYPOTHESES';});
