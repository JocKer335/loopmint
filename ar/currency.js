'use strict';
const LMPrices = (() => {
  // Fixed settlement prices. Reference rates are only used for display.
  const plans = {"USD":[21,43,69,96,160,215],"EUR":[20,40,65,90,150,200]};
  // AED per unit, CBUAE 2026-12-23, https://centralbank.ae/forex-eibor/exchange-rates
  const aed = {"USD":3.6725,"EUR":3.917333,"SAR":0.97889,"KWD":11.842954,"AED":1};
  const markets = {KW:'KWD',AE:'AED',SA:'SAR'};
  const isLocal = c=>Object.values(markets).includes(c);
  const isPay = c=>Object.hasOwn(plans,c);
  const key='loopMintArabicCurrency';
  const params=new URLSearchParams(location.search);
  function read(k,session=false){try{return (session?sessionStorage:localStorage).getItem(k)}catch{return null}}
  function save(k,v,session=false){try{(session?sessionStorage:localStorage).setItem(k,v)}catch{}}
  const region=document.documentElement.lang.split('-')[1] || params.get('market') || read(key+'Market',true) || navigator.language.split('-').pop().toUpperCase();
  const country=Object.hasOwn(markets,region)?region:'SA';
  save(key+'Market',country,true);
  const requested=params.get('currency');
  const saved=read(key);
  const selected=isLocal(requested)?requested:saved;
  let explicit=isLocal(selected);
  let display=explicit?selected:markets[country];
  const choice=params.get('pay') || (isPay(requested)?requested:read(key+'Pay'));
  let payment=isPay(choice)?choice:'USD';
  const amount=(plan,count=1)=>Math.round(plans[payment][plan]*count*(count>1?85:100)/100);
  const format=value=>value+' '+payment;
  const local=value=>value+' '+display;
  const estimate=value=>local(Math.round(value*aed[payment]/aed[display]));
  function render(){
    if(explicit)save(key,display);
    save(key+'Pay',payment);
    document.querySelectorAll('[data-currency]').forEach(el=>el.value=display);
    document.querySelectorAll('[data-payment]').forEach(el=>el.value=payment);
    document.querySelectorAll('[data-cost]:not(.plan [data-cost])').forEach(el=>{
      const d=el.dataset;
      el.textContent=format(amount(+d.cost,Number(d.screens)||1)*(Number(d.repeat)||1));
    });
    if(location.protocol==='file:')document.querySelectorAll('a[href]').forEach(link=>{
      if(link.protocol!=='file:'||link.getAttribute('href').startsWith('#'))return;
      const url=new URL(link.href);
      if(!url.pathname.endsWith('.html'))return;
      url.searchParams.set(explicit?'currency':'market',explicit?display:country);
      url.searchParams.set('pay',payment);
      link.href=url.href;
    });
    document.dispatchEvent(new Event('lm-currency'));
  }
  document.querySelectorAll('[data-currency],[data-payment]').forEach(el=>el.addEventListener('change',()=>{
    if(el.hasAttribute('data-payment') && isPay(el.value))payment=el.value;
    if(el.hasAttribute('data-currency') && isLocal(el.value)){display=el.value;explicit=true}
    render();
    if(requested || params.has('pay') || location.protocol==='file:'){
      try {
        const u=new URL(location.href);
        if(explicit)u.searchParams.set('currency',display);
        u.searchParams.set('pay',payment);
        history.replaceState(null,'',u.href);
      }catch{}
    }
  }));
  render();
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    const d=read(key), p=read(key+'Pay');
    if(isLocal(d)){display=d;explicit=true}
    if(isPay(p))payment=p;
    render();
  });
  return {amount,format,local,estimate,get code(){return display},get payment(){return payment}};
})();
