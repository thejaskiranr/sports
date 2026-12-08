import Reveal from 'reveal.js';
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/black.css';
import * as THREE from 'three';
import * as d3 from 'd3';
import { gsap } from 'gsap';
import './style.css';

const loops = [
 {id:'R1',name:'Medal engine',type:'Reinforcing',color:'#b7e76a',desc:'Medals → culture → budget → grassroots funding → facilities and PE teachers → school participation → talent pipeline → medals'},
 {id:'B1',name:'Narrowing base',type:'Balancing',color:'#a78bfa',desc:'Medals → elite funding share (+) → grassroots funding (−) → talent pipeline → medals'},
 {id:'R2',name:'Cost-driven dropout',type:'Reinforcing',color:'#ff765e',desc:'Grassroots funding (−) → out-of-pocket cost → family strain → athlete dropout (−) → talent pipeline → medals → culture → budget → grassroots funding'},
 {id:'R3',name:'Career belief',type:'Reinforcing',color:'#53b9ed',desc:'Budget → financial security after sport → perceived career viability (+) → athlete dropout (−) → talent pipeline → medals → culture → budget'},
 {id:'B2',name:'Academic squeeze',type:'Balancing',color:'#f3a34b',desc:'Talent pipeline → training load → academic-sport conflict → athlete dropout (−) → talent pipeline'},
 {id:'B3',name:'Injury limit',type:'Balancing',color:'#ec55b9',desc:'Talent pipeline → training load → injuries → athlete dropout (−) → talent pipeline; sports medicine (−) → injuries'},
 {id:'R4',name:'Burden shifted to NGOs',type:'Chain · verify',color:'#55c8b7',desc:'PE teachers (−) → reliance on NGOs (−, delayed) → out-of-pocket cost. This is currently a causal chain, not a closed loop.'},
 {id:'B4',name:'Reactive accountability',type:'Balancing',color:'#f2c34e',desc:'Non-merit selection → public pressure → transparency and accountability → non-merit selection (−)'}
];

const nodes = [
 ['budget','Total sports budget',110,100,'money'],['elite','Elite funding share',110,210,'money'],['grass','Grassroots and school funding',300,155,'money'],
 ['cost','Out-of-pocket cost',485,245,'money'],['strain','Family financial strain',655,245,'money'],['security','Financial security after sport',300,55,'money'],
 ['culture','Sports culture and priority',760,55,'culture'],['career','Perceived career viability',760,145,'culture'],['conflict','Academic-sport conflict',760,235,'culture'],
 ['reliance','Reliance on NGOs and academies',980,65,'capacity'],['coaches','Trained PE teachers and coaches',1160,65,'capacity'],['facility','Facility access',980,155,'capacity'],
 ['medicine','Sports medicine and nutrition',980,245,'capacity'],['injuries','Injuries',1160,245,'capacity'],
 ['participation','School participation',1390,100,'pathway'],['dropout','Athlete dropout',1390,215,'pathway'],['talent','Talent pipeline',1570,155,'pathway'],
 ['load','Training and competition load',1760,215,'pathway'],['medals','International medals',1760,100,'pathway'],
 ['selection','Non-merit selection',1950,245,'governance'],['pressure','Public pressure from viral cases',2110,245,'governance'],['account','Transparency and accountability',2270,245,'governance']
].map(([id,label,x,y,group])=>({id,label,x,y,group}));

const links = [
 ['medals','culture','R1','+'],['culture','budget','R1','+'],['budget','grass','R1','+'],['grass','facility','R1','+'],['grass','coaches','R1','+'],['facility','participation','R1','+'],['coaches','participation','R1','+'],['participation','talent','R1','+'],['talent','medals','R1','+'],
 ['medals','elite','B1','+'],['elite','grass','B1','−'],['grass','talent','B1','+'],
 ['grass','cost','R2','−'],['cost','strain','R2','+'],['strain','dropout','R2','+'],['dropout','talent','R2','−'],['talent','medals','R2','+'],['medals','culture','R2','+'],['culture','budget','R2','+'],['budget','grass','R2','+'],
 ['budget','security','R3','+'],['security','career','R3','+'],['career','dropout','R3','−'],['dropout','talent','R3','−'],['talent','medals','R3','+'],['medals','culture','R3','+'],['culture','budget','R3','+'],
 ['talent','load','B2','+'],['load','conflict','B2','+'],['conflict','dropout','B2','+'],['dropout','talent','B2','−'],
 ['talent','load','B3','+'],['load','injuries','B3','+'],['injuries','dropout','B3','+'],['dropout','talent','B3','−'],['medicine','injuries','B3','−'],
 ['coaches','reliance','R4','−'],['reliance','cost','R4','+'],
 ['selection','pressure','B4','+'],['pressure','account','B4','+'],['account','selection','B4','−'],['selection','dropout','B4','+']
].map(([source,target,loop,sign])=>({source,target,loop,sign}));

const loopList=document.querySelector('#loop-list');
loops.forEach(loop=>{
 const b=document.createElement('button'); b.className='loop-item'; b.dataset.loop=loop.id;
 b.innerHTML=`<span class="loop-dot" style="--loop:${loop.color}">${loop.id}</span><span class="loop-copy"><b>${loop.name}</b><small>${loop.type}</small></span><span class="loop-arrow">↗</span>`;
 b.addEventListener('click',()=>selectLoop(loop.id)); loopList.appendChild(b);
});
const svg=d3.select('#causal-map').attr('viewBox','0 0 2350 340').attr('preserveAspectRatio','xMidYMid meet');
const defs=svg.append('defs');
loops.forEach(l=>defs.append('marker').attr('id',`arrow-${l.id}`).attr('viewBox','0 -5 10 10').attr('refX',9).attr('refY',0).attr('markerWidth',5).attr('markerHeight',5).attr('orient','auto').append('path').attr('d','M0,-5L10,0L0,5').attr('fill',l.color));
const nodeById=new Map(nodes.map(n=>[n.id,n]));
const pathFor=d=>{
 const a=nodeById.get(d.source),b=nodeById.get(d.target),sx=a.x+68,sy=a.y+21,tx=b.x-68,ty=b.y+21,mid=(sx+tx)/2;
 return `M${sx},${sy} C${mid},${sy} ${mid},${ty} ${tx},${ty}`;
};
const linkG=svg.append('g');
const link=linkG.selectAll('path').data(links).join('path').attr('class','causal-link').attr('d',pathFor).attr('stroke',d=>loops.find(l=>l.id===d.loop).color).attr('marker-end',d=>`url(#arrow-${d.loop})`);
const labels=linkG.selectAll('text').data(links).join('text').attr('class','polarity')
 .attr('x',d=>(nodeById.get(d.source).x+nodeById.get(d.target).x)/2)
 .attr('y',d=>(nodeById.get(d.source).y+nodeById.get(d.target).y)/2-5).text(d=>d.sign);
const nodeG=svg.append('g').selectAll('g').data(nodes).join('g').attr('class',d=>`node node-${d.group}`).attr('transform',d=>`translate(${d.x-68},${d.y})`);
nodeG.append('rect').attr('width',136).attr('height',42).attr('rx',5);
nodeG.append('text').attr('x',68).attr('y',17).text(d=>d.label.length>23?d.label.slice(0,21)+'…':d.label);
nodeG.append('title').text(d=>d.label);

let activeLoop=null;
function selectLoop(id){
 activeLoop=activeLoop===id?null:id;
 const selected=activeLoop;
 link.classed('dimmed',d=>!!selected&&d.loop!==selected).classed('active',d=>!!selected&&d.loop===selected);
 labels.classed('dimmed',d=>!!selected&&d.loop!==selected);
 nodeG.classed('dimmed',d=>!!selected&&!links.some(l=>l.loop===selected&&(l.source===d.id||l.target===d.id)));
 document.querySelectorAll('.loop-item').forEach(b=>b.classList.toggle('selected',b.dataset.loop===selected));
 document.querySelector('#diagram-status').textContent=selected?`${selected} / ${loops.find(l=>l.id===selected).name.toUpperCase()}`:'ALL RELATIONSHIPS';
}
document.querySelector('#reset-diagram').addEventListener('click',()=>{if(activeLoop)selectLoop(activeLoop);});

const deck=new Reveal(document.querySelector('.reveal'),{
 hash:true,progress:false,controls:true,controlsLayout:'edges',controlsBackArrows:'faded',
 transition:'fade',transitionSpeed:'slow',backgroundTransition:'fade',
 keyboard:true,overview:true,center:false,width:1440,height:900,margin:0.04,
 minScale:0.45,maxScale:1.25,disableLayout:true
});
await deck.initialize();
const progress=document.querySelector('#progress-bar');
function updateProgress(){const p=(deck.getIndices().h/(deck.getTotalSlides()-1))*100;progress.style.width=`${p}%`;}
deck.on('slidechanged',updateProgress);updateProgress();
function animateSlide(slide){
 const targets=slide.querySelectorAll('.overline,h1,h2,.statement-block,.system-card,.dynamic-panel,.lever-row > div,.hero-stamp');
 gsap.fromTo(targets,{y:22,opacity:0},{y:0,opacity:1,duration:.75,stagger:.07,ease:'power3.out',clearProps:'all'});
}
deck.on('slidechanged',e=>animateSlide(e.currentSlide));
animateSlide(document.querySelector('.present')||document.querySelector('section'));

const mount=document.querySelector('#field-scene');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,100);camera.position.set(0,4,13);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.setClearColor(0x000000,0);mount.appendChild(renderer.domElement);
const group=new THREE.Group();scene.add(group);
const lineMat=new THREE.LineBasicMaterial({color:0x9eb88c,transparent:true,opacity:.22});
function addLine(points){group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),lineMat));}
const w=18,h=10;
addLine([new THREE.Vector3(-w/2,0,-h/2),new THREE.Vector3(w/2,0,-h/2),new THREE.Vector3(w/2,0,h/2),new THREE.Vector3(-w/2,0,h/2),new THREE.Vector3(-w/2,0,-h/2)]);
addLine([new THREE.Vector3(0,0,-h/2),new THREE.Vector3(0,0,h/2)]);
const circlePts=[];for(let i=0;i<=96;i++){const a=i/96*Math.PI*2;circlePts.push(new THREE.Vector3(Math.cos(a)*1.65,0,Math.sin(a)*1.65));}addLine(circlePts);
for(const x of [-w/2+1,w/2-1]){const z1=-2.1,z2=2.1;addLine([new THREE.Vector3(x,0,z1),new THREE.Vector3(x+(x<0?2:-2),0,z1),new THREE.Vector3(x+(x<0?2:-2),0,z2),new THREE.Vector3(x,0,z2)]);}
const pts=new Float32Array(360*3);for(let i=0;i<360;i++){pts[i*3]=(Math.random()-.5)*24;pts[i*3+1]=Math.random()*5-1;pts[i*3+2]=(Math.random()-.5)*18;}
const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(pts,3));
const points=new THREE.Points(pgeo,new THREE.PointsMaterial({color:0xc9f36a,size:.025,transparent:true,opacity:.65}));scene.add(points);
function render(){requestAnimationFrame(render);group.rotation.y=Math.sin(performance.now()*.00012)*.04;points.rotation.y+=.00012;renderer.render(scene,camera);}render();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
