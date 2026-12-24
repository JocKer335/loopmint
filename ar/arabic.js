'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
function useTheme(theme) {
  root.dataset.theme = theme === 'day' ? 'day' : 'night';
  $('#theme').setAttribute('aria-label', root.dataset.theme === 'day' ? 'الوضع الليلي' : 'الوضع النهاري');
}
try { useTheme(localStorage.getItem('loopMintArabicTheme')); } catch {}
$('#theme').onclick = () => {
  useTheme(root.dataset.theme === 'day' ? 'night' : 'day');
  try { localStorage.setItem('loopMintArabicTheme', root.dataset.theme); } catch {}
};
function menu(open) {
  $('#burger').setAttribute('aria-expanded', String(open));
  $('#menu').classList.toggle('open', open);
}
$('#burger').onclick = () => menu(!$('#menu').classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('#burger')) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#menu').classList.contains('open')) {
    menu(false); $('#burger').focus();
  }
});
const header = $('header');
let lastY = 0;
function positionBar() {
  const y = Math.max(0, scrollY);
  header.classList.toggle('pinned', y > 20);
  if (Math.abs(y - lastY) > 6 || y <= 20) {
    header.classList.toggle('away', y > 160 && y > lastY && !$('#menu').classList.contains('open'));
    lastY = y;
  }
}
addEventListener('scroll', positionBar, {passive:true});
positionBar();
const scenes = [
  ['detail-audio.jpg','مباريات مباشرة','مشاهد يتابع مباراة على التلفزيون بسماعات الرأس'],
  ['loopmint-iptv-movie-tv.png','أفلام ومسلسلات','سهرة سينمائية في غرفة المعيشة'],
  ['detail-family.jpg','مشاهدة عائلية','عائلة تشاهد برنامجًا للأطفال']
];
let scene = 0;
function changeScene(step) {
  scene = (scene + step + scenes.length) % scenes.length;
  const [src,title,alt] = scenes[scene];
  const img = $('.scene img');
  img.src=src; img.alt=alt;
  $('#caption').textContent=title;
  all('.dots i').forEach((dot,i)=>dot.classList.toggle('active',i===scene));
}
$('#next').onclick=()=>changeScene(1);
$('#prev').onclick=()=>changeScene(-1);
const tiles = all('.tile');
tiles.forEach(tile=>tile.onclick=()=>{
  const open = tile.getAttribute('aria-expanded') !== 'true';
  tiles.forEach(t=>t.setAttribute('aria-expanded',String(open && t===tile)));
  $('#details p').textContent=tile.dataset.info;
  $('#details').hidden=!open;
  if(open) $('#details').scrollIntoView({block:'nearest'});
});
const devices = all('.devices button');
const instructions = [
  $('#instruction').textContent,
  'من إعدادات Fire TV افتح «حول» لمعرفة طراز جهازك، ثم ابحث في متجر التطبيقات عن المشغّل المناسب.',
  'حدّد نظام جهازك، Android أو iOS، وتحقّق من توفر التطبيق في متجر جهازك.',
  'حدّد نظام الكمبيوتر واسم المتصفح أو مشغّل الوسائط الذي تستعمله.'
];
function selectDevice(i) {
  devices.forEach((d,j)=>d.setAttribute('aria-pressed',String(j===i)));
  $('#instruction').textContent=instructions[i];
}
devices.forEach((d,i)=>d.onclick=()=>{selectDevice(i); $('#device').selectedIndex=i;});
$('#device').onchange=()=>{ if($('#device').selectedIndex<devices.length)selectDevice($('#device').selectedIndex); };

const plan=$('#plan');
let screens=1;
const planTerms = ['1 Month', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years'];
function price() {
  return LMPrices.format(LMPrices.amount(plan.selectedIndex,screens));
}
const planScreens=$('#planScreens');
const planCards=all('.plan[data-months]');
planScreens.onchange=()=>{
  screens=Number(planScreens.value);
  summary();
};
function refreshCards(){
  planScreens.value=String(screens);
  const count=planScreens.selectedOptions[0].textContent;
  const monthly=LMPrices.amount(0,screens);
  planCards.forEach((card,i)=>{
    const value=LMPrices.amount(i,screens);
    card.querySelector('[data-cost]').textContent=LMPrices.format(value);
    card.querySelector('[data-estimate]').textContent=LMPrices.estimate(value);
    card.querySelector('[data-included]').textContent=count+(screens>1?' · بعد خصم 15٪':' · للمدة كاملة');
    const saving=card.querySelector('[data-saving]');
    const months=Number(card.dataset.months);
    const baseline=months>12 ? LMPrices.amount(3,screens)*(months/12) : monthly*months;
    if(saving)saving.textContent=LMPrices.format(baseline-value);
    const option=plan.options[i];
    option.textContent=option.dataset.label+' — ⁦'+LMPrices.format(value)+'⁩';
  });
}
document.addEventListener('lm-currency',summary);
function summary() {
  refreshCards();
  $('#screens').textContent=screens;
  $('#less').disabled=screens<=1;
  $('#more').disabled=screens>=5;
  $('#discount').textContent=screens>1?'الإجمالي بعد خصم 15٪ والتقريب لأقرب وحدة':'الإجمالي لشاشة واحدة';
  $('#total').textContent=price();
  $('#localTotal').textContent=LMPrices.estimate(LMPrices.amount(plan.selectedIndex,screens));
  $('#submitPrice').textContent=price();
}
$('#less').onclick=()=>{screens=Math.max(1,screens-1);summary();};
$('#more').onclick=()=>{screens=Math.min(5,screens+1);summary();};
plan.onchange=summary;
const priceTag=document.createElement('bdi');
priceTag.id='submitPrice';
const orderSubmit=$('#request [type=submit]');
orderSubmit.append(priceTag);
summary();
const countries = [['الإمارات','971'],['السعودية','966'],['قطر','974'],['الكويت','965'],['عُمان','968'],['البحرين','973'],['مصر','20'],['المغرب','212'],['الجزائر','213'],['تونس','216'],['الأردن','962'],['العراق','964'],['لبنان','961'],['سوريا','963'],['فلسطين','970'],['اليمن','967'],['ليبيا','218'],['السودان','249'],['موريتانيا','222'],['الصومال','252'],['جيبوتي','253'],['جزر القمر','269']];
const digits = s => s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
for(const form of all('dialog form')) {
  const {first,phone,country}=form.elements;
  countries.forEach(([name,code])=>country.add(new Option(name+' \u2066+'+code+'\u2069',code)));
  function defaultCountry(){
    if(!country.dataset.chosen && !phone.value)country.value=LMPrices.code==='KWD'?'965':LMPrices.code==='AED'?'971':'966';
    phone.placeholder=country.value==='965'?'5000 0000':'50 000 0000';
  }
  defaultCountry();
  document.addEventListener('lm-currency',defaultCountry);
  country.addEventListener('change',()=>{country.dataset.chosen='1';defaultCountry()});
  form.addEventListener('input',()=>{first.setCustomValidity('');phone.setCustomValidity('');});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const isTrial=form.id==='trialForm';
    const name=first.value.trim();
    if(!name) {first.setCustomValidity('اكتب اسمك الأول.'); first.reportValidity();return;}
    const code=country.value;
    const number=digits(phone.value).replace(/[\s().-]/g,'').replace(/^00/,'+');
    let local=number.startsWith('+'+code)?number.slice(code.length+1):number;
    local=local.replace(/^0/,'');
    if(!/^[1-9][0-9]{6,11}$/.test(local) || code.length+local.length>15) {
      phone.setCustomValidity('تحقق من رمز الدولة وأدخل رقم واتساب صحيحًا.');phone.reportValidity();return;
    }
    const lines=['مرحبًا Loop Mint TV',isTrial?'أرغب في تجربة مجانية لمدة 24 ساعة.':'أرغب في تأكيد تفاصيل الاشتراك.',
      'الاسم: '+(name+' '+(form.elements.last?.value.trim()||'')).trim(),
      'الدولة: '+countries[country.selectedIndex][0], 'واتساب: +'+code+local];
    if(isTrial) lines.push('الجهاز: '+$('#device').value);
    else lines.push('الباقة: '+plan.selectedOptions[0].dataset.plan+' ('+LMPrices.format(LMPrices.amount(plan.selectedIndex))+')',
      'عدد الشاشات: '+screens, 'الخصم: '+(screens>1?'15%':'لا يوجد'),
      'عملة الدفع: '+LMPrices.payment, 'المبلغ المطلوب: '+price(), 'وسيلة الدفع المفضلة: '+form.elements.payment.value,
      'أولوية الإعداد اليوم: '+(form.elements.priority.checked?'نعم':'لا'));
    window.trackLoopMintWhatsAppContact?.(
      'sales', isTrial ? 'trial' : 'checkout',
      isTrial ? undefined : planTerms[plan.selectedIndex],
      isTrial ? undefined : LMPrices.payment
    );
    window.open('https://wa.me/212704884555?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer');
  });
}
function showForm(selector, trigger) {
  if(trigger?.dataset.plan!==undefined) {plan.selectedIndex=Number(trigger.dataset.plan);summary();}
  const dialog=$(selector);
  if (dialog.open) return;
  dialog.showModal();
  if (selector === '#trial') {
    window.trackLoopMintAnalytics?.('trial_open');
  } else {
    window.trackLoopMintAnalytics?.('checkout_open', planTerms[plan.selectedIndex], LMPrices.payment);
  }
  dialog.scrollTop=0;
}
all('a[href="#trial"],a[href="#request"]').forEach(a=>a.onclick=e=>{
  e.preventDefault();showForm(a.hash,a);
});
all('dialog').forEach(d=>{
  d.querySelector('.dismiss').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close();};
  d.onclose=()=>{if(location.hash==='#'+d.id)history.replaceState(null,'',location.pathname+location.search);};
});
function deepLink() {
  if(['#trial','#request'].includes(location.hash))showForm(location.hash);
  if(location.hash==='#sports')$('#sports').click();
}
addEventListener('hashchange',deepLink);
deepLink();