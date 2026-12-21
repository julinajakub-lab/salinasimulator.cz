const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const photos=[
 ['Kabina na Hlavním nádraží','The cab at Hlavní nádraží'],
 ['Dnešní nabídka směn','Today’s jobs'],
 ['Řečkovice v noci','Řečkovice at night'],
 ['Jízdní řád v kabině','The timetable in the cab'],
 ['Tatra T3 u hlavního nádraží','Tatra T3 at the main station'],
 ['Výplatní páska','Payslip'],['Přehled zastávek','Stop log'],
 ['Zlatá hodina z kabiny T3','Golden hour from the T3 cab'],
 ['Přes koleje na České','Crossing the tracks at Česká'],
 ['Nástup na Hlavním nádraží','Boarding at Hlavní nádraží']
];
const steps=[
 [1,'Vyber si směnu','Pick a shift','Na nástěnce čeká první brigáda. Zkus čtyřku z náměstí Svobody na náměstí Míru. Sedm zastávek na rozjezd.','Your first temp job is on the board. Try line 4 from Náměstí Svobody to Náměstí Míru. Seven stops to get the hang of it.'],
 [0,'Sedni za řízení','Take the controls','Zazvonit, zavřít dveře a jedem. Hlídej výhybky, zastav na značce a brzdi s citem. Vzadu někdo stojí.','Ring the bell, close the doors and you’re off. Watch the switches, stop on the mark and go easy on the brakes. Someone’s standing in the back.'],
 [5,'Vyzvedni si výplatu','Collect your pay','Za 23 cestujících máš na téhle pásce 46 korun navíc. Pět hvězd vyneslo dalších 374. Kolik si odvezeš ty?','On this run, 23 passengers added 46 crowns to the payslip. Five stars earned another 374. How much will you take home?'],
 [6,'Projdi si zastávky','Check your stops','Na České tři sekundy po čase. Na Úvoze už jednačtyřicet. V přehledu zjistíš, kde se zdržení nasčítalo a co ti dispečink uznal.','Three seconds behind at Česká. Forty-one at Úvoz. See where the delay crept in and which seconds dispatch excused.']
];
let en=false,step=0,line='4',direction='a',slide=0,origin;
const dlg=$('dialog:not(#letter)'),rail=$('.rail'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const concepts={3:'Timetable',5:'payslip',6:'log'};
const photoPath=(i,small=false)=>concepts[i]?'media/'+concepts[i]+'.png':'media/shot-'+String(i+1).padStart(2,'0')+(small?'-sm':'')+'.webp';
const icon='<svg aria-hidden="true"><use href="#expand"/></svg>';
function renderStory(){
 const [id,cs,eng,story,storyEn]=steps[step];
 $('#source').textContent=concepts[id]?(en?'Interface concept · Work in progress':'Návrh rozhraní · Ve vývoji'):(en?'In-game screenshot':'Snímek ze hry');
 $('#storyPhoto img').src=photoPath(id);
 $('#storyPhoto img').alt=photos[id][+en];
 $$('.steps button').forEach((el,i)=>{el.setAttribute('aria-pressed',i===step);el.innerHTML='<span>'+steps[i][1+Number(en)]+'</span>';if(i===step){const desc=document.createElement('small');desc.textContent=en?storyEn:story;el.append(desc)}});
}
steps.forEach((s,i)=>{
 const b=document.createElement('button');b.dataset.index='0'+(i+1);
 b.onclick=()=>{step=i;renderStory()};$('.steps').append(b)
});
$('#storyPhoto').onclick=()=>openMedia(steps[step][0]);
const lines=[...new Set(routes.map(r=>r.id.split('-')[0]))];
lines.forEach(id=>{
 const b=document.createElement('button');b.textContent=id;
 b.onclick=()=>{line=id;direction='a';renderRoute()};$('#numbers').append(b)
});
function renderRoute(){
 $('#shareResult').textContent='';
 const {stops,minutes}=routes.find(r=>r.id===line+'-'+direction);
 $$('#numbers button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===line));
 $('.destination').innerHTML='<strong>'+line+'</strong><span>'+stops[0]+'</span><svg aria-hidden="true"><use href="#arrow"/></svg><span>'+stops.at(-1)+'</span>';
 $('ol').replaceChildren(...stops.map(s=>{const el=document.createElement('li');el.textContent=s;return el}));
 $('#stats').textContent=stops.length+(en?' stops':' zastávek')+' · '+(en?'about ':'cca ')+Math.round(minutes)+' min';
 rail.scrollLeft=0;updateArrows()
}
function updateArrows(){
 $('#back').disabled=rail.scrollLeft<2;
 $('#next').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
}
$('#swap').onclick=()=>{direction=direction==='a'?'b':'a';renderRoute()};
rail.onscroll=updateArrows;window.addEventListener('resize',updateArrows);
for(const [id,d] of [['#back',-1],['#next',1]])$(id).onclick=()=>rail.scrollBy({left:d*rail.clientWidth*.8,behavior:reduced.matches?'instant':'smooth'});
function renderGallery(){
 $('.grid').replaceChildren(...gallery.slice(0,-1).map(i=>{
 const b=document.createElement('button');b.className='photo';
 b.innerHTML='<img loading="lazy" src="'+photoPath(i,true)+'" alt="">'+icon+'<span>'+photos[i][+en]+'</span>';
 b.onclick=()=>openMedia(i);return b
 }))
}
function openMedia(i){
 if(!dlg.open){origin=document.activeElement;dlg.showModal()}
 slide=i;
 const video=i===-1;
 $('#media').innerHTML=video?'<video controls autoplay muted playsinline loop poster="media/hero-poster.jpg"><source src="media/hero.webm" type="video/webm"><source src="media/hero.mp4" type="video/mp4"></video>':'<img src="'+photoPath(i)+'" alt="'+photos[i][+en]+'">';
 $('.caption span').textContent=video?(en?'Line 4 · In-game footage · 13 s':'Linka 4 · Záběry ze hry · 13 s'):(concepts[i]?(en?'Interface concept · ':'Návrh rozhraní · '):'')+photos[i][+en];
 $$('.caption button').forEach(b=>{b.style.visibility=video?'hidden':'visible'})
}
const gallery=[7,8,9,0,4,2,1],designs=[5,6,3];
function move(d){const order=concepts[slide]?designs:gallery;if(slide>=0)openMedia(order[(order.indexOf(slide)+d+order.length)%order.length])}
$('#prev').onclick=()=>move(-1);$('#go').onclick=()=>move(1);$('#watch').onclick=()=>openMedia(-1);
dlg.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
dlg.onclose=()=>{$('#media').replaceChildren();origin?.focus({preventScroll:true})};
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
let gesture;
$('#media').addEventListener('touchstart',e=>{gesture=e.touches.length===1?e.touches[0]:null},{passive:true});
$('#media').addEventListener('touchend',e=>{
 if(!gesture||slide<0)return;
 const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);
 gesture=null
},{passive:true});
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function language(lang){
 en=lang==='en';document.documentElement.lang=en?'en':'cs';
 $$('[data-en]').forEach(x=>{x.dataset.cs??=x.textContent;x.textContent=en?x.dataset.en:x.dataset.cs});
 $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 document.title='Šalina Simulator — '+$('h1 span').textContent+' '+$('h1 em').textContent;
 $('.support').ariaLabel=$('.support span').textContent;$('#result').textContent='';
 renderRoute();renderStory();renderGallery()
}
$$('[data-lang]').forEach(b=>b.onclick=()=>{language(b.dataset.lang);try{localStorage.setItem('salina-lang',b.dataset.lang)}catch{}});
const download=document.body.dataset.download;
// 21 Dec 2026: download paused on Jakub's request until 15:00 Prague time. Restore by reverting this commit.
if(download==='paused'){
 const set=(selector,cs,en)=>{const el=$(selector);el.textContent=cs;el.dataset.en=en};
 const make=(tag,cls,cs,eng)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(cs!==undefined){el.textContent=cs;el.dataset.en=eng}return el};
 set('.eyebrow span','Na chvilku mimo provoz','Briefly out of service');
 set('.release','Stažení nedostupné do 15:00 (21. 12.)','Download unavailable until 3 p.m. (21 Dec)');
 set('#availability summary','Kdy si hru stáhnu?','When can I download the game?');
 set('#availability p','Stažení je dočasně pozastavené, do dneška 15:00 (21. prosince). Opravuju pár věcí a pak bude hra zase ke stažení přímo tady.','The download is paused until 3 p.m. today (21 December, Prague time). I’m fixing a few things, then the game will be back right here.');
 const wrap=make('div','paused');
 const sign=make('span','btn uc','🚧 Ve výstavbě · do 15:00','🚧 Under construction · until 3 p.m.');
 const info=document.createElement('button');info.type='button';info.className='ucinfo';info.textContent='i';
 info.setAttribute('aria-label','Informace / Info');info.setAttribute('aria-expanded','false');info.setAttribute('aria-controls','ucNote');
 const note=make('p','ucnote','Hej, nečekal jsem, že tu hru budete hrát tři stovky. Čekal jsem tak čtyři nebo pět lidí. Dejte mi chvilku, musím něco opravit.','Hey, I didn’t expect 300 of you to play the game. I was expecting like 4 or 5 people. Give me a second, I need to repair something.');
 note.id='ucNote';note.hidden=true;
 info.onclick=()=>{note.hidden=!note.hidden;info.setAttribute('aria-expanded',String(!note.hidden))};
 wrap.append(sign,info);
 $('#watch').className='btn outline';
 $('.buttons').prepend(wrap);
 $('.buttons').after(note);
}
if(/^https:\/\//.test(download)){
 const set=(selector,cs,en)=>{const el=$(selector);el.textContent=cs;el.dataset.en=en};
 set('.eyebrow span','Právě vyšlo','Available now');
 const size=document.body.dataset.size||'';
 set('.release','Zdarma · Jen pro počítač · Windows 10 a 11'+(size&&' · '+size),'Free · PC only · Windows 10 and 11'+(size&&' · '+size));
 set('#availability summary','Kde stáhnu hru?','Where can I get the game?');
 set('#availability p','Na počítači s Windows klikni nahoře na Stáhnout zdarma a po 10 sekundách zvol Stáhnout pro Windows'+(size&&' (ZIP, '+size+')')+'. Rozbal celý archiv do nové složky a spusť SalinaSimulator.exe. První načtení může trvat asi půl minuty. Nápovědu otevřeš klávesou F1.','On a Windows PC, click Download free at the top and after 10 seconds choose Download for Windows'+(size&&' (ZIP, '+size+')')+'. Extract the whole archive into a new folder and run SalinaSimulator.exe. The first load can take about half a minute. Press F1 for help.');
 set('#pricing p','Ne. Základní hra je zdarma. Příspěvek na vývoj je dobrovolný.','No. The base game is free. Tips are optional.');
 const a=document.createElement('button');a.className='btn gold';a.setAttribute('aria-haspopup','dialog');a.innerHTML='<svg><use href="#window"/></svg><span data-en="Download free">Stáhnout zdarma</span>';
 $('#watch').className='btn outline';$('.buttons a').remove();$('.buttons').prepend(a);
 const letter=$('#letter'),getGame=$('#getGame'),label=$('#getGame span');
 const track=$('.waitTrack div'),status=$('.readyStatus');
 let timer,deadline;
 function tick(){
  const remaining=Math.max(0,deadline-performance.now());
  const seconds=Math.ceil(remaining/1000);
  track.style.transform='scaleX('+(1-remaining/10000)+')';
  getGame.disabled=remaining>0;
  if(remaining>0){
   label.textContent=(en?'Download in ':'Stažení za ')+seconds+' s';
   timer=setTimeout(tick,Math.min(100,remaining));
  }else{
   label.textContent=en?'Download for Windows':'Stáhnout pro Windows';
   status.textContent=label.textContent;
  }
 }
 a.onclick=()=>{
  clearTimeout(timer);
  status.textContent='';
  deadline=performance.now()+10000;
  tick();
  letter.showModal();
  document.dispatchEvent(new Event('game-download-open'));
  $('.letterText').scrollTop=0;
 };
 // Keep one payment panel so the selected method and QR controls stay in sync.
 const support=$('#letterSupport'),slot=$('#letterTicket'),ticket=$('#ticket'),home=ticket.parentElement;
 function letterOptions(open){
  support.setAttribute('aria-expanded',String(open));
  support.textContent=open?(en?'Hide support options':'Skrýt možnosti podpory'):support.dataset[en?'en':'cs'];
  slot.hidden=!open;
  (open?slot:home).append(ticket);
  if(open) slot.scrollIntoView({block:'nearest'});
 }
 support.onclick=()=>letterOptions(slot.hidden);
 letter.onclose=()=>{
  clearTimeout(timer);
  getGame.disabled=true;
  if(!slot.hidden) letterOptions(false);
 };
 letter.onclick=e=>{
  if(e.target!==letter)return;
  const r=letter.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)letter.close();
 };
 getGame.onclick=()=>{
  if(!letter.open||getGame.disabled||performance.now()<deadline)return;
  letter.close();
  document.dispatchEvent(new Event('game-download-request'));
  location.assign(download);
  thanks();
 };
 // New pieces carry both languages, so the CZ/EN switch keeps working on them.
 const both=(tag,cs,eng,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;el.dataset.cs=cs;el.dataset.en=eng;el.textContent=en?eng:cs;return el};
 // After the download starts: what to do with the file, and one quiet mention of the ticket.
 function thanks(){
  $('.thanks')?.remove();
  const box=document.createElement('aside');box.className='thanks';box.setAttribute('role','status');
  const close=document.createElement('button');close.setAttribute('aria-label','Zavřít / Close');close.innerHTML='<svg><use href="#close"/></svg>';
  close.onclick=()=>box.remove();
  const link=both('a','Lístek pro Jakuba','A ticket for Jakub','btn gold');link.href='#podpora';link.onclick=()=>box.remove();
  box.append(close,
   both('strong','Hra se stahuje. Šťastnou cestu!','Your download has started. Have a great ride!'),
   both('p','Rozbal celý archiv a spusť SalinaSimulator.exe.','Extract the whole archive and run SalinaSimulator.exe.'),
   both('p','Hra je a zůstane zdarma. Jestli tě první směna bude bavit a vyděláváš, Jakubovi pomůže lístek na další vývoj.','The game is free and stays free. If you enjoy your first shift and you earn your own money, a ticket helps Jakub keep building.'),
   link);
  document.body.append(box);
 }
 // The game runs on Windows PCs only. Phones, tablets, Macs and Linux get a clear note and a way to send the link to a computer.
 const sendLink=out=>async()=>{
  const url=shareURL().href;
  try{
   if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'Šalina Simulator',text:en?'Free Brno tram game for Windows PCs':'Hra zdarma pro počítač s Windows',url});return}
   await navigator.clipboard.writeText(url);
   out.dataset.cs='Odkaz je zkopírovaný. Pošli si ho e-mailem nebo zprávou.';out.dataset.en='Link copied. Email or message it to yourself.';
   out.textContent=out.dataset[en?'en':'cs'];
  }catch(e){if(e.name!=='AbortError'){delete out.dataset.cs;delete out.dataset.en;out.textContent=url}}
 };
 const sender=()=>{
  const wrap=document.createElement('span');wrap.className='sendWrap';
  const b=both('button','Poslat si odkaz na počítač','Send the link to my PC','sendLink');b.type='button';
  const out=document.createElement('span');out.setAttribute('role','status');
  b.onclick=sendLink(out);wrap.append(b,out);return wrap
 };
 // Windows SmartScreen warns on first launch because the game has no paid code-signing certificate.
 const warn=document.createElement('p');warn.className='smartscreen';
 warn.textContent='Windows může při prvním spuštění zobrazit modré varování. Klikni na „Další informace“ a pak na „Přesto spustit“.';
 warn.dataset.en='Windows may show a blue warning on first launch. Click “More info”, then “Run anyway”.';
 $('.release').after(warn);
 if(!/Windows/i.test(navigator.userAgent)){
  const phone=matchMedia('(pointer:coarse)').matches;
  const note=document.createElement('div');note.className='pcnote';
  note.append(
   both('strong',phone?'Jsi na mobilu?':'Nejsi na Windows?',phone?'On your phone?':'Not on Windows?'),
   both('p',phone?'Hra běží jen na počítači s Windows 10 nebo 11. Pošli si odkaz a stáhni ji tam.':'Hra běží jen na počítači s Windows 10 nebo 11. Na Macu ani Linuxu zatím ne.',phone?'The game runs only on Windows 10 or 11 PCs. Send yourself the link and download it there.':'The game runs only on Windows 10 or 11 PCs. Not on Mac or Linux yet.'),
   sender());
  warn.replaceWith(note);
  const foot=document.createElement('div');foot.className='pcfoot';
  foot.append(both('span','Soubor'+(size&&' ('+size+')')+' spustíš jen na počítači s Windows.','This file'+(size&&' ('+size+')')+' runs only on a Windows PC.'),sender());
  $('.letterFoot').prepend(foot);
 }
}
$$('[data-study]').forEach(b=>b.onclick=()=>openMedia(Number(b.dataset.study)));
function readLine(){
 const id=new URLSearchParams(location.search).get('line');
 if(routes.some(r=>r.id===id))[line,direction]=id.split('-');
}
readLine();
let initial='cs';try{initial=localStorage.getItem('salina-lang')||initial}catch{}
language(initial);
function shareURL(){
 const url=/^https?:$/.test(location.protocol)&&!['localhost','127.0.0.1'].includes(location.hostname)?location.origin+location.pathname:'https://salinasimulator.cz/';
 return new URL(url)
}
$('#shareLine').onclick=async()=>{
 const url=shareURL();url.searchParams.set('line',line+'-'+direction);url.hash='linky';
 const title='Šalina Simulator · '+(en?'Line ':'Linka ')+line;
 try{
  if(navigator.share){await navigator.share({title,url:url.href});return}
  await navigator.clipboard.writeText(url.href);
  $('#shareResult').textContent=en?'Copied!':'Zkopírováno!'
 }catch(e){if(e.name!=='AbortError')$('#shareResult').textContent=url.href}
};
$('#copy').onclick=async()=>{
 const url=shareURL().href;
 try{await navigator.clipboard.writeText(url);$('#result').textContent=en?'Copied!':'Zkopírováno!'}catch{$('#result').textContent=url}
};

const comparison = $('.compare input');
function moveDivider(){
 comparison.parentElement.style.setProperty('--divider', comparison.value+'%');
}
comparison.addEventListener('input',moveDivider);
moveDivider();

const scenes = $$('.scenes button');
const frame = comparison.parentElement;
if (!reduced.matches && 'IntersectionObserver' in window) {
 const hint = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.intersectionRatio >= .55)) return;
  hint.disconnect();
  frame.classList.add('hint');
 }, {threshold:.55});
 const stopHint = () => {
  hint.disconnect();
  frame.classList.remove('hint');
 };
 hint.observe(frame);
 for (const event of ['pointerdown','focusin','input','animationend']) {
  $('.diary').addEventListener(event,stopHint,{once:true});
 }
}
let requestedScene = scenes[0];
scenes.forEach(button => button.onclick = async () => {
 requestedScene = button;
 $('#compare-error').hidden = true;
 if (button.getAttribute('aria-pressed') === 'true') return;
 const key = button.dataset.scene;
 const images = ['after','before'].map(side => {
  const image = new Image();
  image.alt = '';
  image.src = 'media/'+key+'-'+side+(key==='hlavni'?'.jpg':'.webp');
  return image;
 });
 try {
  await Promise.all(images.map(image => image.decode()));
 } catch {
  if (requestedScene === button) $('#compare-error').hidden = false;
  return;
 }
 if (requestedScene !== button) return;
 $$('.compare img').forEach((image,i) => image.replaceWith(images[i]));
 comparison.setAttribute('aria-labelledby',button.id+' compare-tip');
 scenes.forEach(b => b.setAttribute('aria-pressed', b===button));
 $$('[data-view]').forEach(view => view.hidden = view.dataset.view !== key);
 comparison.value = 46;
 moveDivider();
});

function coverStory(show){

 const trigger=$('.secret');
 $('#podpora').classList.toggle('cover',show);
 trigger.setAttribute('aria-expanded',String(show));
 $('#alibi').hidden=!show;
 for(const el of $$('#podpora .label,#podpora h2,#podpora .note>p'))el.style.visibility=show?'hidden':'';
 trigger.textContent=show?(en?'All clear. Come back!':'Už je pryč. Vrať se!'):trigger.dataset[en?'en':'cs'];
}
$('.secret').onclick=()=>coverStory($('#alibi').hidden);
$$('[data-lang]').forEach(b=>b.addEventListener('click',()=>coverStory(false)));

const methods = $$('.methods button');
methods.forEach(button => button.onclick = () => {
 for (const option of methods) {
  const active = option === button;
  option.setAttribute('aria-pressed',String(active));
  document.getElementById(option.dataset.method).hidden = !active;
 }
});

// Phones: "Download QR" opens the phone's share menu, so the QR can be saved to Photos
// and then loaded in the banking app. Elsewhere (or if sharing fails) it is a normal download.
const saveQr = document.getElementById('saveQr');
let qrFile = null;
const touch = matchMedia('(pointer:coarse)').matches;
const prepareQr = () => {
 if (qrFile || !touch || !navigator.canShare) return;
 fetch(saveQr.href).then(r => r.blob()).then(b => {
  const f = new File([b], 'Salina-QR.png', {type: 'image/png'});
  if (navigator.canShare({files: [f]})) qrFile = f;
 }).catch(() => {});
};
document.querySelector('[data-method="bank"]').addEventListener('click', prepareQr);
saveQr.addEventListener('click', e => {
 if (!qrFile) return;
 e.preventDefault();
 navigator.share({files: [qrFile]})
  .then(() => { try { window.umami && umami.track('Saved bank QR via phone menu') } catch {} })
  .catch(err => { if (err.name !== 'AbortError') location.href = saveQr.href });
});
