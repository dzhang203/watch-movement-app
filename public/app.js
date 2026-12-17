import { showScene } from './motion.js';
import { chapters, movements } from './data.js';
import { drawDiagram } from './diagram.js';

const $ = selector => document.querySelector(selector);
const ids = ['tour','zenith','sellita','oris','seiko'];
const tablist = $('.tabs');
const exhibit = $('#exhibit');
const canvas = $('#movement');
const annotations = $('#diagram-labels');
const slider = $('#spread');
const details = $('#details');
const info = $('#info');
const actions = $('#instrument-actions');
const viewState = Object.fromEntries(ids.map(id=>[id,{ spread:78, selected:null }]));
let current = 'tour';
let chapter = 0;
let readingChapter = 0;
let field = null;
let frameRequest = 0;
let mode = 'stack';
let playing = false;
let elapsed = 0;
let lastTime = 0;
let timer;
const assembly = $('#assembly');
const play = $('#play');

function setPlayback(active) {
  clearInterval(timer);
  playing = active;
  play.textContent = active ? 'Ⅱ Pause' : '▶ Play';
  lastTime = performance.now();
  if(active) timer=setInterval(()=>{
    const now=performance.now();
    const bounds=canvas.getBoundingClientRect();
    if(!document.hidden && bounds.bottom>0 && bounds.top<innerHeight) {
      elapsed+=(now-lastTime)/1000;
      renderScene();
    }
    lastTime=now;
  },1000/20);
}

function renderScene() {
  const id=current==='tour'?'sellita':current;
  showScene(canvas,id,mode,Number(assembly.value),elapsed);
}

function changeMode(next) {
  mode=next;
  elapsed=0;
  const stacked=mode==='stack';
  const detail=mode==='detail';
  const id=current==='tour'?'sellita':current;
  const movement=movements[id];
  for(const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed',button.dataset.mode===mode);
  }
  $('.viewer-controls').hidden=!stacked;
  $('.scene-controls').hidden=stacked;
  $('.viewer-bottom').hidden=!stacked;
  annotations.hidden=!stacked;
  assembly.hidden=!detail;
  play.hidden=detail;
  assembly.innerHTML=movement.layers.map(([index,,name])=>`<option value="${index}">${name}</option>`).join('');
  assembly.value=current==='tour'?chapters[chapter].layer:viewState[current].selected??2;
  let caption='Inspect an assembly';
  if(mode==='dial') caption='Six seconds either side of midnight · real time';
  if(mode==='train') caption=id==='seiko'
    ? 'Twin pulses · slowed for clarity'
    : 'Balance at ¼ speed · simplified gear ratios';
  $('#caption').textContent=caption;
  canvas.setAttribute('aria-label',stacked?`Exploded schematic of ${movement.name}`:`${movement.name} · ${caption}`);
  setPlayback(!detail && !stacked);
  renderInfo();
  scheduleDraw();
}

$('.modes').addEventListener('click',event=>{
  const button=event.target.closest('[data-mode]');
  if(button)changeMode(button.dataset.mode);
});
play.addEventListener('click',()=>setPlayback(!playing));
assembly.addEventListener('change',()=>{
  viewState[current].selected=Number(assembly.value);
  renderInfo();
  scheduleDraw();
});

const tabName = id => id==='tour'?'Guided tour':movements[id].tab;
const two = number => String(number).padStart(2,'0');
const sourceLinks = movement => movement.sources.map(([label,url])=>
  `<a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join(' ');

tablist.innerHTML=ids.map(id=>`<button type="button" role="tab" id="tab-${id}" aria-controls="exhibit" data-tab="${id}">${tabName(id)}</button>`).join('');

function setTab(id) {
  if(!ids.includes(id))id='tour';
  current=id;
  for(const tab of tablist.children) {
    const active=tab.dataset.tab===id;
    tab.setAttribute('aria-selected',active);
    tab.tabIndex=active?0:-1;
  }
  exhibit.setAttribute('aria-labelledby',`tab-${id}`);
  window.document.title=`${tabName(id)} · Movement Atlas`;
  const movement=movements[id==='tour'?'sellita':id];
  $('#figure-label').textContent=movement.figure;
  renderDetails(movement);
  changeMode(mode);
  syncControls();
  scheduleDraw();
}

function renderDetails(movement) {
  if(field)resizeObserver.unobserve(field);
  field=null;
  if (current==='tour') {
    details.innerHTML=`
      <nav class="chapter-nav" aria-label="Tour chapters">
      ${chapters.map((item,i)=>`<button type="button" data-chapter="${i}"><b>${two(i+1)}</b>${item.short}</button>`).join('')}</nav>
      <section class="reading" aria-labelledby="reading-title">
        <div class="section-kicker">SELLITA SW200-1</div>
        <h2 id="reading-title">From spring to dial</h2>
        <p>Scroll to follow the power path. The diagram highlights the parts as you reach each chapter.</p>
        <div class="reading-grid">
          <div class="field-view"><canvas id="field" role="img"></canvas></div>
          <div id="reading-chapters">
          ${chapters.map((item,i)=>`<article data-reading="${i}"><div class="section-kicker">${two(i+1)} / ${two(chapters.length)}</div><h3>${item.name}</h3><p>${item.summary}</p><p>${item.detail}</p></article>`).join('')}
          ${sourceLinks(movement)}
          </div>
        </div>
      </section>`;
    field=$('#field');
    readingChapter=chapter;
    resizeObserver.observe(field);
  } else {
    details.innerHTML=`
      <section class="movement-notes" aria-labelledby="parts-title">
        <div class="section-kicker">${movement.type}</div>
        <h2 id="parts-title">Components & finish</h2>
        <p>${movement.finish}</p>
        <div class="parts">${movement.layers.map((item)=>`<article><h3>${item[2]}</h3><p>${item[3]}</p></article>`).join('')}</div>
        ${sourceLinks(movement)}
      </section>`;
  }
}

function renderInfo() {
  const isTour=current==='tour';
  const movement=movements[isTour?'sellita':current];
  if(isTour && mode==='stack'){
    const item=chapters[chapter];
    info.innerHTML=`<div class="step-label"><i></i> GUIDED TOUR / ${two(chapter+1)} OF ${two(chapters.length)}</div>
      <h2>${item.name}</h2><div class="type">SELLITA SW200-1</div><p>${item.summary}</p>
      <div class="role-note"><strong>What it does</strong><p>${item.role}</p></div>`;
    actions.innerHTML=`<div class="step-pager">
      <button type="button" data-step="-1" ${chapter===0?'disabled':''}>← Previous</button>
      <button type="button" class="next" data-step="1" ${chapter===chapters.length-1?'disabled':''}>Next part →</button>
      </div>`;
    for(const button of details.querySelectorAll('[data-chapter]')) {
      if(Number(button.dataset.chapter)===chapter)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    }
  } else {
    const selected=mode==='detail'?Number(assembly.value):viewState[current].selected;
    let chosen=movement.layers.find(item=>item[0]===selected);
    if(mode==='dial') chosen=movement.layers.at(-1);
    if(mode==='train') chosen=movement.layers.find(item=>item[0]===3);
    info.innerHTML=`<div class="step-label"><i></i> ${movement.type}</div>
      <h2>${movement.name}</h2><p>${movement.description}</p>
      <dl class="stats">${movement.stats.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="role-note" aria-live="polite">${chosen?`<strong>${chosen[2]}</strong><p>${chosen[3]}</p>`:'<p>Select a label in the exploded view to inspect that assembly.</p>'}</div>`;
    actions.innerHTML='';
  }
}

function setChapter(next) {
  chapter=Math.max(0,Math.min(chapters.length-1,next));
  readingChapter=chapter;
  if(viewState.tour.spread<25) setSpread(78);
  renderInfo();
  scheduleDraw();
}

function setSpread(value) {
  viewState[current].spread=value;
  syncControls();
  scheduleDraw();
}

function syncControls() {
  const { spread }=viewState[current];
  slider.value=spread;
  $('#spread-value').textContent=`${spread}%`;
}

function syncLabels(items,movement,layer) {
  const indexes=new Set(items.map(item=>item.index));
  for(const button of annotations.children)button.hidden=!indexes.has(Number(button.dataset.layer));
  for(const item of items) {
    const { index, y, right }=item;
    let button=annotations.querySelector(`[data-layer="${index}"]`);
    if(!button) {
      button=document.createElement('button');
      button.type='button';
      button.dataset.layer=index;
      annotations.append(button);
    }
    button.textContent=movement.layers.find(entry=>entry[0]===index)[1];
    button.hidden=false;
    button.style.top=`${y-8}px`;
    const inset=canvas.clientWidth<480?'8px':'19px';
    button.style.left=right?'auto':inset;
    button.style.right=right?inset:'auto';
    button.setAttribute('aria-pressed',layer===index);
  }
}

function draw() {
  frameRequest=0;
  const tour=current==='tour';
  const id=tour?'sellita':current;
  const movement=movements[id];
  const {spread,selected}=viewState[current];
  const layer=tour?chapters[chapter].layer:selected;
  if(mode==='stack') {
    const items=drawDiagram(canvas,{id,layers:movement.layers,spread,layer,feature:tour?chapters[chapter].key:null});
    syncLabels(items,movement,layer);
  } else renderScene();
  if(field) {
    const item=chapters[readingChapter];
    field.setAttribute('aria-label',`Exploded Sellita SW200-1 highlighting ${item.name}`);
    drawDiagram(field,{id:'sellita',layers:movement.layers,spread:90,layer:item.layer,feature:item.key,small:true});
  }
}
function scheduleDraw() {
  if(!frameRequest)frameRequest=requestAnimationFrame(draw);
}

const resizeObserver=new ResizeObserver(scheduleDraw);
resizeObserver.observe(canvas);

tablist.addEventListener('click',event=>{
  const tab=event.target.closest('[data-tab]');
  if(tab)location.hash=tab.dataset.tab;
});
tablist.addEventListener('keydown',event=>{
  const direction={ArrowLeft:-1,ArrowRight:1}[event.key];
  if(!direction&&event.key!=='Home'&&event.key!=='End')return;
  event.preventDefault();
  const next=event.key==='Home'?0:event.key==='End'?ids.length-1:(ids.indexOf(current)+direction+ids.length)%ids.length;
  location.hash=ids[next];
  $(`#tab-${ids[next]}`).focus();
});
window.addEventListener('hashchange',()=>setTab(location.hash.slice(1)));

slider.addEventListener('input',()=>setSpread(Number(slider.value)));
$('#collapse').addEventListener('click',()=>setSpread(0));
$('#expand').addEventListener('click',()=>setSpread(100));

actions.addEventListener('click',event=>{
  const button=event.target.closest('[data-step]');
  if(!button)return;
  setChapter(chapter+Number(button.dataset.step));
  (actions.querySelector(`[data-step="${button.dataset.step}"]:not(:disabled)`) ??
    actions.querySelector('[data-step]:not(:disabled)'))?.focus();
});
details.addEventListener('click',event=>{
  const button=event.target.closest('[data-chapter]');
  if(button) {
    if(mode!=='stack')changeMode('stack');
    setChapter(Number(button.dataset.chapter));
  }
});
annotations.addEventListener('click',event=>{
  const button=event.target.closest('[data-layer]');
  if(!button)return;
  const index=Number(button.dataset.layer);
  if(current==='tour') {
    const matching=chapters.findIndex(item=>item.layer===index);
    if(matching!==-1) {
      if(chapters[chapter].layer!==index)setChapter(matching);
    } else {
      location.hash='sellita';
      viewState.sellita.selected=index;
    }
  } else {
    viewState[current].selected=viewState[current].selected===index?null:index;
    renderInfo();
    scheduleDraw();
  }
});

window.addEventListener('scroll',()=>{
  if(!field)return;
  const articles=[...details.querySelectorAll('[data-reading]')];
  const boundary=window.innerWidth<=670?field.offsetHeight+40:window.innerHeight*.47;
  if(articles[0].getBoundingClientRect().top>boundary)return;
  const visible=articles.filter(article=>article.getBoundingClientRect().top<=boundary).at(-1);
  const next=Number(visible.dataset.reading);
  if(next!==readingChapter){
    readingChapter=next;
    scheduleDraw();
  }
},{passive:true});

setTab(location.hash.slice(1));
