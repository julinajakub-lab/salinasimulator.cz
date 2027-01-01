/* Newsletter sign-up. The address goes straight to Brevo, which sends the confirmation e-mail.
   Without JavaScript the form still works: the browser posts it and Brevo redirects to /odber/skoro/. */
(()=>{
 const texts={
  sending:['Odesílám…','Sending…'],
  invalid:['Tahle adresa nevypadá správně. Koukni na ni ještě jednou.','That address doesn’t look right. Please check it.'],
  failed:['Nepovedlo se to odeslat. Zkus to prosím za chvilku znovu.','That didn’t go through. Please try again in a moment.'],
  sent:['Ještě jeden krok: poslal jsem ti e-mail, klikni v něm na tlačítko. Když do pár minut nedorazí, koukni do spamu nebo do hromadné pošty.','One more step: I’ve sent you an e-mail, click the button in it. If it isn’t there in a few minutes, check your spam or promotions folder.']
 };
 for(const form of document.querySelectorAll('.odberForm')){
  const input=form.querySelector('[name=EMAIL]'),button=form.querySelector('[type=submit]'),status=form.querySelector('.odberStatus');
  // Both languages stay on the element, so the CZ/EN switch translates a message that is already showing.
  const say=(key,bad)=>{
   const [cs,en]=texts[key];
   status.dataset.cs=cs;status.dataset.en=en;
   status.textContent=document.documentElement.lang==='en'?en:cs;
   status.classList.toggle('bad',!!bad);
  };
  const invalid=()=>{input.setAttribute('aria-invalid','true');say('invalid',true);input.focus()};
  form.noValidate=true;
  input.addEventListener('input',()=>input.removeAttribute('aria-invalid'));
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   input.value=input.value.trim();
   if(!input.value||!input.checkValidity())return invalid();
   if(!/^https:\/\//.test(form.getAttribute('action')||''))return say('failed',true);
   button.disabled=true;say('sending');
   try{
    const url=new URL(form.action);url.searchParams.set('isAjax','1');
    const reply=await fetch(url,{method:'POST',body:new FormData(form)});
    const result=await reply.json().catch(()=>({}));
    if(reply.ok&&result.success){form.classList.add('sent');say('sent');return}
    if(result.errors&&result.errors.EMAIL)invalid();else say('failed',true);
   }catch{say('failed',true)}
   finally{button.disabled=false}
  });
 }
})();
