import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {generate} from './seo.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const apps=JSON.parse(read('catalogo.json'));
const search=JSON.parse(read('ricerca.json'));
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
for(const a of apps){
 assert(search[a.id]?.subject,a.id);
 Object.assign(a,search[a.id]);
 assert(a.gallery.length>=2&&a.description&&a.usage&&a.features.length===3);
 for(const [path] of a.gallery)embed(path);
}
const data='const apps = '+JSON.stringify(apps).replaceAll('<','\\u003c')+';';
const html=generate(apps,read('index.template.html'));
fs.writeFileSync('dist/catalogo.js',data);
fs.writeFileSync('dist/index.html',html);
const css=read('dist/style.css').replaceAll(/url\('(assets\/[^']+)'\)/g,(_,src)=>"url('"+embed(src)+"')");
const bundled=html.replace(/<div id="results">[\s\S]*?<\/article><\/div>/,'<div id="results"></div>')
 .replaceAll(/(src|href)="(assets\/[^"]+)"/g,(_,attr,src)=>attr+'="'+embed(src)+'"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="catalogo.js"></script>',()=>'<script>'+data+'\nwindow.files='+JSON.stringify(files)+'</script>')
 .replace('<script src="app.js"></script>',()=>'<script>'+read('dist/app.js')+'</script>');
fs.writeFileSync('Showroom.html',bundled);
console.log(apps.length,'schede,', apps.reduce((n,a)=>n+a.gallery.length,0),'schermate.');
