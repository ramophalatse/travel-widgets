/* Read-only Notion projection. No private data or service credentials in this file. */
(function () {
  'use strict';
  const API = 'https://cwnlofcrstwxoemzyazm.supabase.co';
  const KEY = 'sb_publishable_YR2yvumMz2KJdYWv8-YmWw_twduUCXn';
  const SESSION = 'trip-spend-session-v1';
  const REMEMBERED_SESSION = 'trip-spend-remembered-session-v1';
  const PALETTE=['#059669','#3b82f6','#a78bfa','#f59e0b','#f472b6','#14b8a6','#64748b','#d97706'];
  const LEGS = [
    {id:'outbound',name:'Outbound / transit',start:'2026-12-21',end:'2026-12-21'},
    {id:'nyc1',name:'New York I',start:'2026-12-22',end:'2026-12-24'},
    {id:'miami',name:'Miami',start:'2026-12-25',end:'2027-01-02'},
    {id:'cruise',name:'Norwegian Aqua',start:'2027-01-03',end:'2027-01-09'},
    {id:'nyc2',name:'New York II',start:'2027-01-10',end:'2027-01-13'},
    {id:'return',name:'Return / transit',start:'2027-01-14',end:'2027-01-15'}
  ];
  const n=x=>Number.isFinite(x)?x:0;
  const round=x=>Math.round((x+Number.EPSILON)*100)/100;
  const sum=(a,f=x=>x)=>round(a.reduce((t,x)=>t+n(f(x)),0));
  const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n(x));
  const rand=x=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'}).format(n(x));
  const fmt=x=>Number.isFinite(x)?money(x):'—';
  const randHeadline=x=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:0,minimumFractionDigits:0}).format(x);
  const zarSup=(usd,rate)=>Number.isFinite(usd)&&Number.isFinite(rate)&&rate>0?'<sup class="sp-zar" title="Indicative rand equivalent at the blended Global USD buy rate">≈'+esc(randHeadline(usd*rate))+'</sup>':'';
  const dual=(usd,rate)=>esc(fmt(usd))+zarSup(usd,rate);
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dates=(a,b)=>{let out=[],t=Date.parse(a+'T00:00:00Z'),last=Date.parse(b+'T00:00:00Z');for(;t<=last;t+=86400000)out.push(new Date(t).toISOString().slice(0,10));return out};
  const isBudgetDay=d=>(d>='2026-12-22'&&d<='2027-01-02')||(d>='2027-01-11'&&d<='2027-01-13');
  const dayET=iso=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));
  const dateLabel=d=>d?new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric'}).format(new Date(d+'T00:00:00Z')):'Undated';
  const isSpend=(r,pending=true)=>r.state==='Settled'||r.state==='Refund'||(pending&&r.state==='Pending');
  const amount=r=>r.state==='Refund'?-n(r.usd):n(r.usd);
  const movement=r=>['Transfer in','Refund'].includes(r.state)?-n(r.usd):['Transfer out','Settled','Pending'].includes(r.state)?n(r.usd):0;
  const legFor=d=>LEGS.find(l=>d&&d>=l.start&&d<=l.end)?.id??'undated';
  const merchantName=r=>{
    const m=r.merchant||'Unknown';
    if (/nike/i.test(m))return 'Nike';
    if (/tory burch/i.test(m))return 'Tory Burch';
    if (/michael kors/i.test(m))return 'Michael Kors';
    if (/adidas/i.test(m))return 'Adidas';
    if (/pandora/i.test(m))return 'Pandora';
    if (/north face|tnf/i.test(m))return 'The North Face';
    if (/amazon/i.test(m))return 'Amazon';
    if (/rubyzaar/i.test(m))return 'Rubyzaar';
    if (/mta.*nyct/i.test(m))return 'NYC subway';
    if (/publix/i.test(m))return 'Publix';
    if (/timeout|time.?out/i.test(m))return 'Time Out Market';
    if (/walgreens/i.test(m))return 'Walgreens';
    if (/cao bakery/i.test(m))return 'CAO Bakery';
    if (/uber/i.test(m))return 'Uber';
    if (/udon/i.test(m))return 'UDON';
    if (/plaza premium/i.test(m))return 'Plaza Premium Lounge';
    if (/dippin/i.test(m))return "Dippin’ Dots";
    if (/totalwine/i.test(m))return 'Total Wine';
    return m.replace(/\s+#?\d{3,}.*$/,'').replace(/\s+·\s+(Ramo|Fez)$/i,'');
  };
  function subtype(r){
    const m=r.merchant||'';
    if(/totalwine|total wine/i.test(m))return 'Drinks & provisions';
    if(/publix|walmart|wal-mart|grocery|hudson square natura/i.test(m))return 'Groceries & essentials';
    if(/walgreens|cvs|duane reade|boots|pharm/i.test(m))return 'Pharmacy & wellbeing';
    if(/cao bakery|starbucks|dippin|bottled water|coffee/i.test(m))return 'Coffee, treats & snacks';
    if(/plaza premium|lounge/i.test(m))return 'Airport lounges';
    if(/tello|e.?sim|data plan/i.test(m))return 'Connectivity';
    if(/mta.*nyct/i.test(m))return 'Public transport';
    if(/uber|lyft|taxi/i.test(m))return 'Rideshare & taxi';
    if(/supercharg|tesla charg|parking|toll/i.test(m))return 'Driving & parking';
    if(r.category==='Food')return 'Dining & takeout';
    if(r.category==='Fees')return 'Bank & ATM fees';
    if(r.category==='Transport')return 'Other transport';
    if(r.category==='Experiences')return 'Experiences';
    if(r.category==='Tips')return 'Gratuities';
    if(r.category==='Shopping')return 'Shopping';
    return 'Other / needs detail';
  }
  function group(rows,key){
    const m=new Map();
    for(const r of rows){const k=key(r),v=m.get(k)||{name:k,amount:0,count:0};v.amount+=amount(r);v.count++;m.set(k,v)}
    return [...m.values()].map(v=>({...v,amount:round(v.amount)})).sort((a,b)=>b.amount-a.amount);
  }
  function analyse(s,pending=true){
    const all=s.transactions||[],spends=all.filter(r=>isSpend(r,pending)),daily=spends.filter(r=>r.allowance==='Daily & misc');
    const today=dayET(s.asOf),limit=s.allowances||[],dailyLimit=limit.find(a=>a.name==='Daily & misc')?.limit??0;
    const budgetDays=dates('2026-12-21','2027-01-15').filter(isBudgetDay),perDay=dailyLimit/budgetDays.length;
    const dayRows=dates('2026-12-21','2027-01-15').map(date=>({date,leg:legFor(date),actual:sum(daily.filter(r=>r.date===date),amount),plan:isBudgetDay(date)?perDay:0,elapsed:date<today,partial:date===today}));
    const legs=LEGS.map(l=>{const ds=dayRows.filter(d=>d.leg===l.id),done=ds.filter(d=>d.elapsed),seen=ds.filter(d=>d.elapsed||d.partial);return {...l,days:ds.length,elapsed:done.length,actual:sum(seen,d=>d.actual),completedActual:sum(done,d=>d.actual),plannedElapsed:sum(done,d=>d.plan),plan:sum(ds,d=>d.plan),avg:done.length?sum(done,d=>d.actual)/done.length:null,avgPlan:done.length?sum(done,d=>d.plan)/done.length:null}});
    const complete=dayRows.filter(d=>d.elapsed),datedTotal=sum(complete,d=>d.actual);
    const allowances=limit.map(a=>{let rs=spends.filter(r=>r.allowance===a.name),used=sum(rs,amount);return {...a,rows:rs,used,left:round(n(a.limit)-used),retailers:group(rs,merchantName)}});
    const budgetTotal=sum(allowances,a=>a.limit),usedTotal=sum(allowances,a=>a.used);
    const unallocated=sum(spends.filter(r=>r.allowance==='To allocate'||!r.allowance),amount);
    const leftTotal=round(budgetTotal-usedTotal-unallocated);
    const funds=(s.funding||[]).filter(f=>n(f.usd)>0),known=funds.filter(f=>n(f.zar)>0),fundUSD=sum(funds,f=>f.usd),knownUSD=sum(known,f=>f.usd),fundZAR=sum(known,f=>f.zar);
    const fx=knownUSD?fundZAR/knownUSD:null,fxComplete=funds.length>0&&funds.length===known.length;
    const accountValue=name=>{const a=(s.accounts||[]).find(a=>a.name===name);return a?round(n(a.opening)-sum(all.filter(r=>r.account===name),movement)):null};
    const bank=accountValue('FNB Global'),cash=accountValue('USD cash'),available=round(n(bank)+n(cash));
    const actualDaily=sum(daily,amount),dailyLeft=round(dailyLimit-actualDaily),remainingBudgetDays=budgetDays.filter(d=>d>=today).length;
    const knownDays=dayRows.filter(d=>d.elapsed&&isBudgetDay(d.date)),landActual=sum(knownDays,d=>d.actual),landPlan=sum(knownDays,d=>d.plan);
    return {s,today,all,spends,daily,perDay,dailyLimit,dayRows,legs,datedTotal,completedDays:complete.length,completedPlan:sum(complete,d=>d.plan),actualDaily,dailyLeft,landActual,landPlan,undated:sum(daily.filter(r=>!r.date),amount),todayActual:sum(daily.filter(r=>r.date===today),amount),allowances,budgetTotal,usedTotal,unallocated,leftTotal,bank,cash,available,gap:Math.max(0,round(leftTotal-available)),remainingBudgetDays,remainingDailyRate:remainingBudgetDays?dailyLeft/remainingBudgetDays:null,funds,knownUSD,fundUSD,fundZAR,fx,fxComplete,pendingTotal:sum(all.filter(r=>r.state==='Pending'),amount),prebudgeted:sum(spends.filter(r=>r.allowance==='Pre-budgeted'),amount)};
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={analyse,group,subtype,merchantName,isBudgetDay,amount};return}
  let root=document.getElementById('trip-spend-root');if(!root)return;
  let lastBalanceText=null;
  let snapshot=null,session=null,showPending=true,selectedLeg='all',selectedDay='',loadError='',authBusy=false;
  // Retain the refresh/access tokens only after the owner chooses to remember
  // this browser. Never persist passwords, financial snapshots or user metadata.
  let rememberDevice=false, sessionEpoch=0;
  const readStored=(storage,key)=>{try{const value=JSON.parse(storage.getItem(key)||'null');return value?.access_token&&value?.refresh_token?value:null}catch{return null}};
  const readSession=()=>{
    let saved=null,transient=null;
    try{saved=readStored(localStorage,REMEMBERED_SESSION)}catch{}
    if(saved){rememberDevice=true;return saved}
    try{transient=readStored(sessionStorage,SESSION)}catch{}
    rememberDevice=false;return transient;
  };
  const writeSession=(data,remember=rememberDevice)=>{
    if(!data){
      session=null;rememberDevice=false;sessionEpoch++;
      try{localStorage.removeItem(REMEMBERED_SESSION)}catch{}
      try{sessionStorage.removeItem(SESSION)}catch{}
      return;
    }
    session={access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_at||(Date.now()/1000+Number(data.expires_in||3600))};
    rememberDevice=Boolean(remember);
    if(rememberDevice){
      try{localStorage.setItem(REMEMBERED_SESSION,JSON.stringify(session));try{sessionStorage.removeItem(SESSION)}catch{};return}catch{rememberDevice=false}
    }
    try{localStorage.removeItem(REMEMBERED_SESSION)}catch{}
    try{sessionStorage.setItem(SESSION,JSON.stringify(session))}catch{}
  };
  async function request(path,options={}){
    const response=await fetch(API+path,{...options,cache:'no-store',headers:{apikey:KEY,'Content-Type':'application/json',...(options.headers||{})}});
    const data=await response.json().catch(()=>null);
    if(!response.ok){const err=new Error(data?.msg||data?.message||data?.error_description||'Request failed ('+response.status+')');err.status=response.status;throw err}
    return data;
  }
  async function ensureSession(){
    if(!session)session=readSession();
    if(!session?.access_token)throw new Error('Sign in to see private spending.');
    if(session.expires_at && session.expires_at<=Date.now()/1000+45){
      const epoch=sessionEpoch;
      if(!session.refresh_token)throw new Error('Session expired.');
      try {
        const a=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})});if(epoch!==sessionEpoch)throw new Error('Dashboard locked.');writeSession(a);
      } catch(e) {
        if([400,401,403].includes(e.status)){writeSession(null);snapshot=null;throw new Error('Your saved sign-in expired. Sign in again.')}
        throw e;
      }
    }
    return session.access_token;
  }
  const reduceMotion=()=>Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  async function load(){
    if(authBusy)return;authBusy=true;loadError='';const epoch=sessionEpoch;
    const previousSnapshot=snapshot,refreshButton=root.querySelector('[data-sp-refresh]');
    if(refreshButton){refreshButton.disabled=true;refreshButton.setAttribute('aria-busy','true')}
    try {
      const token=await ensureSession();if(epoch!==sessionEpoch)return;
      const data=await request('/rest/v1/trip_spend_projection?select=snapshot,updated_at&trip_key=eq.us-trip-2026&limit=1',{headers:{Authorization:'Bearer '+token}});
      if(epoch!==sessionEpoch)return;
      if(!Array.isArray(data)||!data[0]?.snapshot)throw new Error('No private trip data is available for this account.');
      snapshot=data[0].snapshot;
      if(snapshot.version!==1||!Array.isArray(snapshot.transactions))throw new Error('Unsupported dashboard data. Ask Dot to refresh it.');
      render(previousSnapshot?(previousSnapshot.asOf!==snapshot.asOf?'charts':''):'intro');
    }catch(e){if(epoch!==sessionEpoch&&session===null&&e.message==='Dashboard locked.')return;loadError=e.message;if(e.status===401||e.status===403){writeSession(null);snapshot=null}if(snapshot)render();else auth(loadError)}finally{authBusy=false;if(refreshButton?.isConnected){refreshButton.disabled=false;refreshButton.removeAttribute('aria-busy')}}
  }
  function auth(msg=''){
    lastBalanceText=null;
    root.innerHTML='<div class="sp-head"><div><p class="sp-kicker">Private · Notion powered</p><h1>Spend</h1><p class="sp-sub">A clearer picture of the trip, without sharing your financial records publicly.</p></div></div><div class="sp-card sp-auth"><h2>Unlock your dashboard</h2><p class="sp-sub">Sign in using your existing That Sorted Life account. This is a separate, read-only view of your Notion trip ledger.</p><form id="sp-signin"><label>Email<input class="sp-field" name="email" type="email" autocomplete="username" required></label><label>Password<input class="sp-field" name="password" type="password" autocomplete="current-password" required></label><label class="sp-remember"><input name="remember" type="checkbox" checked> Stay signed in on this device</label><button class="sp-btn primary" type="submit">Sign in securely</button></form><p class="sp-help">Use this on your own device. Your sign-in can be remembered; your password and financial records are not saved here. Lock forgets the saved sign-in. Uncheck on a shared device.</p><p id="sp-auth-status" role="status" aria-live="polite">'+esc(msg)+'</p></div>';
    root.querySelector('#sp-signin').addEventListener('submit',async event=>{
      event.preventDefault();if(authBusy)return;authBusy=true;
      const f=event.currentTarget,status=root.querySelector('#sp-auth-status'),button=f.querySelector('button');
      button.disabled=true;status.textContent='Signing in…';
      try{const data=new FormData(f);const a=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:String(data.get('email')).trim(),password:String(data.get('password'))})});writeSession(a,data.get('remember')==='on');f.reset();authBusy=false;await load()}catch(e){writeSession(null);status.textContent=e.message;button.disabled=false;authBusy=false}
    });
  }
  const label=(text,value,detail='',cls='',usd=null,rate=null)=>'<div class="sp-card quarter"><div class="sp-label">'+esc(text)+'</div><div class="sp-value '+cls+'">'+esc(value)+zarSup(usd,rate)+'</div><p class="sp-help">'+esc(detail)+'</p></div>';
  const CURRENCY_KEY='trip-spend-card-currency-v1';
  const CURRENCY_CARDS=['leg','types','merchants','ledger'];
  let currencyPrefs={};
  try{const stored=JSON.parse(localStorage.getItem(CURRENCY_KEY)||'{}');for(const key of CURRENCY_CARDS)if(stored?.[key]==='ZAR')currencyPrefs[key]='ZAR'}catch{}
  const validRate=rate=>Number.isFinite(rate)&&rate>0;
  const cardCurrency=(key,rate)=>currencyPrefs[key]==='ZAR'&&validRate(rate)?'ZAR':'USD';
  const currencyText=(usd,currency,rate)=>!Number.isFinite(usd)?'—':currency==='ZAR'?(validRate(rate)?rand(usd*rate):'—'):money(usd);
  const currencyValue=(usd,key,rate)=>'<span class="sp-currency-value" data-sp-usd="'+(Number.isFinite(usd)?usd:'')+'">'+esc(currencyText(usd,cardCurrency(key,rate),rate))+'</span>';
  function currencyToggle(title,key,rate,complete){
    const zar=cardCurrency(key,rate)==='ZAR';
    return '<div class="sp-currency-control"><button type="button" class="sp-currency-switch" role="switch" aria-label="Show '+esc(title)+' in ZAR" aria-checked="'+zar+'" data-sp-currency="'+esc(key)+'" '+(!validRate(rate)?'disabled title="Add a verified USD funding rate to enable ZAR"':'title="Switch between USD and indicative ZAR"')+'><span>USD</span><span>ZAR</span></button><span class="sp-currency-note" '+(zar?'':'hidden')+'>≈ '+(complete?'Blended':'Partial blended')+' rate</span></div>';
  }
  const card=(title,body,cls='',key='',rate=null,complete=false)=>'<div class="sp-card '+cls+'"'+(key?' data-sp-currency-card="'+esc(key)+'"':'')+'>'+(key?'<div class="sp-card-heading"><h2>'+esc(title)+'</h2>'+currencyToggle(title,key,rate,complete)+'</div>':'<h2>'+esc(title)+'</h2>')+body+'</div>';
  function changeCardCurrency(button,rate){
    const key=button.dataset.spCurrency;
    if(!CURRENCY_CARDS.includes(key)||!validRate(rate))return;
    const next=cardCurrency(key,rate)==='USD'?'ZAR':'USD';
    currencyPrefs[key]=next;
    try{localStorage.setItem(CURRENCY_KEY,JSON.stringify(currencyPrefs))}catch{}
    button.setAttribute('aria-checked',String(next==='ZAR'));
    const section=button.closest('[data-sp-currency-card]');
    if(!section)return;
    section.querySelectorAll('.sp-currency-value').forEach(el=>{
      const value=el.dataset.spUsd===''?null:Number(el.dataset.spUsd),updated=currencyText(value,next,rate);
      if(el.textContent===updated)return;
      el.textContent=updated;
      if(!reduceMotion()&&typeof el.animate==='function'){
        el.getAnimations?.().forEach(animation=>animation.cancel());
        el.animate([{opacity:.55,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'cubic-bezier(.2,.72,.24,1)'});
      }
    });
    section.querySelectorAll('[data-sp-currency-heading]').forEach(el=>el.textContent=next);
    const note=section.querySelector('.sp-currency-note');if(note)note.hidden=next!=='ZAR';
  }
  const heading=(title,caption='')=>'<div class="sp-section-head"><div><h2>'+esc(title)+'</h2>'+(caption?'<p class="sp-help">'+esc(caption)+'</p>':'')+'</div></div>';
  const legend=(items)=>'<div class="sp-legend">'+items.map(([name,color])=>'<span><i class="sp-dot" style="background:'+color+'"></i>'+esc(name)+'</span>').join('')+'</div>';
  const line=(name,val)=>'<div class="sp-line"><span class="sp-name">'+esc(name)+'</span><span class="sp-mono">'+esc(val)+'</span></div>';
  function bars(items,maxItems=8,format=money){
    if(!items.length)return '<p class="sp-empty">No recorded spending in this selection.</p>';
    const max=Math.max(...items.map(x=>Math.abs(x.amount)),1);
    return '<div class="sp-bar-list">'+items.slice(0,maxItems).map((x,i)=>'<div class="sp-bar-row"><span class="sp-name" title="'+esc(x.name)+'">'+esc(x.name)+'</span><div class="sp-mini"><i style="width:'+Math.min(100,Math.abs(x.amount)/max*100)+'%;background:'+PALETTE[i%PALETTE.length]+'"></i></div><span class="sp-mono">'+format(x.amount)+'</span></div>').join('')+'</div>';
  }
  function budgetCard(a,name,rate){
    if(!a)return '';
    const used=Math.max(0,a.used),limit=Math.max(a.limit,1),denom=Math.max(used,limit),rs=a.retailers.filter(x=>x.amount>0),shown=rs.slice(0,6),other=Math.max(0,used-sum(shown,x=>x.amount));
    if(other>.005)shown.push({name:'Other retailers',amount:other});
    const pieces=shown.map((r,i)=>'<span title="'+esc(r.name+' '+money(r.amount))+'" style="width:'+Math.min(100,r.amount/denom*100)+'%;background:'+PALETTE[i%PALETTE.length]+'"></span>').join('');
    return card(name,'<div class="sp-line"><span class="sp-label">Spent</span><strong class="sp-mono">'+dual(a.used,rate)+'</strong></div><div class="sp-value '+(a.left<0?'sp-bad':'sp-good')+'">'+dual(Math.abs(a.left),rate)+' '+(a.left<0?'over':'left')+'</div><p class="sp-help">of '+dual(a.limit,rate)+' budget</p><div class="sp-track" role="img" aria-label="'+esc(name+', spent '+money(a.used)+', remaining '+money(a.left))+'">'+pieces+'</div>'+legend(shown.map((r,i)=>[r.name,PALETTE[i%PALETTE.length]]).concat([['Remaining','#9ca3af']]))+bars(a.retailers,10)+(a.left<0?'<p class="sp-callout">Over budget by '+money(-a.left)+'</p>':''),'');
  }

  // The balance is an authenticated, in-memory ledger estimate. Never persist it
  // or derive it from the scoped spending filters.
  // Use one full glyph per tile; animated overlays use exactly the same glyph
  // positioning and are clipped only during the mechanical flip.
  function balanceHero(balance,rate,animate){
    const formatted=Number.isFinite(balance)?money(balance):null;
    const prior=lastBalanceText;
    lastBalanceText=formatted;
    const previousChars=Array.from(prior||'');
    const chars=Array.from(formatted||'—');
    const digitCount=chars.filter(ch=>/\d/.test(ch)).length;
    const units=(digitCount*.95+(chars.length-digitCount)*.46+.5).toFixed(2);
    const face=(char,classes='')=>'<span class="sp-flap-face '+classes+'">'+esc(char)+'</span>';
    const tiles=chars.map((char,i)=>{
      if(!/\d/.test(char))return '<span class="sp-flap-separator '+(char==='$'?'sp-flap-dollar':'')+'">'+esc(char)+'</span>';
      const previous=previousChars[previousChars.length-chars.length+i]||'–';
      const old=/\d/.test(previous)?previous:'–';
      const flipping=animate&&old!==char&&!reduceMotion();
      return '<span class="sp-flap-tile" style="--sp-flap-delay:'+Math.min(i*45,300)+'ms">'+face(char,'sp-flap-base')+(flipping?face(old,'sp-flap-old-bottom')+face(old,'sp-flap-old-top')+face(char,'sp-flap-new-bottom'):'')+'<span class="sp-flap-seam"></span></span>';
    }).join('');
    const cardArt='<svg class="sp-global-card" aria-hidden="true" viewBox="0 0 320 202" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sp-card-field" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#475a5b"/><stop offset=".45" stop-color="#263536"/><stop offset="1" stop-color="#131c20"/></linearGradient><linearGradient id="sp-card-sweep" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#b8e6e8"/><stop offset=".42" stop-color="#477b81"/><stop offset="1" stop-color="#00aaca"/></linearGradient><linearGradient id="sp-card-chip" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f0d7"/><stop offset=".5" stop-color="#c5bfa1"/><stop offset="1" stop-color="#ede5c3"/></linearGradient><radialGradient id="sp-card-shine" cx=".12" cy=".1" r=".9"><stop stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="sp-card-clip"><rect width="320" height="202" rx="12"/></clipPath></defs><g clip-path="url(#sp-card-clip)"><rect width="320" height="202" rx="12" fill="url(#sp-card-field)"/><path d="M72 -6 C21 66 24 137 77 209" stroke="url(#sp-card-sweep)" stroke-width="5.5" fill="none"/><path d="M74 -5 C24 65 27 136 80 208" stroke="#13272a" opacity=".25" stroke-width="1.4" fill="none"/><rect width="320" height="202" fill="url(#sp-card-shine)"/><text x="20" y="28" fill="#11badb" font-family="Arial, sans-serif" font-size="14" font-weight="700">Global Account</text><g transform="translate(34 70)"><rect width="42" height="31" rx="5" fill="url(#sp-card-chip)" stroke="#bcb698" stroke-width=".8"/><path d="M0 10h14l2-10 M0 20h14l2 11 M42 10H28l-2-10 M42 20H28l-2 11 M14 10v10m14-10v10M16 4h10m-10 23h10" stroke="#7d806d" stroke-width=".65" fill="none"/></g><g transform="translate(218 98)" fill="#0db7d8"><circle r="35" fill="none" stroke="#0db7d8" stroke-width="3.7"/><path d="M-16 -17 Q0 -20 16 -17 L16 -12 Q0 -15 -16 -12Z M-23 -9 Q0 -13 23 -9 L23 -5 Q0 -9 -23 -5Z M-26 0 Q0 -5 26 0 L26 5 Q13 3 9 11 Q6 17 5 22 H-5 Q-6 17 -9 11 Q-14 3 -26 5Z M-4 5 L0 11 L4 5Z" fill-rule="evenodd"/></g><text x="304" y="178" text-anchor="end" fill="#f2f7f6" font-family="Arial, sans-serif" font-style="italic" font-weight="800" font-size="30">VISA</text><text x="304" y="191" text-anchor="end" fill="#ecefee" font-family="Arial, sans-serif" font-size="10.5" font-style="italic">Signature</text><rect x=".6" y=".6" width="318.8" height="200.8" rx="11.3" fill="none" stroke="#fff" stroke-opacity=".14"/></g></svg>';
    return '<section class="sp-balance-hero" aria-labelledby="sp-balance-title"><div class="sp-balance-identity">'+cardArt+'<div class="sp-balance-copy"><p class="sp-balance-kicker">ACCOUNT BALANCE</p><h2 id="sp-balance-title">Global USD</h2><p class="sp-balance-caption">Available after pending transactions</p></div></div><div class="sp-balance-readout"><div class="sp-flap-shell" style="--sp-flap-units:'+units+'" role="img" aria-label="'+esc(formatted||'Balance unavailable')+'"><div class="sp-flap-digits" aria-hidden="true">'+tiles+'</div></div><div class="sp-balance-meta"><span>Notion ledger estimate</span>'+(Number.isFinite(balance)&&validRate(rate)?'<strong title="Indicative at the blended buy rate">≈ '+esc(randHeadline(balance*rate))+'</strong>':'')+'</div></div></section>';
  }
  function render(motion=''){
    if(!snapshot){auth();return}
    root.dataset.spMotion=reduceMotion()?'':motion;
    const merchantsExpanded=Boolean(root.querySelector('[data-sp-currency-card="merchants"] details')?.open);
    const a=analyse(snapshot,showPending),settled=analyse(snapshot,false),liquidity=analyse(snapshot,true),today=a.today,daily=a.daily;
    const legDaily=daily.filter(r=>(selectedLeg==='all'||legFor(r.date)===selectedLeg)&&(!selectedDay||r.date===selectedDay));
    const totalScoped=sum(legDaily,amount),scope=selectedDay?dateLabel(selectedDay):selectedLeg==='all'?'All dates':LEGS.find(l=>l.id===selectedLeg)?.name||'Undated';
    const scopedCategories=group(legDaily,subtype),scopedMerchants=group(legDaily,merchantName),count=legDaily.filter(r=>r.state!=='Refund').length;
    const dateRows=a.dayRows.filter(d=>(d.elapsed||d.partial)&&(selectedLeg==='all'||d.leg===selectedLeg));
    const max=Math.max(1,...dateRows.flatMap(d=>[Math.max(0,d.actual),d.plan]));
    const chart='<div class="sp-daily-chart" role="group" aria-label="Daily actual spending and budget">'+dateRows.map(d=>'<div class="sp-day"><div class="sp-day-group" title="'+esc(dateLabel(d.date)+': actual '+money(d.actual)+', budget '+money(d.plan))+'"><i class="'+(d.partial?'partial':'')+'" style="height:'+Math.max(0,d.actual/max*100)+'%"></i><i class="plan" style="height:'+Math.max(0,d.plan/max*100)+'%"></i></div><button type="button" data-sp-day="'+d.date+'" aria-pressed="'+(selectedDay===d.date)+'" aria-label="'+esc('Filter '+dateLabel(d.date)+', actual '+money(d.actual))+'"><small>'+esc(dateLabel(d.date).split(' ')[1])+'</small></button></div>').join('')+'</div>';
    const completedAvg=a.completedDays?a.datedTotal/a.completedDays:null,planAvg=a.completedDays?a.completedPlan/a.completedDays:null;
    const cv=(key,value)=>currencyValue(value,key,a.fx);
    const paceRows=a.legs.map(l=>'<tr><td><strong>'+esc(l.name)+'</strong><br><small>'+l.elapsed+' / '+l.days+' finished</small></td><td>'+cv('leg',l.actual)+'</td><td>'+cv('leg',l.avg)+'</td><td>'+cv('leg',l.avgPlan)+'</td><td>'+cv('leg',l.avg!==null&&l.avgPlan!==null?l.avg-l.avgPlan:null)+'</td></tr>').join('');
    const fxLabel=a.fx!==null?'R'+a.fx.toFixed(4):'Not available';
    const fxBody='<div class="sp-value">'+esc(fxLabel)+'</div><p class="sp-help">'+(a.fxComplete?'Weighted effective buy rate (total confirmed ZAR / total USD).':a.fx!==null?'Partial rate only — missing funding costs.':'Add the actual rand debit for each USD purchase in Notion.')+'</p>'+line('USD funded',money(a.fundUSD))+line('Verified rand paid',a.knownUSD?rand(a.fundZAR):'Not yet available')+line('Coverage',a.fundUSD?(a.knownUSD/a.fundUSD*100).toFixed(0)+'%':'—')+'<div class="sp-table-wrap"><table class="sp-table"><thead><tr><th>Purchase</th><th>USD</th><th>ZAR paid</th><th>Buy rate</th></tr></thead><tbody>'+a.funds.map(f=>'<tr><td>'+esc(dateLabel(f.date))+'</td><td>'+money(f.usd)+'</td><td>'+ (n(f.zar)>0?esc(rand(f.zar)):'—')+'</td><td>'+(n(f.zar)>0&&n(f.usd)>0?'R'+(f.zar/f.usd).toFixed(4):'Missing')+'</td></tr>').join('')+'</tbody></table></div><p class="sp-help">This is the Global USD buying rate, not a card FX rate. Rand equivalents are indicative, unless the bank recorded the actual rand amount.</p>';
    const ramoAllow=a.allowances.filter(x=>x.name.startsWith('Ramo')),ramoTotal={limit:sum(ramoAllow,r=>r.limit),used:sum(ramoAllow,r=>r.used),left:sum(ramoAllow,r=>r.left),retailers:group(ramoAllow.flatMap(r=>r.rows),merchantName)};
    const find=name=>a.allowances.find(x=>x.name===name);
    const stale=Date.now()-new Date(snapshot.asOf).getTime()>12*3600000;
    const when=new Date(snapshot.asOf).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
    root.innerHTML='<div class="sp-head"><div><p class="sp-kicker">Private · Notion powered</p><h1>Spend</h1><p class="sp-help">Last Notion sync: '+esc(when)+' ET'+(stale?' · snapshot may be stale':'')+'</p></div><div class="sp-controls"><button class="sp-btn" data-sp-refresh title="Refresh Notion spending data only">Refresh data</button><button class="sp-btn" data-sp-lock>Lock</button></div></div>'+(loadError?'<p class="sp-callout">'+esc(loadError)+' · showing last loaded snapshot.</p>':'')+
    balanceHero(liquidity.bank,a.fx,motion==='intro'||motion==='charts')+
    '<div class="sp-grid">'+label('Daily & misc spent',money(a.actualDaily),'of '+money(a.dailyLimit)+' plan','',a.actualDaily,a.fx)+label('Gross allowance left',money(a.leftTotal),'After unallocated purchases',a.leftTotal<0?'sp-bad':'sp-good',a.leftTotal,a.fx)+label('Daily pace',fmt(completedAvg),'Completed calendar days only','',completedAvg,a.fx)+label('Blended buy rate',fxLabel,a.fxComplete?'All funding events verified':'Awaiting full funding evidence')+'</div>'+
    heading('Cash runway','Budget and liquidity are not the same thing.')+'<div class="sp-grid">'+card('Available vs remaining allocation','<div class="sp-value">'+dual(liquidity.available,a.fx)+'</div>'+line('Global available',fmt(liquidity.bank))+line('Tracked cash',fmt(liquidity.cash))+line('Remaining allowance',money(liquidity.leftTotal))+'<div class="sp-track"><span style="background:var(--accent);width:'+Math.min(100,Math.max(0,liquidity.available/Math.max(liquidity.leftTotal,1)*100))+'%"></span></div><p class="sp-help">Tracked cash is a ledger estimate, not a physical count. The balance counts all pending movements.</p>')+card('Funding gap & pace','<div class="sp-value '+(liquidity.gap>0?'sp-bad':'sp-good')+'">'+dual(liquidity.gap,a.fx)+'</div>'+line('If all remaining allowances are spent',money(liquidity.gap))+line('Daily pool left',money(liquidity.dailyLeft))+line('Per remaining land-budget day',fmt(liquidity.remainingDailyRate))+'<p class="sp-help">Future days including today: '+liquidity.remainingBudgetDays+' land-budget days. A gap is not a transfer instruction; prepaid costs and future reimbursements are separate.</p>')+'</div>'+
    heading('Spending by trip leg','Actual daily & misc spending vs the Notion land-day estimate ('+money(a.perDay)+'/day). Transit and prepaid cruise days have no base allowance.')+'<div class="sp-grid">'+card('Daily spending pace',legend([['Actual','var(--accent)'],['Estimate','#9ca3af'],['Today · partial','#f59e0b']])+chart+'<p class="sp-help">Tap any day to inspect its transactions. Dates use Miami/New York local time; today is partial.</p>','full')+card('Leg comparison','<div class="sp-table-wrap"><table class="sp-table"><thead><tr><th>Leg</th><th>Spend to date</th><th>Actual/day</th><th>Plan/day</th><th>Δ/day</th></tr></thead><tbody>'+paceRows+'<tr><td><strong>Overall</strong></td><td>'+cv('leg',a.actualDaily)+'</td><td>'+cv('leg',completedAvg)+'</td><td>'+cv('leg',planAvg)+'</td><td>'+cv('leg',completedAvg!==null&&planAvg!==null?completedAvg-planAvg:null)+'</td></tr></tbody></table></div><p class="sp-help">Actual/day uses completed days, including zero-spend days; trips not started show —. Total includes today and '+cv('leg',a.undated)+' undated; neither is used in the completed-day average. Boundary dates are assigned once: Dec 24 to NYC I; Jan 10 to NYC II. This compares the daily allowance only, not airfare, hotel, shopping or prepaid costs.</p>','full','leg',a.fx,a.fxComplete)+card('Land-day variance','<div class="sp-value '+(a.landActual<=a.landPlan?'sp-good':'sp-bad')+'">'+dual(Math.abs(a.landPlan-a.landActual),a.fx)+' '+(a.landActual<=a.landPlan?'under':'over')+'</div>'+line('Actual on completed budget days',money(a.landActual))+line('Estimate',money(a.landPlan))+line('Today, partial',money(a.todayActual))+'<p class="sp-help">Separate from transit days, the cruise and undated spend.</p>')+card('Your actual exchange rate',fxBody)+'</div>'+
    heading('Daily & misc intelligence','Look at where the money goes, not just the ledger categories.')+'<div class="sp-filter"><label>Leg <select class="sp-select" data-sp-leg><option value="all">All dates</option>'+LEGS.map(l=>'<option value="'+l.id+'" '+(selectedLeg===l.id?'selected':'')+'>'+esc(l.name)+'</option>').join('')+'<option value="undated" '+(selectedLeg==='undated'?'selected':'')+'>Undated</option></select></label><label><input type="checkbox" data-sp-pending '+(showPending?'checked':'')+'> Include pending purchases</label>'+(selectedDay?'<button class="sp-btn" data-sp-clear>Clear '+esc(dateLabel(selectedDay))+'</button>':'')+'</div><p class="sp-help">Scope: '+esc(scope)+' · '+money(totalScoped)+' from '+count+' purchase entries</p><div class="sp-grid" style="margin-top:.7rem">'+label('Avg purchase',count?money(totalScoped/count):'—','Per recorded purchase','',count?totalScoped/count:null,a.fx)+label('Top 3 merchant share',totalScoped>0?(sum(scopedMerchants.slice(0,3),x=>x.amount)/totalScoped*100).toFixed(0)+'%':'—','Concentration of daily outgoings')+label('Pending purchases',money(a.pendingTotal),'All allowances · reserved cash','',a.pendingTotal,a.fx)+label('Pre-budgeted spend',money(a.prebudgeted),'Separate from allowances','',a.prebudgeted,a.fx)+card('Merchant-derived spend types',bars(scopedCategories,10,x=>cv('types',x))+'<p class="sp-help">Derived from merchant names; Notion categories are unchanged.</p>','','types',a.fx,a.fxComplete)+card('Top merchants',bars(scopedMerchants,10,x=>cv('merchants',x))+'<details class="sp-details"><summary>All merchants ('+scopedMerchants.length+')</summary>'+bars(scopedMerchants,scopedMerchants.length,x=>cv('merchants',x))+'</details>','','merchants',a.fx,a.fxComplete)+card('Ledger detail','<div class="sp-table-wrap"><table class="sp-table"><thead><tr><th>Date</th><th>Merchant</th><th>Type</th><th>Status</th><th data-sp-currency-heading>'+cardCurrency('ledger',a.fx)+'</th></tr></thead><tbody>'+legDaily.slice().sort((x,y)=>(y.date||'').localeCompare(x.date||'')).map(r=>'<tr><td>'+esc(dateLabel(r.date))+'</td><td>'+esc(merchantName(r))+'</td><td>'+esc(subtype(r))+'</td><td><span class="sp-status '+(r.state==='Pending'?'pending':'')+'">'+esc(r.state)+'</span></td><td>'+cv('ledger',amount(r))+'</td></tr>').join('')+'</tbody></table></div>','full','ledger',a.fx,a.fxComplete)+'</div>'+
    heading('Shopping · retailer breakdown','Overall trip budgets; retailer segments are driven by included expense entries. Shared spending remains separate.')+'<div class="sp-grid">'+budgetCard(ramoTotal,'Ramo · gross',a.fx)+budgetCard(find('Fez · shopping'),'Fez',a.fx)+budgetCard(find('Ramo · cigars'),'Ramo · cigar allowance',a.fx)+budgetCard(find('Ramo · discretionary'),'Ramo · discretionary',a.fx)+budgetCard(find('Shared shopping'),'Joint shopping',a.fx)+card('Reconciliation notes',line('Unallocated spend',money(a.unallocated))+line('Pending spend (all)',money(a.pendingTotal))+line('Settled daily & misc',money(settled.actualDaily))+line('Total included allowance spend',money(a.usedTotal))+'<p class="sp-help">Ramo’s gross budget includes Xolisa’s expected contribution. A receivable is not an actual repayment. Refunds reduce spending; transfers, holds and voids are excluded from expense charts. ZAR-only rows require USD values in Notion to enter USD totals.</p>')+'</div>'+
    '<p class="sp-help" style="margin-top:1.3rem">Source: read-only Notion projection. To add or correct records, use your Notion trip ledger, not this dashboard. Refresh data retrieves the latest synced snapshot. Use Update in the edge menu to reload the app itself.</p>';
    if(merchantsExpanded){const details=root.querySelector('[data-sp-currency-card="merchants"] details');if(details)details.open=true}
    root.querySelectorAll('[data-sp-currency]').forEach(button=>button.onclick=()=>changeCardCurrency(button,a.fx));
    root.querySelector('[data-sp-refresh]').onclick=()=>load();
    root.querySelector('[data-sp-lock]').onclick=()=>{writeSession(null);snapshot=null;auth('Dashboard locked.')};
    root.querySelector('[data-sp-leg]').onchange=e=>{selectedLeg=e.target.value;selectedDay='';render('charts');root.querySelector('[data-sp-leg]')?.focus({preventScroll:true})};
    root.querySelector('[data-sp-pending]').onchange=e=>{showPending=e.target.checked;render('charts');root.querySelector('[data-sp-pending]')?.focus({preventScroll:true})};
    root.querySelector('[data-sp-clear]')?.addEventListener('click',()=>{selectedDay='';render('charts');root.querySelector('[data-sp-leg]')?.focus({preventScroll:true})});
    root.querySelectorAll('[data-sp-day]').forEach(b=>b.onclick=()=>{selectedDay=b.dataset.spDay;selectedLeg='all';render('charts');root.querySelector('[data-sp-leg]')?.focus({preventScroll:true});root.querySelector('.sp-filter')?.scrollIntoView({behavior:reduceMotion()?'auto':'smooth',block:'center'})});
  }
  function activate(){if(document.getElementById('panel-spend')?.classList.contains('active')){if(snapshot)render();else if(readSession())load();else if(!root.firstChild)auth()}}
  const panel=document.getElementById('panel-spend');
  new MutationObserver(activate).observe(panel,{attributes:true,attributeFilter:['class']});
  window.addEventListener('online',()=>{if(panel.classList.contains('active')&&readSession())load()});
  // Keep a saved session transparent: reload the private data only after
  // authenticating, and immediately lock another open window if it was forgotten.
  window.addEventListener('storage',e=>{
    if(e.key===REMEMBERED_SESSION&&e.newValue===null&&rememberDevice){writeSession(null);snapshot=null;auth('Dashboard locked.')}
  });
  if(readSession())root.innerHTML='<div class="sp-card sp-auth"><p class="sp-help" role="status">Loading your private dashboard…</p></div>';else auth();
  activate();
})();
