'use strict';
const $ = s=>document.querySelector(s);
const $$ = s=>Array.from(document.querySelectorAll(s));
function theme(name){
  const day = name==='day';
  document.documentElement.dataset.theme=day?'day':'night';
  $('#theme').setAttribute('aria-label',day?'الوضع الليلي':'الوضع النهاري');
}
try {theme(localStorage.getItem('loopMintArabicTheme'))}catch{}
$('#theme').onclick=()=>{
  theme(document.documentElement.dataset.theme==='day'?'night':'day');
  try{localStorage.setItem('loopMintArabicTheme',document.documentElement.dataset.theme)}catch{}
};
function menu(open){
  $('#burger').setAttribute('aria-expanded', String(open));
  $('#menu').classList.toggle('open',open);
}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
if($('#find')){
  const fold = s=>s.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[ىئ]/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\d]/gu,'');
  const cards=$$('.story');
  let category='all';
  const terms=cards.map(c=>fold(c.textContent+c.dataset.keywords));
  function filter(){
    const words=$('#find').value.trim().split(/\s+/).map(fold).filter(Boolean);
    let count=0;
    cards.forEach((c,i)=>{
      c.hidden=!(category==='all'||category===c.dataset.cat)||!words.every(w=>terms[i].includes(w));
      if(!c.hidden)count++;
    });
    $('#count').textContent=count+' من '+cards.length;
    $('#empty').hidden=count>0;
    $$('.cats button').forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.cat)));
  }
  $('.cats').hidden=false;
  $('.lookup').hidden=false;
  $('#find').oninput=filter;
  $$('.cats button').forEach(b=>b.onclick=()=>{category=b.dataset.cat;filter()});
  $('#clear').onclick=()=>{$('#find').value='';category='all';filter();$('#find').focus()};
  filter();
}
if($('#compare')){
  function compare(){
    const nums=$$('#compare input');

    if(nums.some(n=>!n.value||!n.validity.valid)){$('#difference').textContent='أدخل المبالغ الثلاثة بالعملة نفسها.';return}
    const [bundle,net,fees]=nums.map(n=>Number(n.value));
    const delta=12*bundle-(12*net+fees);
    $('#difference').textContent=delta===0?'التكلفة السنوية متساوية.':(delta>0?'التوفير عند الفصل خلال سنة':'التكلفة الإضافية عند الفصل خلال سنة')+' — '+LMPrices.local(Math.abs(delta));
  }
  $('#compare').oninput=compare;
  document.addEventListener('lm-currency',()=>{$$('#compare input').forEach(n=>n.value='');compare()});
}
if($('#sample')){
  $('#move').onclick=()=>$('#sample').prepend($('#sample').lastElementChild);
  $('#download').onclick=()=>{
    const lines=['#EXTM3U'];
    $$('#sample input').forEach(n=>{lines.push('#EXTINF:-1,'+(n.value.trim()||n.defaultValue),'https://example.invalid/'+n.dataset.demo+'.ts')});
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));a.download='loopmint-example.m3u';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
}