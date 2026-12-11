(function(){
"use strict";
var D=window.D,C=D.chapters,app=document.getElementById('app');
var $=function(s){return document.querySelector(s)};
/* ---- motion helpers (v17) ---- */
var RM=(function(){try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return true;if(navigator.deviceMemory&&navigator.deviceMemory<=2)return true}catch(e){}return false})();
if(RM)document.documentElement.classList.add('rm');
function vx(c){var el=document.getElementById('app');if(!el||RM)return;el.classList.remove('vin','vin-b');void el.offsetWidth;el.classList.add(c);clearTimeout(el._vt);el._vt=setTimeout(function(){el.classList.remove('vin','vin-b')},320)}
function rdIn(){var r=document.getElementById('rd');if(!r)return;r.classList.remove('rout');if(RM)return;r.classList.remove('rin');void r.offsetWidth;r.classList.add('rin');clearTimeout(r._rt);r._rt=setTimeout(function(){r.classList.remove('rin')},300)}
function rdOut(cb){var r=document.getElementById('rd');if(!r||RM)return cb();r.classList.remove('rin');r.classList.add('rout');clearTimeout(r._rt);r._rt=setTimeout(function(){r.classList.remove('rout');cb()},180)}
function themeFade(){var h=document.documentElement;if(RM)return;h.classList.add('theming');clearTimeout(h._tt);h._tt=setTimeout(function(){h.classList.remove('theming')},280)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2400)}
function ic(n,s){s=s||20;return '<svg width="'+s+'" height="'+s+'"><use href="#i-'+n+'"/></svg>'}
function ring(pct,txt,size){
 var s=size||64,r=(s-6)/2,c=2*Math.PI*r,off=c*(1-Math.max(0,Math.min(1,pct)));
 return '<div class="ring" style="width:'+s+'px;height:'+s+'px">'+
 '<svg width="'+s+'" height="'+s+'" viewBox="0 0 '+s+' '+s+'"><circle cx="'+s/2+'" cy="'+s/2+'" r="'+r+'" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="3"/>'+
 '<circle cx="'+s/2+'" cy="'+s/2+'" r="'+r+'" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linecap="round" transform="rotate(-90 '+s/2+' '+s/2+')" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'"/></svg>'+
 '<i>'+esc(txt)+'</i></div>'}
var LANG=ls('lang')||'hi';
var SAVED=[];try{SAVED=JSON.parse(ls('saved')||'[]')}catch(e){}
var DONE=[];try{DONE=JSON.parse(ls('done')||'[]')}catch(e){}
var RECENT=[];try{RECENT=JSON.parse(ls('recent')||'[]')}catch(e){}
function isDone(k){return DONE.indexOf(k)>=0}
function toggleDone(k){var i=DONE.indexOf(k);if(i>=0)DONE.splice(i,1);else DONE.push(k);ls('done',JSON.stringify(DONE));return i<0}
function markRecent(k){RECENT=[k].concat(RECENT.filter(function(x){return x!==k})).slice(0,8);ls('recent',JSON.stringify(RECENT))}
function dkey(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function bumpStreak(){var st=jparse(ls('streak'),{last:'',n:0}),t=dkey(new Date());if(st.last===t)return st.n||1;
 var y=new Date();y.setDate(y.getDate()-1);st.n=(st.last===dkey(y))?(st.n||0)+1:1;st.last=t;ls('streak',JSON.stringify(st));return st.n}
function streakN(){var st=jparse(ls('streak'),{last:'',n:0}),t=dkey(new Date()),y=new Date();y.setDate(y.getDate()-1);
 return (st.last===t||st.last===dkey(y))?(st.n||0):0}
function subjProg(sp){var tot=0,dn=0;sp.papers.forEach(function(p){p.groups.forEach(function(g){g.ch.forEach(function(k){tot++;if(isDone(k))dn++})})});return{tot:tot,dn:dn}}
function openChapters(){return RECENT.filter(function(k){return C[k]})}
var TN={D:'Detailed',N:'Normal',S:'Short'},TIC={D:'book',N:'layers',S:'doc'};
var SK={samhita:'Samhita',padartha:'Padartha Vigyan',kriya:'Kriya Sharir + Physiology',rachana:'Rachana Sharir',sanskrit:'Sanskrit & Itihas'};
var IDX={};function buildIdx(){IDX={};D.subjects.forEach(function(s){s.papers.forEach(function(p,pi){var n=0;p.groups.forEach(function(g){g.ch.forEach(function(k){n++;if(!IDX[k])IDX[k]={s:s,pi:pi,p:p,g:g,no:n}})})})})}buildIdx();
function pdfOf(c,t){return(LANG==='en'&&c.pdf_en&&c.pdf_en[t]&&c.pdf_en[t].f)?c.pdf_en[t]:c.pdf[t]}
function hasEn(c){return !!(c.pdf_en&&c.pdf_en.D&&c.pdf_en.D.f)}
function local(f){return window.pdfUrl(f)}
function fmtKB(kb){return kb>=1024?(kb/1024).toFixed(1)+' MB':kb+' KB'}
function hdr(a,b,back){$('#h1').textContent=a;$('#h2').textContent=b||'';$('#back').style.visibility=back?'visible':'hidden'}
function navOn(t){['home','hub','pyq','saved','more'].forEach(function(x){var b=$('#n-'+x);if(b)b.classList.toggle('on',x===t)})}
function isSaved(k){return SAVED.indexOf(k)>=0}
function flags(fl){if(!fl)return'';var h='';if(fl.indexOf('M')>=0)h+='<span class="f">MCQ</span>';if(fl.indexOf('S')>=0)h+='<span class="f">SAQ</span>';if(fl.indexOf('L')>=0)h+='<span class="f">LAQ</span>';return h||'<span class="f">Practice</span>'}
function starBtn(k){return '<button class="st '+(isSaved(k)?'on':'')+'" data-act="star" data-a="'+esc(k)+'" aria-label="save">'+ic(isSaved(k)?'star-fill':'star',19)+'</button>'}
function chRow(k,showSub){var c=C[k];if(!c)return'';var ix=IDX[k];
 return '<div class="ch" data-act="chap" data-a="'+esc(k)+'"><span class="no">'+esc(c.lab||(ix?ix.no:''))+'</span>'+
 '<span class="tt"><span class="t1">'+esc(c.t)+'</span><span class="t2">'+(showSub&&ix?esc(ix.s.name)+' · ':'')+flags(c.fl)+'</span></span>'+
 starBtn(k)+'</div>'}
/* ---------- routes ---------- */
var tabState={pyq:{sub:'',type:'',q:'',n:40,ch:null}};
var LASTH='';
function route(){
 var h=location.hash||'#/',m;closeReader(true);window.scrollTo(0,0);
 var bk=(h==='#/'||/^#\/hub$/.test(h)||(LASTH&&h.length<LASTH.length&&h.indexOf(LASTH)!==0&&LASTH.indexOf(h)!==0));
 LASTH=h;
 if(m=h.match(/^#\/s\/([^\/]+)(?:\/(\d+))?$/))subject(m[1],+m[2]||0);
 else if(m=h.match(/^#\/c\/(.+)$/))chapter(decodeURIComponent(m[1]));
 else if(m=h.match(/^#\/hub\/([a-z]+)$/))hubScreen(m[1]);
 else if(h==='#/hub')hubHome();
 else if(h==='#/pyq')pyqTab();
 else if(h==='#/notes')notesTab();
 else if(h==='#/saved')savedTab();
 else if(h==='#/more')moreTab();
 else home();
 vx(bk?'vin-b':'vin')}
function go(h){if(location.hash===h)route();else location.hash=h}
function home(){navOn('home');hdr('BAMS Notes','1st Prof · Notes, PYQ, Lectures',false);
 var totalCh=Object.keys(C).length,nItems=itemList().length,sv=SAVED.length;
 var h='<div class="hello"><div class="label">1st Prof · BAMS</div><h1 class="display">Namaste,<br><em>aaj kya padhein?</em></h1></div>';
 var last=ls('lastch');
 h+='<div class="hero"><div class="aur"></div><div class="row">'+ring(totalCh?DONE.length/totalCh:0,DONE.length+'')+
 '<div style="flex:1;min-width:0"><div class="t1">'+(last&&C[last]?'Wahin se padho':'Aaj se shuru karein')+'</div>'+
 '<div class="t2">'+(last&&C[last]?esc(C[last].t)+' · ': '')+DONE.length+'/'+totalCh+' chapters done</div></div></div>'+
 '<button class="btn pri" data-act="'+(last&&C[last]?'chap':'go')+'" data-a="'+(last&&C[last]?esc(last):'#/s/samhita')+'" style="margin:14px 0 0;width:100%"><span class="tx">'+(last&&C[last]?'Padhna shuru karein':'Shuru karein')+'</span>'+ic('arrow-right',18)+'</button></div>';
 h+='<div class="tiles"><div class="tile hi"><div class="n">'+totalCh+'</div><div class="k label">Chapters</div></div>'+
 '<div class="tile"><div class="n">'+nItems+'</div><div class="k label">Detailed notes</div></div>'+
 '<div class="tile"><div class="n">'+D.pyq.length+'</div><div class="k label">PYQ</div></div></div>';
 h+='<div class="search"><span class="sic">'+ic('search',18)+'</span><input id="q" placeholder="Chapter dhoondo (Vata, Heart, Sandhi...)" autocomplete="off"></div><div id="sr"></div><div id="sl">';
 h+='<div class="sec"><div class="hd"><div class="label">Subjects</div><div class="more">'+totalCh+' chapters</div></div>';
 D.subjects.forEach(function(s){var n=0;s.papers.forEach(function(p){p.groups.forEach(function(g){n+=g.ch.length})});
  h+='<button class="srow" data-act="go" data-a="#/s/'+s.id+'"><span class="dot">'+esc((s.name||'?').charAt(0))+'</span>'+
  '<span class="n">'+esc(s.name)+'<small>'+esc(s.hi)+' · '+n+' chapters</small></span><span class="c">'+ic('chev',18)+'</span></button>'});
 h+='</div>';
 h+='<div class="sec" style="margin-top:14px"><div class="hd"><div class="label">Live notes</div></div><div id="nb">'+notesBanner()+'</div></div>';
 h+='<div class="hubgrid"><button class="hcard" data-act="go" data-a="#/hub"><span class="ic">'+ic('target',17)+'</span><span class="label">Study hub</span><span class="big">'+streakN()+'<small>day streak</small></span></button>'+
 '<button class="hcard" data-act="go" data-a="#/hub/cards"><span class="ic">'+ic('cards',17)+'</span><span class="label">Flashcards</span><span class="big">'+D.pyq.length+'<small>cards</small></span></button></div>';
 
 h+='<div class="sec" style="margin-top:12px"><div class="small" style="opacity:.75">v'+esc(window.APP_VER||'')+' · Content: '+esc(D.updated||'')+'</div></div>';
 h+='</div>';
 app.innerHTML=h;
 $('#q').addEventListener('input',function(){doSearch(this.value)})}
function doSearch(q){q=(q||'').trim().toLowerCase();var out=$('#sr'),sl=$('#sl');
 if(q.length<2){out.innerHTML='';sl.hidden=false;return}
 sl.hidden=true;var res=[];for(var k in C){var c=C[k];if((c.t+' '+c.e+' '+(c.lab||'')).toLowerCase().indexOf(q)>=0)res.push(k)}
 out.innerHTML='<div class="sec"><div class="label" style="margin-bottom:8px">'+res.length+' chapter mile</div>'+res.slice(0,60).map(function(k){return chRow(k,true)}).join('')+(res.length>60?'<div class="small">Pehle 60 dikhaye, search aur specific karein.</div>':'')+'</div>'}
function subject(id,pi){navOn('home');var s=D.subjects.filter(function(x){return x.id===id})[0];if(!s)return home();
 hdr(s.name,s.hi,true);var p=s.papers[pi]||s.papers[0];pi=s.papers.indexOf(p);
 var h='<div class="ttl pad"><div class="label">'+esc(s.code||'Subject')+'</div><div class="title" style="font-size:23px;font-weight:700;margin-top:6px">'+esc(s.name)+'</div><div class="small" style="margin-top:4px">'+esc(s.hi)+'</div></div>';
 if(s.papers.length>1)h+='<div class="chips">'+s.papers.map(function(x,i){return '<button class="chip '+(i===pi?'on':'')+'" data-act="go" data-a="#/s/'+id+'/'+i+'">'+esc(x.name)+'</button>'}).join('')+'</div>';
 h+='<div class="sec"><div class="small">'+esc(p.hi||'')+(p.split?' · '+esc(p.split):'')+'</div></div>';
 if(s.id==='physio'||s.papers.some(function(x){return x.groups.some(function(g){return g.ch.some(function(k){return C[k]&&hasEn(C[k])})})}))
  h+='<div class="sec"><div class="hd"><div class="label">Notes ki bhasha</div></div><div class="chips" style="padding:0;margin-top:8px"><button class="chip '+(LANG==='hi'?'on':'')+'" data-act="lang" data-a="hi">हिन्दी</button><button class="chip '+(LANG==='en'?'on':'')+'" data-act="lang" data-a="en">English</button></div><div class="small" style="margin-top:8px">English jahan available hai wahin khulega, baaki Hindi me.</div></div>';
 p.groups.forEach(function(g){h+='<div class="sec"><div class="hd"><div class="label">'+esc(g.title)+'</div></div>'+g.ch.map(function(k){return chRow(k)}).join('')+'</div>'});
 if(pi===s.papers.length-1&&s.legacy&&s.legacy.length){h+='<div class="sec"><div class="hd"><div class="label">Poore notes (extra)</div></div>'+s.legacy.map(function(l){
  return '<button class="btn" data-act="pdf" data-f="'+esc(l.f)+'" data-t="'+esc(l.label)+'" style="margin:0 0 8px;width:100%"><span class="ic">'+ic('doc',18)+'</span><span class="tx">'+esc(l.label)+'</span>'+ic('chev',18)+'</button>'}).join('')+'</div>'}
 app.innerHTML=h}
function chapter(k){var c=C[k];if(!c)return home();navOn('home');var ix=IDX[k];ls('lastch',k);markRecent(k);bumpStreak();
 hdr(ix?ix.s.name:'Chapter',ix?ix.p.name:'',true);
 var h='<div class="ttl pad"><div class="aur"></div>'+(c.lab?'<div class="label">'+esc(c.lab)+'</div>':'')+'<div class="title" style="font-size:24px;font-weight:700;margin-top:6px;line-height:1.35">'+esc(c.t)+'</div>'+(c.e?'<div class="small" style="margin-top:5px">'+esc(c.e)+'</div>':'')+'</div>';
 h+='<div class="chips">'+flags(c.fl)+'<button class="chip '+(isSaved(k)?'on':'')+'" data-act="star" data-a="'+esc(k)+'">'+ic(isSaved(k)?'star-fill':'star',13)+' '+(isSaved(k)?'Saved':'Save')+'</button>'+
 '<button class="chip '+(isDone(k)?'on':'')+'" data-act="done" data-a="'+esc(k)+'">'+ic('check-circle',13)+' '+(isDone(k)?'Done':'Mark done')+'</button></div>';
 if(hasEn(c))h+='<div class="chips"><button class="chip '+(LANG==='hi'?'on':'')+'" data-act="lang" data-a="hi">हिन्दी</button><button class="chip '+(LANG==='en'?'on':'')+'" data-act="lang" data-a="en">English</button></div>';
 else if(LANG==='en')h+='<div class="note" style="margin-top:10px">Is chapter ka English version nahi hai, Hindi notes khulenge.</div>';
 var allN=itemList().filter(function(i){return i.chapter===k});
 var hasItem=allN.length>0;
 var hasSrc=function(i){return !!(i.url||i.file)};var conv=allN.filter(function(i){return i.kind==='pdf'&&i.variant!=='lecture'&&hasSrc(i)}),lec=allN.filter(function(i){return i.kind==='pdf'&&i.variant==='lecture'&&hasSrc(i)}),exH=allN.filter(function(i){return i.kind!=='pdf'&&(i.bundled||hasSrc(i))});
 var liveH=exH.filter(function(i){return !i.bundled});if(liveH.length)exH=liveH;
 var ex=conv.length?conv.concat(lec):lec.concat(exH);
 var ex0=exH.length?exH:(conv.length?conv:lec);
 if(!window.OFFLINE_ONLY&&ex0.length)h+='<button class="btn upd" data-act="nupdc" data-a="'+esc(k)+'"><span class="ic">'+ic('refresh',18)+'</span><span class="tx">Update notes<small>'+ex0.length+' detailed note'+(ex0.length>1?'s':'')+' · naya version check karo</small></span></button>';
 var nb='';['D','N','S'].forEach(function(t){var x=pdfOf(c,t);if(!x||!x.f)return;
  nb+='<button class="btn" data-act="pdf" data-f="'+esc(x.f)+'" data-t="'+esc(c.t+' · '+TN[t])+'" data-k="'+esc(k)+'" style="margin:8px 0 0;width:100%"><span class="ic">'+ic(TIC[t],18)+'</span><span class="tx">'+((hasItem&&t==='D')?'पुराने Detailed notes (8 Nov)':TN[t]+' notes')+'<small>'+x.p+' pages · '+fmtKB(x.kb)+'</small></span>'+ic('chev',18)+'</button>'});
 if(nb)h+='<div class="sec"><div class="hd"><div class="label">Notes</div></div>'+nb+'</div>';
 var qh='';['D','N','S'].forEach(function(t){var x=pdfOf(c,t);if(x&&x.f&&x.ex)qh+='<button class="btn" data-act="pdf" data-f="'+esc(x.f)+'" data-from="'+x.ex+'" data-t="'+esc('Questions · '+c.t)+'" data-k="'+esc(k)+'" style="margin:0 0 8px;width:100%"><span class="ic">'+ic('pyq',17)+'</span><span class="tx">'+TN[t]+'<small>sirf sawal · p.'+x.ex+'–'+x.p+'</small></span></button>'});
 if(qh)h+='<div class="sec"><div class="hd"><div class="label">Practice questions</div></div><div style="margin-top:8px">'+qh+'</div></div>';
 
 if(c.lec&&c.lec.length){h+='<div class="sec"><div class="hd"><div class="label">Lectures ('+c.lec.length+')</div></div>'+c.lec.map(function(l){
  return '<button class="btn" data-act="ext" data-a="https://www.youtube.com/watch?v='+esc(l.id)+'" style="margin:8px 0 0;width:100%"><span class="ic">'+ic('play',18)+'</span><span class="tx">'+esc(l.t)+'<small>'+esc(l.c||'')+(l.d?' · '+Math.round(l.d/60)+' min':'')+'</small></span>'+ic('ext',16)+'</button>'}).join('')+'</div>'}
 if(ex.length){h+='<div class="sec"><div class="hd"><div class="label">Detailed notes</div></div>'+ex.map(function(i){
  var p=i.kind==='pdf',lc=p&&i.variant==='lecture';
  var sub=p?((lc?'Lecture notes · ':'Detailed notes · ')+'PDF'+(i.pages?' · '+i.pages+' pages':'')+(i.bytes?' · '+fmtKB(Math.round(i.bytes/1024)):'')):esc(i.desc||'');
  return '<button class="btn'+(p?' npdf':'')+'" data-act="item" data-a="'+esc(i.id)+'" style="margin:8px 0 0;width:100%"><span class="ic">'+ic(p?'book':'doc',18)+'</span><span class="tx">'+esc(i.title)+((!i.bundled&&isNew(i))?' <span class="f">NEW</span>':'')+'<small>'+sub+'</small></span>'+ic('chev',18)+'</button>'}).join('')+'</div>'}
 if(c.pyq&&c.pyq.length)h+='<div class="sec"><button class="btn" data-act="chpyq" data-a="'+esc(k)+'" style="margin:0;width:100%"><span class="ic">'+ic('pyq',18)+'</span><span class="tx">'+c.pyq.length+' previous-year questions<small>PYQ filter ke saath kholo</small></span>'+ic('chev',18)+'</button></div>';
 var keys=ix?ix.p.groups.reduce(function(a,g){return a.concat(g.ch)},[]):[],i=keys.indexOf(k);
 h+='<div class="row2" style="margin-top:14px">'+(i>0?'<button class="btn" data-act="go" data-a="#/c/'+encodeURIComponent(keys[i-1])+'"><span class="ic">'+ic('arrow-left',17)+'</span><span class="tx">Pichla</span></button>':'<span></span>')+
 (i>=0&&i<keys.length-1?'<button class="btn" data-act="go" data-a="#/c/'+encodeURIComponent(keys[i+1])+'"><span class="tx">Agla</span><span class="ic">'+ic('arrow-right',17)+'</span></button>':'<span></span>')+'</div>';
 app.innerHTML=h}
function pyqTab(){navOn('pyq');var T=tabState.pyq;hdr('Previous Year Questions',D.pyq.length+' questions',false);
 var h='';if(T.ch)h+='<div class="note" style="margin-top:10px">Chapter filter: <b>'+esc(C[T.ch].t)+'</b> <button class="chip" data-act="chpyq" data-a="">'+ic('x',12)+' hatao</button></div>';
 h+='<div class="search" style="margin-top:12px"><span class="sic">'+ic('search',18)+'</span><input id="pq" placeholder="Sawal me dhoondo" value="'+esc(T.q)+'" autocomplete="off"></div>';
 h+='<div class="chips"><button class="chip '+(!T.sub?'on':'')+'" data-act="pf" data-a="">Sab</button>'+Object.keys(SK).map(function(k){return '<button class="chip '+(T.sub===k?'on':'')+'" data-act="pf" data-a="'+k+'">'+esc(SK[k])+'</button>'}).join('')+'</div>';
 h+='<div class="chips">'+['','MCQ','SAQ','LAQ'].map(function(t){return '<button class="chip '+(T.type===t?'on':'')+'" data-act="pt" data-a="'+t+'">'+(t||'All types')+'</button>'}).join('')+'</div><div id="pl"></div>';
 app.innerHTML=h;$('#pq').addEventListener('input',function(){T.q=this.value;T.n=40;pyqList()});pyqList()}
function pyqList(){var T=tabState.pyq,q=T.q.toLowerCase(),res=[];var set=T.ch?C[T.ch].pyq:null;
 D.pyq.forEach(function(x,i){if(set&&set.indexOf(i)<0)return;if(T.sub&&x.subjectKey!==T.sub)return;if(T.type&&x.type!==T.type)return;if(q&&(x.q||'').toLowerCase().indexOf(q)<0)return;res.push(x)});
 var h='<div class="sec"><div class="label">'+res.length+' sawal</div></div>';
 res.slice(0,T.n).forEach(function(x){var ch=x.chapter&&C[x.chapter];
  h+='<div class="card" style="margin:8px 18px 0"><div class="q"><i>'+esc(SK[x.subjectKey]||x.subject)+' · Paper '+esc(x.paper)+' · '+esc(x.type)+' ('+esc(x.marks)+') · '+esc(x.short||x.exam||'')+'</i>'+esc(x.q)+'</div>'+
  '<div class="chips" style="padding:0;margin-top:10px">'+(ch?'<button class="chip" data-act="chap" data-a="'+esc(x.chapter)+'">'+ic('book',12)+' '+esc(ch.t.slice(0,34))+'</button>':'')+
  (x.source_url?'<button class="chip" data-act="ext" data-a="'+esc(x.source_url)+'">source '+ic('ext',11)+'</button>':'')+'</div></div>'});
 if(res.length>T.n)h+='<div class="sec"><button class="btn" data-act="more" style="margin:0;width:100%"><span class="tx">Aur dikhao ('+(res.length-T.n)+' baaki)</span>'+ic('chev',18)+'</button></div>';
 $('#pl').innerHTML=h}
function savedTab(){navOn('saved');hdr('Saved chapters',SAVED.length+' saved',false);
 app.innerHTML=SAVED.length?'<div class="sec" style="margin-top:12px">'+SAVED.map(function(k){return chRow(k,true)}).join('')+'</div>':
 '<div class="empty"><div class="ic">'+ic('bookmark',20)+'</div>Abhi kuch saved nahi hai.<br>Kisi chapter ke ★ par tap karo.</div>'}
function settingsCard(){var light=document.documentElement.classList.contains('light');
 return '<div class="card" style="margin:0 18px"><div style="display:flex;align-items:center;gap:10px"><span class="ic" style="width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:var(--ac);background:rgba(87,168,124,.10)">'+ic('spark',18)+'</span><div style="flex:1"><div style="font-weight:600;font-size:14.5px">BAMS Notes v'+esc(window.APP_VER||'')+'</div><div class="small">Content: '+esc(D.updated)+'</div></div></div>'+
 '<div class="small" style="margin-top:10px">Notes check: '+esc(LAST||'abhi tak nahi')+'<br>'+esc(SYNC.msg||'')+'</div></div>'+
 '<button class="btn" data-act="sync" style="margin-top:10px"><span class="ic">'+ic('refresh',18)+'</span><span class="tx">Check for updates<small>Naye notes aaye to yahin se download honge</small></span></button>'+
 '<button class="btn" data-act="dark"><span class="ic">'+ic(light?'moon':'sun',18)+'</span><span class="tx">'+(light?'Dark mode':'Light mode')+'</span></button>'}
function applyTheme(){if(ls('theme')==='light')document.documentElement.classList.add('light');else document.documentElement.classList.remove('light')}
function checkChapter(k){if(window.OFFLINE_ONLY)return Promise.resolve();var ids=itemList().filter(function(i){return i.chapter===k}).map(function(i){return i.id});if(!ids.length)return Promise.resolve();
 toast('Check ho raha hai…');
 return fetchManifest().then(function(m){ls('cm',JSON.stringify(m));loadItems(m);var n=0;
  return ids.reduce(function(p,id){return p.then(function(){var i=ITEMS[id];if(i&&!i.bundled&&dlRev(i)!==String(i.rev||1)){return download(i).then(function(){n++},function(){})}})},Promise.resolve()).then(function(){toast(n?n+' notes update ho gaye':'Sab up to date');if(n&&location.hash.indexOf('#/c/')===0)route2()})
 }).catch(function(){})}
function moreTab(q){navOn('more');hdr('Settings','Updates, language, books',false);
 var h='<div style="height:8px"></div>'+settingsCard()+'<div class="sec"><div class="hd"><div class="label">Free e-books</div></div>'+(D.freeBooks||[]).map(function(b){
  return '<button class="btn" data-act="ext" data-a="'+esc(b.url)+'" style="margin:8px 0 0;width:100%"><span class="ic">'+ic('book',18)+'</span><span class="tx">'+esc(b.title)+'<small>'+esc(b.desc)+'</small></span>'+ic('ext',16)+'</button>'}).join('')+'</div>';
 h+='<div class="sec"><div class="hd"><div class="label">Notes language</div></div><div class="chips" style="padding:0;margin-top:8px"><button class="chip '+(LANG==='hi'?'on':'')+'" data-act="lang" data-a="hi">हिन्दी</button><button class="chip '+(LANG==='en'?'on':'')+'" data-act="lang" data-a="en">English</button></div></div>';
 h+='<div class="sec"><div class="small">Saare '+Object.keys(C).length+' chapters ke notes (Detailed, Normal, Short) yahin hain. Chapter PDF pehli baar internet se aata hai, phir phone mein save ho jata hai aur offline bhi khulta hai. Detailed notes app ke andar hain. Lectures aur e-books ke liye internet chahiye.</div></div>';
 app.innerHTML=h}
function notesBanner(){var l=itemList(),n=l.filter(function(i){return !i.bundled&&isNew(i)}).length;
 return '<button class="btn" data-act="go" data-a="#/notes" style="margin:0;width:100%"><span class="ic">'+ic('doc',18)+'</span><span class="tx">Detailed notes'+(n?' <span class="f">'+n+' new</span>':'')+'<small>'+l.length+' detailed notes app ke andar, offline khulte hain</small></span>'+ic('chev',18)+'</button>'}
function notesTab(){navOn('home');hdr('Detailed notes','Offline, app ke andar',true);var l=itemList(),sec={};l.forEach(function(i){(sec[i.section||'Other']=sec[i.section||'Other']||[]).push(i)});
 var h='';Object.keys(sec).forEach(function(s){h+='<div class="sec"><div class="hd"><div class="label">'+esc(s)+'</div></div>'+sec[s].map(function(i){
  return '<button class="btn" data-act="item" data-a="'+esc(i.id)+'" style="margin:8px 0 0;width:100%"><span class="ic">'+ic(i.kind==='html'?'doc':'book',18)+'</span><span class="tx">'+esc(i.title)+((!i.bundled&&isNew(i))?' <span class="f">NEW</span>':'')+'<small>'+esc(i.desc||'')+(isCached(i)?'':' · tap par download hoga')+'</small></span>'+ic('chev',18)+'</button>'}).join('')+'</div>'});
 app.innerHTML=h||'<div class="empty">Abhi koi extra note nahi hai.</div>'}
/* ---------- actions ---------- */
function toggleStar(k){var i=SAVED.indexOf(k);if(i>=0)SAVED.splice(i,1);else SAVED.push(k);ls('saved',JSON.stringify(SAVED));return i<0}
document.addEventListener('click',function(e){var el=e.target.closest('[data-act]');if(!el)return;var a=el.dataset.act,v=el.dataset.a;
 if(a==='star'){e.stopPropagation();var on=toggleStar(v);toast(on?'Saved':'Hataya');route2();return}
 if(a==='fb'){var fid=FB;closeReader();if(fid)openItem(fid);return}
 if(a==='go')return go(v);
 if(a==='chap')return go('#/c/'+encodeURIComponent(v));
 if(a==='tab')return go(v==='home'?'#/':'#/'+v);
 if(a==='done'){var on2=toggleDone(v);bumpStreak();toast(on2?'Chapter done':'Hataya');route2();return}
 if(a==='cache'){return clearCache()}
 if(a==='fcflip'){FC.flip=!FC.flip;cardsScreen();return}
 if(a==='fcnext'){FC.i++;FC.flip=false;cardsScreen();return}
 if(a==='fcgrade'){fcGrade(v);return}
 if(a==='fcsub'){FC.sub=v;FC.i=0;FC.flip=false;cardsScreen();return}
 if(a==='qzstart'){qzStart(v);return}
 if(a==='qzans'){qzAnswer(v);return}
 if(a==='ptog'){return pomoToggle()}
 if(a==='preset'){return pomoSet(+v)}
 if(a==='preset0'){return pomoReset()}
 if(a==='back'){window.goBack();return}
 if(a==='lang'){LANG=v;ls('lang',v);toast(v==='en'?'English notes':'Hindi notes');route2();return}
 if(a==='ext'){window.location.href=v;return}
 if(a==='pdf')return openReader(el.dataset.f,el.dataset.t,+el.dataset.from||1,el.dataset.k);
 if(a==='chpyq'){tabState.pyq.ch=v||null;tabState.pyq.sub='';tabState.pyq.n=40;if(location.hash==='#/pyq')pyqTab();else go('#/pyq');return}
 if(a==='pf'){tabState.pyq.sub=v;tabState.pyq.n=40;pyqTab();return}
 if(a==='pt'){tabState.pyq.type=v;tabState.pyq.n=40;pyqTab();return}
 if(a==='more'){tabState.pyq.n+=40;pyqList();return}
 if(a==='item')return openItem(v);
 if(a==='ask')return ask(el.dataset.c||(!$('#rd').hidden?($('#rtitle').textContent||'').slice(0,60):''));
 if(a==='sync')return syncContent(true);
 if(a==='rclose')return closeReader();
 if(a==='nupd')return checkNote(NOTEID,true);
 if(a==='nupdc')return checkChapter(v);
 if(a==='dark'){ls('theme',document.documentElement.classList.contains('light')?'dark':'light');themeFade();applyTheme();themeIcon();route2();var ap=document.getElementById('app');if(ap)ap.classList.remove('vin','vin-b');return}
 if(a==='zin')return zoomTo(Z*1.4);if(a==='zout')return zoomTo(Z/1.4);
 if(a==='rrange')return setRange(+el.dataset.from);
});
function route2(){var y=window.scrollY;route();window.scrollTo(0,y)}
window.addEventListener('hashchange',route);
window.goBack=function(){if(!$('#rd').hidden){closeReader();return true}var h=location.hash||'#/';if(h==='#/'||h==='')return false;if(/^#\/hub\/[a-z]+$/.test(h)){go('#/hub');return true}if(/^#\/(pyq|saved|more|notes|hub)$/.test(h)){go('#/');return true}history.back();return true};
function ask(){if(window.toast)toast('Ask Instinct abhi uplabdh nahi')}
/* ---------- live content layer ---------- */
var BASE=window.UPDATE_BASE||'',CN='bams-c1',ITEMS={},LAST=ls('cl')||'',SYNC={busy:false,msg:''};
function jparse(t,d){try{var v=JSON.parse(t);return v==null?d:v}catch(e){return d}}
function loadItems(m){ITEMS={};var sd=window.__seed;if(sd&&sd.items)sd.items.forEach(function(i){ITEMS[i.id]=i});var b=window.__bundled||[];b.forEach(function(i){ITEMS[i.id]=i});
 var rm=m||jparse(ls('cm'),{items:[]});(rm.items||[]).forEach(function(i){var o=ITEMS[i.id];if(!o||(i.rev||0)>(o.rev||0)){ITEMS[i.id]=i}});(rm.remove||[]).forEach(function(id){delete ITEMS[id]})}
function itemList(){return Object.keys(ITEMS).map(function(k){return ITEMS[k]}).sort(function(a,b){return String(b.added||'').localeCompare(String(a.added||''))||String(a.title).localeCompare(b.title)})}
function seen(){return jparse(ls('seen'),{})}
function isNew(i){if(window.OFFLINE_ONLY||window.QUIET_BADGES)return false;return !seen()[i.id]||seen()[i.id]<(i.rev||1)}
function markSeen(i){var s=seen();s[i.id]=i.rev||1;ls('seen',JSON.stringify(s))}
function itemKey(i){return 'https://'+location.host+'/__c/'+encodeURIComponent(i.id)+'/'+(i.rev||1)}
function absUrl(i){var u=/^https?:/.test(i.url||'')?i.url:BASE+(i.url||i.file);if(/^https?:/.test(u)&&window.NOTES_PROXY)return window.NOTES_PROXY(u);return u}
var NOTEID=null,MANC=null,MANT=0;
function dlRev(i){return ls('ci:'+i.id)||''}
function parsePageJson(d){
 var c=(d&&d.result&&d.result.content)||[],txt=null;
 for(var i=0;i<c.length&&!txt;i++){var ch=c[i].children||[],s='';for(var j=0;j<ch.length;j++){if(typeof ch[j]==='string')s+=ch[j]}s=s.trim();if(s.charAt(0)==='{')txt=s}
 if(!txt)throw new Error('manifest not found');
 return JSON.parse(txt)}
function legacyManifest(now){var u=window.UPDATE_MANIFEST;
 if(!u){if(!BASE)return Promise.reject(new Error('no manifest'));
  return tfetch(purl(BASE+'manifest.json?t='+now),10000,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})}
 return tfetch(purl(u)+(u.indexOf('?')>0?'&':'?')+'t='+now,12000,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(parsePageJson)}
function purl(u){return (/^https?:/.test(u)&&window.NOTES_PROXY)?window.NOTES_PROXY(u):u}
function fetchManifest(){
 var idx=window.UPDATE_INDEX,now=Date.now();
 if(MANC&&now-MANT<60000)return Promise.resolve(MANC);
 function fin(m){MANC=m;MANT=Date.now();return m}
 if(!idx)return legacyManifest(now).then(fin);
 return tfetch(purl(idx)+(idx.indexOf('?')>0?'&':'?')+'t='+now,12000,{cache:'no-store'}).then(function(r){
   if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(d){
   var ix=parsePageJson(d);
   if(!ix||!ix.shards||!Object.keys(ix.shards).length)throw new Error('empty index');
   var secs=Object.keys(ix.shards);
   return Promise.all(secs.map(function(sec){
     return tfetch(purl('https://api.telegra.ph/getPage/'+ix.shards[sec]+'?return_content=true&t='+now),12000,{cache:'no-store'})
      .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
      .then(function(x){return {sec:sec,items:(parsePageJson(x).items||[])}})
      .catch(function(){return {sec:sec,fail:true}})
   })).then(function(res){
     var items=[],failed=[];
     res.forEach(function(x){if(x.fail)failed.push(x.sec);else items=items.concat(x.items)});
     if(failed.length){var prev=jparse(ls('cm'),{items:[]});
       (prev.items||[]).forEach(function(it){if(failed.indexOf(it.section||'Other')>=0)items.push(it)})}
     return fin({v:ix.v||0,updated:ix.updated||'',count:ix.count||items.length,items:items,failed:failed})
   })
 }).catch(function(){return legacyManifest(now).then(fin)})
}
function mergeTree(t){if(!t||!t.chapters)return 0;var added=0;for(var k in t.chapters){if(!C[k])added++;C[k]=t.chapters[k]}if(t.subjects&&t.subjects.length){D.subjects=t.subjects;C=D.chapters}if(t.updated)D.updated=t.updated;buildIdx();return added}
function fetchTree(m){var u=(m&&m.tree)||window.UPDATE_TREE||'';if(!u)return Promise.resolve(0);return tfetch(purl(u)+(u.indexOf('?')>0?'&':'?')+'t='+Date.now(),12000,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(mergeTree).catch(function(){return 0})}
function checkNote(id,manual){if(!id||window.OFFLINE_ONLY)return Promise.resolve(false);
 return fetchManifest().then(function(m){
  ls('cm',JSON.stringify(m));loadItems(m);
  var i=ITEMS[id];if(!i)throw new Error('note missing');
  var rv=String(i.rev||1);
  if(!i.bundled&&dlRev(i)!==rv){
   if(manual)toast('Naya version mila, download ho raha hai…');
   return download(i).then(function(){return reloadNote(id,true)})}
  if(manual)toast('Sab up to date');
  return false
 }).catch(function(e){if(manual)toast(navigator.onLine?'Update nahi hua, purane notes chal rahe hain':'Internet nahi hai, purane notes chal rahe hain');return false})}
function reloadNote(id,changed){var i=ITEMS[id];if(!i||NOTEID!==id)return Promise.resolve(false);
 if(i.bundled&&i.kind==='html')return fetch(i.file).then(function(r){return r.text()}).then(function(t){showHtml(i.title,t,id)});
 return getBlob(i).then(function(b){return b.text()}).then(function(t){showHtml(i.title,t,id);if(changed)toast('Notes update ho gaye')})}
function isCached(i){return i.bundled||ls('ci:'+i.id)==String(i.rev||1)}
function sha(buf){return crypto.subtle.digest('SHA-256',buf).then(function(h){return Array.prototype.map.call(new Uint8Array(h),function(b){return('0'+b.toString(16)).slice(-2)}).join('')})}
function tfetch(u,ms,opt){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms);opt=opt||{};opt.signal=c.signal;return fetch(u,opt).then(function(r){clearTimeout(t);return r},function(e){clearTimeout(t);throw e})}
function download(i){if(!absUrl(i)){toast('अभी उपलब्ध नहीं');return Promise.reject(new Error('no url'))}return tfetch(absUrl(i),120000,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer()}).then(function(buf){
  var chk=i.sha256?sha(buf).then(function(h){if(h!==i.sha256)throw new Error('checksum mismatch')}):Promise.resolve();
  return chk.then(function(){return caches.open(CN)}).then(function(c){return c.put(itemKey(i),new Response(new Blob([buf],{type:i.kind==='html'?'text/html':'application/pdf'})))}).then(function(){ls('ci:'+i.id,String(i.rev||1));cleanOld(i)})})}
function cleanOld(i){caches.open(CN).then(function(c){c.keys().then(function(ks){ks.forEach(function(k){var u=k.url,pre='https://'+location.host+'/__c/'+encodeURIComponent(i.id)+'/';if(u.indexOf(pre)===0&&u!==itemKey(i))c.delete(k)})})})}
function getBlob(i){return caches.open(CN).then(function(c){return c.match(itemKey(i))}).then(function(r){if(r&&isCached(i))return r.blob();
  if(!BASE&&!/^https?:/.test(i.url||''))throw new Error('Update server set nahi hai');return download(i).then(function(){return caches.open(CN)}).then(function(c){return c.match(itemKey(i))}).then(function(r){return r.blob()})})}
function sibHtml(i){var l=itemList().filter(function(x){return x.chapter===i.chapter&&x.kind!=='pdf'&&x.id!==i.id});return l.length?l[0].id:null}
function openItem(id){var i=ITEMS[id];if(!i)return;markSeen(i);
 if(i.bundled&&i.kind==='pdf')return openReader('item:'+id,i.title,1,null,i.file);
 if(i.bundled&&i.kind==='html')return fetch(i.file).then(function(r){return r.text()}).then(function(t){showHtml(i.title,t,id);checkNote(id,false)}).catch(function(){toast('Note nahi khul paya')});
 toast(isCached(i)?'Khul raha hai…':'Download ho raha hai…');
 getBlob(i).then(function(b){
  if(i.kind==='html')return b.text().then(function(t){showHtml(i.title,t,id)});
  openReader('item:'+id,i.title,1,null,URL.createObjectURL(b),sibHtml(i))
 }).catch(function(e){toast('Yeh note abhi download nahi hua. Thodi der baad try karo.')})}
function showHtml(title,t,id){TOTAL=0;DOC=null;NOTEID=id||null;var rd=$('#rd');tools(false);rd.hidden=false;rdIn();document.body.style.overflow='hidden';RF=null;GEN++;
 $('#rtitle').textContent=title;$('#rpg').textContent='';
 $('#rtabs').innerHTML=id?'<button data-act="nupd">'+ic('refresh',13)+' Update notes</button>':'';
 msg('');var rin=$('#rin');rin.style.width='100%';
 rin.innerHTML='<div class="skel" id="rsk"><div class="dl"><i></i>Note khul raha hai…</div><div class="sk h"></div><div class="sk"></div><div class="sk s"></div><div class="sk"></div><div class="sk xs"></div><div class="sk"></div><div class="sk s"></div><div class="sk"></div></div>';
 var f=document.createElement('iframe');f.setAttribute('sandbox','');
 f.style.cssText='width:100%;height:'+($('#rsc').clientHeight-4)+'px;border:0';
 f.srcdoc=(/<meta[^>]+viewport/i.test(t)?'':'<meta name=viewport content="width=device-width,initial-scale=1">')+t;
 f.onload=function(){var sk=document.getElementById('rsk');if(sk)sk.remove()};
 rin.appendChild(f)}
function syncContent(manual){if(window.OFFLINE_ONLY)return Promise.resolve();if(SYNC.busy)return Promise.resolve();
 if(!BASE&&!window.UPDATE_MANIFEST){SYNC.msg='Live updates abhi band hain (server set nahi).';return Promise.resolve()}
 if(!navigator.onLine&&!manual){return Promise.resolve()}
 SYNC.busy=true;SYNC.msg='Check ho raha hai…';refreshMore();
 return fetchManifest().then(function(m){
  if(!m||!Array.isArray(m.items))throw new Error('manifest galat');
  var before=jparse(ls('cm'),{items:[]}),old={};(before.items||[]).forEach(function(i){old[i.id]=i.rev||1});
  ls('cm',JSON.stringify(m));loadItems(m);
  var todo=itemList().filter(function(i){return !i.bundled&&ls('ci:'+i.id)&&!isCached(i)}),fresh=itemList().filter(function(i){return !i.bundled&&(old[i.id]==null||old[i.id]<(i.rev||1))}).length;
  var done=0;return todo.reduce(function(p,i){return p.then(function(){return download(i).then(function(){done++;SYNC.msg='Download '+done+'/'+todo.length+'…';refreshMore()},function(){})})},Promise.resolve()).then(function(){
   LAST=new Date().toLocaleString();ls('cl',LAST);SYNC.msg=fresh?fresh+' naye/updated notes aaye':(SYNC.msg='Sab up to date');if(m.failed&&m.failed.length)SYNC.msg='Kuch subjects se connect nahi hua, purane notes chal rahe hain';
   if(todo.length-done>0)SYNC.msg+=' ('+(todo.length-done)+' download baaki, dobara try karenge)'})
 }).catch(function(e){SYNC.msg=''}).then(function(){SYNC.busy=false;refreshMore();refreshHome()})}
function refreshMore(){if(location.hash==='#/more')moreTab(true)}
function refreshHome(){var h=location.hash||'#/';if(h==='#/'||h===''){var b=$('#nb');if(b)b.innerHTML=notesBanner()}else if(h==='#/notes')notesTab()}

/* ---------- v11: study hub ---------- */
function themeIcon(){var b=document.querySelector('#thbtn use');if(b)b.setAttribute('href',document.documentElement.classList.contains('light')?'#i-sun':'#i-moon')}
function splashOut(){setTimeout(function(){var s=document.getElementById('splash');if(!s)return;s.classList.add('gone');setTimeout(function(){s.style.display='none'},420)},650)}
var RO=null;
function revealInit(){if(!('IntersectionObserver' in window))return;
 RO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');RO.unobserve(e.target)}})},{rootMargin:'0px 0px -4% 0px'});
 var mo=new MutationObserver(function(){clearTimeout(mo._t);mo._t=setTimeout(revealScan,30)});
 mo.observe(app,{childList:true});revealScan()}
function revealScan(){if(!RO)return;
 var els=app.querySelectorAll('.card,.btn,.ch,.tile,.hcard,.srow,.hero,.fc,.timer,.prow');
 Array.prototype.forEach.call(els,function(el){if(el.dataset.rv)return;el.dataset.rv='1';el.classList.add('rv');RO.observe(el)})}
function lecCount(){var n=0;for(var k in C){if(C[k].lec&&C[k].lec.length)n++}return n}
function cacheInfo(){return 'Tap karke dekho kitna data offline hai'}
function cacheSize(){if(!window.caches||!window.CN)return;caches.open(CN).then(function(c){return c.keys().then(function(ks){
 var ps=ks.map(function(k){return c.match(k).then(function(r){return r?r.blob():null}).then(function(b){return b?b.size:0}).catch(function(){return 0})});
 return Promise.all(ps).then(function(sz){var b=sz.reduce(function(a,x){return a+x},0);var el=document.getElementById('cinfo');
  if(el)el.textContent=ks.length+' files · '+(b>1048576?(b/1048576).toFixed(1)+' MB':Math.round(b/1024)+' KB')+' · tap to clear'})})}).catch(function(){})}
function clearCache(){if(!window.caches)return;caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}).then(function(){
 ls('ci:clear','1');Object.keys(ITEMS).forEach(function(id){try{localStorage.removeItem('ci:'+id)}catch(e){}});toast('Offline cache clear ho gaya');hubHome()})}
function hubHome(){navOn('hub');hdr('Study Hub','Streak · Focus · Flashcards · Progress',false);
 var st=streakN(),doneN=DONE.length,totCh=Object.keys(C).length;
 var h='<div class="ttl pad"><div class="label">Study hub</div><div class="display" style="margin-top:6px">Aaj ka focus</div></div>';
 h+='<div class="hubgrid">'+
 '<div class="hcard"><span class="ic">'+ic('flame',17)+'</span><span class="label">Streak</span><span class="big">'+st+'<small>din</small></span></div>'+
 '<div class="hcard"><span class="ic">'+ic('check-circle',17)+'</span><span class="label">Chapters done</span><span class="big">'+doneN+'<small>/'+totCh+'</small></span></div>'+
 '<button class="hcard" data-act="go" data-a="#/hub/focus"><span class="ic">'+ic('timer',17)+'</span><span class="label">Focus timer</span><span class="big">'+pomoLeftTxt()+'</span></button>'+
 '<button class="hcard" data-act="go" data-a="#/hub/cards"><span class="ic">'+ic('cards',17)+'</span><span class="label">Flashcards</span><span class="big">'+D.pyq.length+'<small>cards</small></span></button>'+
 '</div>';
 h+='<div class="sec"><div class="hd"><div class="label">Practice</div></div>'+
 '<button class="btn" data-act="go" data-a="#/hub/test"><span class="ic">'+ic('target',18)+'</span><span class="tx">Self test<small>10 sawal · score phone me save hota hai</small></span>'+ic('chev',18)+'</button>'+
 '<button class="btn" data-act="go" data-a="#/hub/lect"><span class="ic">'+ic('play',18)+'</span><span class="tx">Lectures<small>'+lecCount()+' chapters ke video lectures</small></span>'+ic('chev',18)+'</button></div>';
 var rec=openChapters();
 h+='<div class="sec"><div class="hd"><div class="label">Continue studying</div></div>'+
 (rec.length?rec.map(function(k){return chRow(k,true)}).join(''):'<div class="small">Abhi tak koi chapter nahi khola. Home se shuru karein.</div>')+'</div>';
 h+='<div class="sec"><div class="hd"><div class="label">Subject progress</div></div>';
 D.subjects.forEach(function(sp){var p=subjProg(sp),pc=p.tot?Math.round(p.dn/p.tot*100):0;
  h+='<div class="prow"><div class="top"><b>'+esc(sp.name)+'</b><span>'+p.dn+'/'+p.tot+' · '+pc+'%</span></div><div class="prog"><i style="width:'+pc+'%"></i></div></div>'});
 h+='</div>';
 h+='<div class="sec"><button class="btn" data-act="cache"><span class="ic">'+ic('layers',18)+'</span><span class="tx">Offline cache<small id="cinfo">'+cacheInfo()+'</small></span>'+ic('chev',18)+'</button></div>';
 app.innerHTML=h;cacheSize()}
function hubScreen(n){
 if(n==='focus')return focusScreen();
 if(n==='cards')return cardsScreen();
 if(n==='test')return testScreen();
 if(n==='lect')return lectScreen();
 return hubHome()}
/* pomodoro */
var POMO={min:25,left:25*60,run:false,iv:null,sess:(ls('pomoD')===dkey(new Date())?(+ls('pomoN')||0):0)};
function pomoLeftTxt(){return Math.floor(POMO.left/60)+':'+('0'+(POMO.left%60)).slice(-2)}
function pomoStop(){if(POMO.iv){clearInterval(POMO.iv);POMO.iv=null}}
function paintPomo(){var t=document.getElementById('pt');if(t)t.textContent=pomoLeftTxt();var b=document.getElementById('pbtn');if(b)b.textContent=POMO.run?'Pause':'Start'}
function pomoToggle(){POMO.run=!POMO.run;if(POMO.run){bumpStreak();pomoStop();POMO.iv=setInterval(pomoTick,1000)}else pomoStop();paintPomo()}
function pomoTick(){if(POMO.left>0){POMO.left--;paintPomo()}else{POMO.run=false;pomoStop();POMO.sess++;ls('pomoN',String(POMO.sess));ls('pomoD',dkey(new Date()));toast('Session poora, 5 min break lo');focusScreen()}}
function pomoSet(m){POMO.min=m;POMO.left=m*60;POMO.run=false;pomoStop();focusScreen()}
function pomoReset(){POMO.left=POMO.min*60;POMO.run=false;pomoStop();focusScreen()}
function focusScreen(){navOn('hub');hdr('Focus timer','Pomodoro · ek session 25 min',true);
 var h='<div class="timer card"><div class="label">Focus</div><div class="t" id="pt">'+pomoLeftTxt()+'</div><div class="s">'+POMO.sess+' session aaj · '+POMO.min+' min ka set</div></div>';
 h+='<div class="seg"><button class="'+(POMO.min===25?'on':'')+'" data-act="preset" data-a="25">25m Focus</button><button class="'+(POMO.min===15?'on':'')+'" data-act="preset" data-a="15">15m Sprint</button><button class="'+(POMO.min===5?'on':'')+'" data-act="preset" data-a="5">5m Break</button></div>';
 h+='<div class="row2" style="margin-top:14px"><button class="btn pri" data-act="ptog" style="justify-content:center"><span class="tx" id="pbtn">'+(POMO.run?'Pause':'Start')+'</span></button><button class="btn" data-act="preset0" style="justify-content:center"><span class="tx">Reset</span></button></div>';
 h+='<div class="sec"><div class="small">Timer phone me chalta hai, app band karne par ruk jata hai. Session poora hone par streak me ginti hoti hai.</div></div>';
 app.innerHTML=h}
/* flashcards */
var FC={sub:'',i:0,flip:false};
function fcDeck(){return D.pyq.filter(function(x){return !FC.sub||x.subjectKey===FC.sub})}
function fcStat(){return jparse(ls('fcStat'),{k:0,n:0})}
function fcGrade(g){var st=fcStat();if(g==='k')st.k++;else st.n++;ls('fcStat',JSON.stringify(st));bumpStreak();FC.i++;FC.flip=false;cardsScreen()}
function cardsScreen(){navOn('hub');hdr('Flashcards','Sawal samne, jawab peeche',true);
 var deck=fcDeck(),tot=deck.length;if(FC.i>=tot)FC.i=0;
 var x=deck[FC.i],ch=x&&x.chapter&&C[x.chapter],st=fcStat();
 var h='<div class="chips"><button class="chip '+(!FC.sub?'on':'')+'" data-act="fcsub" data-a="">Sab</button>'+
 Object.keys(SK).map(function(k){return '<button class="chip '+(FC.sub===k?'on':'')+'" data-act="fcsub" data-a="'+k+'">'+esc(SK[k])+'</button>'}).join('')+'</div>';
 h+='<div class="cnt" style="margin-top:12px"><span>'+(FC.i+1)+' / '+tot+'</span><span>'+st.k+' yaad · '+st.n+' bhoola</span></div>';
 if(!x){h+='<div class="empty">Is subject me koi sawal nahi mila.</div>';app.innerHTML=h;return}
 h+='<div class="fc" data-act="fcflip"><div class="meta">'+esc(SK[x.subjectKey]||x.subject)+' · '+esc(x.type)+' · '+esc(x.marks)+' mark'+(x.marks==1?'':'s')+'</div>'+
 '<div class="qt">'+esc(x.q)+'</div>';
 if(FC.flip){
  h+='<div class="ans" style="border-top:1px solid rgba(255,255,255,.09);padding-top:12px"><div class="meta" style="margin-bottom:4px">Jawab yahan milega</div>'+
   (ch?'<b>'+esc(ch.t)+'</b>':'Chapter link nahi mila')+
   '<br><span class="hint">'+esc(x.exam||'')+'</span></div>';
  if(ch)h+='<div class="chips" style="padding:0;margin-top:10px"><button class="chip" data-act="chap" data-a="'+esc(x.chapter)+'">'+ic('book',12)+' notes kholo</button></div>';
 } else {
  h+='<div class="hint">Tap karke jawab dekho</div>';
 }
 h+='</div>';
 h+='<div class="fcbtns">'+(FC.flip?'<button class="btn" data-act="fcgrade" data-a="n" style="background:rgba(224,103,79,.12);border-color:rgba(224,103,79,.28)"><span class="tx">Nahi yaad</span></button><button class="btn pri" data-act="fcgrade" data-a="k"><span class="tx">Yaad tha</span></button>':'<button class="btn" data-act="fcflip" style="justify-content:center"><span class="tx">Jawab dekho</span>'+ic('swipe',16)+'</button>')+'</div>';
 h+='<div class="sec"><div class="small">PYQ sawal me answer key nahi hoti, isliye jawab chapter ke notes me kholte hain aur aap khud grade karte ho.</div></div>';
 app.innerHTML=h}
/* self test */
var QZ={sub:'',list:[],i:0,score:0,done:false};
function qzPool(){return D.pyq.filter(function(x){return !QZ.sub||x.subjectKey===QZ.sub})}
function qzStart(sub){QZ.sub=sub||'';var pool=qzPool().slice(),pick=[];
 while(pick.length<10&&pool.length){pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}
 QZ.list=pick;QZ.i=0;QZ.score=0;QZ.done=false;bumpStreak();testScreen()}
function qzAnswer(g){if(QZ.done)return;if(g==='k')QZ.score++;QZ.i++;
 if(QZ.i>=QZ.list.length){QZ.done=true;var pct=Math.round(QZ.score/QZ.list.length*100);ls('qzLast',String(pct));
  var best=+(ls('qzBest')||0);if(pct>best)ls('qzBest',String(pct));bumpStreak()}
 testScreen()}
function testScreen(){navOn('hub');hdr('Self test','10 sawal · score phone me',true);
 var best=ls('qzBest'),last=ls('qzLast');
 var h='<div class="chips"><button class="chip '+(!QZ.sub?'on':'')+'" data-act="qzstart" data-a="">Sab subjects</button>'+
 Object.keys(SK).map(function(k){return '<button class="chip '+(QZ.sub===k?'on':'')+'" data-act="qzstart" data-a="'+k+'">'+esc(SK[k])+'</button>'}).join('')+'</div>';
 if(!QZ.list.length){
  h+='<div class="empty"><div class="ic">'+ic('target',20)+'</div>10 sawal ka quick test.<br>Upar se subject chuno, phir shuru karo.'+(best?'<br><br>Best score: <b>'+best+'%</b>':'')+'</div>';
  h+='<div class="row2"><button class="btn pri" data-act="qzstart" data-a="" style="justify-content:center"><span class="tx">Test shuru karo</span></button></div>';
  app.innerHTML=h;return}
 if(QZ.done){
  var pct=Math.round(QZ.score/QZ.list.length*100);
  h+='<div class="card" style="margin:12px 18px 0;text-align:center;padding:26px"><div class="label">Score</div><div style="font-size:44px;font-weight:700;letter-spacing:-2px;margin:6px 0">'+QZ.score+'<span style="font-size:20px;color:var(--mu)">/'+QZ.list.length+'</span></div><div class="small">'+pct+'% · '+(pct>=80?'shandar':pct>=50?'theek hai':'aur revision chahiye')+'</div>'+
  '<div class="small" style="margin-top:8px">Best: '+esc(ls('qzBest')||'0')+'%</div></div>';
  h+='<div class="row2" style="margin-top:12px"><button class="btn pri" data-act="qzstart" data-a="'+esc(QZ.sub)+'" style="justify-content:center"><span class="tx">Phir se</span></button><button class="btn" data-act="go" data-a="#/hub" style="justify-content:center"><span class="tx">Hub</span></button></div>';
  app.innerHTML=h;return}
 var x=QZ.list[QZ.i];
 h+='<div class="cnt" style="margin-top:12px"><span>Sawal '+(QZ.i+1)+' / '+QZ.list.length+'</span><span>Score '+QZ.score+'</span></div>';
 h+='<div class="fc"><div class="meta">'+esc(SK[x.subjectKey]||x.subject)+' · '+esc(x.type)+' · '+esc(x.marks)+' marks</div><div class="qt">'+esc(x.q)+'</div>'+
 (x.chapter&&C[x.chapter]?'<div class="chips" style="padding:0"><button class="chip" data-act="chap" data-a="'+esc(x.chapter)+'">'+ic('book',12)+' notes</button></div>':'')+'</div>';
 h+='<div class="fcbtns"><button class="btn" data-act="qzans" data-a="n" style="background:rgba(224,103,79,.12);border-color:rgba(224,103,79,.28)"><span class="tx">Nahi aata</span></button><button class="btn pri" data-act="qzans" data-a="k"><span class="tx">Aata hai</span></button></div>';
 h+='<div class="sec"><div class="small">Aap khud grade karte ho, app koi answer check nahi karta. Best score: '+esc(best||'–')+'%'+(last?' · last '+esc(last)+'%':'')+'</div></div>';
 app.innerHTML=h}
/* lectures */
function lectScreen(){navOn('hub');hdr('Lectures','Video lectures, chapter wise',true);
 var h='',rows=0;
 D.subjects.forEach(function(sp){var list=[];
  sp.papers.forEach(function(p){p.groups.forEach(function(g){g.ch.forEach(function(k){if(C[k]&&C[k].lec&&C[k].lec.length)list.push(k)})})});
  if(!list.length)return;rows+=list.length;
  h+='<div class="sec"><div class="hd"><div class="label">'+esc(sp.name)+' · '+list.length+'</div></div>';
  list.forEach(function(k){var c=C[k],l=c.lec[0];
   h+='<button class="btn" data-act="ext" data-a="https://www.youtube.com/watch?v='+esc(l.id)+'" style="margin:8px 0 0;width:100%"><span class="ic">'+ic('play',18)+'</span><span class="tx">'+esc(c.t)+'<small>'+c.lec.length+' lecture'+(c.lec.length>1?'s':'')+' · '+esc(l.c||'')+'</small></span>'+ic('ext',16)+'</button>'});
  h+='</div>'});
 app.innerHTML=h||'<div class="empty">Koi lecture nahi mila.</div>'}

/* ---------- PDF reader ---------- */
var pdfjs=window['pdfjs-dist/build/pdf']||window.pdfjsLib,FB=null,DOC=null,RF=null,RT='',RK=null,Z=1,OBS=null,Q=Promise.resolve(),GEN=0,FROM=1,TOTAL=0,TWO=null;
var WREADY=null;
function workerReady(){if(WREADY)return WREADY;if(!pdfjs)return Promise.resolve();
 pdfjs.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';
 WREADY=fetch('pdfjs/pdf.worker.min.js').then(function(r){return r.text()}).then(function(t){pdfjs.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([t],{type:'application/javascript'}))}).catch(function(){});return WREADY}
function isImg(f){return /\.(jpe?g|png)$/i.test(f)}
function msg(t){$('#rmsg').textContent=t||''}
function tools(on){['zin','zout'].forEach(function(a){var b=document.querySelector('[data-act='+a+']');if(b)b.style.display=on?'':'none'})}
function openReader(f,title,from,k,uo,fb){FB=fb||null;tools(true);var rd=$('#rd');rd.hidden=false;rdIn();document.body.style.overflow='hidden';RF=f;RT=title;RK=k;Z=1;FROM=from||1;
 $('#rtitle').textContent=title;$('#rpg').textContent='–';$('#rtabs').innerHTML='';$('#rin').innerHTML='';$('#rin').style.width='100%';msg('Khul raha hai…');$('#rsc').scrollTop=0;
 var url=uo||local(f);GEN++;var g=GEN;
 if(isImg(f)){$('#rin').innerHTML='<div class="pg" style="aspect-ratio:auto"><img src="'+esc(url)+'" style="width:100%;display:block"></div>';msg('');return}
 if(!pdfjs){msg('PDF reader load nahi hua.');return}
 DOC=null;
 workerReady().then(function(){return pdfjs.getDocument({url:url,disableRange:true,disableStream:true,disableAutoFetch:true}).promise}).then(function(doc){if(g!==GEN)return;DOC=doc;TOTAL=doc.numPages;msg('');
  var saved=+ls('rp:'+f)||0;
  buildPages(FROM,TOTAL,g);
  var tabs='';var c=RK&&C[RK];if(c){var x=null;['D','N','S'].forEach(function(t){var y=pdfOf(c,t);if(y&&y.f===f)x=y});if(x&&x.ex&&x.ex>1)tabs='<button data-act="rrange" data-from="1" class="'+(FROM===1?'on':'')+'">Poora ('+TOTAL+' pg)</button><button data-act="rrange" data-from="'+x.ex+'" class="'+(FROM>1?'on':'')+'">Sirf sawal (p.'+x.ex+'–'+TOTAL+')</button>'}
  if(FB)tabs+='<button data-act="fb">HTML</button>';
  $('#rtabs').innerHTML=tabs;
  if(saved>FROM&&saved<=TOTAL&&FROM===1){setTimeout(function(){var el=$('#rin').children[saved-1];if(el){$('#rsc').scrollTop=el.offsetTop-8;toast('Pichli baar page '+saved+' tak padha tha')}},150)}
 }).catch(function(err){if(g!==GEN)return;msg('Yeh note abhi download nahi hua. Thodi der baad try karo.');if(FB)$('#rtabs').innerHTML='<button data-act="fb">HTML version</button>'})}
function setRange(from){if(!RF)return;var g=GEN;FROM=from;buildPages(from,TOTAL,g);$('#rsc').scrollTop=0;
 var b=$('#rtabs').children;if(b.length){b[0].classList.toggle('on',from===1);b[1].classList.toggle('on',from>1)}}
function buildPages(from,to,g){if(OBS)OBS.disconnect();var rin=$('#rin');rin.innerHTML='';
 DOC.getPage(from).then(function(p){var vp=p.getViewport({scale:1});var ar=vp.width+'/'+vp.height;
  for(var n=from;n<=to;n++){var d=document.createElement('div');d.className='pg';d.dataset.n=n;d.style.aspectRatio=ar;d.innerHTML='<div class="ld">Page '+n+'</div>';rin.appendChild(d)}
  OBS=new IntersectionObserver(function(es){es.forEach(function(en){var d=en.target;if(en.isIntersecting)queue(d,g);else release(d)})},{root:$('#rsc'),rootMargin:'120% 0px'});
  Array.prototype.forEach.call(rin.children,function(d){OBS.observe(d)});updPg()})}
function queue(d,g){if(d._r||d._q)return;d._q=true;Q=Q.then(function(){if(g!==GEN||!DOC||!d.isConnected){d._q=false;return}return render(d,g)}).catch(function(){d._q=false})}
function render(d,g){var n=+d.dataset.n;return DOC.getPage(n).then(function(p){var vp1=p.getViewport({scale:1});var cssW=d.clientWidth||320;var dpr=Math.min(window.devicePixelRatio||1,2.5);var sc=cssW/vp1.width*dpr;
  var w=vp1.width*sc;if(w>2400)sc*=2400/w;var vp=p.getViewport({scale:sc});if(vp.width*vp.height>9e6)vp=p.getViewport({scale:sc*Math.sqrt(9e6/(vp.width*vp.height))});
  var cv=document.createElement('canvas');cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);
  d.style.aspectRatio=vp1.width+'/'+vp1.height;
  return p.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise.then(function(){if(g!==GEN)return;d.innerHTML='';d.appendChild(cv);d._r=true;d._q=false;d._z=Z})})}
function release(d){if(!d._r)return;d._r=false;d._q=false;d.innerHTML='<div class="ld">Page '+d.dataset.n+'</div>'}
function updPg(){if(!DOC||!RF){$('#rpg').textContent='';return}var sc=$('#rsc'),ch=$('#rin').children,mid=sc.scrollTop+sc.clientHeight/3,cur=FROM;
 for(var i=0;i<ch.length;i++){if(ch[i].offsetTop<=mid)cur=+ch[i].dataset.n;else break}
 $('#rpg').textContent=ch.length?cur+' / '+TOTAL:'–';if(RF&&cur>1)ls('rp:'+RF,cur)}
$('#rsc').addEventListener('scroll',function(){if(!updPg._t)updPg._t=setTimeout(function(){updPg._t=0;updPg()},120)});
function zoomTo(z,cx,cy){z=Math.max(1,Math.min(4,z));if(Math.abs(z-Z)<0.01)return;var sc=$('#rsc');cx=cx==null?sc.clientWidth/2:cx;cy=cy==null?sc.clientHeight/2:cy;
 var r=z/Z,l=(sc.scrollLeft+cx)*r-cx,t=(sc.scrollTop+cy)*r-cy;Z=z;$('#rin').style.width=(z*100)+'%';
 Array.prototype.forEach.call($('#rin').children,function(d){if(d._r){d._r=false;d._q=false}});
 sc.scrollLeft=l;sc.scrollTop=t;
 if(OBS){Array.prototype.forEach.call($('#rin').children,function(d){OBS.unobserve(d);OBS.observe(d)})}updPg()}
var P0=null;
function dist(t){var a=t[0],b=t[1];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
$('#rsc').addEventListener('touchstart',function(e){if(e.touches.length===2){P0={d:dist(e.touches),s:1,cx:(e.touches[0].clientX+e.touches[1].clientX)/2,cy:(e.touches[0].clientY+e.touches[1].clientY)/2}}},{passive:true});
$('#rsc').addEventListener('touchmove',function(e){if(P0&&e.touches.length===2){e.preventDefault();P0.s=dist(e.touches)/P0.d;var sc=$('#rsc'),rc=sc.getBoundingClientRect();$('#rin').style.transformOrigin=(sc.scrollLeft+P0.cx-rc.left)+'px '+(sc.scrollTop+P0.cy-rc.top)+'px';$('#rin').style.transform='scale('+Math.max(.5,Math.min(3,P0.s))+')'}},{passive:false});
$('#rsc').addEventListener('touchend',function(e){if(P0&&e.touches.length<2){var s=P0.s,cx=P0.cx,cy=P0.cy;P0=null;var ri=$('#rin');ri.style.transform='';ri.style.transformOrigin='0 0';var rc=$('#rsc').getBoundingClientRect();zoomTo(Z*s,cx-rc.left,cy-rc.top)}});
function closeReader(quiet){var rd=$('#rd');if(rd.hidden)return;
 var fin=function(){rd.hidden=true;rd.classList.remove('rin','rout');document.body.style.overflow='';GEN++;if(OBS)OBS.disconnect();if(DOC){try{DOC.destroy()}catch(e){}}DOC=null;$('#rin').innerHTML='';RF=null};
 if(quiet||RM)return fin();
 GEN++;if(OBS)OBS.disconnect();
 rdOut(fin)}
window.__test={rm:function(){return RM},sync:function(m){return syncContent(m)},items:function(){return ITEMS},openReader:openReader,route:route,closeReader:closeReader,state:function(){return{doc:!!DOC,pages:$('#rin').children.length,rendered:$('#rin').querySelectorAll('canvas').length,msg:$('#rmsg').textContent,pg:$('#rpg').textContent}}};
/* offline-state badges for chapter PDFs (lite build) */
(function(){var busy=false;function enc(u){return encodeURIComponent(u)}
function mark(b){var f=b.dataset.f;if(!f)return;if(!/^https?:/.test(f)){var sp0=b.querySelector('.ob');if(!sp0){sp0=document.createElement('small');sp0.className='ob';var tx0=b.querySelector('.tx')||b;tx0.appendChild(sp0)}sp0.textContent='App ke andar, offline';return}
 fetch('pdfhas/'+enc(f)).then(function(r){return r.text()}).then(function(t){var tag=t==='1'?'Offline saved':'Online · pehli baar save hoga';var sp=b.querySelector('.ob');if(!sp){sp=document.createElement('small');sp.className='ob';var tx=b.querySelector('.tx')||b;tx.appendChild(sp)}sp.textContent=tag}).catch(function(){})}
function scan(){if(busy)return;busy=true;setTimeout(function(){busy=false;
 [].slice.call(document.querySelectorAll('[data-act=pdf]:not([data-ck])')).forEach(function(b){b.setAttribute('data-ck','1');mark(b)})},120)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act=pdf]');if(b){setTimeout(function(){mark(b)},5000);setTimeout(function(){mark(b)},15000)}},true);
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan()})();
applyTheme();themeIcon();loadItems();route();revealInit();splashOut();setTimeout(function(){syncContent(false)},1500);setTimeout(function(){fetchManifest().then(function(m){return fetchTree(m)}).then(function(a){if(a)route()}).catch(function(){})},2500);window.addEventListener('online',function(){syncContent(false)});
})();
