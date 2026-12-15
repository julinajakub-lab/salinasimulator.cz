/* Visitor stats for the Christmas story page (Umami, no cookies, no personal data).
   Umami counts the page visit itself. This adds: read halfway, read to the end,
   scrolled to the very bottom, time on the story, the T3 video, and the two buttons. */
(()=>{
 const sent=new Set();
 const track=name=>{if(sent.has(name))return;sent.add(name);try{window.umami&&window.umami.track(name)}catch{}};

 // How far people read
 if('IntersectionObserver' in window){
  const marks=[['figure','Story: read halfway'],['.signature','Story: read to the end']];
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){track(e.target.dataset.storyMark);io.unobserve(e.target)}
  }),{threshold:0.6});
  marks.forEach(([sel,name])=>{const el=document.querySelector(sel);if(el){el.dataset.storyMark=name;io.observe(el)}});
 }
 addEventListener('scroll',()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  if(max>0&&scrollY>=max-4)track('Story: scrolled to the bottom');
 },{passive:true});

 // Time on the story, only while the tab is visible
 const times=[[30,'Story: stayed 30 s'],[60,'Story: stayed 1 min'],[120,'Story: stayed 2 min']];
 let s=0;
 const clock=setInterval(()=>{
  if(document.visibilityState!=='visible')return;
  s++;
  if(s===times[0][0]){track(times.shift()[1]);if(!times.length)clearInterval(clock)}
 },1000);

 // T3 video and buttons
 document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement)track('Story: played the T3 video')},true);
 document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return;
  const a=e.target.closest('a[href]');if(!a)return;
  const href=a.getAttribute('href');
  if(href==='/#linky')track('Story: explore routes');
  else if(href==='/')track('Story: back to the game');
 },true);
})();
