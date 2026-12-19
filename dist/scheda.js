'use strict';
if(location.protocol==='file:'){
 for(const a of document.querySelectorAll('a[href^="../../"]')){
  const url=new URL(a.href);
  if(url.pathname.endsWith('/'))url.pathname+='index.html';
  a.href=url;
 }
}
document.addEventListener('click',event=>{
 const anchor=event.target.closest('a');
 if(!anchor)return;
 if(anchor.dataset.launch){
  (window.dataLayer ||= []).push({event:'showroom_app_click',app_slug:anchor.dataset.launch});
 }
 if(!anchor.closest('.shots')||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!window.HTMLDialogElement)return;
 event.preventDefault();
 const zoom=document.createElement('dialog');
 const image=anchor.querySelector('img').cloneNode();
 image.loading='eager';
 const close=document.createElement('button');
 close.textContent='Chiudi ×';
 zoom.setAttribute('aria-label',image.alt);
 zoom.append(image,close);
 zoom.onclick=()=>zoom.close();
 zoom.onclose=()=>zoom.remove();
 document.body.append(zoom);
 zoom.showModal();
});
