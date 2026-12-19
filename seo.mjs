import fs from 'node:fs';
import assert from 'node:assert/strict';

export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const root='https://showroom.pubblica.app/';
const url=a=>root+'app/'+a.slug+'/';
const href=a=>'app/'+a.slug+'/';
const title='App Mediaera per scuola, lavoro e creatività | Showroom';
const summary='Esplora reCoding e le app Mediaera per la didattica STEM, la robotica, il lavoro e il tempo libero. Guarda le schermate e scopri come usare ogni progetto.';
const org={'@type':'Organization','@id':root+'#mediaera',name:'Mediaera Srl',url:'https://www.mediaera.it/',logo:root+'assets/brand/mediaera-logo.png'};
const site={'@type':'WebSite','@id':root+'#website',url:root,name:'Mediaera Showroom',inLanguage:'it',publisher:{'@id':org['@id']}};
const cover=a=>a.cover?'assets/covers/'+a.cover+'.webp':a.gallery[0][0];
const label=a=>a.area?'reCoding · '+a.area:a.category+' · '+a.type;
function snippet(a){
 if(a.summary)return a.summary;
 const sentences=a.description.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ü])/);
 let result=sentences.shift();
 while(sentences.length&&result.length+sentences[0].length<159)result+=' '+sentences.shift();
 if(result.length<86&&result.length+a.tagline.length<159)result=a.tagline+' '+result;
 return result.length<=170?result:a.tagline+' '+a.features.join(' · ')+'.';
}
function metadata(name,description,canonical,image,alt,entities){
 const graph=JSON.stringify({'@context':'https://schema.org','@graph':[org,site,...entities]}).replaceAll('<','\\u003c');
 return `<title>${esc(name)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="Mediaera Showroom">
  <meta property="og:title" content="${esc(name)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${root+image}">
  <meta property="og:image:alt" content="${esc(alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(name)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${root+image}">
  <script type="application/ld+json">${graph}</script>`;
}
function homeHead(apps,rc){
 const itemListElement=apps.map((a,i)=>({'@type':'ListItem',position:i+1,name:a.name,url:url(a)}));
 return metadata(title,summary,root,cover(rc),'reCoding, laboratorio di informatica online',[
  {'@type':'CollectionPage',url:root,name:title,description:summary,inLanguage:'it',isPartOf:{'@id':site['@id']},
   mainEntity:{'@type':'ItemList',numberOfItems:apps.length,itemListElement}}
 ]);
}
function appHead(a,crumbs){
 const name=a.name+' – '+a.subject+' | '+(a.area?'reCoding':'Mediaera');
 const description=snippet(a);
 const itemListElement=crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}));
 const app={'@type':'SoftwareApplication','@id':url(a)+'#software',url:url(a),name:a.name,
   description,image:root+cover(a),screenshot:a.gallery.map(([src])=>root+src),featureList:a.features,
   applicationCategory:a.category==='Scuola'?'EducationalApplication':a.category,
   publisher:{'@id':org['@id']}};
 if(a.type==='Android'||a.type==='App Windows')app.operatingSystem=a.type.replace('App ','');
 return metadata(name,description,url(a),cover(a),a.name+' – '+a.subject,[
  {'@type':'WebPage',name,url:url(a),description,inLanguage:'it',isPartOf:{'@id':site['@id']},
   mainEntity:{'@id':app['@id']},breadcrumb:{'@type':'BreadcrumbList',itemListElement}},app
 ]);
}
function card(a,prefix=''){
 return `<article class="card"><a href="${prefix+href(a)}">
  <div class="thumb"><img src="${prefix+a.gallery[0][0]}" alt="${esc(a.gallery[0][1])}" loading="lazy"></div>
  <div class="summary"><small>${esc(label(a))}</small><h3>${esc(a.name)}</h3><p>${esc(a.subject)}</p></div></a></article>`;
}
function modules(apps){
 const labs=apps.filter(a=>a.area);
 return `<section id="moduli"><h2>I ${labs.length} moduli di reCoding</h2>${[...new Set(labs.map(a=>a.area))].sort().map(area=>
  `<div class="group"><h3>${esc(area)}</h3><div>${labs.filter(a=>a.area===area).map(a=>`<a href="../../${href(a)}">${esc(a.name)}</a>`).join('')}</div></div>`).join('')}</section>`;
}
function related(a,apps){
 const picks=a=>({
  planetsystem:['rc-gravitazione','rc-fasi-lunari','rc-dinamica'],
  'rc-gravitazione':['planetsystem','rc-fasi-lunari','rc-cinematica'],
  'rc-fasi-lunari':['rc-gravitazione','planetsystem','rc-ottica'],
  roboarm:['roboarm-kids','rs','dr'],rs:['roboarm','dr','flowcharts'],
  'roboarm-kids':['roboarm','flowcharts','rs'],vu:['lo','rc-framecut','rc-disegno'],
  localizza:['rc-statistica','evento','f4'],iamtrader:['rc-statistica','sat','hm'],
  iqtest:['sl','flowcharts','ag'],blynkeyes:['ant','ob','dr']
 })[a.id]||[];
 const list=[...new Set([...picks(a).map(id=>apps.find(b=>b.id===id)),...apps.filter(b=>a.area?b.area===a.area:b.category===a.category&&!b.area)])].filter(b=>b&&b!==a).slice(0,3);
 return `<section><h2>Altre app da esplorare</h2><div class="related">${list.map(b=>card(b,'../../')).join('')}</div></section>`;
}
function page(a,apps,rc){
 const main=a===rc;
 const crumbs=[['Showroom',root],...(a.area?[[rc.name,url(rc)]]:[]),[a.name,url(a)]];
 const launch=a.url?`<a class="cta" data-launch="${a.slug}" href="${esc(a.url)}">${esc(a.action||(a.area?'Apri in reCoding':'Apri il progetto'))} ↗</a>`:
   `<strong>${a.id==='os'?'Distribuzione riservata':'Demo locale · Prova online non disponibile'}</strong>`;
 return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  ${appHead(a,crumbs)}
  <meta name="theme-color" content="#0c0d10">
  <link rel="icon" href="../../assets/brand/mediaera-icon.jpg">
  <link rel="stylesheet" href="../../style.css">
  <link rel="stylesheet" href="../../scheda.css">
  <script src="../../scheda.js" defer></script>
</head>
<body class="product">
<header><div class="wrap top">
 <a class="brand" href="../../"><img width="761" height="134" src="../../assets/brand/mediaera-logo.png" alt="Mediaera"><span>Showroom</span></a>
 <a href="../../#catalogo">Tutte le app ↗</a>
</div></header>
<main class="wrap">
 <div class="trail" aria-label="Percorso">${crumbs.map(([name,u],i)=>i===crumbs.length-1?esc(name):`<a href="${i?'../../'+href(rc):'../../'}">${esc(name)}</a>`).join(' / ')}</div>
 <div class="billboard">
  <div><div class="kicker">${esc(label(a))}</div>
   <h1>${esc(a.name)}</h1>
   <p>${esc(a.subject)}</p>
   <div class="actions">${launch}<a class="exercise" href="${main?'#moduli':'#schermate'}">${main?'Esplora i moduli':'Guarda le schermate'} ↓</a></div>
  </div>
  <img src="../../${cover(a)}" alt="${esc(a.cover?'Illustrazione di '+a.name:a.gallery[0][1])}" fetchpriority="high" class="${a.cover?'cover':'screen'}">
 </div>
 <section class="story">
  <div><h2>${esc(a.tagline)}</h2><p>${esc(a.description)}</p><ul>${a.features.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  <aside><h2>In pratica</h2><p>${esc(a.usage)}</p>${a.area?`<p>Puoi accedere come ospite e salvare i file sul dispositivo.</p><a data-launch="${a.slug}" href="${esc(a.url)}?activity=1">Prova l’attività ↗</a>`:''}</aside>
 </section>
${main?modules(apps):''}
 <section id="schermate"><h2>Schermate di ${esc(a.name)}</h2>
  <div class="shots">${a.gallery.map(([src,cap])=>`<figure><a href="../../${src}"><img loading="lazy" src="../../${src}" alt="${esc(a.name+' – '+cap)}"></a><figcaption>${esc(cap)}</figcaption></figure>`).join('\n')}</div>
 </section>
${main?'':related(a,apps)}
</main>
<footer><div class="wrap foothead"><a href="../../">← Mediaera Showroom</a><a href="../../${href(rc)}#moduli">Laboratori reCoding</a></div></footer>
</body></html>
`;
}
export function generate(apps,template){
 const rc=apps.find(a=>a.id==='rc');
 const locations=[{loc:root,images:apps.filter(a=>a.cover).map(cover)}];
 assert.equal(new Set(apps.map(a=>a.slug)).size,apps.length);
 for(const a of apps){
  assert.match(a.slug,/^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert(fs.existsSync('dist/'+cover(a)));
  const dir='dist/'+href(a);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(dir+'index.html',page(a,apps,rc));
  locations.push({loc:url(a),images:a.gallery.map(([src])=>src)});
 }
 const siteMap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${locations.map(({loc,images})=>`  <url><loc>${loc}</loc>${images.map(path=>`<image:image><image:loc>${esc(root+path)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`;
 fs.writeFileSync('dist/sitemap.xml',siteMap);
 fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${root}sitemap.xml\n`);
 const hero=`<div class="intro"><div class="kicker">In evidenza</div><h1>reCoding</h1><p>${esc(rc.summary)}</p><a class="cta" href="${href(rc)}">Scopri reCoding →</a></div>`;
 return template.replace('SEO_HEAD',()=>homeHead(apps,rc)).replace('PRIMA_APP',hero)
  .replace('CATALOGO_STATICO',()=>apps.map(a=>card(a)).join('\n'));
}
