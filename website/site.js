const $ = selector => document.querySelector(selector);
const nav = $('#links');
function menu(open) {
  nav.classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});
const colors=['#dff3eb','#ffdfcd','#e6e5ff'];
let selected=0;
const buttons = [...document.querySelectorAll('#selectors button')];
document.querySelectorAll('.arrows button').forEach((control,i)=>{
  control.onclick=()=>buttons[(selected+(i?1:2))%3].click();
});
const theme=$('#theme');
function changeTheme(night){
  document.body.classList.toggle('night',night);
  theme.setAttribute('aria-pressed',String(night));
  $('.stage .phone img').src=night?'assets/dark-live.png':'assets/02-hari-ini.png';
  $('.stage .phone img').alt=night?'Hari Ini dalam tema gelap':'Hari Ini dalam tema terang';
}
try{changeTheme(localStorage.getItem('site-night')==='true')}catch{}
theme.onclick=()=>{
  const night=!document.body.classList.contains('night');
  changeTheme(night);
  try{localStorage.setItem('site-night',String(night))}catch{}
};
const links=[...nav.querySelectorAll('a')];
function activeSection(){
  const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.35).pop();
  links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',activeSection,{passive:true});
activeSection();
document.querySelectorAll('#selectors button').forEach((button,i)=>{
  button.onclick=()=>{
    $('#selectors [aria-pressed=true]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    $('#screen').src='assets/'+button.dataset.img+'.png';
    $('#screen').alt=button.lastChild.textContent;
    selected=i;
    $('.demo').style.backgroundColor=colors[i];
    document.querySelectorAll('article').forEach((a,n)=>a.hidden=i!==n);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('#screen').animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320});
    }
  };
});
const dialog=$('dialog'), video=$('video');
$('#watch').onclick=()=>{dialog.showModal();video.play().catch(()=>{})};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{video.pause();video.currentTime=0};
