/* Visitor stats for Umami (no cookies, no personal data).
   Umami counts visits, sources, countries and devices by itself.
   This file adds: which sections people reached, how long they stayed, and clicks on the main buttons.
   If the Umami script is missing or blocked, nothing here runs. */
(()=>{
 const track=(name,data)=>{try{window.umami&&window.umami.track(name,data)}catch{}};

 // Sections reached (once each per page load)
 const sections={hra:'Section: Game',linky:'Section: Routes',galerie:'Section: Gallery',podpora:'Section: Support',faq:'Section: FAQ'};
 if('IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(!e.isIntersecting)return;
   track(sections[e.target.id]);seen.unobserve(e.target)
  }),{rootMargin:'-45% 0px -45% 0px'});
  Object.keys(sections).forEach(id=>{const el=document.getElementById(id);if(el)seen.observe(el)});
 }

 // Time on the page, counted only while the tab is visible
 const marks=[[30,'Stayed 30 s'],[60,'Stayed 1 min'],[180,'Stayed 3 min'],[300,'Stayed 5 min']];
 let seconds=0;
 const clock=setInterval(()=>{
  if(document.visibilityState!=='visible')return;
  seconds++;
  if(seconds===marks[0][0]){track(marks.shift()[1]);if(!marks.length)clearInterval(clock)}
 },1000);

 // Clicks on the main buttons
 const clicks=[
  ['a[href*="instagram.com"]','Click: Instagram'],
  ['a[href*="facebook.com"]','Click: Facebook'],
  ['a[href*="revolut.me"]','Click: Open Revolut'],
  ['a[download]','Click: Save bank QR'],
  ['[data-method="bank"]','Click: Bank tab'],
  ['a[href^="mailto:"]','Click: Email'],
  ['#watch','Click: Watch gameplay'],
  ['#shareLine','Click: Share line'],
  ['#copy','Click: Copy website link'],
  ['.secret','Click: He is coming'],
  ['[data-lang="en"]','Click: English'],
  ['.support','Click: Support (menu)']
 ];
 document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return;
  const link=e.target.closest('a[href]'),download=document.body.dataset.download;
  if(link&&download&&link.href===download)return track('Click: Download');
  const hit=clicks.find(([selector])=>e.target.closest(selector));
  if(hit)track(hit[1])
 },true);
})();
