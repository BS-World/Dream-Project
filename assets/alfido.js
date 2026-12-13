(() => {
 // A cache can serve an empty stylesheet with HTTP 200, which does not fire an error event.
 // This deferred script runs after styles. Retry at most once, even on older HTML.
 const theme = document.querySelector('link[rel="stylesheet"][href^="/assets/alfido.css"]');
 if (theme && !getComputedStyle(document.documentElement).getPropertyValue('--red-at').trim()) {
   const fresh = new URL(theme.href);
   fresh.searchParams.set('retry', 'theme-v3');
   theme.href = fresh.href;
 }
 const q = sel => document.querySelector(sel);
 const all = sel => Array.from(document.querySelectorAll(sel));
 const params = new URLSearchParams(location.search);
 const menu = q('#at-menu'), nav = q('#at-nav'), links = q('#at-links');
 const closeMenus = except => all('#at-links details[open]').forEach(el => {
   if (el !== except) el.open = false;
 });
 const mobile = show => {
   links.classList.toggle('shown',show);
   menu.setAttribute('aria-expanded',String(show));
   menu.setAttribute('aria-label',show ? 'Close navigation' : 'Open navigation');
   if (!show) closeMenus();
 };
 if (menu) {
   const path = location.pathname.replace(/index\.html$/, '');
   all('#at-links a').forEach(a => {
     if (a.pathname === path) {
       a.setAttribute('aria-current','page');
       a.closest('details')?.querySelector('summary').classList.add('active-page');
     }
   });
   menu.addEventListener('click',()=>mobile(!links.classList.contains('shown')));
   all('#at-links summary').forEach(s=>s.addEventListener('click',()=>closeMenus(s.parentElement)));
   document.addEventListener('click',e=>{if (!nav.contains(e.target)||e.target.closest('a')) mobile(false)});
   document.addEventListener('focusin',e=>{if (!nav.contains(e.target)) mobile(false)});
   document.addEventListener('keydown',e=>{
     if (e.key!=='Escape') return;
     const open = q('#at-links details[open]');
     if (open) {closeMenus();open.querySelector('summary').focus()}
     else if (links.classList.contains('shown')) {mobile(false);menu.focus()}
   });
   matchMedia('(max-width:1020px)').addEventListener('change',()=>mobile(false));
 }
 const search = q('#domainSearch');
 if (search) {
   const cards = all('.track'),filters = all('[data-filter]');
   let group='-1',direction=1;
   const update = () => {
     const term = search.value.trim().toLowerCase();
     filters.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===group)));
     let count=0;
     for(const el of cards){
       el.hidden=(group!=='-1' && group!==el.dataset.group) ||
         ![el.dataset.title,el.querySelector('p').textContent].join(' ').toLowerCase().includes(term);
       if (!el.hidden) count++;
     }
     q('#domainsStatus').textContent=count+' of '+cards.length+' domains';
     q('#noResults').hidden=count!==0;
   };
   search.value=params.get('domain')||'';
   search.addEventListener('input',update);
   filters.forEach(el=>el.addEventListener('click',()=>{group=el.dataset.filter;update()}));
   q('#sortBtn').addEventListener('click',()=>{
     cards.sort((a,b)=>direction*a.dataset.title.localeCompare(b.dataset.title));
     q('#grid').append(...cards);
     direction*=-1;
     q('#sortBtn span').textContent=direction===1?'Sort A–Z':'Sort Z–A';
   });
   q('#noResults button').addEventListener('click',()=>{group='-1';search.value='';update();search.focus()});
   update();
 }
 const domain=q('#registrationForm #internshipDomain');
 if(domain && !domain.value && params.has('domain') && Array.from(domain.options).some(o=>o.value===params.get('domain'))) domain.value=params.get('domain');
 const service=q('#serviceForm #service');
 if(service){
   const select=n=>{if(Number.isInteger(n)&&n>=0&&n<service.options.length-1)service.selectedIndex=n+1};
   if(params.has('service'))select(Number(params.get('service')));
   all('.service-link').forEach((a,n)=>a.addEventListener('click',()=>select(n)));
 }
 if(q('#copyVlsi') && q('#downloadVlsi')){
   const brief=all('#vlsiTasks .accordion-item').map(item=>Array.from(item.querySelectorAll('.accordion-button,h6,li,p'),part=>part.textContent.trim().replace(/\s+/g,' ')).join('\n')).join('\n\n');
   const save=q('#downloadVlsi'),copy=q('#copyVlsi');
   save.href=URL.createObjectURL(new Blob([brief],{type:'text/plain;charset=utf-8'}));
   save.download='Alfido-Tech-VLSI-Tasks.txt';
   copy.addEventListener('click',async()=>{
     try{await navigator.clipboard.writeText(brief);copy.textContent='Copied'}
     catch{copy.textContent='Use Download instead'}
   });
 }
 if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(!entry.isIntersecting)return;
     entry.target.classList.add('at-enter');
     observer.unobserve(entry.target);
   }));
   all('.flow img,.at-services,.credentials,.at-project main>.card,.at-grid .track').forEach(el=>{
     if(el.getBoundingClientRect().top>innerHeight) observer.observe(el);
   });
 }
 if(q('.p-index') && 'serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(console.warn));
})();
