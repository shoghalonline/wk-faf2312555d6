const $ = s => document.querySelector(s), app = $('#app'), back = $('#back'), ttl = $('#ttl');
const KEY = 'prog-v1';
let st = JSON.parse(localStorage.getItem(KEY) || '{"focus":null,"days":null,"done":{}}');
const save = () => localStorage.setItem(KEY, JSON.stringify(st));
function weekId(){ const d=new Date(); const sat=new Date(d); sat.setDate(d.getDate()-((d.getDay()+1)%7)); return sat.toISOString().slice(0,10); }
let view = st.focus && st.days ? 'program' : 'focus', cur = 0, tmr = null;
const esc = s => String(s).replace(/[&<>]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function go(v, d){ view=v; if(d!==undefined) cur=d; render(); window.scrollTo(0,0); }
back.onclick = () => go(view==='day' ? 'program' : view==='days' ? 'focus' : view==='program' ? 'focus' : 'focus');
function render(){
 back.hidden = view==='focus';
 if(view==='focus'){
  ttl.textContent='برنامجي';
  app.innerHTML='<h2>إيه العضلة المتأخرة عندك؟</h2>'+Object.entries(FOCUS).map(([k,f])=>`<button class="big" data-f="${k}"><span class="ic" style="color:#e10600">●</span>${f.label}</button>`).join('')
   + (st.focus&&st.days?`<button class="btn ghost" id="cont">كمّل برنامجي الحالي</button>`:'');
  app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{st.focus=b.dataset.f;st.days=null;save();go('days')});
  const c=$('#cont'); if(c) c.onclick=()=>go('program');
 } else if(view==='days'){
  ttl.textContent=FOCUS[st.focus].label;
  app.innerHTML='<h2>كام يوم في الأسبوع؟</h2><div class="days">'+[3,4,5].map(n=>`<button class="big" data-d="${n}">${n}<small>أيام</small></button>`).join('')+'</div>';
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{st.days=+b.dataset.d;save();go('program')});
 } else if(view==='program'){
  const P=buildProgram(st.focus,st.days), w=weekId(); st.done[w]=st.done[w]||{};
  ttl.textContent=FOCUS[st.focus].label+' | '+st.days+' أيام';
  const n=P.filter((_,i)=>st.done[w][st.focus+st.days+'d'+i]).length;
  app.innerHTML=`<div class="card"><b>تقدم الأسبوع: ${n} من ${P.length}</b><div class="bar"><i style="width:${n/P.length*100}%"></i></div></div>`
   + P.map((d,i)=>{const ok=st.done[w][st.focus+st.days+'d'+i];return `<button class="big card ${ok?'done':''}" style="text-align:right;color:#fff" data-i="${i}">${ok?'✅ ':''}${d.title}<small>${d.when} | ${d.ex.length} تمارين</small></button>`}).join('')
   + `<ul class="tip">${CUT_TIPS.map(t=>'<li>'+t+'</li>').join('')}</ul>`
   + `<button class="btn ghost" id="chg">غيّر العضلة أو عدد الأيام</button>`;
  app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go('day',+b.dataset.i));
  $('#chg').onclick=()=>go('focus');
 } else if(view==='day'){
  const P=buildProgram(st.focus,st.days), d=P[cur], w=weekId(); st.done[w]=st.done[w]||{};
  const base=st.focus+st.days+'d'+cur; ttl.textContent=d.title+' ('+d.when+')';
  const exd=st.done[w][base+'e']||{};
  app.innerHTML=d.ex.map((e,i)=>`<div class="ex ${exd[i]?'ok':''}"><span class="tag">${e.m}</span><h3>${i+1}. ${esc(e.n)}</h3>
   <div class="nums"><span>${e.s} مجموعات</span><span>${e.r} تكرار</span><span>راحة ${e.rest} ث</span></div>
   <div class="note">${e.note}</div>
   <label class="chk"><input type="checkbox" data-e="${i}" ${exd[i]?'checked':''}> تم</label>
   <button class="btn ghost" data-t="${e.rest}">ابدأ الراحة</button></div>`).join('')
   + `<button class="btn" id="fin">${st.done[w][base]?'✅ التمرين خلص (اضغط للإلغاء)':'خلّصت التمرين ✔'}</button>`
   + `<div class="timer" id="tm"></div>`;
  app.querySelectorAll('[data-e]').forEach(c=>c.onchange=()=>{exd[c.dataset.e]=c.checked;st.done[w][base+'e']=exd;save();c.closest('.ex').classList.toggle('ok',c.checked)});
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>rest(+b.dataset.t));
  $('#fin').onclick=()=>{st.done[w][base]=!st.done[w][base];save();go('program')};
 }
}
function rest(sec){ clearInterval(tmr); const el=$('#tm'); el.style.display='block'; let t=sec;
 const tick=()=>{ el.textContent='راحة: '+t+' ثانية'; if(t--<=0){clearInterval(tmr);el.textContent='يلا المجموعة الجاية! 🔥'; if(navigator.vibrate)navigator.vibrate([300,100,300]); setTimeout(()=>el.style.display='none',4000);} };
 tick(); tmr=setInterval(tick,1000); }
const h=location.hash.slice(1).split('-');if(FOCUS[h[0]]&&LAYOUT[h[1]]){st.focus=h[0];st.days=+h[1];view=h[2]!==undefined?'day':'program';cur=+h[2]||0;}
render();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
