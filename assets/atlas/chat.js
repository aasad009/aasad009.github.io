/* Lightweight chat shell. Prompts stay in this tab. Media is never persisted. */
(function(scope){
'use strict';
const glyphs={
 logo:'M12 2 22 7 12 12 2 7Z M2 12l10 5 10-5 M2 17l10 5 10-5',
 panel:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M9 3v18',
 new:'M12 4H6q-3 0-3 3v11q0 3 3 3h11q3 0 3-3v-6 M10 14l1-4 8-8 3 3-8 8Z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0 M16 16l5 5',
 cube:'m12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5M12 12v10',
 atlas:'M12 6C9 3 5 4 2 5v15c4-2 7-2 10 0 3-2 6-2 10 0V5c-4-1-7-2-10 1v14',
 table:'M3 4h18v16H3Z M3 9h18 M3 14h18 M10 9v11',
 bars:'M4 20v-8M10 20V5M16 20v-6M22 20V3',
 run:'M16 3a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 1 1 3.6 0 M5 11l2-3 5-1 3 4h4M12 7l-2 6 5 3v5 M9 16l-2 3H3',
 paper:'M5 2h9l5 5v15H5Z M14 2v6h5M9 12h6M9 16h4',
 api:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 slide:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4Zm6 10v6h4v-6Z',
 plus:'M12 4v16M4 12h16', up:'M12 20V4M5 11l7-7 7 7',down:'m6 9 6 6 6-6',
 close:'M6 6l12 12M6 18 18 6',right:'M5 12h14m-5-5 5 5-5 5',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M3 17l5-5 4 4 4-5 5 6 M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 video:'M4 5h11q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2 M17 10l5-3v10l-5-3',
 chat:'M21 11.5a9 9 0 0 1-13 8L3 21l1-5a9 9 0 1 1 17-4.5Z',
 more:'M5 12h.1M12 12h.1M19 12h.1',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
 play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4Z',
 attach:'M9 2h6l1 5H8ZM8 17h8l-1 5H9ZM7 7h10v10H7Z M10 12h4',
 temp:'M3 10a9 9 0 0 1 4-6M11 3a9 9 0 0 1 6 1.6M20 8a9 9 0 0 1 0 8M17 19a9 9 0 0 1-9 1l-5 1 1-5-1-2'
};
const icon=(k,n=20)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3:1.75)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(glyphs[k]||glyphs.logo)+'"/></svg>';
function setup({root,L,tabs,esc,newChat,resume,example}){
 const $=id=>root.querySelector('#ac-'+id);
 const label=(id,k,name,txt='')=>'<button type="button" class="ac-action" id="ac-'+id+'" title="'+name+'" aria-label="'+name+'">'+icon(k)+(txt?'<span>'+txt+'</span>':'')+'</button>';
 const nav=root.querySelector('#hm-nav'),lang=root.querySelector('#hm-lang'),author=root.querySelector('.author');
 const head=root.querySelector('.appbar');head.className='ac-header';
 head.innerHTML=label('menu','panel',L('Toggle sidebar','نوار کناری'))+'<button id="ac-title" aria-expanded="false"><h1>'+L('Mechanical Atlas','اطلس مکانیکی')+'</h1>'+icon('down',15)+'</button><div id="ac-info" hidden><strong>'+L('Human Mechanical Atlas','اطلس مکانیکی بدن انسان')+'</strong><p>'+L('Estimate stress from images, videos or text. Review the assumptions and export Python.','تنش را از عکس، ویدیو یا متن تخمین بزنید. فرض‌ها را بررسی و کد پایتون دریافت کنید.')+'</p><button data-do="downloads">'+icon('api')+L('Data & API','داده و API')+'</button><a href="/assets/atlas/v1/vision.txt" target="_blank">'+icon('slide')+L('Connect a vision model','اتصال مدل بینایی')+'</a><a href="/assets/atlas/v1/atlas-studio.zip" download>'+icon('cube')+L('Download software','دریافت نرم‌افزار')+'</a></div><div id="ac-right">'+label('fresh','new',L('New chat','گفتگوی جدید'))+'</div>';
 const right=$('right');right.prepend(lang);lang.title=L('Persian','English');
 const side=document.createElement('div');side.className='ac-sidebar';
 const fresh=L('New chat','گفتگوی جدید'),search=L('Search chats','جستجوی گفتگو'),tools=L('Tools','ابزارها');
 side.innerHTML='<div class="ac-brand"><button id="ac-home" title="'+fresh+'" aria-label="'+fresh+'">'+icon('logo',25)+'</button>'+label('fold','panel',L('Close sidebar','بستن منو'))+'</div><div class="ac-list">'+label('new','new',fresh,fresh)+label('search','search',search,search)+label('tools','cube',tools,tools)+'<div class="ac-expanded"><div id="ac-navwrap"></div><div class="ac-caption">'+L('Recent chats','گفتگوهای اخیر')+'</div><div id="ac-recents"></div></div></div><div class="ac-footer"><button data-do="downloads" aria-label="'+L('Data & API','داده و API')+'" title="'+L('Data & API','داده و API')+'">'+icon('api')+'<span>'+L('Data & API','داده و API')+'</span></button></div>';
 root.prepend(side);
 $('navwrap').append(nav);$('info').append(author);
 const order={plan:'chat',explore:'cube',anatomy:'atlas',data:'table',coverage:'bars',gait:'run',device:'attach',estimate:'slide',papers:'paper',downloads:'api'};
 nav.innerHTML=Object.entries(tabs).map(([k,v])=>'<button data-do="'+k+'">'+icon(order[k],18)+'<span>'+esc(v)+'</span></button>').join('');
 const popup=document.createElement('dialog');popup.id='ac-searchbox';root.append(popup);
 popup.innerHTML='<div class="ac-find">'+icon('search')+'<input type="search" aria-label="'+search+'" placeholder="'+search+'">'+label('done','close',L('Close','بستن'))+'</div><div id="ac-found"></div><small>'+L('Prompts stay in this tab. Photos and videos are not saved.','متن در این زبانه می‌ماند. عکس و ویدیو ذخیره نمی‌شوند.')+'</small>';
 const input=popup.querySelector('input'),key='atlas.text.history.v1';
 const backdrop=document.createElement('div');backdrop.id='ac-shade';root.prepend(backdrop);
 const mobile=matchMedia('(max-width:1080px)');
 function expand(on){
  root.classList.toggle('ac-open',on);
  $('menu').setAttribute('aria-expanded',on);
  side.inert=!on&&mobile.matches;
  if(mobile.matches)root.querySelector('#hm-work').inert=on;
 }
 mobile.onchange=()=>{root.querySelector('#hm-work').inert=false;expand(false)};
 expand(false);
 let chats=[],current='';
 try{chats=JSON.parse(sessionStorage.getItem(key)||'[]').filter(t=>typeof t.id==='string'&&typeof t.title==='string'&&Array.isArray(t.messages)&&t.messages.every(m=>typeof m==='string')).slice(0,32)}catch{}
 function fill(el,q=''){
  const items=chats.filter(v=>[v.title,...v.messages].join(' ').toLowerCase().includes(q.toLowerCase()));
  el.innerHTML='';
  if(!items.length){const p=document.createElement('p');p.textContent=q?L('No matching chats','موردی یافت نشد'):L('No chats in this tab yet','هنوز گفتگویی ندارید');el.append(p)}
  for(const item of items){
   const div=document.createElement('div');div.className='ac-item';div.classList.toggle('ac-current',current===item.id);
   div.innerHTML='<button dir="auto">'+esc(item.title)+'</button><button aria-label="'+L('Remove from history','حذف از سابقه')+'">'+icon('trash',15)+'</button>';
   div.firstChild.title=item.title;
   div.firstChild.onclick=()=>{current=item.id;popup.close();expand(false);resume(structuredClone(item));redraw()};
   div.lastChild.onclick=()=>{chats=chats.filter(t=>t!==item);if(current===item.id)current='';store();fill(el,q)};
   el.append(div)
  }
 }
 function redraw(){fill($('recents'));if(popup.open)fill($('found'),input.value)}
 function store(){try{sessionStorage.setItem(key,JSON.stringify(chats))}catch{}redraw()}
 function freshState(){current='';redraw()}
 function remember(messages,preset='',media=false){
  if(!messages.length)return;
  current||=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const row={id:current,title:messages[0].slice(0,100),messages:messages.map(m=>m.slice(0,1500)),preset,media};
  chats=[row,...chats.filter(t=>t.id!==current)].slice(0,32);store()
 }
 function revise(q){const t=chats.find(x=>x.id===current);if(t&&q)remember([...t.messages,q],t.preset,t.media)}
 function info(open){$('info').hidden=!open;$('title').setAttribute('aria-expanded',open)}
 $('title').onclick=()=>info($('info').hidden);
 document.addEventListener('click',e=>{if(!e.target.closest('#ac-title'))info(false)});
 $('menu').onclick=()=>expand(true);$('fold').onclick=backdrop.onclick=()=>expand(false);
 $('home').onclick=$('fresh').onclick=$('new').onclick=()=>{freshState();expand(false);newChat()};
 $('tools').onclick=()=>{const show=!root.classList.contains('ac-open')||nav.hidden;expand(true);nav.hidden=!show};
 $('search').onclick=()=>{expand(false);input.value='';fill($('found'));popup.showModal();input.focus()};
 $('done').onclick=()=>popup.close();input.oninput=()=>fill($('found'),input.value);
 popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
 side.addEventListener('click',e=>{if(mobile.matches&&e.target.closest('[data-do]'))expand(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){info(false);expand(false)}
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();$('search').click()}
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='o'){e.preventDefault();$('new').click()}
 });
 redraw();
 return {remember,revise,freshState,icon,expand}
}
scope.AtlasChat={icon,setup}
})(globalThis);
