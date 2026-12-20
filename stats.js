/* Visitor stats for Umami (no cookies, no personal data).
   Umami counts visits, sources, countries and devices by itself.
   This file adds: sections reached, time on the page and per section, scroll depth,
   button clicks, tram lines, the gameplay video, gallery photos, language, FAQ questions
   and the ticket section. If the Umami script is missing or blocked, nothing here is sent.
   Jakub's "don't count me" link (?nepocitej, undo with ?pocitej) is set by the small script in <head>. */
(()=>{
 const track=(name,data)=>{try{window.umami&&window.umami.track(name,data)}catch{}};
 const once=new Set();
 const trackOnce=name=>{if(once.has(name))return;once.add(name);track(name)};
 const $=s=>document.querySelector(s);

 // Confirmation for the "don't count me" link
 if(/[?&](ne)?pocitej\b/.test(location.search)){
  const off=/[?&]nepocitej\b/.test(location.search);
  const note=document.createElement('div');
  note.setAttribute('role','status');
  note.textContent=off?'Hotovo: tvoje návštěvy se na tomhle zařízení už nepočítají.':'Hotovo: tvoje návštěvy se na tomhle zařízení zase počítají.';
  note.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;background:#14213d;color:#fff;font:14px/1.4 system-ui,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.25);max-width:90vw;text-align:center';
  document.body.append(note);setTimeout(()=>note.remove(),5000);
  const url=new URL(location.href);url.searchParams.delete('nepocitej');url.searchParams.delete('pocitej');
  history.replaceState(null,'',url.pathname+url.search+url.hash);
 }

 // Sections reached (once each per page load); remembers which section is on screen for the time per section
 const sections={hra:'Game',linky:'Routes',galerie:'Gallery',vyvoj:'Dev diary',podpora:'Support',faq:'FAQ'};
 const onScreen=new Set(),spent={};
 if('IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>entries.forEach(e=>{
   const id=e.target.id;
   if(e.isIntersecting){trackOnce('Section: '+sections[id]);onScreen.add(id)}
   else onScreen.delete(id)
  }),{rootMargin:'-45% 0px -45% 0px'});
  Object.keys(sections).forEach(id=>{const el=document.getElementById(id);if(el)seen.observe(el)});
 }

 // Time on the page and per section, counted only while the tab is visible
 const marks=[[30,'Stayed 30 s'],[60,'Stayed 1 min'],[180,'Stayed 3 min'],[300,'Stayed 5 min']];
 let seconds=0;
 setInterval(()=>{
  if(document.visibilityState!=='visible')return;
  seconds++;
  if(marks.length&&seconds===marks[0][0])track(marks.shift()[1]);
  onScreen.forEach(id=>{spent[id]=(spent[id]||0)+1});
 },1000);
 const bucket=s=>s<10?null:s<30?'10-30 s':s<60?'30-60 s':s<180?'1-3 min':'3+ min';
 let timesSent=false;
 const sendTimes=()=>{
  if(timesSent)return;timesSent=true;
  Object.entries(spent).forEach(([id,s])=>{const b=bucket(s);if(b)track('Time in '+sections[id]+': '+b)});
 };
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sendTimes()});
 addEventListener('pagehide',sendTimes);

 // Scroll depth
 const depths=[25,50,75,100];
 addEventListener('scroll',()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  if(max<=0)return;
  const pct=scrollY/max*100;
  while(depths.length&&pct>=depths[0]-1)track('Scrolled '+depths.shift()+'%');
 },{passive:true});

 // Arrived through a shared tram line link
 const shared=new URLSearchParams(location.search).get('line');
 if(shared)track('Arrived via shared line '+shared.split('-')[0]);

 // Only the confirmed Windows request counts as a download, never the timer.
 document.addEventListener('game-download-open',()=>track('Download: Dialog opened'));
 document.addEventListener('game-download-request',()=>track('Click: Download'));

 // Clicks
 const clicks=[
  ['a[href*="instagram.com"]','Click: Instagram'],
  ['a[href*="facebook.com"]','Click: Facebook'],
  ['a[href*="revolut.me"]','Click: Open Revolut'],
  ['a[download]','Click: Save bank QR'],
  ['[data-method="bank"]','Click: Bank tab'],
  ['a[href^="mailto:"]','Click: Email'],
  ['#watch','Click: Watch gameplay'],
  ['#copy','Click: Copy website link'],
  ['.pcnote .sendLink','Click: Send link to PC (top)'],
  ['.pcfoot .sendLink','Click: Send link to PC (download)'],
  ['.thanks a','Click: Support (after download)'],
  ['a[href="#vyvoj"]','Click: Dev diary'],
  ['#letterSupport[aria-expanded="false"]','Click: Support (download)'],
  ['#pricing .tipLink','Click: Support (FAQ)'],
  ['footer .tipLink','Click: Support (footer)'],
  ['.support','Click: Support (menu)'],
  ['#swap','Line: reversed direction']
 ];
 let lang=null;
 document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return;
  const t=e.target;
  const link=t.closest('a[href]'),download=document.body.dataset.download;
  if(link&&download&&link.href===download)return track('Click: Download');
  const lineButton=t.closest('#numbers button');
  if(lineButton)return track('Line: '+lineButton.textContent.trim());
  if(t.closest('#back,#next'))return trackOnce('Line: browsed stops');
  if(t.closest('#shareLine'))return track(navigator.share?'Share line: phone menu':'Share line: copied link');
  const langButton=t.closest('[data-lang]');
  if(langButton){
   const from=lang||document.documentElement.lang||'cs',to=langButton.dataset.lang;
   if(to!==from)track(to==='en'?'Language: to English':'Language: to Czech');
   lang=to;return;
  }
  const summary=t.closest('details>summary');
  if(summary&&!summary.parentElement.open)return track(('FAQ: '+(summary.dataset.cs||summary.textContent).trim()).slice(0,50));
  const hit=clicks.find(([selector])=>t.closest(selector));
  if(hit)track(hit[1]);
 },true);
 // Opened the page already in English (saved choice from an earlier visit)
 setTimeout(()=>{if(document.documentElement.lang==='en')trackOnce('Opened in English')},1500);

 // Gallery: which photos people look at in the big viewer
 const media=$('#media');
 if(media&&'MutationObserver' in window){
  new MutationObserver(()=>{
   const img=media.querySelector('img');
   const file=img&&(img.getAttribute('src')||'').split('/').pop().replace(/\.\w+$/,'');
   if(file)track('Photo: '+file);
  }).observe(media,{childList:true});
 }

 // Gameplay video: started, watched half, watched the whole clip
 const inViewer=v=>v instanceof HTMLVideoElement&&!!v.closest('#media');
 document.addEventListener('play',e=>{if(inViewer(e.target))trackOnce('Video: started')},true);
 document.addEventListener('timeupdate',e=>{
  const v=e.target;
  if(!inViewer(v)||!v.duration)return;
  if(v.currentTime>=v.duration/2)trackOnce('Video: watched half');
  if(v.currentTime>=v.duration-0.6)trackOnce('Video: watched all');
 },true);

 // Ticket section: at least 80% of a QR code visible for 5 seconds, email address copied
 if('IntersectionObserver' in window){
  const images=document.querySelectorAll('#revolut img,#bank img');
  const timers=new Map();
  const visible=img=>!document.hidden && getComputedStyle(img).visibility==='visible' &&
   !document.querySelector('#podpora.cover') && (!document.querySelector('dialog[open]') || img.closest('dialog[open]'));
  const qr=new IntersectionObserver(entries=>entries.forEach(e=>{
   const img=e.target;
   clearTimeout(timers.get(img));
   if(e.intersectionRatio>=0.8 && visible(img))timers.set(img,setTimeout(()=>{
    if(visible(img) && img.naturalWidth)trackOnce('QR on screen 5 s');
   },5000));
  }),{threshold:0.8});
  const refresh=()=>{
   qr.disconnect();
   timers.forEach(id=>clearTimeout(id));
   timers.clear();
   images.forEach(img=>qr.observe(img));
  };
  document.addEventListener('visibilitychange',refresh);
  const changes=new MutationObserver(refresh);
  document.querySelectorAll('dialog,#podpora').forEach(el=>changes.observe(el,{attributes:true,attributeFilter:['open','class']}));
  refresh();
 }
 document.addEventListener('copy',()=>{
  if(String(getSelection()||'').includes('@'))trackOnce('Copied: email address');
 });
})();
