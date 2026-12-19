import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const apps=JSON.parse(read('catalogo.json'));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
assert.equal(new Set(apps.map(a=>a.id)).size,apps.length);
const files={};
function embed(path){
 if(!files[path]){
  const ext=path.split('.').pop();
  const mime=ext==='woff2'?'font/woff2':'image/'+(ext==='jpg'?'jpeg':ext);
  files[path]='data:'+mime+';base64,'+fs.readFileSync('dist/'+path).toString('base64');
 }
 return files[path];
}
for(const name of fs.readdirSync('dist/assets/covers'))embed('assets/covers/'+name);
const fallback=apps.map(a=>{
 assert(a.gallery.length>=2&&a.description&&a.usage&&a.features.length===3);
 for(const [path] of a.gallery)embed(path);
 return `<article><h3>${esc(a.name)}</h3><p>${esc(a.description)}</p>${a.url?'<a href="'+esc(a.url)+'">Apri il progetto ↗</a>':''}</article>`;
}).join('\n');
const data='const apps = '+JSON.stringify(apps).replaceAll('<','\\u003c')+';';
const html=read('index.template.html').replace('CATALOGO_STATICO',fallback);
fs.writeFileSync('dist/catalogo.js',data);
fs.writeFileSync('dist/index.html',html);
const css=read('dist/style.css').replaceAll(/url\('(assets\/[^']+)'\)/g,(_,src)=>"url('"+embed(src)+"')");
const bundled=html.replaceAll(/(src|href)="(assets\/[^"]+)"/g,(_,attr,src)=>attr+'="'+embed(src)+'"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="catalogo.js"></script>',()=>'<script>'+data+'\nwindow.files='+JSON.stringify(files)+'</script>')
 .replace('<script src="app.js"></script>',()=>'<script>'+read('dist/app.js')+'</script>');
fs.writeFileSync('Showroom.html',bundled);
console.log(apps.length,'schede,', apps.reduce((n,a)=>n+a.gallery.length,0),'schermate.');
