(() => {
  const $=s=>document.querySelector(s);
  const menu=$('.burger'),nav=$('#nav');
  document.documentElement.classList.add('js');
  menu.hidden=false;
  function toggle(on) {
    menu.setAttribute('aria-expanded',String(on));
    menu.setAttribute('aria-label',on?'Закрыть меню':'Открыть меню');
    nav.classList.toggle('open',on);
  }
  menu.onclick=()=>{const open=!nav.classList.contains('open');toggle(open);if(open) nav.querySelector('a').focus({preventScroll:true})};
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}});
  document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target)) toggle(false)});
  window.matchMedia('(max-width:940px)').addEventListener('change',()=>toggle(false));
  const filters=$('#filters');
  if (filters) {
    const buttons=Array.from(filters.querySelectorAll('[data-filter]'));
    const projects=Array.from(document.querySelectorAll('.project'));
    function filter(){
      const key=buttons.find(el=>el.dataset.filter===location.hash.slice(1))?.dataset.filter || 'all';
      for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.filter===key));
      let count=0;
      for (const project of projects) {
        project.hidden=key!=='all' && !project.dataset.channels.split(' ').includes(key);
        if (!project.hidden) count++;
      }
      $('#count').textContent='Показано проектов: '+count+' из '+projects.length;
    }
    for (const button of buttons) button.addEventListener('click',()=>{ location.hash=button.dataset.filter; filter() });
    window.addEventListener('hashchange',filter);
    filter();
    filters.hidden=false;
  }

  if (!$('#spend')) return;
  $('#showBrick').onclick=()=>{$('#brick').open=true};
  const amount=$('#spend'),printButton=$('#print'),copy=$('#copy'),error=$('#error'),status=$('#status'),fallback=$('#fallback');
  const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
  const parse=()=>amount.value.trim().replace(/\s/g,'').replace(/₽$/,'');
  function compute(){
    const raw=parse(),n=Number(raw),valid=/^\d{1,9}$/.test(raw)&&n>0;
    document.querySelectorAll('.total strong').forEach(el=>el.classList.toggle('long',n>9300000));
    amount.setAttribute('aria-invalid',String(!valid));
    error.hidden=valid;printButton.disabled=copy.disabled=!valid;
    document.querySelectorAll('.rent').forEach(el=>el.textContent=valid?money(n):'—');
    $('#basic').textContent=valid?money(n+40000):'—';
    $('#pro').textContent=valid?money(n+60000):'—';
    status.textContent='';fallback.hidden=true;
  }
  amount.onfocus=()=>amount.select();
  amount.onblur=()=>{if(amount.getAttribute('aria-invalid')==='false') amount.value=money(Number(parse())).slice(0,-2)};
  amount.oninput=compute;
  printButton.onclick=()=>window.print();
  copy.onclick=async()=>{
    const raw=parse(),n=Number(raw);
    const plain=['Отдел маркетинга · Яндекс Директ','Пример сметы на месяц',
    'Ведение. '+money(n)+' на размещение + 40 000 ₽ агентству = '+money(n+40000)+'.',
    'С аналитикой продаж. '+money(n)+' на размещение + 60 000 ₽ агентству = '+money(n+60000)+'.',
    $('#receipt .fine').textContent,location.protocol==='file:' ? 'https://otdelmarket.ru/yandex-direct/' : $('#rateLink').href].join('\n');
    try{
      await navigator.clipboard.writeText(plain);
      if(parse()===raw) status.textContent='Расчёт скопирован';
    }catch{
      if(parse()!==raw) return;
      status.textContent='Скопируйте выделенный текст вручную.';
      fallback.hidden=false;fallback.value=plain;fallback.focus();fallback.select();
    }
  };
  compute();
})();
