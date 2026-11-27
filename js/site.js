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

  /* ---------- гостевая giscus ----------
     Пока data-category-id пустой — показываем ссылку на Telegram.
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
