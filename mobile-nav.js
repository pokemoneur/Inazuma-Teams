(()=>{
 const button=document.querySelector('.mobile-more-button'),panel=document.getElementById('mobile-more-panel');
 if(!button||!panel)return;
 const close=()=>{panel.hidden=true;button.setAttribute('aria-expanded','false')};
 button.addEventListener('click',()=>{if(!panel.hidden){close();return}panel.hidden=false;button.setAttribute('aria-expanded','true');panel.querySelector('button')?.focus()});
 panel.querySelector('.mobile-more-close').addEventListener('click',()=>{close();button.focus()});
 document.addEventListener('click',e=>{if(!panel.hidden&&(e.target.closest('[data-view]')||(!panel.contains(e.target)&&!button.contains(e.target))))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();button.focus()}});
 matchMedia('(max-width:760px)').addEventListener('change',close);
})();
