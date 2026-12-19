import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {esc} from './seo.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8');
const catalog=JSON.parse(read('catalogo.json'));
const search=JSON.parse(read('ricerca.json'));
const domain='https://showroom.pubblica.app/';
const map=read('dist/sitemap.xml');
const pages=[...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const pictures=[...map.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(m=>m[1]);
const home=read('dist/index.html');
const titles=new Set(),descriptions=new Set();
assert(read('dist/robots.txt').includes('Sitemap: '+domain+'sitemap.xml'));
assert.equal(pages.length,catalog.length+1);
assert.equal(fs.readdirSync('dist/app').length,catalog.length,'Controlla le pagine obsolete');
for(const a of catalog){
 const path='app/'+search[a.id].slug+'/';
 assert(home.includes('href="'+path+'"'),a.id);
 assert(pages.includes(domain+path),path);
 const html=read('dist/'+path+'index.html');
 assert(html.includes('<h1>'+esc(a.name)+'</h1>'));
 assert(html.includes(esc(a.description))&&html.includes(esc(a.usage)));
 for(const [src] of a.gallery)assert(html.includes(src)&&pictures.includes(domain+src),src);
 if(a.area)assert(read('dist/app/recoding/index.html').includes('href="../../'+path+'"'));
}
for(const address of pages){
 assert(address.startsWith(domain));
 const html=read('dist/'+address.slice(domain.length)+'index.html');
 assert.equal(html.match(/<h1>/g)?.length,1,address);
 titles.add(html.match(/<title>(.+)<\/title>/)[1]);
 descriptions.add(html.match(/name="description" content="(.+?)"/)[1]);
 assert(html.includes('rel="canonical" href="'+address+'"'));
 assert(html.includes('property="og:url" content="'+address+'"'));
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
 assert(graph.some(e=>e.url===address&&e['@type']===(address===domain?'CollectionPage':'SoftwareApplication')));
 for(const [,target] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  const dest=new URL(target,address);
  if(dest.origin+'/'!==domain)continue;
  const path='dist'+dest.pathname+(dest.pathname.endsWith('/')?'index.html':'');
  assert(fs.existsSync(path),address+' → '+path);
 }
}
assert.equal(titles.size,pages.length);
assert.equal(descriptions.size,pages.length);
for(const img of pictures)assert(fs.existsSync('dist/'+img.slice(domain.length)),img);
console.log(pages.length,'pagine, titoli e descrizioni univoci,',pictures.length,'immagini in sitemap. Link interni e JSON-LD verificati.');
