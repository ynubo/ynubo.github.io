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

  /* ---------- часы в шапке ---------- */
  const clock=$("[data-clock]");
  if(clock){
    const tick=()=>{
      const d=new Date(Date.now()+3*3600e3);
      clock.textContent=String(d.getUTCHours()).padStart(2,"0")+":"+String(d.getUTCMinutes()).padStart(2,"0")+" МСК";
    };
    tick();setInterval(tick,20000);
  }

  /* ---------- живая статистика ---------- */
  const live=$("[data-live]");
  if(live){
    const paintGh=v=>{
      if(!v) return;
      [["repos",v.repos],["stars",v.stars],["since",v.since]].forEach(([k,val])=>{
        const el=live.querySelector('[data-gh="'+k+'"]');
        if(el&&val!=null) el.textContent=val;
      });
    };
    let cached=null;
    try{cached=JSON.parse(sessionStorage.getItem("ynubo:gh")||"null")}catch(e){}
    if(cached&&Date.now()-cached.t<36e5) paintGh(cached.v);
    else Promise.all([
      fetch("https://api.github.com/users/ynubo",{headers:{Accept:"application/vnd.github+json"}}).then(r=>r.ok?r.json():null),
      fetch("https://api.github.com/users/ynubo/repos?per_page=100&type=owner",{headers:{Accept:"application/vnd.github+json"}}).then(r=>r.ok?r.json():null)
    ]).then(([u,rs])=>{
      if(!u||u.public_repos==null) return;
      const v={repos:u.public_repos,stars:Array.isArray(rs)?rs.reduce((s,r)=>s+(r.stargazers_count||0),0):"—",
        since:u.created_at?new Date(u.created_at).getUTCFullYear():"—"};
      try{sessionStorage.setItem("ynubo:gh",JSON.stringify({t:Date.now(),v}))}catch(e){}
      paintGh(v);
    }).catch(()=>{});

    fetch("https://raw.githubusercontent.com/ynubo/ynubo/stats/data/uptime.json")
      .then(r=>r.ok?r.json():null).then(d=>{
        const checks=Array.isArray(d&&d.checks)?d.checks.slice(-48):[];
        if(!checks.length) return;
        const ok=checks.filter(c=>c.ok).length,last=checks[checks.length-1];
        const up=live.querySelector("[data-uptime]");
        if(up) up.textContent=Math.round(ok/checks.length*100)+"%";
        const ping=live.querySelector("[data-ping]");
        if(ping) ping.textContent=last.ms+" мс";
        const st=live.querySelector("[data-site]");
        if(st) st.textContent=last.ok?"онлайн":"молчит";
        const bars=live.querySelector("[data-bars]");
        if(bars) bars.innerHTML='<i class="empty"></i>'.repeat(Math.max(0,48-checks.length))
          +checks.map(c=>'<i'+(c.ok?"":' class="off"')+'></i>').join("");
      }).catch(()=>{});
  }

  /* ---------- discord: последний раз в сети ---------- */
  const dc=$("[data-discord-card]");
  if(dc){
    const big=dc.querySelector("[data-discord-state]");
    const note=dc.querySelector("[data-discord-note]");
    const dot=dc.querySelector("[data-discord-dot]");
    const ago=iso=>{
      if(!iso) return null;
      const s=Math.max(0,(Date.now()-Date.parse(iso))/1000);
      if(s<90) return "только что";
      const m=Math.round(s/60);
      if(m<60) return m+" мин назад";
      const h=Math.round(m/60);
      if(h<24) return h+" ч назад";
      return Math.round(h/24)+" дн назад";
    };
    fetch("https://raw.githubusercontent.com/ynubo/ynubo/presence/data/discord.json")
      .then(r=>r.ok?r.json():null).then(d=>{
        if(!d) return;
        const label={online:"в сети",idle:"отошёл",dnd:"не беспокоить"};
        if(d.ok===false){
          if(big) big.textContent="—";
          if(note) note.textContent="нет данных";
          if(dot) dot.classList.add("off");
          return;
        }
        if(d.online){
          if(big) big.textContent=label[d.status]||"в сети";
          if(note) note.textContent="discord · сейчас";
          if(dot) dot.classList.remove("off");
        }else{
          const a=ago(d.lastOnline);
          if(big) big.textContent=a?a.replace(/ назад$/,""):"—";
          if(note) note.textContent=a?"последний раз в сети":"нет данных";
          if(dot) dot.classList.add("off");
        }
      }).catch(()=>{});
  }

  /* ---------- строки кода ---------- */
  const codeBox=$("[data-code]");
  if(codeBox){
    const fmt=n=>typeof n==="number"?new Intl.NumberFormat("ru-RU").format(n):"—";
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    fetch("https://raw.githubusercontent.com/ynubo/ynubo/code/data/code.json")
      .then(r=>r.ok?r.json():null).then(d=>{
        if(!d||d.error) return;
        const put=(k,v)=>{
          const el=codeBox.querySelector('[data-code="'+k+'"]');
          if(el) el.textContent=v;
        };
        put("total",fmt(d.lines&&d.lines.total));
        put("repos",fmt(d.repos&&d.repos.total));
        put("hidden",d.partial?"—":fmt(d.repos&&d.repos.private));
        const note=codeBox.querySelector("[data-code-note]");
        if(note){
          let text=d.partial
            ? "публичные репозитории · скрытые пока не посчитаны"
            : "считаются текстовые файлы без зависимостей и сгенерированного кода";
          if(d.checked){
            const when=new Date(d.checked);
            if(!isNaN(when)) text+=" · обновлено "+when.toLocaleDateString("ru-RU",{day:"numeric",month:"long"});
          }
          note.textContent=text;
        }
        const items=((d.items||[]).filter(i=>i.lines>0)).slice(0,4);
        const hid=d.partial?null:d.hidden;
        const max=Math.max(1,...items.map(i=>i.lines),(hid&&hid.lines)||0);
        const list=codeBox.querySelector("[data-code-list]");
        if(list){
          list.innerHTML=items.map(i=>{
            const w=Math.min(100,Math.round(i.lines/max*100));
            return '<li><span>'+esc(i.name)+'</span><span class="bar"><i style="--w:'+w+'%"></i></span><b>'+fmt(i.lines)+'</b></li>';
          }).join("");
          if(hid&&hid.repos&&hid.lines){
            const w=Math.min(100,Math.round(hid.lines/max*100));
            list.insertAdjacentHTML("beforeend",'<li class="hidden-row"><span>скрытые · '+hid.repos+'</span><span class="bar"><i style="--w:'+w+'%"></i></span><b>'+fmt(hid.lines)+'</b></li>');
          }
        }
      }).catch(()=>{});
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
