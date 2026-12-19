'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const icons = {
  search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16 16 5 5"/>',
  save:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1z"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  out:'<path d="M5 19 19 5M6 5h13v13"/>',close:'<path d="M5 5l14 14m0-14L5 19"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.4"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  list:'<path d="M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  star:'<path d="M10 3c1 6 2 7 8 8-6 1-7 2-8 9-1-7-2-8-8-9 6-1 7-2 8-8zM19 1v6m-3-3h6"/>'
};
const icon = k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
$$('[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm = s=>s.toLocaleLowerCase('it').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const img = path=>window.files?.[path] || path;
const byId = id=>apps.find(a=>a.id===id);
const homeTitle=document.title;
const permalink=a=>'app/'+a.slug+'/'+(location.protocol==='file:'?'index.html':'');
const link=a=>`href="${window.files?'#'+a.id:permalink(a)}" data-app="${a.id}"`;
const pad = n=>String(n).padStart(2,'0');
const slides=[
  ['rc','Il laboratorio di informatica nel browser. Scrivi codice, simula circuiti e porta in classe gli esperimenti STEM di reCoding.'],
  ['blynkeyes','Guida una squadra di piccoli robot tra le isole della Laguna di vetro. Dividi il gruppo ed esplora 72 settori.'],
  ['roboarm','Programma i movimenti di Milo Flex. Regola le articolazioni e usa il replay per capire come il robot ritrova l’equilibrio.'],
  ['rs','Scrivi la strategia dei tuoi robot calciatori. Allena la squadra, sfida gli avversari e studia le azioni al replay.'],
  ['vu','Trasforma una foto in un mini video sul tuo telefono. Scegli lo stile, descrivi la scena e guida la camera.'],
  ['planetsystem','Crea un sistema di pianeti, scegli la velocità di ogni corpo e segui le orbite nello spazio 3D.'],
  ['localizza','Trasforma i tuoi fogli di calcolo in mappe interattive. Esplora i punti, confronta le zone e riscopri i tuoi dati.'],
  ['iamtrader','Esplora i mercati con un portafoglio virtuale. Torna indietro nel tempo e metti alla prova le tue strategie.'],
  ['rc-fasi-lunari','Segui la Luna intorno alla Terra. Cambia punto di vista e scopri come nascono le fasi lunari e le eclissi.'],
  ['iqtest','Trova il tassello mancante. Metti alla prova il ragionamento astratto con 24 matrici visive in 12 minuti.']
];
const covers=Object.fromEntries(apps.filter(a=>a.cover).map(a=>[a.id,'assets/covers/'+a.cover+'.webp']));
const first=[...slides.map(([id])=>id),'evento','ant','ew','rc-reti','rc-lavagna','rc-molecole-3d','flowcharts'];
const order=[...first.map(byId),...apps.filter(a=>!first.includes(a.id))];
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('mediaera.preferiti')||'[]').filter(byId))}catch{}
const detail=$('#detail'), zoom=$('#zoom'), finder=$('#searchBox'), query=$('#q'), topic=$('#topic'), sort=$('#sort');
let mode='scopri', category='', slide=0, selected=null, shot=0, filtered=[],list=false;
const saveBtn=a=>`<button class="round bookmark" data-save="${a.id}" aria-pressed="${saved.has(a.id)}" aria-label="Preferiti · ${esc(a.name)}" title="${saved.has(a.id)?'Rimuovi dai preferiti':'Aggiungi ai preferiti'}">${icon('save')}</button>`;
function savedCount(){
 const count=$('.saved b');count.hidden=!saved.size;count.textContent=saved.size;
}
function toggle(a){
 if(saved.has(a.id))saved.delete(a.id);else saved.add(a.id);
 try{localStorage.setItem('mediaera.preferiti',JSON.stringify([...saved]))}catch{}
 $$('[data-save="'+a.id+'"]').forEach(b=>{
   b.setAttribute('aria-pressed',String(saved.has(a.id)));
   b.title=saved.has(a.id)?'Rimuovi dai preferiti':'Aggiungi ai preferiti';
 });
 savedCount();if(mode==='preferiti')render();
}
function spotlight(i){
 slide=(i+slides.length)%slides.length;
 const [id,text]=slides[slide],a=byId(id);
 $('#art').innerHTML=`<img alt="" fetchpriority="high" src="${img(covers[id])}">`;
 $('#spot').innerHTML=`<div class="intro"><div class="kicker">${icon('star')} IN EVIDENZA</div>
  <h1${a.name.length>16?' class="longTitle"':''}>${esc(a.name)}</h1>
  <div class="metadata">${a.category}<em></em>${a.area||a.type}<em></em>${icon('photo')} ${a.gallery.length} immagini</div>
  <p>${text}</p>
  <div class="actions"><a class="cta" ${link(a)}>${id==='rc'?'Scopri reCoding':'Scopri l’app'} ${icon('right')}</a>${saveBtn(a)}</div></div>`;
 $('.steps').innerHTML=`<b>${pad(slide+1)}</b>`+slides.map(([k],j)=>`<button data-index="${j}" aria-label="Mostra ${byId(k).name}" aria-pressed="${j===slide}"></button>`).join('')+`<span>${pad(slides.length)}</span>`;
}
const high=a=>`<article class="feature"><a ${link(a)}><img src="${img(covers[a.id])}" alt=""><div><small>${a.area||a.category}</small><h3>${a.name}</h3></div></a>${saveBtn(a)}</article>`;
$('.highlights').innerHTML=['localizza','iamtrader','iqtest','rc-fasi-lunari'].map(i=>high(byId(i))).join('');
const card=a=>`<article class="card">
  <a ${link(a)}><div class="thumb"><img src="${img(a.gallery[0][0])}" alt="" loading="lazy"><span>${icon('photo')} ${a.gallery.length}</span></div>
  <div class="summary"><small>${a.area?'reCoding · '+a.area:a.category+' · '+a.type}</small><h3>${esc(a.name)}</h3><p>${esc(a.subject)}</p></div></a>${saveBtn(a)}</article>`;
const labels={scopri:'Esplora il catalogo',catalogo:'Tutte le app',recoding:'Laboratori reCoding',novita:'Novità',preferiti:'Preferiti'};
function matches(a,s){
 const str=norm([a.name,a.subject,a.category,a.type,a.area?'reCoding':'',a.area||'',a.description,a.tagline,...a.features,a.usage].join(' '));
 return norm(s.trim()).split(/\s+/).every(t=>str.includes(t));
}
function render(){
 let base=order.filter(a=>mode==='recoding'?!!a.area:mode==='novita'?a.fresh:mode==='preferiti'?saved.has(a.id):true);
 if(mode==='novita')base=apps.filter(a=>a.fresh);
 const areas=[...new Set(base.map(a=>a.area).filter(Boolean))].sort();
 const prev=topic.value;
 topic.innerHTML='<option value="">Tutte le materie</option>'+areas.map(m=>`<option>${m}</option>`).join('');
 topic.value=areas.includes(prev)?prev:'';topic.hidden=!areas.length||!!category&&category!=='Scuola';
 const groups=[...new Set(base.map(a=>a.category))].sort();
 $('.pills').hidden=groups.length<2;
 $('.pills').innerHTML=['',...groups].map(c=>`<button data-cat="${c}" aria-pressed="${category===c}">${c||'Tutte'}</button>`).join('');
 filtered=base.filter(a=>(!category||a.category===category)&&(!topic.value||a.area===topic.value)&&matches(a,query.value));
 if(sort.value)filtered.sort((a,b)=>sort.value==='pics'?b.gallery.length-a.gallery.length:(sort.value==='za'?-1:1)*a.name.localeCompare(b.name,'it'));
 $('#sectionTitle').textContent=labels[mode];
 $('#total').textContent=filtered.length+' app';
 $('#results').innerHTML=filtered.map(card).join('');
 $('.empty').hidden=!!filtered.length;
 const alone=mode==='preferiti'&&!saved.size;
 $('.empty h3').textContent=alone?'Nessuna app salvata':'Nessun risultato';
 $('.empty p').textContent=alone?'Usa il segnalibro su una scheda per ritrovarla qui.':'Cambia i filtri o cerca con un’altra parola.';
}
function gallery(){
 const [src,cap]=selected.gallery[shot], len=selected.gallery.length;
 zoom.classList.remove('magnified');
 for(const dlg of [detail,zoom]){
  if(!$('.stage',dlg))continue;
  const pic=$('.stage img',dlg);pic.src=img(src);pic.alt=selected.name+' — '+cap;
  $('.caption',dlg).textContent=cap;
  $('.current',dlg).textContent=pad(shot+1)+' / '+pad(len);
  $$('[data-shot]',dlg).forEach((el,i)=>el.setAttribute('aria-pressed',String(shot===i)));
 }
}
const closeBtn=`<button class="round" data-close aria-label="Chiudi">${icon('close')}</button>`;
function carousel(a,full=false){
 return `<div class="stage"><button class="photo" data-${full?'magnify':'expand'} aria-label="${full?'Attiva o disattiva lo zoom':'Ingrandisci immagine'}"><img alt="">${!full?icon('full'):''}</button>
 <button class="round prev" data-step="-1" aria-label="Immagine precedente">${icon('left')}</button>
 <button class="round next" data-step="1" aria-label="Immagine successiva">${icon('right')}</button></div>
 <div class="under"><span class="caption" aria-live="polite"></span><b class="current"></b></div>
 <div class="strip">${a.gallery.map(([url,cap],j)=>`<button data-shot="${j}" aria-label="${esc(cap)}"><img src="${img(url)}" alt=""></button>`).join('')}</div>`;
}
function show(a){
 selected=a;shot=0;
 const kind=a.area?'reCoding · '+a.area:a.category+' · '+a.type;
 const pub=a.url?`<a class="cta" target="_blank" rel="noopener" href="${esc(a.url)}">${esc(a.action||(a.area?'Apri in reCoding':'Apri il progetto'))} ${icon('out')}</a>`:'';
 detail.innerHTML=`<div class="detailbar"><span>${esc(kind)}</span><div>${saveBtn(a)}${closeBtn}</div></div>
 <div class="layout"><div class="gallery">${carousel(a)}</div>
 <div class="info"><h2 id="detailTitle">${esc(a.name)}</h2><p class="lead">${esc(a.tagline)}</p>
 <div class="actions">${pub}${a.id==='rc'?`<a class="exercise" href="#recoding">Esplora i ${apps.filter(x=>x.area).length} moduli ${icon('right')}</a>`:''}${a.area?`<a class="exercise" href="${esc(a.url)}?activity=1" target="_blank" rel="noopener">Prova l’attività ${icon('out')}</a>`:''}</div>
 ${!a.url?`<p class="hint">${a.id==='os'?'Distribuzione riservata':'Demo locale · Link pubblico non disponibile'}</p>`:''}
 <p>${esc(a.description)}</p><ul>${a.features.map(x=>`<li>${icon('check')}${esc(x)}</li>`).join('')}</ul>
 <h3>In pratica</h3><p>${esc(a.usage)}</p>
 ${a.area?'<p class="hint">Puoi accedere come ospite. Salva i file sul dispositivo prima di uscire.</p>':''}
 ${window.files?'':`<a class="exercise" href="${permalink(a)}">Pagina completa di ${esc(a.name)} ${icon('right')}</a>`}
 ${a.repo?`<a class="source" href="${esc(a.repo)}" target="_blank" rel="noopener">GitHub${a.private?' · Repository privato':''} ${icon('out')}</a>`:''}</div></div>`;
 gallery();if(!detail.open)detail.showModal();detail.scrollTop=0;document.title=a.name+' — Mediaera Showroom';
}
function navigate(){
 const id=location.hash.slice(1).toLowerCase();
 if(finder.open)finder.close();if(zoom.open)zoom.close();
 if(byId(id)){show(byId(id));return}
 const destination=Object.hasOwn(labels,id)?id:'scopri';
 const back=detail.open&&destination===mode;
 if(detail.open)detail.close();
 document.title=homeTitle;
 if(back)return;
 mode=destination;category='';query.value='';topic.value='';sort.value='';
 $('#home').hidden=mode!=='scopri';
 $$('header a').forEach(a=>a.hash==='#'+mode?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 render();window.scrollTo(0,0);
}
function dismiss(d){
 if(d===detail){
  if(history.state?.inApp)history.back();
  else{history.replaceState(null,'','#'+mode);navigate()}
 }else d.close();
}
function suggest(){
 const search=$('input',finder).value;
 const found=order.filter(a=>matches(a,search));
 $('#suggestions').innerHTML=`<small>${search?found.length+' risultati':'Da esplorare'}</small>`+found.slice(0,search?apps.length:6).map(a=>`<a ${link(a)}><img src="${img(a.gallery[0][0])}" loading="lazy" alt=""><span>${esc(a.name)}<small>${a.area||a.category}</small></span>${icon('right')}</a>`).join('');
}
function search(){const box=$('input',finder);box.value='';suggest();finder.showModal();box.focus()}
$('input',finder).oninput=suggest;
$('input',finder).onkeydown=e=>{if(e.key==='Enter')$('#suggestions a')?.click()};
$('.searchOpen').onclick=search;
for(const d of [detail,zoom,finder]){
 d.oncancel=e=>{e.preventDefault();dismiss(d)};
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(d)}};
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const t=b.dataset;
 if(t.app&&byId(t.app)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();history.pushState({inApp:true},'','#'+t.app);navigate();return;
 }
 if(b.hash&&b.hash===location.hash)navigate();
 if('slide'in t)spotlight(slide+Number(t.slide));
 if('index'in t)spotlight(+t.index);
 if('cat'in t){category=t.cat;topic.value='';render();$('[data-cat="'+category+'"]').focus({preventScroll:true})}
 if(t.save)toggle(byId(t.save));
 if('close'in t)dismiss(b.closest('dialog'));
 if('magnify'in t){
  const stage=$('.stage',zoom);
  const bounds=$('img',stage).getBoundingClientRect();
  const pointed=e.detail&&b.matches('.photo');
  const x=pointed?(e.clientX-bounds.left)/bounds.width:.5;
  const y=pointed?(e.clientY-bounds.top)/bounds.height:.5;
  if(zoom.classList.toggle('magnified')){
   stage.scrollLeft=stage.scrollWidth*x-stage.clientWidth/2;
   stage.scrollTop=stage.scrollHeight*y-stage.clientHeight/2;
  }
 }
 if('expand'in t){
  zoom.innerHTML=`<div class="detailbar"><span>${esc(selected.name)}</span><div><button class="round" data-magnify aria-label="Attiva o disattiva lo zoom">${icon('search')}</button>${closeBtn}</div></div>${carousel(selected,true)}`;
  gallery();zoom.showModal();
 }
 if('step'in t||'shot'in t){const n=selected.gallery.length;shot='shot'in t?+t.shot:(shot+n+Number(t.step))%n;gallery()}
});
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||finder.open)return;
 if(e.key==='/'&&!detail.open){e.preventDefault();search();return}
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const inc=e.key==='ArrowRight'?1:-1;
 if(detail.open){e.preventDefault();shot=(shot+selected.gallery.length+inc)%selected.gallery.length;gallery()}
 else if(!$('#home').hidden&&scrollY<$('.hero').offsetHeight)spotlight(slide+inc);
});
let touch;
document.addEventListener('touchstart',e=>{touch=e.touches[0]}, {passive:true});
document.addEventListener('touchend',e=>{
 if(zoom.open&&zoom.classList.contains('magnified'))return;
 const end=e.changedTouches[0];if(!touch||!end)return;
 const dx=touch.clientX-end.clientX;
 if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(touch.clientY-end.clientY)*1.6)return;
 const step=Math.sign(dx);
 if(e.target.closest('.hero'))spotlight(slide+step);
 else if(e.target.closest('.stage')){shot=(shot+selected.gallery.length+step)%selected.gallery.length;gallery()}
},{passive:true});
query.oninput=render;sort.onchange=render;topic.onchange=render;
$('#view').onclick=()=>{
 list=!list;$('#results').classList.toggle('list',list);
 const b=$('#view');b.innerHTML=icon(list?'grid':'list');b.title=list?'Visualizza griglia':'Visualizza elenco';b.setAttribute('aria-label',b.title);
};
$('#reset').onclick=()=>{if(mode==='catalogo')navigate();else location.hash='catalogo'};
window.addEventListener('hashchange',navigate);
savedCount();spotlight(0);
if(byId(location.hash.slice(1).toLowerCase()))render();
navigate();
