(() => {
 const q = (s,root=document)=>root.querySelector(s);
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const enter=node=>{
  if(!reduce.matches && node.animate && !node.hidden)
   node.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'cubic-bezier(.2,.7,.16,1)'});
 };
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(items=>items.forEach(e=>{
   if(!e.isIntersecting)return;
   observer.unobserve(e.target);
   if(e.boundingClientRect.top>innerHeight*.7)enter(e.target);
  }));
  document.querySelectorAll('[data-show]').forEach(n=>observer.observe(n));
 }
 const filters=q('.filters');
 if(filters){
  const mode=filters.dataset.mode;
  const btns=[...filters.querySelectorAll('button')];
  const apply=(key,save)=>{
   if(!btns.some(b=>b.dataset.key===key))key='all';
   btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===key));
   let count=0;
   document.querySelectorAll('[data-filter]').forEach(item=>{
    item.hidden=key!=='all' && !item.dataset.filter.split(' ').includes(key);
    if(!item.hidden){count++;if(save)enter(item)}
   });
   q('[role=status]').textContent='Показано '+count;
   if(save){
    const u=new URL(location.href);
    if(key==='all')u.searchParams.delete(mode);else u.searchParams.set(mode,key);
    try{history.replaceState(null,'',u)}catch{}
   }
  };
  filters.hidden=false;
  btns.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.key,true)));
  apply(new URLSearchParams(location.search).get(mode),false);
 }
 const experiment=q('.experiment');
 if(experiment)experiment.addEventListener('click',()=>{
  const sold=q('.demo').classList.toggle('sold');
  experiment.setAttribute('aria-pressed',sold);
  experiment.textContent=sold?'Вернуть размер 17':'Показать продажу размера 17';
  q('.demo p').textContent=sold?'Размер 17 продан. Страница остаётся в поиске, покупатель может выбрать размер 16 или 18.':'В одной карточке доступны три варианта. Это пример работы каталога.';
 });
 const search=q('#find');
 if(search){
  const rows=[...document.querySelectorAll('[data-kind]')];
  const filter=()=>{
   const text=search.value.trim().toLowerCase().replaceAll('ё','е');
   // Copied links identify one page. A path fragment also finds its children.
   let path;
   if (/^(?:https?:\/\/)?(?:www\.)?otdelmarket\.ru(?:[/?#]|$)/.test(text)) {
    const raw=text.replace(/^https?:\/\//,'');
    path=new URL('https://'+raw).pathname.replace(/\/+$/,'');
   }
   let n=0;
   for(const el of rows){
    const title=q('div a',el).textContent.toLowerCase().replaceAll('ё','е');
    const address=q('code',el).textContent.toLowerCase();
    const match=path===undefined ? title.includes(text)||address.includes(text) : address.replace(/\/+$/,'')===path;
    el.hidden=!!((q('#kind').value && q('#kind').value!==el.dataset.kind)||(q('#stage').value && q('#stage').value!==el.dataset.stage)|| !match);
    if(!el.hidden)n++;
   }
   q('#count').textContent=n?'Найдено '+n+' из '+rows.length:'Ничего не найдено. Попробуйте другой запрос или сбросьте фильтры.';
  };
  q('.search').addEventListener('input',filter);
  q('.search').addEventListener('reset',()=>setTimeout(filter));
  q('.search').addEventListener('submit',e=>e.preventDefault());
  window.addEventListener('pageshow',()=>requestAnimationFrame(filter));
  filter();
 }
})();
