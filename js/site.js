(function(){
  "use strict";
  const $=s=>document.querySelector(s);
  const html=document.documentElement;
  const rmq=matchMedia("(prefers-reduced-motion:reduce)");
  let reduce=rmq.matches;
  rmq.addEventListener("change",e=>{reduce=e.matches});

  /* ---------- тема ---------- */
  const themeBtn=$("#themeBtn");
  let theme=html.dataset.theme||"dark";
  function applyTheme(n){
    theme=n;html.dataset.theme=n;
    const meta=$('meta[name="theme-color"]');
    if(meta) meta.content=n==="dark"?"#0A0A0B":"#F3EEE4";
  }
  applyTheme(theme);
  if(themeBtn) themeBtn.addEventListener("click",()=>{
    const next=theme==="dark"?"light":"dark";
    const commit=()=>{applyTheme(next);try{localStorage.setItem("theme",next)}catch(e){}};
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

  /* ---------- переходы между страницами ---------- */
  let leaving=false;
  function leaveTo(url){
    if(leaving) return;
    leaving=true;
    html.classList.add("is-leaving");
    setTimeout(()=>location.assign(url),240);
  }
  document.addEventListener("click",e=>{
    if(!reduce&&!leaving&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      const a=e.target.closest("a[href]");
      if(a&&!a.target&&!a.hasAttribute("download")&&!a.closest("[data-no-transition]")){
        const href=a.getAttribute("href");
        if(href&&!href.startsWith("#")&&!/^(mailto:|tel:|javascript:)/i.test(href)){
          const url=new URL(href,location.href);
          const samePage=url.pathname===location.pathname&&url.search===location.search;
          if(url.origin===location.origin&&!samePage){
            e.preventDefault();
            leaveTo(url.href);
          }
        }
      }
    }
  });
  addEventListener("pageshow",()=>{
    leaving=false;
    html.classList.remove("is-leaving");
  });

  /* ---------- снекбар и копирование ---------- */
  const snk=$("#snk"),snkT=$("#snkT");
  let snkTimer;
  function showSnk(t){
    if(!snk) return;
    snkT.textContent=t;snk.classList.add("on");
    clearTimeout(snkTimer);snkTimer=setTimeout(()=>snk.classList.remove("on"),2200);
  }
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

  /* ---------- мягкое появление секций ---------- */
  const reveal=[...document.querySelectorAll(".section,.project,.profile,.panel")];
  if("IntersectionObserver" in window&&!reduce){
    const io=new IntersectionObserver(es=>{
      es.forEach(en=>{
        if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}
      });
    },{rootMargin:"0px 0px -8% 0px",threshold:.08});
    reveal.forEach(el=>{
      el.classList.add("reveal");
      const sibs=[...el.parentElement.children].filter(x=>x.classList.contains("reveal"));
      const i=sibs.indexOf(el);
      if(i>0) el.style.setProperty("--d",Math.min(i,5)*70+"ms");
      io.observe(el);
    });
  }

  /* ---------- реакции ---------- */
  const reactBox=$("[data-reactions]");
  if(reactBox){
    const KEY="ynubo:reactions";
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(KEY))||{}}
    catch(e){saved={}}
    const btns=[...reactBox.querySelectorAll("[data-reaction]")];
    const paint=()=>btns.forEach(b=>b.setAttribute("aria-pressed",saved[b.dataset.reaction]?"true":"false"));
    paint();
    reactBox.addEventListener("click",e=>{
      const btn=e.target.closest("[data-reaction]");
      if(!btn) return;
      const id=btn.dataset.reaction;
      if(saved[id]) delete saved[id];
      else saved[id]=1;
      try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}
      paint();
      showSnk(saved[id]?"Реакция сохранена":"Реакция убрана");
      if(saved[id]&&!reduce) btn.animate(
        [{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],
        {duration:280,easing:"cubic-bezier(.34,1.56,.64,1)"}
      );
    });
  }
})();
