import * as d3 from 'd3';
import './style.css';

const groups=[
{id:'school',name:'SCHOOL & PARTICIPATION',x:35,y:55,w:365,h:790,color:'#9db9d5'},
{id:'talent',name:'ATHLETE PATHWAY',x:430,y:55,w:365,h:790,color:'#b5a1d8'},
{id:'capacity',name:'CAPACITY & HEALTH',x:825,y:55,w:365,h:790,color:'#8dbdb0'},
{id:'money',name:'MONEY & CULTURE',x:1220,y:55,w:365,h:790,color:'#d5b27d'}
];
const nodes=[
{id:'academic',label:'Academic pressure\n& workload',x:125,y:155,g:'school'},
{id:'time',label:'Time available\nfor sports',x:305,y:155,g:'school'},
{id:'pe',label:'Qualified PE teachers\n& coaches',x:125,y:320,g:'school'},
{id:'curriculum',label:'Structured PE\ncurriculum',x:305,y:320,g:'school'},
{id:'infra',label:'School sports facilities\n& equipment',x:125,y:495,g:'school'},
{id:'participation',label:'Student sports\nparticipation',x:305,y:660,g:'school'},
{id:'fitness',label:'Student physical\nfitness',x:125,y:790,g:'school'},
{id:'integratedGap',label:'No purpose-built integrated\nsports + academics\nschool model',x:305,y:790,g:'school',special:true},
{id:'accessGap',label:'Unequal access to\nstructured sport',x:520,y:155,g:'talent'},
{id:'grassroots',label:'Grassroots\ntalent pool',x:700,y:300,g:'talent'},
{id:'identify',label:'Talent identification\n& assessment',x:520,y:455,g:'talent'},
{id:'pathway',label:'Athlete development\npathway',x:700,y:610,g:'talent'},
{id:'dropout',label:'Athlete dropout',x:520,y:790,g:'talent'},
{id:'retention',label:'Athlete retention',x:700,y:790,g:'talent'},
{id:'coachGap',label:'Fragmented coaching\n& progression',x:915,y:155,g:'capacity'},
{id:'load',label:'Training load\n& competition demand',x:1100,y:300,g:'capacity'},
{id:'conflict',label:'Academic–sport\nconflict',x:915,y:455,g:'capacity'},
{id:'injuries',label:'Injuries, burnout\n& overtraining',x:1100,y:610,g:'capacity'},
{id:'healthGap',label:'Gaps in sports science,\nnutrition & recovery',x:915,y:790,g:'capacity'},
{id:'budget',label:'Government sports\nbudget',x:1305,y:155,g:'money'},
{id:'elite',label:'Elite funding\nshare',x:1490,y:300,g:'money'},
{id:'grassFunding',label:'Grassroots & school\nsports funding',x:1305,y:455,g:'money'},
{id:'cost',label:'Out-of-pocket\nfamily cost',x:1490,y:610,g:'money'},
{id:'strain',label:'Family financial\nstrain',x:1305,y:790,g:'money'},
{id:'security',label:'Post-career financial\n& employment support',x:1490,y:790,g:'money'},
{id:'culture',label:'Sports culture\n& priority',x:1490,y:155,g:'money'},
{id:'medals',label:'Competitive\nperformance / medals',x:1100,y:455,g:'capacity'},
{id:'ngo',label:'Reliance on NGOs\n& private academies',x:915,y:300,g:'capacity'},
{id:'nonmerit',label:'Non-merit\nselection',x:1305,y:610,g:'money'},
{id:'pressure',label:'Public pressure\n& scrutiny',x:1490,y:455,g:'money'},
{id:'account',label:'Transparency &\naccountability',x:1305,y:300,g:'money'}
];
const loops=[
{id:'R1',name:'Medal engine',type:'Reinforcing',desc:'Competitive performance can strengthen sports culture and political/public support for budgets. If that investment reaches grassroots facilities, PE capacity and participation, it can expand the future talent pipeline and performance. This is the positive growth cycle.'},
{id:'B1',name:'Narrowing base',type:'Balancing',desc:'As medals rise, elite funding share may rise. If this reallocates a fixed or constrained budget away from grassroots and school sport, the future talent base is weakened. The loop is balancing because it constrains the growth of the medal system.'},
{id:'R2',name:'Cost-driven dropout',type:'Reinforcing',desc:'Weak grassroots support increases the costs families must bear. Financial strain raises dropout, reducing the talent pipeline and future performance. Lower performance can weaken the case for investment, reinforcing decline. Two negative links make this a reinforcing decline loop.'},
{id:'R3',name:'Career belief',type:'Reinforcing',desc:'Post-career financial and employment support can improve the perceived viability of a sporting career, supporting retention and future performance. Stronger performance can reinforce culture and public investment. Validate the actual support mechanisms and delays.'},
{id:'B2',name:'Academic squeeze',type:'Balancing',desc:'A larger talent pathway can increase training demands. When academic schedules and training compete for limited time, conflict and dropout rise, constraining the talent pipeline.'},
{id:'B3',name:'Injury limit',type:'Balancing',desc:'A larger talent pathway can increase training load. Excessive load raises injury and burnout risk, increasing dropout and limiting pathway growth. Sports science, nutrition and recovery can moderate the risk.'},
{id:'R4',name:'Burden shifted to NGOs',type:'Open causal chain',desc:'Low PE teacher capacity can increase reliance on NGOs and private academies. This may shift costs to families. The current evidence does not show a causal return path, so R4 is not a closed reinforcing loop yet.'},
{id:'B4',name:'Reactive accountability',type:'Balancing',desc:'Non-merit selection can trigger public pressure and scrutiny. Stronger transparency and accountability can reduce non-merit selection. This is a balancing response; response delays should be considered.'}
];
const links=[
['medals','culture','R1','+'],['culture','budget','R1','+'],['budget','grassFunding','R1','+'],['grassFunding','infra','R1','+'],['grassFunding','pe','R1','+'],['infra','participation','R1','+'],['pe','participation','R1','+'],['participation','grassroots','R1','+'],['grassroots','medals','R1','+'],
['medals','elite','B1','+'],['elite','grassFunding','B1','−'],['grassFunding','grassroots','B1','+'],['grassroots','medals','B1','+'],
['grassFunding','cost','R2','−'],['cost','strain','R2','+'],['strain','dropout','R2','+'],['dropout','grassroots','R2','−'],['grassroots','medals','R2','+'],['medals','culture','R2','+'],['culture','budget','R2','+'],['budget','grassFunding','R2','+'],
['budget','security','R3','+'],['security','retention','R3','+'],['retention','grassroots','R3','+'],['grassroots','medals','R3','+'],['medals','culture','R3','+'],['culture','budget','R3','+'],
['grassroots','load','B2','+'],['load','conflict','B2','+'],['conflict','dropout','B2','+'],['dropout','grassroots','B2','−'],['academic','time','B2','−'],['academic','conflict','B2','+'],['time','conflict','B2','−'],
['grassroots','load','B3','+'],['load','injuries','B3','+'],['injuries','dropout','B3','+'],['dropout','grassroots','B3','−'],['healthGap','injuries','B3','+'],
['pe','ngo','R4','−'],['ngo','cost','R4','+'],
['nonmerit','pressure','B4','+'],['pressure','account','B4','+'],['account','nonmerit','B4','−'],
// Proposed structural-problem links. These are explicitly hypotheses, not verified causal facts.
['integratedGap','accessGap','NEW','+','hypothesis'],['integratedGap','conflict','NEW','+','hypothesis'],['integratedGap','coachGap','NEW','+','hypothesis'],['integratedGap','healthGap','NEW','+','hypothesis'],
['accessGap','participation','NEW','−','hypothesis'],['coachGap','retention','NEW','−','hypothesis'],['healthGap','retention','NEW','−','hypothesis']
].map(([source,target,loop,sign,flag])=>({source,target,loop,sign,flag:flag||'model'}));

const nodeById=new Map(nodes.map(d=>[d.id,d]));
const svg=d3.select('#causal-map').attr('viewBox','0 0 1600 900').attr('preserveAspectRatio','xMidYMid meet');
const defs=svg.append('defs');
[['positive','#a6c69a'],['negative','#df8b7b'],['hypothesis','#d6b76d']].forEach(([id,color])=>defs.append('marker').attr('id','arrow-'+id).attr('viewBox','0 -5 10 10').attr('refX',9).attr('refY',0).attr('markerWidth',5).attr('markerHeight',5).attr('orient','auto').append('path').attr('d','M0,-5L10,0L0,5').attr('fill',color));
const root=svg.append('g').attr('class','zoom-root');
const groupG=root.append('g').selectAll('g').data(groups).join('g').attr('class','group-frame');
groupG.append('rect').attr('x',d=>d.x).attr('y',d=>d.y).attr('width',d=>d.w).attr('height',d=>d.h).attr('rx',12).attr('stroke',d=>d.color);
groupG.append('text').attr('x',d=>d.x+18).attr('y',d=>d.y+27).text(d=>d.name);
const nodeW=142,nodeH=58;
function pathFor(d){
 const a=nodeById.get(d.source),b=nodeById.get(d.target),dx=b.x-a.x,dy=b.y-a.y;
 const sx=a.x+(dx===0?0:Math.sign(dx)*nodeW*.43),sy=a.y+(dy===0?nodeH/2:Math.sign(dy)*nodeH*.28);
 const tx=b.x-(dx===0?0:Math.sign(dx)*nodeW*.43),ty=b.y+(dy===0?-nodeH/2:-Math.sign(dy)*nodeH*.28);
 const bend=Math.max(28,Math.min(135,Math.abs(dx)*.25));
 return `M${sx},${sy} C${sx+Math.sign(dx||1)*bend},${sy} ${tx-Math.sign(dx||1)*bend},${ty} ${tx},${ty}`;
}
const linkLayer=root.append('g');
const link=linkLayer.selectAll('path').data(links).join('path').attr('class',d=>'causal-link '+(d.flag==='hypothesis'?'hypothesis':'')).attr('d',pathFor).attr('stroke',d=>d.flag==='hypothesis'?'#d6b76d':d.sign==='+'?'#a6c69a':'#df8b7b').attr('marker-end',d=>'url(#arrow-'+(d.flag==='hypothesis'?'hypothesis':d.sign==='+'?'positive':'negative')+')');
const polarity=linkLayer.selectAll('text').data(links).join('text').attr('class','polarity').attr('x',d=>(nodeById.get(d.source).x+nodeById.get(d.target).x)/2).attr('y',d=>(nodeById.get(d.source).y+nodeById.get(d.target).y)/2-7).text(d=>d.sign);
const nodeLayer=root.append('g');
const nodeG=nodeLayer.selectAll('g').data(nodes).join('g').attr('class',d=>'node group-'+d.g+(d.special?' problem-node':'')).attr('transform',d=>`translate(${d.x-nodeW/2},${d.y-nodeH/2})`);
nodeG.append('rect').attr('width',nodeW).attr('height',nodeH).attr('rx',8);
nodeG.append('text').attr('x',nodeW/2).attr('y',d=>d.label.split('\n').length===3?15:23).each(function(d){d3.select(this).selectAll('tspan').data(d.label.split('\n')).join('tspan').attr('x',nodeW/2).attr('dy',(v,i)=>i===0?0:14).text(v=>v);});
nodeG.append('title').text(d=>d.label.replaceAll('\n',' '));

const list=d3.select('#loop-list');
loops.forEach(l=>{const b=list.append('button').attr('class','loop-item').attr('data-loop',l.id);b.html(`<span class="loop-id">${l.id}</span><span><b>${l.name}</b><small>${l.type}</small></span><span class="loop-chevron">↗</span>`);b.on('click',()=>selectLoop(l.id));});
list.append('button').attr('class','loop-item problem-filter').attr('data-loop','NEW').html('<span class="loop-id">!</span><span><b>Integrated-school gap</b><small>Structural problem · hypotheses</small></span><span class="loop-chevron">↗</span>').on('click',()=>selectLoop('NEW'));
let active=null;
function selectLoop(id){active=active===id?null:id;link.classed('dimmed',d=>!!active&&d.loop!==active).classed('active',d=>!!active&&d.loop===active);polarity.classed('dimmed',d=>!!active&&d.loop!==active);nodeG.classed('dimmed',d=>!!active&&!links.some(l=>l.loop===active&&(l.source===d.id||l.target===d.id)));d3.selectAll('.loop-item').classed('selected',function(){return this.dataset.loop===active;});const l=loops.find(d=>d.id===active);d3.select('#diagram-status').text(active==='NEW'?'STRUCTURAL PROBLEM / INTEGRATED-SCHOOL GAP':l?active+' / '+l.name.toUpperCase():'ALL RELATIONSHIPS');d3.select('#detail-title').text(active==='NEW'?'Absence of an integrated sports-academic school model':l?l.name:'How to read this system');d3.select('#detail-copy').text(active==='NEW'?'This is the additional structural problem behind the proposed intervention. The dashed amber links are hypotheses: without an integrated institution, access, academic scheduling, coaching coordination and health support may remain fragmented. The proposed school model is intended to address these gaps; its effects need testing.':l?l.desc:'Choose a loop or the integrated-school gap to inspect its mechanism. Amber dashed links are proposed hypotheses, not established findings.');}
function reset(){active=null;link.classed('dimmed',false).classed('active',false);polarity.classed('dimmed',false);nodeG.classed('dimmed',false);d3.selectAll('.loop-item').classed('selected',false);d3.select('#diagram-status').text('ALL RELATIONSHIPS');d3.select('#detail-title').text('How to read this system');d3.select('#detail-copy').text('Choose a loop or the integrated-school gap to inspect its mechanism. Amber dashed links are proposed hypotheses, not established findings.');}
d3.select('#reset-diagram').on('click',reset);
const zoom=d3.zoom().scaleExtent([.5,2.5]).on('zoom',e=>root.attr('transform',e.transform));svg.call(zoom);
d3.select('#zoom-in').on('click',()=>svg.transition().call(zoom.scaleBy,1.2));d3.select('#zoom-out').on('click',()=>svg.transition().call(zoom.scaleBy,.83));d3.select('#fit-view').on('click',()=>svg.transition().call(zoom.transform,d3.zoomIdentity));
d3.select('#download-svg').on('click',()=>{const clone=document.querySelector('#causal-map').cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sports-ecosystem-causal-loop.svg';a.click();URL.revokeObjectURL(url);});
d3.select('#toggle-hypotheses').on('click',function(){const hidden=link.classed('hypothesis-hidden');link.classed('hypothesis-hidden',!hidden);polarity.classed('hypothesis-hidden',!hidden);this.textContent=hidden?'HIDE HYPOTHESES':'SHOW HYPOTHESES';});
