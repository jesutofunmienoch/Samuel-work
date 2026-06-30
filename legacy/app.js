/* ============================================================
   JFX — mock data layer + shared interactions
   Built frontend-only; structured so each render* function maps
   1:1 to a future API endpoint (see comments).
   ============================================================ */

/* ---------------- MOCK API OBJECTS ---------------- */

const videos = [
  { id:"v1", title:"Reading Order Flow Like a Pro", duration:"18:24", quality:"1080p", tier:"FREE", views:"12.4k" },
  { id:"v2", title:"Risk Management Framework", duration:"24:10", quality:"4K", tier:"PREMIUM", views:"8.1k" },
  { id:"v3", title:"FX Session Liquidity Sweeps", duration:"15:47", quality:"720p", tier:"FREE", views:"19.2k" },
  { id:"v4", title:"Building a Trading Journal System", duration:"21:03", quality:"1080p", tier:"PREMIUM", views:"5.6k" },
];

const resources = [
  { id:"r1", title:"Weekly Bias Worksheet", type:"PDF", tier:"FREE" },
  { id:"r2", title:"Entry Checklist Template", type:"PPTX", tier:"FREE" },
  { id:"r3", title:"Advanced Risk Model Sheet", type:"PPTX", tier:"PREMIUM" },
  { id:"r4", title:"Macro Calendar Pack", type:"PDF", tier:"PREMIUM" },
];

const marketData = [
  { label:"Crypto",      sym:"BTC/USD", price:"68,240", change:"+2.4%", up:true },
  { label:"Forex",       sym:"EUR/USD", price:"1.0823",  change:"-0.12%", up:false },
  { label:"Commodities", sym:"XAU/USD", price:"2,381.5", change:"+0.8%", up:true },
  { label:"Stocks",      sym:"AAPL",    price:"212.40",  change:"+1.1%", up:true },
  { label:"Indices",     sym:"NASDAQ",  price:"19,820",  change:"-0.3%", up:false },
];

const tickerFeed = [
  { sym:"BTC/USD", price:"68,240", up:true },
  { sym:"ETH/USD", price:"3,412", up:true },
  { sym:"EUR/USD", price:"1.0823", up:false },
  { sym:"XAU/USD", price:"2,381.5", up:true },
  { sym:"AAPL", price:"212.40", up:true },
  { sym:"NASDAQ", price:"19,820", up:false },
  { sym:"GBP/USD", price:"1.2715", up:false },
  { sym:"TSLA", price:"244.10", up:true },
];

const events = [
  { id:"e1", title:"FOMC Live Breakdown", date:"Jun 28", mode:"Telegram" },
  { id:"e2", title:"Q&A: Building Your Edge", date:"Jul 03", mode:"Zoom" },
];

const pastEvents = [
  { id:"pe1", title:"FX Session Liquidity Workshop", date:"May 14", mode:"Zoom" },
  { id:"pe2", title:"Risk Management AMA", date:"Apr 22", mode:"Telegram" },
  { id:"pe3", title:"Q1 Trading Review", date:"Mar 30", mode:"Zoom" },
];

const blogs = [
  { id:"b1", title:"Why Most Retail Traders Blow Accounts", date:"Jun 12" },
  { id:"b2", title:"Three Setups I Actually Trade", date:"Jun 18" },
];

/* ---------------- TICKER ---------------- */
// GET /api/market/ticker
function renderTicker(){
  const el = document.querySelector(".ticker-track");
  if(!el) return;
  const build = () => tickerFeed.map(t => `
    <span class="ticker-item">
      <span class="sym">${t.sym}</span>
      <span class="${t.up ? "up":"down"}">${t.up?"▲":"▼"} ${t.price}</span>
    </span>`).join("");
  el.innerHTML = build() + build(); // duplicate for seamless loop
}

/* ---------------- VIDEOS ---------------- */
// GET /api/videos
function renderVideos(targetSelector, list = videos){
  const el = document.querySelector(targetSelector);
  if(!el) return;
  el.innerHTML = list.map(v => `
    <div class="glass video-card">
      <div class="video-thumb">
        <span class="play">▶</span>
        <span class="badge ${v.tier==="PREMIUM"?"premium":"free"}">${v.tier}</span>
      </div>
      <div class="video-meta">
        <h5>${v.title}</h5>
        <span>${v.duration} · ${v.quality} · ${v.views} views</span>
      </div>
    </div>
  `).join("");
}

/* ---------------- RESOURCES ---------------- */
// GET /api/resources
function renderResources(targetSelector, list = resources){
  const el = document.querySelector(targetSelector);
  if(!el) return;
  el.innerHTML = list.map(r => `
    <div class="glass res-card" data-tier="${r.tier}" data-title="${r.title}">
      <div class="res-icon">${r.type === "PDF" ? "📄" : "📊"}</div>
      <div style="flex:1">
        <h5>${r.title}</h5>
        <span>${r.type} · ${r.tier}</span>
      </div>
      <button class="btn btn-sm ${r.tier==="PREMIUM" ? "btn-gold":"btn-ghost"} res-action">
        ${r.tier==="PREMIUM" ? "Unlock" : "Download"}
      </button>
    </div>
  `).join("");

  el.querySelectorAll(".res-action").forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      const card = e.target.closest(".res-card");
      if(card.dataset.tier === "PREMIUM"){
        handlePremiumAccess(card.dataset.title);
      } else {
        showToast(`Downloading "${card.dataset.title}"…`, "success");
      }
    });
  });
}

/* ---------------- MARKET DATA (home) ---------------- */
// GET /api/market/snapshot
function renderMarket(targetSelector){
  const el = document.querySelector(targetSelector);
  if(!el) return;
  el.innerHTML = marketData.map(m => `
    <div class="glass market-card">
      <div class="m-label">${m.label}</div>
      <div class="m-sym">${m.sym}</div>
      <div class="m-price">${m.price}</div>
      <div class="m-change ${m.up?"up":"down"}">${m.up?"▲":"▼"} ${m.change}</div>
    </div>
  `).join("");
}

/* ---------------- EVENTS / BLOGS ---------------- */
function renderEvents(targetSelector){
  const el = document.querySelector(targetSelector);
  if(!el) return;
  if(!events.length){
    el.innerHTML = `<div class="empty-state"><span class="empty-icon">📅</span><p>No events scheduled right now. Check back soon.</p></div>`;
    return;
  }
  el.innerHTML = events.map(ev => `
    <div class="list-row"><span>${ev.title} <span class="muted">· ${ev.mode}</span></span><span class="muted">${ev.date}</span></div>
  `).join("");
}
function renderPastEvents(targetSelector){
  const el = document.querySelector(targetSelector);
  if(!el) return;
  if(!pastEvents.length){
    el.innerHTML = `<div class="empty-state"><span class="empty-icon">📅</span><p>No past events yet.</p></div>`;
    return;
  }
  el.innerHTML = pastEvents.map(ev => `
    <div class="list-row"><span>${ev.title} <span class="muted">· ${ev.mode}</span></span><span class="muted">${ev.date}</span></div>
  `).join("");
}
function renderBlogs(targetSelector){
  const el = document.querySelector(targetSelector);
  if(!el) return;
  el.innerHTML = blogs.map(b => `
    <div class="list-row"><span>${b.title}</span><span class="muted">${b.date}</span></div>
  `).join("");
}

/* ---------------- AUTH (mock) ---------------- */
// POST /api/auth/login  |  POST /api/auth/register
function switchAuthTab(tab){
  document.querySelectorAll(".auth-tab").forEach(t => t.classList.toggle("active", t.dataset.tab===tab));
  document.querySelectorAll(".auth-panel").forEach(p => p.classList.toggle("active", p.id===`panel-${tab}`));
}

function validateField(input, message){
  let err = input.parentElement.querySelector(".field-error");
  if(!input.value.trim()){
    if(err){ err.textContent = message; err.classList.add("show"); }
    input.style.borderColor = "var(--red)";
    return false;
  }
  if(err) err.classList.remove("show");
  input.style.borderColor = "";
  return true;
}

function handleLogin(e, formId){
  e.preventDefault();
  const form = document.getElementById(formId);
  const inputs = form.querySelectorAll("input[required]");
  let valid = true;
  inputs.forEach(i => { if(!validateField(i, "This field is required")) valid = false; });
  if(!valid) return;

  const btn = form.querySelector("button[type=submit]");
  const original = btn.textContent;
  btn.textContent = "Please wait…";
  btn.disabled = true;

  setTimeout(()=>{ // simulate API call
    btn.textContent = original;
    btn.disabled = false;
    showToast("Welcome back! Redirecting…", "success");
    setTimeout(()=> window.location.href = "dashboard.html", 700);
  }, 900);
}

/* ---------------- PREMIUM CONTENT GATE ---------------- */
function handlePremiumAccess(title){
  const modal = document.getElementById("premium-modal");
  if(!modal) return;
  modal.querySelector("[data-premium-title]").textContent = title;
  modal.classList.add("show");
}

function closeModal(id){
  document.getElementById(id).classList.remove("show");
}

function mockPayment(){
  const btn = document.getElementById("pay-btn");
  btn.textContent = "Processing…";
  btn.disabled = true;
  setTimeout(()=>{
    document.getElementById("pay-step").style.display="none";
    document.getElementById("unlock-step").style.display="block";
  }, 1100);
}

/* ---------------- TOAST ---------------- */
function showToast(msg, type="success"){
  let toast = document.getElementById("toast");
  if(!toast){
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  requestAnimationFrame(()=> toast.classList.add("show"));
  clearTimeout(toast._t);
  toast._t = setTimeout(()=> toast.classList.remove("show"), 2600);
}

/* ---------------- MINI SPARKLINE (canvas, no libs) ---------------- */
function drawSpark(canvasId, points, color){
  const c = document.getElementById(canvasId);
  if(!c) return;
  const ctx = c.getContext("2d");
  const w = c.width = c.clientWidth * 2;
  const h = c.height = c.clientHeight * 2;
  ctx.scale(2,2);
  const cw = c.clientWidth, ch = c.clientHeight;
  const max = Math.max(...points), min = Math.min(...points);
  const stepX = cw / (points.length - 1);
  ctx.beginPath();
  points.forEach((p,i)=>{
    const x = i*stepX;
    const y = ch - ((p-min)/(max-min || 1)) * (ch-6) - 3;
    i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
  });
  ctx.strokeStyle = color || "#d4af37";
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.stroke();
}

/* ---------------- SIDEBAR / NAV TOGGLE (mobile) ---------------- */
function initMobileNav(){
  const toggle = document.querySelector("[data-nav-toggle]");
  const sidebar = document.querySelector(".sidebar");
  if(toggle && sidebar){
    toggle.addEventListener("click", ()=> sidebar.classList.toggle("show-mobile"));
  }
}

/* ---------------- ADMIN CRUD (mock, in-memory) ---------------- */
let adminResources = [...resources];
function renderAdminTable(){
  const tbody = document.getElementById("admin-table-body");
  if(!tbody) return;
  tbody.innerHTML = adminResources.map(r => `
    <tr>
      <td>${r.title}</td>
      <td>${r.type}</td>
      <td>${r.tier}</td>
      <td class="row-actions">
        <button class="icon-btn" title="Edit">✎</button>
        <button class="icon-btn" onclick="deleteAdminRow('${r.id}')" title="Delete">✕</button>
      </td>
    </tr>
  `).join("");
}
function deleteAdminRow(id){
  adminResources = adminResources.filter(r => r.id !== id);
  renderAdminTable();
  showToast("Resource removed", "success");
}
function handleAdminUpload(e){
  e.preventDefault();
  const form = e.target;
  const title = form.querySelector("[name=resTitle]").value.trim();
  if(!title){ showToast("Title is required", "error"); return; }
  adminResources.unshift({ id:"r"+Date.now(), title, type: form.querySelector("[name=resType]").value, tier:"FREE" });
  renderAdminTable();
  form.reset();
  showToast("Resource uploaded", "success");
}

/* ---------------- INIT ---------------- */
document.addEventListener("DOMContentLoaded", ()=>{
  renderTicker();
  initMobileNav();
});
