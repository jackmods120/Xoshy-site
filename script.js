// ===== Theme (dark/light) =====
const STORAGE_KEY = "yousuf-theme";
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const iconSun = document.getElementById("iconSun");
const iconMoon = document.getElementById("iconMoon");

function applyTheme(theme) {
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme !== "light");
  root.style.colorScheme = theme;
  iconSun.setAttribute("data-show", theme === "light");
  iconMoon.setAttribute("data-show", theme !== "light");
}

function readStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function haptic(duration = 12) {
  try {
    navigator.vibrate?.(duration);
  } catch {
    /* no haptic hardware */
  }
}

applyTheme(readStoredTheme());

themeToggle.addEventListener("click", () => {
  const next = root.classList.contains("light") ? "dark" : "light";
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* private mode */
  }
  applyTheme(next);
  haptic(10);
});

// ===== Clock =====
const clockTime = document.getElementById("clockTime");
const clockDate = document.getElementById("clockDate");

function formatClock(date) {
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}
function tickClock() {
  const now = new Date();
  clockTime.textContent = formatClock(now);
  clockDate.textContent = formatDate(now);
}
tickClock();
setInterval(tickClock, 1000);

// ===== Toast =====
const toastPill = document.getElementById("toastPill");
const toastMessage = document.getElementById("toastMessage");
let toastHideTimer = null;
let toastLeaveTimer = null;

function showToast(message) {
  if (toastHideTimer) clearTimeout(toastHideTimer);
  if (toastLeaveTimer) clearTimeout(toastLeaveTimer);
  toastPill.classList.remove("leaving");
  toastMessage.textContent = message;
  toastPill.classList.add("visible");
  toastHideTimer = setTimeout(() => {
    toastPill.classList.add("leaving");
    toastLeaveTimer = setTimeout(() => {
      toastPill.classList.remove("visible", "leaving");
    }, 160);
  }, 1800);
}

// ===== Copy link =====
const copyLinkBtn = document.getElementById("copyLinkBtn");
const iconCheck = document.getElementById("iconCheck");
const iconLink = document.getElementById("iconLink");
const copyLinkLabel = document.getElementById("copyLinkLabel");

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}

copyLinkBtn.addEventListener("click", async () => {
  haptic(12);
  const ok = await writeClipboard(window.location.href);
  if (ok) {
    iconCheck.setAttribute("data-show", "true");
    iconLink.setAttribute("data-show", "false");
    copyLinkLabel.textContent = "کۆپیکرا";
    showToast("لینک کۆپیکرا");
    setTimeout(() => {
      iconCheck.setAttribute("data-show", "false");
      iconLink.setAttribute("data-show", "true");
      copyLinkLabel.textContent = window.__copyLabel || "کۆپیکردنی لینک";
    }, 1800);
  } else {
    showToast("نەتوانرا لینک کۆپی بکرێت");
  }
});

// ===== Music player (plays a real audio file you provide) =====
// Add your own legally-obtained audio file at: music/salawat.mp3
const track = document.getElementById("track");
const playBtn = document.getElementById("playBtn");
const iconPlay = document.getElementById("iconPlay");
const iconPause = document.getElementById("iconPause");
const wave = document.getElementById("wave");
const progressFill = document.getElementById("progressFill");
const progressTime = document.getElementById("progressTime");

function formatElapsed(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function setPlayingUI(playing) {
  iconPlay.setAttribute("data-show", String(!playing));
  iconPause.setAttribute("data-show", String(playing));
  wave.setAttribute("data-on", String(playing));
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
}

// Some MP3 files report an unreliable duration (Infinity or NaN) until the
// browser has scanned the whole file. This forces an accurate duration by
// briefly seeking near the end, then resets playback to where it was.
function fixDuration() {
  if (Number.isFinite(track.duration)) return;
  const resumeTime = track.currentTime;
  const wasPlaying = !track.paused;
  track.currentTime = 1e9;
  const restore = () => {
    track.removeEventListener("timeupdate", restore);
    track.currentTime = resumeTime;
    if (wasPlaying) track.play().catch(() => {});
  };
  track.addEventListener("timeupdate", restore);
}

track.addEventListener("durationchange", fixDuration);
track.addEventListener("loadedmetadata", fixDuration);

track.addEventListener("timeupdate", () => {
  const duration = track.duration;
  const progress = Number.isFinite(duration) && duration > 0
    ? (track.currentTime / duration) * 100
    : 0;
  progressFill.style.width = `${progress}%`;
  progressTime.textContent = formatElapsed(track.currentTime);
});

track.addEventListener("ended", () => setPlayingUI(false));
track.addEventListener("pause", () => setPlayingUI(false));
track.addEventListener("play", () => setPlayingUI(true));

playBtn.addEventListener("click", async () => {
  haptic(10);
  try {
    if (track.paused) {
      await track.play();
    } else {
      track.pause();
    }
  } catch {
    showToast("فایلی گۆرانی زیاد بکە بۆ لێدان");
  }
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Hidden editor: tap the footer year =====
(() => {
  const SETTINGS_KEY = "xoshe-site-settings-v1";
  const $ = (id) => document.getElementById(id);
  const els = {
    avatarFrame:$("avatarFrame"), avatarImg:$("avatarImg"), favicon:$("siteFavicon"),
    name:$("profileName"), verified:$("verifiedBadge"), handle:$("handleText"),
    bio:$("bioText"), role:$("roleText"), copyBtn:$("copyLinkBtn"), copyLabel:$("copyLinkLabel"),
    music:$("musicPlayer"), albumArt:$("albumArt"), albumImg:$("albumImg"),
    trackTitle:$("trackTitle"), trackArtist:$("trackArtist"), links:$("linkList"),
    footerName:$("footerName"), year:$("year"), topRow:$("topRow")
  };
  const iconPaths = {
    telegram:'<path fill="currentColor" d="M20.6 3.4 3.8 9.9c-1.15.45-1.14 1.1-.2 1.38l4.3 1.34 1.66 5.1c.2.62.1.86.7.86.36 0 .52-.16.72-.36l2.26-2.2 4.68 3.46c.86.48 1.48.23 1.7-.8L21.9 4.7c.26-1.06-.4-1.54-1.3-1.3Z"/>',
    instagram:'<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.2" cy="6.8" r="1.3" fill="currentColor"/>',
    snapchat:'<path fill="currentColor" d="M12 2.2c3.2 0 5.8 2.6 5.8 5.8v3l1.6 1c.5.3.4 1-.1 1.3l-1.4.7.5 1.6c.2.6-.3 1.2-.9 1.1l-1.8-.3c-.6.8-1.4 1.3-2.4 1.5l-.2 1.5h-2.2l-.2-1.5c-1-.2-1.8-.7-2.4-1.5l-1.8.3c-.6.1-1.1-.5-.9-1.1l.5-1.6-1.4-.7c-.5-.3-.6-1-.1-1.3l1.6-1V8c0-3.2 2.6-5.8 5.8-5.8Z"/>',
    tiktok:'<path fill="currentColor" d="M16.6 3c.4 2.2 1.8 3.7 4.1 3.9v3c-1.6 0-3-.5-4.1-1.3v6.5c0 3.5-2.4 5.9-5.7 5.9A5.6 5.6 0 0 1 5.2 15c0-3.2 2.6-5.7 6-5.5v3.1c-1.5-.3-2.9.8-2.9 2.4 0 1.4 1.1 2.5 2.6 2.5 1.6 0 2.7-1.2 2.7-3V3h3Z"/>',
    youtube:'<path fill="currentColor" d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12Z"/>',
    facebook:'<path fill="currentColor" d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z"/>',
    whatsapp:'<path fill="currentColor" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm4.4 12.6c-.2.6-1.2 1.1-1.7 1.2-.4 0-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/>',
    x:'<path fill="currentColor" d="M17.8 3h3l-6.7 7.7L22 21h-6.2l-4.8-6.3L5.4 21h-3l7.2-8.2L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.1h1.7L7.4 4.8H5.6l11.1 14.3Z"/>',
    link:'<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10.3 13.7a3.6 3.6 0 0 0 5.1 0l3.1-3.1a3.6 3.6 0 0 0-5.1-5.1l-1.7 1.7"/><path d="M13.7 10.3a3.6 3.6 0 0 0-5.1 0l-3.1 3.1a3.6 3.6 0 0 0 5.1 5.1l1.7-1.7"/></g>'
  };
  const iconNames = {telegram:"تلگرام",instagram:"ئینستاگرام",snapchat:"سناپچات",tiktok:"تیکتۆک",youtube:"یوتیوب",facebook:"فەیسبووک",whatsapp:"واتساپ",x:"ئێکس",link:"لینکی ئاسایی"};
  const presets = [
    ["قاوەیی","#c9915f","#07070a","#121216"],["زێڕین","#d4af37","#0a0803","#17130a"],
    ["سەوز","#7fb069","#071008","#111a12"],["زومڕودی","#2ec4b6","#041413","#0c1d1b"],
    ["شین","#4da3ff","#050b16","#0d1626"],["مۆر","#9b7bff","#0d0718","#191126"],
    ["پەمەیی","#ff7eb6","#170711","#25101d"],["سوور","#ff5a5f","#170606","#261010"],
    ["نارنجی","#ff9f43","#170d04","#26180b"],["زەرد","#ffd166","#171204","#261e0b"],
    ["لیمۆیی","#d4ddb0","#0b1007","#171d11"],["تۆپازی","#48cae4","#04141a","#0b2029"],
    ["فیروزەیی","#06d6a0","#041511","#0b211b"],["ڕەساسی","#a8b0b8","#090b0d","#15191d"],
    ["سپى","#f5f5f7","#101013","#1b1b20"],["ڕەش و زێڕ","#e0b15c","#000000","#111111"],
    ["قاوەیی کاڵ","#b08968","#120c08","#201711"],["گۆڵەباخ","#e5989b","#180b0d","#281418"],
    ["ئاسمانی","#90e0ef","#06151c","#10242d"],["لافێندەر","#cdb4db","#120d18","#1e1727"],
    ["نەعنایی","#95d5b2","#07140d","#112219"],["شەرابی","#c77dff","#14071c","#22102e"],
    ["دەریایی","#4361ee","#050816","#0e1430"],["ئاگری","#f72585","#180511","#2a0b1e"]
  ];
  const defaultLinks = [...els.links.querySelectorAll(".link-row")].map(a => ({
    icon:a.href.includes("instagram")?"instagram":a.href.includes("snapchat")?"snapchat":"telegram",
    label:a.querySelector(".link-label")?.textContent.trim()||"",
    hint:a.querySelector(".link-hint")?.textContent.trim()||"",
    url:a.href
  }));
  const defaults = {
    code:"گچکۆکە", name:els.name.textContent.trim(), handle:els.handle.textContent.trim(),
    bio:els.bio.textContent.trim(), role:els.role.textContent.trim(), copyLabel:els.copyLabel.textContent.trim(),
    avatar:"avatar.jpg", background:"", trackTitle:els.trackTitle.textContent.trim(),
    trackArtist:els.trackArtist.textContent.trim(), album:"album.jpg", audio:"music/salawat.mp3",
    links:defaultLinks, preset:0,
    colors:{dark:{bg:"#07070a",elevated:"#121216",fg:"#f5f5f7",muted:"#8e8e93",accent:"#c9915f",verified:"#c9915f"},
            light:{bg:"#e8eaef",elevated:"#ffffff",fg:"#1c1c1e",muted:"#6e6e73",accent:"#8f5a34",verified:"#8f5a34"}},
    sizes:{avatar:124,name:30,bio:14,radius:24},
    show:{clock:true,verified:true,role:true,copy:true,music:true,links:true}
  };
  let savedSettings = load();
  let settings = clone(savedSettings);
  let dirty = false;
  let unlocked = false;
  let enteredCode = "";
  function clone(v){return JSON.parse(JSON.stringify(v))}
  function load(){
    try{
      const saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||"null");
      if(!saved) return clone(defaults);
      return {...clone(defaults),...saved,colors:{dark:{...defaults.colors.dark,...saved.colors?.dark},light:{...defaults.colors.light,...saved.colors?.light}},
        sizes:{...defaults.sizes,...saved.sizes},show:{...defaults.show,...saved.show},links:Array.isArray(saved.links)?saved.links:clone(defaultLinks)};
    }catch{return clone(defaults)}
  }
  function normalize(data){
    return {...clone(defaults),...data,colors:{dark:{...defaults.colors.dark,...data.colors?.dark},light:{...defaults.colors.light,...data.colors?.light}},
      sizes:{...defaults.sizes,...data.sizes},show:{...defaults.show,...data.show},links:Array.isArray(data.links)?data.links:clone(defaultLinks)};
  }
  function idb(mode,value){
    return new Promise(resolve=>{
      try{
        const req=indexedDB.open("xoshe-site-backup",1);
        req.onupgradeneeded=()=>req.result.createObjectStore("settings");
        req.onerror=()=>resolve(null);
        req.onsuccess=()=>{
          const db=req.result, tx=db.transaction("settings",mode), store=tx.objectStore("settings");
          const op=mode==="readwrite"?store.put(value,"current"):store.get("current");
          op.onsuccess=()=>resolve(op.result||null); op.onerror=()=>resolve(null);
          tx.oncomplete=()=>db.close();
        };
      }catch{resolve(null)}
    });
  }
  function save(){
    savedSettings.savedAt=Date.now();
    try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(savedSettings))}
    catch{showToast("شوێنی هەڵگرتن پڕە؛ فایلەکە بچووکتر بکە");return false}
    idb("readwrite",clone(savedSettings));
    navigator.storage?.persist?.().catch(()=>{});
    return true;
  }
  function markDirty(){dirty=true;const el=$("editorDirty");if(el)el.textContent="پێشبینینە — هێشتا سەیڤ نەکراوە"}
  function cancelEditor(){settings=clone(savedSettings);dirty=false;apply();closeEditor()}
  function currentMode(){return root.classList.contains("light")?"light":"dark"}
  function applyColors(){
    const c=settings.colors[currentMode()];
    const vars={"--color-bg":c.bg,"--color-bg-elevated":c.elevated,"--color-fg":c.fg,"--color-muted":c.muted,
      "--color-subtle":c.muted,"--color-accent":c.accent,"--color-verified":c.verified,
      "--color-glass":`color-mix(in srgb, ${c.elevated} 72%, transparent)`,
      "--color-glass-strong":`color-mix(in srgb, ${c.elevated} 88%, transparent)`,
      "--color-line":`color-mix(in srgb, ${c.fg} 14%, transparent)`};
    Object.entries(vars).forEach(([k,v])=>root.style.setProperty(k,v));
    root.style.setProperty("--radius-card",settings.sizes.radius+"px");
  }
  function renderLinks(){
    els.links.innerHTML=settings.links.map(l=>`<a href="${escapeAttr(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="glass pressable link-row">
      <span class="link-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[l.icon]||iconPaths.link}</svg></span>
      <span class="link-text"><span class="link-label">${escapeHtml(l.label)}</span><span class="link-hint" dir="ltr">${escapeHtml(l.hint)}</span></span>
      <span class="chevron">‹</span></a>`).join("");
  }
  function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
  function escapeAttr(s){return escapeHtml(s)}
  function safeUrl(u){try{const x=new URL(u,location.href);return ["http:","https:","mailto:","tel:"].includes(x.protocol)?x.href:"#"}catch{return "#"}}
  function apply(){
    document.title=settings.name; els.name.textContent=settings.name; els.footerName.textContent=settings.name;
    els.handle.textContent=settings.handle; els.bio.textContent=settings.bio; els.role.textContent=settings.role;
    els.copyLabel.textContent=settings.copyLabel; window.__copyLabel=settings.copyLabel; els.trackTitle.textContent=settings.trackTitle; els.trackArtist.textContent=settings.trackArtist;
    els.avatarImg.style.display=""; els.avatarFrame.classList.remove("avatar-fallback"); els.avatarImg.src=settings.avatar;
    els.avatarImg.alt="وێنەی "+settings.name; els.favicon.href=settings.avatar;
    els.albumImg.style.display=""; els.albumArt.classList.remove("art-fallback"); els.albumImg.src=settings.album;
    if(track.getAttribute("src")!==settings.audio){track.src=settings.audio;track.load()}
    els.avatarFrame.style.width=settings.sizes.avatar+"px"; els.avatarFrame.style.height=settings.sizes.avatar+"px";
    els.name.style.fontSize=settings.sizes.name+"px"; els.bio.style.fontSize=settings.sizes.bio+"px";
    els.topRow.style.display=settings.show.clock?"":"none"; els.verified.style.display=settings.show.verified?"":"none";
    els.role.style.display=settings.show.role?"":"none"; els.copyBtn.style.display=settings.show.copy?"":"none";
    els.music.style.display=settings.show.music?"":"none"; els.links.style.display=settings.show.links?"":"none";
    const shell=document.querySelector(".app-shell");
    shell.style.backgroundImage=settings.background?`linear-gradient(rgb(0 0 0/.45),rgb(0 0 0/.45)),url("${settings.background}")`:"";
    shell.style.backgroundSize=settings.background?"cover":""; shell.style.backgroundPosition=settings.background?"center":"";
    renderLinks(); applyColors();
  }

  const backdrop=document.createElement("div");
  backdrop.className="editor-backdrop"; backdrop.hidden=true;
  document.body.appendChild(backdrop);
  function closeEditor(){backdrop.hidden=true;document.body.style.overflow=""}
  function openSheet(html){backdrop.innerHTML=`<div class="editor-sheet" role="dialog" aria-modal="true">${html}</div>`;backdrop.hidden=false;document.body.style.overflow="hidden"}
  backdrop.addEventListener("click",e=>{if(e.target===backdrop)(unlocked?cancelEditor():closeEditor())});
  function field(label,inner,wide=false){return `<label class="editor-field ${wide?"wide":""}">${label}${inner}</label>`}
  function textInput(key,value,dir=""){return `<input type="text" data-setting="${key}" value="${escapeAttr(value)}" ${dir?`dir="${dir}"`:""}>`}
  function showCode(){
    openSheet(`<div class="editor-head"><div><h2>دەستکاریکردن</h2><p>کۆدەکە بنووسە بۆ کردنەوەی دەستکاریکردن</p></div><button class="editor-close" id="editorClose">×</button></div>
      <label class="editor-field">کۆد<input class="editor-code" id="editorCode" type="password" autocomplete="off" placeholder="کۆدەکە بنووسە"></label>
      <div class="editor-error" id="editorError"></div>
      <button class="editor-btn" id="editorUnlock" style="width:100%">کردنەوە</button>`);
    $("editorClose").onclick=closeEditor;
    const input=$("editorCode"); input.focus();
    const unlock=async()=>{
      const code=input.value.trim(); enteredCode=code;
      let ok=code===settings.code;
      try{
        const r=await fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json","x-editor-code":code},body:JSON.stringify({action:"verify"})});
        if(r.ok)ok=true; else if(r.status===401)ok=false;
      }catch{}
      if(ok){unlocked=true;showEditor()}
      else{$("editorError").textContent="کۆدەکە هەڵەیە";input.classList.remove("shake");void input.offsetWidth;input.classList.add("shake");input.select()}
    };
    $("editorUnlock").onclick=unlock;
    input.addEventListener("keydown",e=>{if(e.key==="Enter")unlock()});
  }
  function linksEditor(){
    return settings.links.map((l,i)=>`<div class="editor-link" data-link="${i}">
      <div class="editor-link-head"><span>لینکی ${i+1}</span><span>
      <button class="editor-mini" data-move="-1">↑</button> <button class="editor-mini" data-move="1">↓</button>
      <button class="editor-mini" data-delete>سڕینەوە</button></span></div>
      <div class="editor-grid">
      ${field("ئایکۆن",`<select data-link-field="icon">${Object.entries(iconNames).map(([v,n])=>`<option value="${v}" ${l.icon===v?"selected":""}>${n}</option>`).join("")}</select>`)}
      ${field("ناو",`<input type="text" data-link-field="label" value="${escapeAttr(l.label)}">`)}
      ${field("یوزەرنەیم",`<input type="text" dir="ltr" data-link-field="hint" value="${escapeAttr(l.hint)}">`)}
      ${field("لینک",`<input type="url" dir="ltr" data-link-field="url" value="${escapeAttr(l.url)}">`,true)}
      </div></div>`).join("");
  }
  function showEditor(keepScroll=false){
    const oldScroll=keepScroll?backdrop.querySelector(".editor-sheet")?.scrollTop||0:0;
    const mode=currentMode(), c=settings.colors[mode];
    openSheet(`
    <div class="editor-head"><div><h2>دەستکاریکردنی وێبسایت</h2><p id="editorDirty">پێشبینینە — تا سەیڤ نەکەیت هەڵناگیرێت</p></div><button class="editor-close" id="editorClose">×</button></div>

    <section class="editor-section"><h3>پڕۆفایل</h3><div class="editor-grid">
      ${field("ناو",textInput("name",settings.name),true)}
      ${field("یوزەرنەیم",textInput("handle",settings.handle,"ltr"),true)}
      ${field("بایۆ",`<textarea data-setting="bio">${escapeHtml(settings.bio)}</textarea>`,true)}
      ${field("دێڕە بچووکەکە",textInput("role",settings.role),true)}
      ${field("دەقی دوگمەی کۆپیکردن",textInput("copyLabel",settings.copyLabel),true)}
      <label class="editor-field wide">وێنەی پڕۆفایل<img class="editor-preview avatar-preview" src="${escapeAttr(settings.avatar)}" alt=""><label class="editor-file">هەڵبژاردنی وێنە<input type="file" accept="image/*" data-file="avatar"></label></label>
      <label class="editor-field wide">وێنەی پاشبنەما${settings.background?`<img class="editor-preview" src="${escapeAttr(settings.background)}" alt="">`:""}<label class="editor-file">هەڵبژاردنی وێنەی پاشبنەما<input type="file" accept="image/*" data-file="background"></label></label>
      <button class="editor-btn secondary wide" id="removeBackground">سڕینەوەی وێنەی پاشبنەما</button>
    </div></section>

    <section class="editor-section"><h3>ڕەنگەکان — ${mode==="dark"?"دۆخی تاریک":"دۆخی ڕووناک"}</h3>
      <div class="editor-presets">${presets.map((p,i)=>`<button class="editor-preset ${settings.preset===i?"active":""}" data-preset="${i}" style="background:linear-gradient(135deg,${p[2]},${p[1]})"><span>${p[0]}</span></button>`).join("")}</div>
      <div class="editor-grid">
      ${field("ڕەنگی پاشبنەما",`<input type="color" data-color="bg" value="${c.bg}">`)}
      ${field("ڕەنگی کارتەکان",`<input type="color" data-color="elevated" value="${c.elevated}">`)}
      ${field("ڕەنگی دەق",`<input type="color" data-color="fg" value="${c.fg}">`)}
      ${field("ڕەنگی دەقی بچووک",`<input type="color" data-color="muted" value="${c.muted}">`)}
      ${field("ڕەنگی سەرەکی",`<input type="color" data-color="accent" value="${c.accent}">`)}
      ${field("ڕەنگی نیشانەی پشتڕاستکردنەوە",`<input type="color" data-color="verified" value="${c.verified}">`)}
      </div><p class="editor-note">بۆ گۆڕینی ڕەنگەکانی دۆخی تر، سەرەتا لە وێبسایتەکەدا ڕووناکیەکە بگۆڕە، پاشان دیسان 2026 دابگرە.</p>
    </section>

    <section class="editor-section"><h3>قەبارە و شێوە</h3><div class="editor-grid">
      ${field(`قەبارەی وێنەی پڕۆفایل <b class="editor-value" data-size-value="avatar">${settings.sizes.avatar}px</b>`,`<input type="range" min="80" max="170" data-size="avatar" value="${settings.sizes.avatar}">`)}
      ${field(`قەبارەی ناو <b class="editor-value" data-size-value="name">${settings.sizes.name}px</b>`,`<input type="range" min="20" max="44" data-size="name" value="${settings.sizes.name}">`)}
      ${field(`قەبارەی بایۆ <b class="editor-value" data-size-value="bio">${settings.sizes.bio}px</b>`,`<input type="range" min="11" max="22" data-size="bio" value="${settings.sizes.bio}">`)}
      ${field(`گۆشەی کارتەکان <b class="editor-value" data-size-value="radius">${settings.sizes.radius}px</b>`,`<input type="range" min="0" max="36" data-size="radius" value="${settings.sizes.radius}">`)}
    </div></section>

    <section class="editor-section"><h3>صەڵاوات / گۆرانی</h3><div class="editor-grid">
      ${field("ناونیشان",textInput("trackTitle",settings.trackTitle),true)}
      ${field("جۆر / ناوە بچووکەکە",textInput("trackArtist",settings.trackArtist),true)}
      <label class="editor-field wide">وێنەی تەنیشتەکە<img class="editor-preview album-preview" src="${escapeAttr(settings.album)}" alt=""><label class="editor-file">هەڵبژاردنی وێنە<input type="file" accept="image/*" data-file="album"></label></label>
      <label class="editor-field wide">فایلی دەنگ<audio class="editor-audio" controls preload="metadata" src="${escapeAttr(settings.audio)}"></audio><label class="editor-file">هەڵبژاردنی MP3<input type="file" accept="audio/*" data-file="audio"></label></label>
    </div></section>

    <section class="editor-section"><h3>لینکەکان</h3><div id="editorLinks">${linksEditor()}</div>
      <button class="editor-btn secondary" id="addLink" style="width:100%">+ زیادکردنی لینک</button></section>

    <section class="editor-section"><h3>پیشاندان</h3>
      ${[["clock","کاتژمێر"],["verified","نیشانەی پشتڕاستکردنەوە"],["role","دێڕە بچووکەکە"],["copy","دوگمەی کۆپیکردنی لینک"],["music","لێدەری صەڵاوات"],["links","لینکەکان"]].map(([k,n])=>`<label class="editor-check">${n}<input type="checkbox" data-show="${k}" ${settings.show[k]?"checked":""}></label>`).join("")}
    </section>

    <section class="editor-section"><h3>کۆد و هەڵگرتن</h3><div class="editor-grid">
      <p class="editor-note wide">کۆدی دەستکاریکردن لە Vercel پارێزراوە و لەناو وێبسایتەکەدا ناگۆڕدرێت.</p>
      <button class="editor-btn secondary" id="exportSettings">داگرتنی ڕێکخستنەکان</button>
      <label class="editor-file">هێنانی ڕێکخستنەکان<input type="file" accept="application/json" id="importSettings"></label>
      <button class="editor-btn danger wide" id="resetSettings">گەڕاندنەوەی هەموو شتێک وەک سەرەتا</button>
    </div><p class="editor-note">کاتێک سەیڤکردن دادەگریت، گۆڕانکارییەکان ئۆنلاین هەڵدەگیرێن و لە ئامێرەکانی تریشدا دەردەکەون.</p></section>
    <div class="editor-sticky-actions"><button class="editor-btn secondary" id="editorCancel">هەڵوەشاندنەوە</button><button class="editor-btn" id="editorSave">سەیڤکردن</button></div>`);
    bindEditor();
    if(keepScroll)requestAnimationFrame(()=>{const sh=backdrop.querySelector(".editor-sheet");if(sh)sh.scrollTop=oldScroll});
  }

  function update(mutator,rerender=false){mutator();apply();markDirty();if(rerender)showEditor(true)}
  function bindEditor(){
    $("editorClose").onclick=cancelEditor; $("editorCancel").onclick=cancelEditor; $("editorSave").onclick=async()=>{
      const btn=$("editorSave"); btn.disabled=true; btn.textContent="سەیڤ دەکرێت...";
      savedSettings=clone(settings);
      if(!save()){savedSettings=load();btn.disabled=false;btn.textContent="سەیڤکردن";return}
      try{
        const payload=clone(savedSettings); delete payload.code;
        const r=await fetch("/api/settings",{method:"POST",headers:{"Content-Type":"application/json","x-editor-code":enteredCode},body:JSON.stringify({settings:payload})});
        if(!r.ok)throw new Error("cloud");
        dirty=false;closeEditor();showToast("لە ئۆنلاین سەیڤکرا و پارێزرا");
      }catch{
        btn.disabled=false;btn.textContent="سەیڤکردن";
        showToast("لەم ئامێرەدا سەیڤکرا، بەڵام ئۆنلاین سەیڤ نەکرا؛ ئینتەرنێت بپشکنە");
      }
    };
    backdrop.querySelectorAll("[data-setting]").forEach(input=>input.addEventListener("input",()=>update(()=>settings[input.dataset.setting]=input.value)));
    backdrop.querySelectorAll("[data-color]").forEach(input=>input.addEventListener("input",()=>update(()=>{settings.colors[currentMode()][input.dataset.color]=input.value;settings.preset=-1;input.title=input.value})));
    backdrop.querySelectorAll("[data-size]").forEach(input=>input.addEventListener("input",()=>{const v=backdrop.querySelector(`[data-size-value="${input.dataset.size}"]`);if(v)v.textContent=input.value+"px";update(()=>settings.sizes[input.dataset.size]=Number(input.value))}));
    backdrop.querySelectorAll("[data-show]").forEach(input=>input.addEventListener("change",()=>update(()=>settings.show[input.dataset.show]=input.checked)));
    backdrop.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
      const p=presets[Number(btn.dataset.preset)];
      update(()=>{settings.preset=Number(btn.dataset.preset);const c=settings.colors[currentMode()];c.accent=p[1];c.verified=p[1];if(currentMode()==="dark"){c.bg=p[2];c.elevated=p[3]}},true);
    }));
    backdrop.querySelectorAll("[data-file]").forEach(input=>input.addEventListener("change",async()=>{
      const file=input.files[0]; if(!file)return;
      try{
        const value=input.dataset.file==="audio"?await fileToDataUrl(file):await imageToDataUrl(file,input.dataset.file==="background"?1400:800);
        update(()=>settings[input.dataset.file]=value,true); showToast("پێشبینین ئامادەیە — بۆ هەڵگرتن سەیڤ بکە");
      }catch{showToast("نەتوانرا فایلەکە بخوێندرێتەوە")}
    }));
    $("removeBackground").onclick=()=>update(()=>settings.background="",true);
    $("addLink").onclick=()=>update(()=>settings.links.push({icon:"link",label:"لینکی نوێ",hint:"@username",url:"https://"}),true);
    backdrop.querySelectorAll("[data-link]").forEach(box=>{
      const i=Number(box.dataset.link);
      box.querySelectorAll("[data-link-field]").forEach(input=>input.addEventListener("input",()=>update(()=>settings.links[i][input.dataset.linkField]=input.value)));
      box.querySelector("[data-delete]").onclick=()=>update(()=>settings.links.splice(i,1),true);
      box.querySelectorAll("[data-move]").forEach(btn=>btn.onclick=()=>{
        const j=i+Number(btn.dataset.move); if(j<0||j>=settings.links.length)return;
        update(()=>{[settings.links[i],settings.links[j]]=[settings.links[j],settings.links[i]]},true);
      });
    });
    $("exportSettings").onclick=()=>{
      const blob=new Blob([JSON.stringify(settings,null,2)],{type:"application/json"});
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="xoshe-site-settings.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    $("importSettings").addEventListener("change",async e=>{
      try{const data=JSON.parse(await e.target.files[0].text());settings={...clone(defaults),...data,colors:{dark:{...defaults.colors.dark,...data.colors?.dark},light:{...defaults.colors.light,...data.colors?.light}},sizes:{...defaults.sizes,...data.sizes},show:{...defaults.show,...data.show}};apply();markDirty();showEditor(true);showToast("پێشبینینی ڕێکخستنەکان — بۆ هەڵگرتن سەیڤ بکە")}
      catch{showToast("فایلەکە دروست نییە")}
    });
    $("resetSettings").onclick=()=>{if(confirm("پێشبینینی گەڕاندنەوە بۆ سەرەتا پیشان بدرێت؟ تا سەیڤ نەکەیت هیچ ناسڕدرێتەوە.")){settings=clone(defaults);apply();markDirty();showEditor(true)}};
  }
  function fileToDataUrl(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})}
  async function imageToDataUrl(file,max){
    const url=URL.createObjectURL(file);
    try{
      const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url});
      const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      return canvas.toDataURL("image/jpeg",.86);
    }finally{URL.revokeObjectURL(url)}
  }
  els.year.addEventListener("click",()=>unlocked?showEditor():showCode());
  async function reveal(){
    try{
      await Promise.race([
        Promise.all([
          document.fonts.load('600 16px "Jack"',"ئەو جوانییەی"),
          document.fonts.load('600 16px "Nasheed"',"اللَّهُمَّ")
        ]),
        new Promise(r=>setTimeout(r,2200))
      ]);
    }catch{}
    root.classList.remove("booting");
  }
  themeToggle.addEventListener("click",()=>setTimeout(applyColors,0));
  apply();
  (async()=>{
    try{
      const r=await Promise.race([fetch("/api/settings",{cache:"no-store"}),new Promise((_,rej)=>setTimeout(rej,3500))]);
      if(r.ok){
        const data=await r.json();
        if(data.settings){
          savedSettings=normalize(data.settings); settings=clone(savedSettings); apply();
          try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(savedSettings))}catch{}
          idb("readwrite",clone(savedSettings));
          await reveal(); return;
        }
      }
    }catch{}
    if(localStorage.getItem(SETTINGS_KEY)){
      idb("readwrite",clone(savedSettings));
      await reveal();
    }else{
      const data=await Promise.race([idb("readonly"),new Promise(r=>setTimeout(()=>r(null),900))]);
      if(data){savedSettings=normalize(data);settings=clone(savedSettings);apply();
        try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(savedSettings))}catch{}}
      await reveal();
    }
  })();
})();
