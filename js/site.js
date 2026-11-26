(function(){
  "use strict";
  const $=s=>document.querySelector(s);
  const html=document.documentElement;
  const rmq=matchMedia("(prefers-reduced-motion:reduce)");
  let reduce=rmq.matches;
  rmq.addEventListener("change",e=>{reduce=e.matches});

  const themeBtn=$("#themeBtn");
  let theme;
  function applyTheme(n){
    theme=n;html.dataset.theme=n;
    const meta=$('meta[name="theme-color"]');
    if(meta) meta.content=n==="dark"?"#1A110E":"#FFF8F6";
  }
  applyTheme(html.dataset.theme||"dark");
  function syncGiscus(){
    const f=document.querySelector("iframe.giscus-frame");
    if(f&&f.contentWindow) f.contentWindow.postMessage({giscus:{setConfig:{theme:theme}}}, "https://giscus.app");
  }
  if(themeBtn) themeBtn.addEventListener("click",()=>{
    const next=theme==="dark"?"light":"dark";
    const commit=()=>{applyTheme(next);try{localStorage.setItem("theme",next)}catch(e){}syncGiscus()};
    if(reduce||!document.startViewTransition){commit();return}
    const r=themeBtn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    html.classList.add("vt-theme");
    const vt=document.startViewTransition(commit);
    vt.ready.then(()=>html.animate(
      {clipPath:["circle(0px at "+x+"px "+y+"px)","circle("+end+"px at "+x+"px "+y+"px)"]},
      {duration:560,easing:"cubic-bezier(.2,0,0,1)",pseudoElement:"::view-transition-new(root)"})).catch(()=>{});
    vt.finished.finally(()=>html.classList.remove("vt-theme"));
  });

  const bar=$("#bar"),big=$("#bigTitle"),ft=$("#ftitle"),topBtn=$("#topBtn");
  if(bar&&big&&ft){
    const BAR=64,END=22;
    let m=null,ticking=false;
    function measure(){
      const y=scrollY,r=big.getBoundingClientRect(),cs=getComputedStyle(big);
      const pt=parseFloat(cs.paddingTop),pl=parseFloat(cs.paddingLeft);
      const fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight)||fs*1.15;
      const k=END/fs,b=topBtn.getBoundingClientRect();
      m={x0:r.left+pl,y0:r.top+y+pt,x1:b.left+b.width/2+20+12,k:k,yDock:(BAR-lh*k)/2};
      m.travel=Math.max(48,m.y0-m.yDock);
    }
    function render(){
      ticking=false;
      const s=Math.max(0,scrollY),p=Math.min(1,s/m.travel);
      const e=p*p*(3-2*p);
      const k=1+(m.k-1)*e,x=m.x0+(m.x1-m.x0)*e,y=Math.max(m.yDock,m.y0-s);
      ft.style.transform="translate("+x.toFixed(2)+"px,"+y.toFixed(2)+"px) scale("+k.toFixed(4)+")";
      bar.style.setProperty("--p",e.toFixed(3));
      const c=p>=.98;
      if(c!==bar.classList.contains("collapsed")){bar.classList.toggle("collapsed",c);topBtn.tabIndex=c?0:-1}
    }
    function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(render)}}
    function relayout(){measure();render()}
    addEventListener("scroll",onScroll,{passive:true});
    addEventListener("resize",relayout,{passive:true});
    (document.fonts?document.fonts.ready:Promise.resolve()).then(relayout);
    relayout();ft.classList.add("ready");
    topBtn.addEventListener("click",()=>scrollTo({top:0,behavior:reduce?"auto":"smooth"}));
  }

  const snk=$("#snk"),snkT=$("#snkT");
  let snkTimer;
  function showSnk(t){
    if(!snk) return;
    snkT.textContent=t;snk.classList.add("on");
    clearTimeout(snkTimer);snkTimer=setTimeout(()=>snk.classList.remove("on"),2200);
  }
  window.ynuboSnack=showSnk;

  document.addEventListener("click",async e=>{
    const btn=e.target.closest("[data-copy]");
    if(!btn) return;
    const value=btn.getAttribute("data-copy");
    try{await navigator.clipboard.writeText(value);showSnk("Скопировано")}
    catch(err){
      const ta=document.createElement("textarea");
      ta.value=value;ta.style.cssText="position:fixed;opacity:0";
      document.body.appendChild(ta);ta.select();
      try{document.execCommand("copy");showSnk("Скопировано")}catch(e2){showSnk("Не вышло — скопируй вручную")}
      ta.remove();
    }
  });

  const PRESS="a.item,button.item,.icon-btn";
  document.addEventListener("pointerdown",e=>{
    const el=e.target.closest(PRESS);if(!el||e.button>0)return;
    let w=null,grow=null,done=false;
    const start=()=>{
      if(w)return;el.classList.add("pressed");if(reduce)return;
      const r=el.getBoundingClientRect();
      const sx=el.offsetWidth/r.width||1,sy=el.offsetHeight/r.height||1;
      const px=(e.clientX-r.left)*sx,py=(e.clientY-r.top)*sy;
      const cx=el.offsetWidth/2,cy=el.offsetHeight/2,R=Math.hypot(cx,cy)*1.05;
      w=document.createElement("span");w.className="ripple";
      w.style.cssText="left:"+(cx-R)+"px;top:"+(cy-R)+"px;width:"+(2*R)+"px;height:"+(2*R)+"px";
      el.appendChild(w);
      const dx=(px-cx).toFixed(1),dy=(py-cy).toFixed(1);
      grow=w.animate([{transform:"translate("+dx+"px,"+dy+"px) scale(.08)"},{transform:"translate(0,0) scale(1)"}],
        {duration:Math.min(700,320+R*1.2),easing:"cubic-bezier(.2,0,0,1)",fill:"forwards"});
    };
    const t=e.pointerType==="touch"?setTimeout(()=>{if(!done)start()},60):(start(),0);
    let moved=false;const x0=e.clientX,y0=e.clientY;
    const move=ev=>{if(!w&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){moved=true;clearTimeout(t)}};
    const end=ev=>{
      done=true;clearTimeout(t);
      ["pointerup","pointercancel","pointerleave","pointermove"].forEach(n=>el.removeEventListener(n,n==="pointermove"?move:end));
      if(ev.type==="pointerup"&&!w&&!moved)start();
      el.classList.remove("pressed");
      if(!w)return;const ww=w,g=grow;
      try{g.updatePlaybackRate(2.6)}catch(_){}
      g.finished.catch(()=>{}).then(()=>ww.animate([{opacity:.12},{opacity:0}],
        {duration:260,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"}).finished).catch(()=>{}).then(()=>ww.remove());
    };
    el.addEventListener("pointermove",move);
    ["pointerup","pointercancel","pointerleave"].forEach(n=>el.addEventListener(n,end));
  });

  const page=$(".page");
  if(page){
    let st=0,relT=0,acc=0,ty=null;
    const curve=d=>.028*(1-Math.exp(-d/500));
    const atTop=()=>scrollY<=0;
    const atBottom=()=>Math.ceil(scrollY+innerHeight)>=html.scrollHeight-1;
    function setStretch(vv,top){
      st=vv;
      page.style.transformOrigin="50% "+(top?"0":"100%");
      page.style.transform=vv?"scaleY("+(1+vv).toFixed(4)+")":"";
    }
    function drag(){page.style.transition="none"}
    function release(){
      page.style.transition="transform 420ms cubic-bezier(.2,0,0,1)";
      setStretch(0,true);
    }
    addEventListener("wheel",e=>{
      if(reduce)return;
      const up=e.deltaY<0;
      if((up&&atTop())||(!up&&atBottom())){
        acc+=Math.abs(e.deltaY);drag();setStretch(curve(acc),up);
        clearTimeout(relT);relT=setTimeout(()=>{acc=0;release()},140);
      }
    },{passive:true});
    addEventListener("touchstart",e=>{ty=e.touches[0].clientY},{passive:true});
    addEventListener("touchmove",e=>{
      if(reduce||ty===null)return;
      const y=e.touches[0].clientY,d=y-ty;
      if(d>0&&atTop()){drag();setStretch(curve(d),true)}
      else if(d<0&&atBottom()){drag();setStretch(curve(-d),false)}
      else{if(st)setStretch(0,true);ty=y}
    },{passive:true});
    const tEnd=()=>{ty=null;if(st)release()};
    addEventListener("touchend",tEnd,{passive:true});
    addEventListener("touchcancel",tEnd,{passive:true});
  }

  const sheet=$("#navsheet"),menuBtn=$("#menuBtn");
  function closeSheet(){if(sheet) sheet.classList.remove("on")}
  if(menuBtn&&sheet){
    menuBtn.addEventListener("click",()=>sheet.classList.add("on"));
    sheet.addEventListener("click",e=>{if(e.target===sheet||e.target.closest("[data-close]")) closeSheet()});
    addEventListener("keydown",e=>{if(e.key==="Escape") closeSheet()});
  }

  /* Гостевая giscus. Пока data-category-id пустой — показываем ссылку на Telegram.
     Инструкция в README: включить Discussions и вставить category-id. */
  const giscusBox=$("#giscus");
  if(giscusBox){
    const categoryId=(giscusBox.getAttribute("data-category-id")||"").trim();
    if(categoryId){
      const note=$("#giscusNote");
      if(note) note.hidden=true;
      const s=document.createElement("script");
      s.src="https://giscus.app/client.js";
      s.async=true;
      s.crossOrigin="anonymous";
      ["repo","repo-id","category","mapping","strict","reactions-enabled","emit-metadata","input-position","lang","loading"].forEach(k=>{
        const v=giscusBox.getAttribute("data-"+k);
        if(v!==null) s.setAttribute("data-"+k,v);
      });
      s.setAttribute("data-category-id",categoryId);
      s.setAttribute("data-theme",theme);
      giscusBox.appendChild(s);
    }
  }
})();
