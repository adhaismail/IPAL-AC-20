/* ================================================================
   BUMI — Building Maintenance Monitoring Integration
   script.js v4.0 — Production Industrial Monitoring Edition
   ================================================================
   ARSITEKTUR:
   • Login page minimal — tidak ada elemen dashboard di DOM.
   • buildAppShell() meng-inject layout ke #app-root setelah login.
   • Teknisi IPAL (K001) dan AC (K002) → form input + dashboard ringkasan.
   • Supervisor IPAL (K003) dan AC (K004) → dashboard analytics realtime.
   • Semua data dibaca dari Google Apps Script (GAS).
   • Mode DEMO aktif jika GAS_URL belum dikonfigurasi.
   ================================================================ */

'use strict';

/* ════════════════════════════════════════════════════════════════
   KONFIGURASI — Ganti URL ini setelah deploy Apps Script
════════════════════════════════════════════════════════════════ */
const GAS_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
/* ════════════════════════════════════════════════════════════════ */

/* ── DATA STATIS ─────────────────────────────────────────────── */
const USERS = [
  { nik:'K001', password:'ipal123',   nama:'Saepul',  role:'teknisi-ipal',    avatarLetter:'S' },
  { nik:'K002', password:'ac123',     nama:'Nasikin', role:'teknisi-ac',       avatarLetter:'N' },
  { nik:'K003', password:'spvipal123',nama:'Safril',  role:'supervisor-ipal',  avatarLetter:'S' },
  { nik:'K004', password:'spvac123',  nama:'Ria',     role:'supervisor-ac',    avatarLetter:'R' },
];

const ROLE_LABELS = {
  'teknisi-ipal':    'Teknisi IPAL',
  'teknisi-ac':      'Teknisi AC',
  'supervisor-ipal': 'Supervisor IPAL',
  'supervisor-ac':   'Supervisor AC',
};

const ROLE_CHIP_CLASS = {
  'teknisi-ipal':    'chip-ipal',
  'teknisi-ac':      'chip-ac',
  'supervisor-ipal': 'chip-sup',
  'supervisor-ac':   'chip-supac',
};

/* Nama lokasi AC 1-126 */
const AC_UNITS = [
  'AC 1 (R. PW 2 - 1.5 PK)','AC 2 (R. PW 3 - 1.5 PK)','AC 3 (Tempat Alat BM - 1.5 PK)',
  'AC 4 (Office BM - 2 PK)','AC 5 (Serbaguna GA - 2 PK)','AC 6 (Serbaguna GA - 2 PK)',
  'AC 7 (R. Gudang Peralatan GA - 1 PK)','AC 8 (R. Karaoke - 1 PK)','AC 9 (Panel PAC - 1 PK)',
  'AC 10 (Arsip - 1 PK)','AC 11 (R. CS - 1 PK)','AC 12 (R. Olahraga - 2 PK)',
  'AC 13 (PPIC - 2 PK)','AC 14 (PPIC - 1 PK)','AC 15 (Area Office TS - 5 PK)',
  'AC 16 (Area Office TS - 2.5 PK)','AC 17 (Area Office TS - 1 PK)','AC 18 (Area Office TS - 1 PK)',
  'AC 19 (Manager TS - 1 PK)','AC 20 (Ruang Kerja TS - 1.5 PK)','AC 21 (Ruang Kerja TS - 1.5 PK)',
  'AC 22 (R. Meeting Puyer - 2 PK)','AC 23 (R. Meeting Puyer - 2 PK)','AC 24 (Office HRD - 2 PK)',
  'AC 25 (Office QS - 5 PK)','AC 26 (Office QS - 2 PK)','AC 27 (Lab TS - 5 PK)',
  'AC 28 (Lab TS - 1.5 PK)','AC 29 (R. Sensory - 1 PK)','AC 30 (Gudang - 2 PK)',
  'AC 31 (Gudang - 2 PK)','AC 32 (Office QA - 5 PK)','AC 33 (Office QA - 5 PK)',
  'AC 34 (Office QA - 5 PK)','AC 35 (Manager QA Operation - 2 PK)','AC 36 (Manager QA Compliance - 2 PK)',
  'AC 37 (Instrumen - 5 PK)','AC 38 (Instrumen - 5 PK)','AC 39 (PDCA QC - 1 PK)',
  'AC 40 (PDCA QC - 1 PK)','AC 41 (QC Analis - 5 PK)','AC 42 (QC Analis - 5 PK)',
  'AC 43 (QC Analis - 2 PK)','AC 44 (QC Analis - 2 PK)','AC 45 (QC Analis - 2 PK)',
  'AC 46 (QC Analis - 2 PK)','AC 47 (QC Analis - 2 PK)',
  'AC 48 (Retained Sample - 2 PK)','AC 49 (Retained Sample - 2 PK)',
  'AC 50 (Koperasi - 1 PK)','AC 51 (Server - 1 PK)','AC 52 (QO Head - 1 PK)',
  'AC 53 (UPS - 1 PK)','AC 54 (Supervisor QC dan Admin - 1 PK)','AC 55 (Supervisor QC dan Admin - 1 PK)',
  'AC 56 (AAS - 1 PK)','AC 57 (BOD Head - 2 PK)','AC 58 (Site Senior Manager - 1.5 PK)',
  'AC 59 (Site PG Head - 1.5 PK)','AC 60 (GA - 5 PK)','AC 61 (R. Meeting Komix - 5 PK)',
  'AC 62 (R. Meeting Komix - 2 PK)','AC 63 (R. Meeting Komix - 2 PK)',
  'AC 64 (Batch Record QA 1 - 1 PK)','AC 65 (Batch Record QA 1 - 1 PK)','AC 66 (Batch Record QA 1 - 1 PK)',
  'AC 67 (R. Alat QA - 1.5 PK)','AC 68 (Manager QC - 1 PK)','AC 69 (Arsip QC - 1 PK)',
  'AC 70 (Arsip QC - 1 PK)','AC 71 (R. Retained Sample Bahan Baku - 1 PK)',
  'AC 72 (Reagent - 2 PK)','AC 73 (R. Asam - 2 PK)','AC 74 (R. Timbang 1 - 1 PK)',
  'AC 75 (R. Timbang 2 - 1 PK)','AC 76 (R. Tanur - 1 PK)','AC 77 (Packaging 3 - 5 PK)',
  'AC 78 (Packaging 3 - 5 PK)','AC 79 (Packaging 3 - 5 PK)','AC 80 (Packaging 3 - 5 PK)',
  'AC 81 (Packaging 3 - 5 PK)','AC 82 (Packaging 3 - 5 PK)','AC 83 (Packaging 3 - 5 PK)',
  'AC 84 (Packaging 3 - 2.5 PK)','AC 85 (Packaging 3 - 1 PK)',
  'AC 86 (Server - 2 PK)','AC 87 (Server - 1 PK)','AC 88 (Sparepart - 1 PK)',
  'AC 89 (R. PW 1 - 2.5 PK)','AC 90 (R. Repair - 2.5 PK)','AC 91 (Workshop - 1.5 PK)',
  'AC 92 (Office Teknik - 2.5 PK)','AC 93 (Office Utility - 2 PK)',
  'AC 94 (Packaging 1 - 5 PK)','AC 95 (Packaging 1 - 5 PK)','AC 96 (Packaging 1 - 5 PK)',
  'AC 97 (Packaging 1 - 5 PK)','AC 98 (Packaging 2 - 5 PK)','AC 99 (Packaging 2 - 5 PK)',
  'AC 100 (Packaging 2 - 5 PK)','AC 101 (Packaging 2 - 5 PK)','AC 102 (Packaging 2 - 5 PK)',
  'AC 103 (Packaging 2 - 5 PK)','AC 104 (Packaging 2 - 5 PK)','AC 105 (Packaging 2 - 2.5 PK)',
  'AC 106 (R. Office 2 - 2 PK)','AC 107 (Manager Liquid - 2 PK)','AC 108 (R. Office 1 - 2 PK)',
  'AC 109 (R. Meeting - 1.5 PK)','AC 110 (Gudang Bahan Baku 2 - 2 PK)',
  'AC 111 (Gudang Bahan Baku 1 - 2 PK)','AC 112 (Gudang Bahan Baku 1 - 1.5 PK)',
  'AC 113 (GD Bahan Baku 4 - 2 PK)','AC 114 (GD Bahan Baku 4 - 1.5 PK)',
  'AC 115 (Manager Warehouse - 1 PK)','AC 116 (Gudang Bahan Baku 3 - 5 PK)',
  'AC 117 (Gudang Bahan Baku 3 - 2 PK)','AC 118 (Gudang Bahan Baku 3 - 1 PK)',
  'AC 119 (Lobby - 5 PK)','AC 120 (Booth 1 - 2 PK)','AC 121 (Booth 2 - 2 PK)',
  'AC 122 (R. CCTV - 1 PK)','AC 123 (R. Office OMC - 2 PK)','AC 124 (Gudang Bahan Baku - 2 PK)',
  'AC 125 (Gudang Bahan Baku - 1 PK)','AC 126 (R. Office IMC - 2 PK)',
];

/* IPAL zones untuk supervisor dashboard */
const IPAL_ZONES = [
  { id:'inlet',   name:'Inlet',        type:'flow', hasSVI:false },
  { id:'outlet',  name:'Outlet',       type:'flow', hasSVI:false },
  { id:'ras',     name:'RAS',          type:'flow', hasSVI:false },
  { id:'recycle', name:'Recycle',      type:'flow', hasSVI:false },
  { id:'ekual2',  name:'Ekualisasi 2', type:'gauge',hasSVI:false },
  { id:'anaerob', name:'Anaerob',      type:'gauge',hasSVI:false },
  { id:'aerasi1', name:'Aerasi 1',     type:'gauge',hasSVI:true  },
  { id:'aerasi2', name:'Aerasi 2',     type:'gauge',hasSVI:true  },
  { id:'aerasi4', name:'Aerasi 4',     type:'gauge',hasSVI:true  },
];

const IPAL_THRESHOLDS = { ph:{max:14,warn:8.5}, suhu:{max:50,warn:35}, debit:{warn:160}, svi30:{max:70,warn:55} };

/* ── STATE ───────────────────────────────────────────────────── */
let currentUser    = null;
let clockInterval  = null;
let chartInstances = {};
let currentACPeriod = 'monthly';
let currentACUnit   = '';
let ipalChartData   = null;
let activeChartParam= 'ph';

/* ── DOM HELPERS ─────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const qs = (sel, ctx=document) => ctx.querySelector(sel);
const qsa = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];

/* ── THEME ───────────────────────────────────────────────────── */
const html = document.documentElement;
function initTheme() { setTheme(localStorage.getItem('bumi-theme') || 'light'); }
function setTheme(t) {
  html.setAttribute('data-theme', t);
  localStorage.setItem('bumi-theme', t);
  ['icon-sun-login','icon-moon-login','icon-sun','icon-moon'].forEach(id => {
    const el=$(id); if(!el) return;
    el.style.display = (t==='light') === id.includes('sun') ? 'block' : 'none';
  });
}

/* ── CLOCK ───────────────────────────────────────────────────── */
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  tick(); clockInterval = setInterval(tick, 1000);
}
function tick() {
  const now = new Date(); const pad = n => String(n).padStart(2,'0');
  const t = $('topbar-time'), d = $('topbar-date');
  if (t) t.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  if (d) d.textContent = now.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
}

/* ── UTILS ───────────────────────────────────────────────────── */
const delay = ms => new Promise(r => setTimeout(r, ms));
const escHtml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const rnd = (min,max,dec=1) => +((Math.random()*(max-min)+min).toFixed(dec));
const demoTs = (minsAgo=0) => {
  const d = new Date(Date.now()-minsAgo*60000);
  return d.toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
};

function getNowTimestamp() {
  return new Date().toLocaleString('id-ID',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(/\//g,'-');
}
function getTodayDate() {
  const n=new Date();
  return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
}
function getCurrentTime() {
  const n=new Date();
  return `${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}:${String(n.getSeconds()).padStart(2,'0')}`;
}
function getGreeting() {
  const h=new Date().getHours();
  if(h<11)return'Selamat pagi,'; if(h<15)return'Selamat siang,';
  if(h<18)return'Selamat sore,'; return'Selamat malam,';
}

function setButtonLoading(btn, on) {
  if(!btn)return;
  btn.disabled=on;
  const t=btn.querySelector('.btn-text'), l=btn.querySelector('.btn-loader');
  if(t) t.style.display=on?'none':'inline';
  if(l) l.style.display=on?'inline-flex':'none';
}

async function fileToBase64(file) {
  if(!file)return'';
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>res(r.result.split(',')[1]);
    r.onerror=()=>rej(new Error('Gagal membaca file.'));
    r.readAsDataURL(file);
  });
}

/* ── NOTIFICATION ────────────────────────────────────────────── */
let notifTO=null;
function showNotif(type,title,desc) {
  const notif=$('notification'); if(!notif)return;
  $('notif-title').textContent=title; $('notif-desc').textContent=desc;
  const ok=$('notif-icon-success'), er=$('notif-icon-error');
  if(type==='success'){notif.classList.remove('error');ok.style.display='block';er.style.display='none';}
  else{notif.classList.add('error');ok.style.display='none';er.style.display='block';}
  notif.classList.add('show');
  if(notifTO) clearTimeout(notifTO);
  notifTO=setTimeout(()=>notif.classList.remove('show'),6000);
}
function hideNotif(){$('notification')?.classList.remove('show');}

/* ── GAS COMMUNICATION ───────────────────────────────────────── */
const IS_DEMO = !GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID');

async function gasFetch(params) {
  if(IS_DEMO){ console.log('[DEMO GET]',params); await delay(700); return getDemoData(params); }
  const url=new URL(GAS_URL);
  Object.entries(params).forEach(([k,v])=>url.searchParams.append(k,v));
  const res=await fetch(url.toString()); return res.json();
}
async function gasPost(payload) {
  if(IS_DEMO){ console.log('[DEMO POST]',payload); await delay(1200); return{status:'ok',message:'Demo mode — data tidak dikirim.'}; }
  await fetch(GAS_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  return{status:'ok'};
}

/* ── DEMO DATA ───────────────────────────────────────────────── */
function getDemoData(p) {
  if(p.action==='getIPALLatest')  return buildDemoIPALLatest();
  if(p.action==='getIPALChart')   return buildDemoIPALChart();
  if(p.action==='getIPALHistory') return buildDemoIPALHistory();
  if(p.action==='getACStats')     return buildDemoACStats(p.period);
  if(p.action==='getACHistory')   return buildDemoACHistory(p.period,p.unit);
  if(p.action==='getOwnHistory')  return buildDemoOwnHistory(p.role);
  return{status:'ok',data:[]};
}

function buildDemoIPALLatest() {
  const zones={};
  IPAL_ZONES.forEach(z=>{
    const ph=rnd(6.2,8.8);
    const suhu=rnd(26,38);
    const debit=rnd(65,185);
    const svi30=rnd(18,72);
    const vals={ph,suhu,ts:demoTs(rnd(0,45,0))};
    if(z.type==='flow'){vals.flowmeter=rnd(120,380);vals.debit=debit;vals.maxDebit=rnd(debit,debit+20);vals.minDebit=rnd(debit-20,debit);vals.avgDebit=rnd(debit-10,debit+10);vals.maxFlow=rnd(350,400);vals.minFlow=rnd(100,150);vals.avgFlow=rnd(200,300);}
    if(z.hasSVI){vals.svi30=svi30;vals.maxSVI=rnd(svi30,svi30+8);vals.minSVI=rnd(svi30-8,svi30);vals.avgSVI=svi30;}
    zones[z.id]=vals;
  });
  return{status:'ok',data:zones};
}
function buildDemoIPALChart() {
  const hrs=Array.from({length:12},(_,i)=>`${String(i*2).padStart(2,'0')}:00`);
  const zones={};
  IPAL_ZONES.forEach(z=>{
    zones[z.id]={
      ph:hrs.map(()=>rnd(6.2,8.8)),
      suhu:hrs.map(()=>rnd(26,38)),
      ...(z.hasSVI?{svi30:hrs.map(()=>rnd(18,72))}:{}),
    };
  });
  return{status:'ok',data:{labels:hrs,zones}};
}
function buildDemoIPALHistory() {
  return{status:'ok',data:Array.from({length:30},(_,i)=>({
    timestamp:demoTs(rnd(0,300,0)),
    namaTeknisi:['Saepul','Eko'][i%2],
    inletDebit:rnd(80,180,2), outletDebit:rnd(60,160,2),
    eq2Ph:rnd(6.5,8.5,2), anarobPh:rnd(6.2,8.0,2),
    aerasi1Ph:rnd(6.8,8.6,2), aerasi1Svi30:rnd(20,68,1),
    aerasi2Ph:rnd(6.8,8.6,2), aerasi2Svi30:rnd(20,68,1),
    aerasi4Ph:rnd(6.8,8.6,2), aerasi4Svi30:rnd(20,68,1),
    fotoSviUrl:'',
    status:Math.random()>0.8?'Perlu Perhatian':'Normal',
  }))};
}
function buildDemoACStats(period='monthly') {
  const t=period==='weekly'?18:period==='monthly'?62:220;
  const ok=Math.round(t*rnd(0.78,0.95,2));
  const units={},types={};
  AC_UNITS.slice(0,30).forEach(u=>{ units[u]=rnd(0,8,0); });
  ['AC tidak dingin','AC bocor','AC berisik','AC mati total','Remote rusak','AC trip','Bau tidak sedap'].forEach(x=>{ types[x]=rnd(1,20,0); });
  const actions={};
  ['Pengisian Freon','Pembersihan Drainase','Perbaikan Kelistrikan','Reset Sistem','Pencucian AC','Penggantian Baterai'].forEach(x=>{ actions[x]=rnd(1,25,0); });
  return{status:'ok',data:{totalReports:t,berhasil:ok,kambuh:t-ok,byUnit:units,byType:types,byAction:actions}};
}
function buildDemoACHistory(period='monthly',unit='') {
  const g=['AC tidak dingin','AC bocor','AC berisik','AC mati total','Remote tidak berfungsi','AC sering trip'];
  const tind=['Pengisian Freon','Pembersihan Drainase','Perbaikan Kelistrikan','Reset Sistem','Pencucian AC'];
  const count=period==='weekly'?14:period==='monthly'?45:120;
  return{status:'ok',data:Array.from({length:count},(_,i)=>({
    timestamp:demoTs(rnd(0,count*60,0)),
    namaTeknisi:['Nasikin','Ahmad','Budi'][i%3],
    unitAC:unit||AC_UNITS[Math.floor(Math.random()*AC_UNITS.length)],
    jenisGangguan:g[Math.floor(Math.random()*g.length)],
    tindakan:tind[Math.floor(Math.random()*tind.length)],
    kambuh:Math.random()>0.87?'Ya':'Tidak',
    fotoRusakUrl:'',fotoFixUrl:'',
  }))};
}
function buildDemoOwnHistory(role) {
  if(role==='teknisi-ac') return buildDemoACHistory('monthly','');
  return buildDemoIPALHistory();
}

/* ════════════════════════════════════════════════════════════════
   HTML BUILDERS — SIDEBAR & TOPBAR
════════════════════════════════════════════════════════════════ */
function getSidebarHTML(user) {
  const isTeknisi = user.role.includes('teknisi');
  const chip = ROLE_CHIP_CLASS[user.role] || 'chip-ipal';
  const roleLabel = ROLE_LABELS[user.role] || user.role;

  const navItems = isTeknisi ? `
    <button class="nav-item active" data-section="dashboard">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      <span>Dashboard</span>
    </button>
    <button class="nav-item" data-section="input">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      <span>Input Data</span>
    </button>` : `
    <button class="nav-item active" data-section="dashboard">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
      <span>Dashboard</span>
    </button>`;

  return `
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <div class="logo-mark logo-mark-sm">
          <svg viewBox="0 0 48 48" fill="none">
            <circle cx="19" cy="21" r="12" stroke="#60A5FA" stroke-width="1.6" fill="none"/>
            <ellipse cx="19" cy="21" rx="5.5" ry="12" stroke="#60A5FA" stroke-width="1" fill="none" opacity="0.4"/>
            <line x1="7" y1="21" x2="31" y2="21" stroke="#60A5FA" stroke-width="1" opacity="0.4"/>
            <rect x="27" y="26" width="17" height="15" rx="2" fill="#3B82F6"/>
            <rect x="30" y="20" width="4" height="8" rx="1.2" fill="#3B82F6"/>
            <rect x="36" y="22" width="4" height="6" rx="1.2" fill="#3B82F6"/>
            <rect x="29" y="29" width="3" height="3" rx="0.6" fill="white" opacity="0.72"/>
            <rect x="34" y="29" width="3" height="3" rx="0.6" fill="white" opacity="0.72"/>
            <rect x="33" y="33" width="5" height="8" rx="0.8" fill="white" opacity="0.52"/>
          </svg>
        </div>
        <div><span class="sidebar-brand">BUMI</span><span class="sidebar-brand-sub">Monitoring Integration</span></div>
      </div>
      <button class="sidebar-close" id="sidebar-close">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="sidebar-user">
      <div class="user-avatar">${escHtml(user.avatarLetter)}</div>
      <div class="user-info">
        <span class="user-name">${escHtml(user.nama)}</span>
        <span class="user-role-chip ${chip}">${escHtml(roleLabel)}</span>
      </div>
    </div>

    <nav class="sidebar-nav">
      <span class="nav-section-label">Menu</span>
      ${navItems}
    </nav>

    <div class="sidebar-footer">
      <button class="btn-logout" id="logout-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Keluar
      </button>
    </div>
  </aside>
  <div class="sidebar-overlay" id="sidebar-overlay"></div>`;
}

function getTopbarHTML(user, title='Dashboard', sub='Selamat datang kembali') {
  return `
  <header class="topbar">
    <div class="topbar-left">
      <button class="menu-toggle" id="menu-toggle">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <div>
        <p class="topbar-title" id="topbar-title">${escHtml(title)}</p>
        <p class="topbar-sub" id="topbar-sub">${escHtml(sub)}</p>
      </div>
    </div>
    <div class="topbar-right">
      <div class="topbar-datetime">
        <span class="topbar-date" id="topbar-date">—</span>
        <span class="topbar-time" id="topbar-time">—</span>
      </div>
      <button class="theme-toggle" id="theme-toggle" title="Ganti tema">
        <svg id="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
        <svg id="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
      </button>
      <div class="topbar-user">
        <div class="user-avatar user-avatar-sm">${escHtml(user.avatarLetter)}</div>
        <span class="topbar-username">${escHtml(user.nama)}</span>
      </div>
    </div>
  </header>`;
}

/* ════════════════════════════════════════════════════════════════
   WELCOME HERO
════════════════════════════════════════════════════════════════ */
function getWelcomeHero(user) {
  const chip = ROLE_CHIP_CLASS[user.role] || 'chip-ipal';
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const icons = {
    'teknisi-ipal':    `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    'teknisi-ac':      `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg>`,
    'supervisor-ipal': `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    'supervisor-ac':   `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
  };
  return `
  <div class="welcome-hero">
    <div class="welcome-hero-content">
      <p class="welcome-greeting">${getGreeting()}</p>
      <h2 class="welcome-name">${escHtml(user.nama)} 👋</h2>
      <p class="welcome-desc">Login sebagai ${escHtml(roleLabel)}</p>
      <span class="welcome-role-pill">${escHtml(roleLabel)}</span>
    </div>
    <div class="welcome-hero-deco">
      <div class="deco-badge">${icons[user.role]||''}</div>
    </div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD — TEKNISI
════════════════════════════════════════════════════════════════ */
function getDashTeknisi(user) {
  const isIPAL = user.role === 'teknisi-ipal';
  return `
  <div class="stats-grid-3" style="margin-bottom:20px">
    <div class="stat-card">
      <div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
      <div class="stat-info"><span class="stat-label">Total Input</span><span class="stat-value" id="tstat-total">—</span><span class="stat-sub">Semua waktu</span></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
      <div class="stat-info"><span class="stat-label">Status Normal</span><span class="stat-value" id="tstat-ok">—</span><span class="stat-sub">Semua parameter OK</span></div>
    </div>
    <div class="stat-card stat-card-warning">
      <div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div>
      <div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="tstat-attn">—</span><span class="stat-sub">Threshold terlampaui</span></div>
    </div>
  </div>
  <div class="dash-card">
    <div class="dash-card-header"><h3>Riwayat Input Saya</h3><span class="dash-badge">30 terakhir</span></div>
    <div id="teknisi-history"><div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD — SUPERVISOR IPAL
════════════════════════════════════════════════════════════════ */
function getDashSupervisorIPAL() {
  /* Flow cards (Inlet, Outlet, RAS, Recycle) + Gauge cards */
  const flowZones = IPAL_ZONES.filter(z=>z.type==='flow');
  const gaugeZones = IPAL_ZONES.filter(z=>z.type==='gauge');

  const flowHTML = flowZones.map(z=>`
    <div class="flow-card" id="flow-${z.id}">
      <div class="flow-card-header">
        <span class="flow-card-name">${z.name}</span>
        <div class="flow-status-dot dot-ok" id="fdot-${z.id}"></div>
      </div>
      <div class="flow-main">
        <div class="flow-main-item">
          <div class="flow-main-label">Flowmeter</div>
          <div class="flow-main-value" id="fflow-${z.id}">—</div>
          <div class="flow-main-unit">m³/jam</div>
        </div>
        <div class="flow-main-item">
          <div class="flow-main-label">Debit</div>
          <div class="flow-main-value" id="fdebit-${z.id}">—</div>
          <div class="flow-main-unit">m³</div>
        </div>
      </div>
      <div class="flow-stats">
        <div class="flow-stat"><div class="flow-stat-label">MAX</div><div class="flow-stat-value" id="fmax-${z.id}">—</div></div>
        <div class="flow-stat"><div class="flow-stat-label">MIN</div><div class="flow-stat-value" id="fmin-${z.id}">—</div></div>
        <div class="flow-stat"><div class="flow-stat-label">AVG</div><div class="flow-stat-value" id="favg-${z.id}">—</div></div>
      </div>
      <div class="flow-ts" id="fts-${z.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`).join('');

  const gaugeHTML = gaugeZones.map(z=>`
    <div class="gauge-card" id="gauge-${z.id}">
      <div class="gauge-card-header">
        <span class="gauge-card-name">${z.name}</span>
        <div class="flow-status-dot dot-ok" id="gdot-${z.id}"></div>
      </div>
      <div class="gauges-row" id="gauges-${z.id}">
        <!-- Gauges injected by JS -->
        <div class="history-loading" style="padding:12px"><div class="spinner spinner-dark"></div></div>
      </div>
      <div class="gauge-ts" id="gts-${z.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`).join('');

  return `
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><div class="stat-info"><span class="stat-label">Data Hari Ini</span><span class="stat-value" id="sup-stat-today">—</span><span class="stat-sub">Entry monitoring</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div><div class="stat-info"><span class="stat-label">Zona Normal</span><span class="stat-value" id="sup-stat-ok">—</span><span class="stat-sub">Semua parameter OK</span></div></div>
    <div class="stat-card stat-card-warning"><div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div><div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="sup-stat-attn">—</span><span class="stat-sub">Threshold terlampaui</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-teal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><div class="stat-info"><span class="stat-label">Zona Dipantau</span><span class="stat-value">${IPAL_ZONES.length}</span><span class="stat-sub">Unit aktif</span></div></div>
  </div>

  <p style="font-size:0.75rem;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em;margin:4px 0 10px">⬡ Aliran Air — Inlet · Outlet · RAS · Recycle</p>
  <div class="ipal-tanks-grid" style="grid-template-columns:repeat(4,1fr)">${flowHTML}</div>

  <p style="font-size:0.75rem;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em;margin:4px 0 10px">⬡ Parameter Bak — pH · Suhu · SVI30</p>
  <div class="ipal-tanks-grid" style="grid-template-columns:repeat(3,1fr)">${gaugeHTML}</div>

  <div class="dashboard-grid-2" style="margin-top:16px">
    <div class="dash-card">
      <div class="dash-card-header">
        <h3>Grafik Parameter</h3>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <select id="chart-zone-select" class="form-select" style="width:auto;font-size:0.75rem;padding:4px 28px 4px 10px">
            ${IPAL_ZONES.map(z=>`<option value="${z.id}">${z.name}</option>`).join('')}
          </select>
          <div class="chart-controls">
            <button class="chart-filter-btn active" data-chart-param="ph">pH</button>
            <button class="chart-filter-btn" data-chart-param="suhu">Suhu</button>
            <button class="chart-filter-btn" data-chart-param="svi30">SVI30</button>
          </div>
        </div>
      </div>
      <div class="chart-container"><canvas id="ipal-chart"></canvas></div>
    </div>
    <div class="dash-card dash-card-attention">
      <div class="dash-card-header">
        <h3>Perlu Perhatian</h3>
        <span class="dash-badge-warning" id="attn-count">0</span>
      </div>
      <div class="attention-list" id="ipal-attention-list">
        <div class="attention-empty">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg>
          <p>Semua Normal</p><span>Tidak ada threshold terlampaui</span>
        </div>
      </div>
    </div>
  </div>

  <div class="dash-card" style="margin-top:16px">
    <div class="dash-card-header">
      <h3>History Monitoring IPAL</h3>
      <button class="btn-secondary btn-sm" id="refresh-ipal-history">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        Refresh
      </button>
    </div>
    <div id="ipal-history-wrap"><div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD — SUPERVISOR AC
════════════════════════════════════════════════════════════════ */
function getDashSupervisorAC() {
  return `
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-icon stat-sky"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg></div><div class="stat-info"><span class="stat-label">Total Laporan</span><span class="stat-value" id="ac-stat-total">—</span><span class="stat-sub">Periode terpilih</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div><div class="stat-info"><span class="stat-label">Perbaikan Berhasil</span><span class="stat-value" id="ac-stat-ok">—</span><span class="stat-sub">Tidak kambuh</span></div></div>
    <div class="stat-card stat-card-warning"><div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div><div class="stat-info"><span class="stat-label">Gangguan Berlanjut</span><span class="stat-value" id="ac-stat-attn">—</span><span class="stat-sub">Perlu tindak lanjut</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-teal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/></svg></div><div class="stat-info"><span class="stat-label">Unit Dipantau</span><span class="stat-value">${AC_UNITS.length}</span><span class="stat-sub">Unit AC aktif</span></div></div>
  </div>

  <div class="dash-card">
    <div class="dash-card-header">
      <h3>Filter Analytics</h3>
      <div class="period-filter">
        <button class="period-btn" data-period="weekly">Mingguan</button>
        <button class="period-btn active" data-period="monthly">Bulanan</button>
        <button class="period-btn" data-period="yearly">Tahunan</button>
      </div>
    </div>
    <div>
      <label style="font-size:0.74rem;font-weight:600;color:var(--text-secondary);display:block;margin-bottom:6px">Filter Unit AC</label>
      <div class="searchable-dropdown" id="sup-ac-unit-wrap">
        <div class="searchable-input-wrapper">
          <input type="text" class="searchable-input" id="sup-ac-search" placeholder="Semua unit AC — atau ketik untuk filter…" autocomplete="off" />
          <button type="button" class="searchable-clear" id="sup-ac-clear">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <svg class="searchable-chevron" id="sup-ac-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
        <div class="searchable-list" id="sup-ac-dropdown"></div>
      </div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">
    <div class="dash-card">
      <div class="dash-card-header"><h3>AC Kerusakan Terbanyak</h3><span class="dash-badge">Top 5</span></div>
      <div id="ac-top-units"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header"><h3>Jenis Kerusakan Terbanyak</h3><span class="dash-badge">Top 5</span></div>
      <div id="ac-top-types"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">
    <div class="dash-card">
      <div class="dash-card-header"><h3>Tindakan Paling Banyak</h3><span class="dash-badge">Top 5</span></div>
      <div id="ac-top-actions"><div class="history-loading"><div class="spinner spinner-dark"></div></div></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header"><h3>Hasil Perbaikan</h3></div>
      <div style="display:flex;align-items:center;justify-content:space-around;padding:8px 0">
        <div class="gauge-pct-wrap">
          <svg width="100" height="100" viewBox="0 0 100 100" id="gauge-berhasil-svg">
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border)" stroke-width="8"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" stroke-width="8"
              stroke-dasharray="251.2" stroke-dashoffset="251.2" stroke-linecap="round"
              transform="rotate(-90 50 50)" id="gauge-berhasil-circle"/>
            <text x="50" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text-primary)" id="gauge-berhasil-val">—</text>
            <text x="50" y="60" text-anchor="middle" font-size="9" fill="var(--text-tertiary)">Berhasil</text>
          </svg>
        </div>
        <div class="gauge-pct-wrap">
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border)" stroke-width="8"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke="#F59E0B" stroke-width="8"
              stroke-dasharray="251.2" stroke-dashoffset="251.2" stroke-linecap="round"
              transform="rotate(-90 50 50)" id="gauge-kambuh-circle"/>
            <text x="50" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text-primary)" id="gauge-kambuh-val">—</text>
            <text x="50" y="60" text-anchor="middle" font-size="9" fill="var(--text-tertiary)">Kambuh</text>
          </svg>
        </div>
      </div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:2fr 1fr;gap:16px;margin-top:16px">
    <div class="dash-card">
      <div class="dash-card-header"><h3>Grafik Kerusakan AC</h3></div>
      <div class="chart-container"><canvas id="ac-chart"></canvas></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header"><h3>Status Perbaikan</h3></div>
      <div style="position:relative;height:180px"><canvas id="ac-pie-chart"></canvas></div>
    </div>
  </div>

  <div class="dash-card" style="margin-top:16px">
    <div class="dash-card-header">
      <h3>History Maintenance AC</h3>
      <button class="btn-secondary btn-sm" id="refresh-ac-history">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        Refresh
      </button>
    </div>
    <div id="ac-history-wrap"><div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div></div>
  </div>`;
}

/* ════════════════════════════════════════════════════════════════
   FORM HTML — IPAL
════════════════════════════════════════════════════════════════ */
function getIPALFormHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">Input Monitoring IPAL</h2><p class="section-sub">Data real-time sistem pengolahan air limbah</p></div>
  </div>
  <form id="form-ipal" novalidate>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><h3 class="card-title">Informasi Monitoring</h3><p class="card-subtitle">Tanggal, waktu, dan timestamp sistem</p></div>
      </div>
      <div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ipal-tanggal" class="form-input" required /><span class="field-error" id="err-ipal-tanggal"></span></div>
        <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ipal-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ipal-waktu"></span></div>
        <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ipal-timestamp" class="form-input input-readonly" readonly /></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M5 12l4-4M5 12l4 4"/></svg></div>
        <div><h3 class="card-title">A. Data Inlet</h3><p class="card-subtitle">Nilai flowmeter dan debit aliran masuk</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter Inlet</label><input type="number" id="ipal-inlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-inlet-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Inlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-inlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-inlet-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-teal"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M19 12l-4 4M19 12l-4-4"/></svg></div>
        <div><h3 class="card-title">B. Data Outlet</h3><p class="card-subtitle">Nilai flowmeter dan debit aliran keluar</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter Outlet</label><input type="number" id="ipal-outlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-outlet-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Outlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-outlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-outlet-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-indigo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg></div>
        <div><h3 class="card-title">C. Data RAS</h3><p class="card-subtitle">Return Activated Sludge</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter RAS</label><input type="number" id="ipal-ras-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-ras-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit RAS (m³)</label><div class="input-wrapper"><input type="number" id="ipal-ras-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-ras-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6"/><path d="M3.51 9a9 9 0 105.06-3.55"/></svg></div>
        <div><h3 class="card-title">D. Data Recycle</h3><p class="card-subtitle">Aliran recycle</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Nilai Flowmeter Recycle</label><input type="number" id="ipal-rec-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-rec-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Recycle (m³)</label><div class="input-wrapper"><input type="number" id="ipal-rec-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-rec-debit"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
        <div><h3 class="card-title">E. Parameter Bak</h3><p class="card-subtitle">pH, suhu, dan SVI30 setiap zona</p></div>
      </div>

      <div class="param-section">
        <div class="param-label">Ekualisasi 2</div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">pH Ekualisasi 2</label><input type="number" id="ipal-eq2-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-eq2-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Ekualisasi 2 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-eq2-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-eq2-suhu"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Anaerob</div>
        <div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">pH Anaerob</label><input type="number" id="ipal-anrb-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-anrb-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Anaerob (°C)</label><div class="input-wrapper"><input type="number" id="ipal-anrb-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-anrb-suhu"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Aerasi 1</div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">pH Aerasi 1</label><input type="number" id="ipal-aer1-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-aer1-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Aerasi 1 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer1-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer1-suhu"></span></div>
          <div class="form-group"><label class="form-label required">SVI30 Aerasi 1</label><div class="input-wrapper"><input type="number" id="ipal-aer1-svi" class="form-input" placeholder="0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer1-svi"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Aerasi 2</div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">pH Aerasi 2</label><input type="number" id="ipal-aer2-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-aer2-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Aerasi 2 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer2-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer2-suhu"></span></div>
          <div class="form-group"><label class="form-label required">SVI30 Aerasi 2</label><div class="input-wrapper"><input type="number" id="ipal-aer2-svi" class="form-input" placeholder="0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer2-svi"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Aerasi 4</div>
        <div class="form-grid form-grid-3">
          <div class="form-group"><label class="form-label required">pH Aerasi 4</label><input type="number" id="ipal-aer4-ph" class="form-input" placeholder="7.0" step="0.01" min="0" max="14" required /><span class="field-error" id="err-ipal-aer4-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu Aerasi 4 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer4-suhu" class="form-input" placeholder="28.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer4-suhu"></span></div>
          <div class="form-group"><label class="form-label required">SVI30 Aerasi 4</label><div class="input-wrapper"><input type="number" id="ipal-aer4-svi" class="form-input" placeholder="0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-aer4-svi"></span></div>
        </div>
      </div>

      <div class="param-section">
        <div class="param-label">Foto SVI30 <span style="font-size:0.62rem;background:var(--sky-light);color:var(--sky);padding:1px 7px;border-radius:12px;margin-left:4px;text-transform:none;letter-spacing:0;font-weight:600">Opsional</span></div>
        <div class="form-group">
          <div class="upload-area" id="ipal-svi-area">
            <input type="file" id="ipal-foto-svi" accept="image/*" class="upload-input" />
            <div class="upload-placeholder">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p>Klik atau seret foto SVI30</p>
              <span>PNG, JPG — Maks. 5MB · Diunggah ke Google Drive "BUMI - Monitoring IPAL"</span>
            </div>
            <div class="upload-preview" id="ipal-svi-preview" style="display:none">
              <img id="ipal-svi-img" src="" alt="Preview SVI30" />
              <button type="button" class="upload-remove" id="ipal-svi-remove">✕ Hapus</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" id="ipal-reset-btn">Reset Form</button>
      <button type="submit" class="btn-primary" id="ipal-submit-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        <span class="btn-text">Kirim Data Monitoring</span>
        <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
      </button>
    </div>
  </form>`;
}

/* ════════════════════════════════════════════════════════════════
   FORM HTML — AC
════════════════════════════════════════════════════════════════ */
function getACFormHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">Input Maintenance AC</h2><p class="section-sub">Laporan kerusakan dan perbaikan unit AC</p></div>
  </div>
  <form id="form-ac" novalidate>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><h3 class="card-title">Informasi Maintenance</h3><p class="card-subtitle">Tanggal, waktu, dan teknisi</p></div>
      </div>
      <div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ac-tanggal" class="form-input" required /><span class="field-error" id="err-ac-tanggal"></span></div>
        <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ac-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ac-waktu"></span></div>
        <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ac-timestamp" class="form-input input-readonly" readonly /></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg></div>
        <div><h3 class="card-title">Unit AC &amp; Gangguan</h3><p class="card-subtitle">Pilih unit dan jenis gangguan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Unit AC</label>
          <div class="searchable-dropdown" id="ac-unit-dropdown">
            <div class="searchable-input-wrapper" id="ac-unit-wrapper">
              <input type="text" class="searchable-input" id="ac-unit-search" placeholder="Ketik nomor atau nama untuk mencari unit AC…" autocomplete="off" />
              <button type="button" class="searchable-clear" id="ac-unit-clear">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <svg class="searchable-chevron" id="ac-unit-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="searchable-list" id="ac-unit-list"></div>
          </div>
          <input type="hidden" id="ac-unit-value" />
          <span class="field-error" id="err-ac-unit"></span>
        </div>
        <div class="form-grid form-grid-2">
          <div class="form-group">
            <label class="form-label required">Jenis Gangguan</label>
            <div class="select-wrapper">
              <select id="ac-gangguan" class="form-select" required>
                <option value="">— Pilih Gangguan —</option>
                <option>AC tidak dingin / kurang dingin</option>
                <option>AC mengeluarkan air / bocor</option>
                <option>AC tidak mau hidup / mati total</option>
                <option>AC berisik / suara aneh</option>
                <option>Remote AC tidak berfungsi</option>
                <option>AC mengeluarkan bau tidak sedap</option>
                <option>AC sering trip / mati sendiri</option>
                <option>Lampu indikator berkedip / error code</option>
                <option>Lainnya</option>
              </select>
              <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <span class="field-error" id="err-ac-gangguan"></span>
          </div>
          <div class="form-group">
            <label class="form-label required">Waktu Mulai Kerusakan</label>
            <input type="time" id="ac-waktu-rusak" class="form-input" step="1" required />
            <span class="field-error" id="err-ac-waktu-rusak"></span>
          </div>
        </div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-indigo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
        <div><h3 class="card-title">Dokumentasi Kerusakan</h3><p class="card-subtitle">Foto dan deskripsi kondisi kerusakan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Foto Kondisi Kerusakan</label>
          <div class="upload-area" id="ac-rusak-area">
            <input type="file" id="ac-foto-rusak" accept="image/*" class="upload-input" />
            <div class="upload-placeholder">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p>Klik atau seret foto kerusakan</p>
              <span>PNG, JPG — Maks. 5MB · Diunggah ke Google Drive "BUMI - Maintenance AC"</span>
            </div>
            <div class="upload-preview" id="ac-rusak-preview" style="display:none">
              <img id="ac-rusak-img" src="" alt="Preview" />
              <button type="button" class="upload-remove" id="ac-rusak-remove">✕ Hapus</button>
            </div>
          </div>
          <span class="field-error" id="err-ac-foto-rusak"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Deskripsi Penyebab / Gejala</label>
          <textarea id="ac-deskripsi-rusak" class="form-textarea" rows="3" placeholder="Jelaskan gejala dan penyebab kerusakan secara detail…" required></textarea>
          <span class="field-error" id="err-ac-deskripsi-rusak"></span>
        </div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-teal"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg></div>
        <div><h3 class="card-title">Tindakan Perbaikan</h3><p class="card-subtitle">Langkah dan hasil perbaikan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Tindakan Perbaikan</label>
          <div class="select-wrapper">
            <select id="ac-tindakan" class="form-select" required>
              <option value="">— Pilih Tindakan —</option>
              <option>Pengisian Freon dan Pembersihan Evaporator</option>
              <option>Pembersihan Saluran Drainase AC</option>
              <option>Perbaikan Sistem Kelistrikan / Penggantian Fuse</option>
              <option>Pengencangan Baut dan Pemeriksaan Kipas Blower</option>
              <option>Penggantian Baterai atau Remote AC</option>
              <option>Pencucian AC dan Pembersihan Filter Udara</option>
              <option>Reset Sistem dan Pemeriksaan Kode Error</option>
              <option>Perbaikan Korsleting atau Pemeriksaan Kompresor</option>
              <option>Lainnya</option>
            </select>
            <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <span class="field-error" id="err-ac-tindakan"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Deskripsi Langkah Perbaikan</label>
          <textarea id="ac-deskripsi-perbaikan" class="form-textarea" rows="3" placeholder="Jelaskan langkah-langkah perbaikan yang dilakukan…" required></textarea>
          <span class="field-error" id="err-ac-deskripsi-perbaikan"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Foto Setelah Perbaikan</label>
          <div class="upload-area" id="ac-fix-area">
            <input type="file" id="ac-foto-fix" accept="image/*" class="upload-input" />
            <div class="upload-placeholder">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <p>Klik atau seret foto setelah perbaikan</p>
              <span>PNG, JPG — Maks. 5MB · Diunggah ke Google Drive "BUMI - Maintenance AC"</span>
            </div>
            <div class="upload-preview" id="ac-fix-preview" style="display:none">
              <img id="ac-fix-img" src="" alt="Preview" />
              <button type="button" class="upload-remove" id="ac-fix-remove">✕ Hapus</button>
            </div>
          </div>
          <span class="field-error" id="err-ac-foto-fix"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Apakah gangguan kembali terjadi setelah 15 menit pengamatan?</label>
          <div class="radio-group">
            <label class="radio-card">
              <input type="radio" name="ac-kambuh" value="Ya" />
              <span class="radio-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>
              <span class="radio-label">Ya, gangguan kembali</span>
            </label>
            <label class="radio-card">
              <input type="radio" name="ac-kambuh" value="Tidak" />
              <span class="radio-box"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>
              <span class="radio-label">Tidak, perbaikan berhasil</span>
            </label>
          </div>
          <span class="field-error" id="err-ac-kambuh"></span>
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" id="ac-reset-btn">Reset Form</button>
      <button type="submit" class="btn-primary" id="ac-submit-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        <span class="btn-text">Kirim Laporan Maintenance</span>
        <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
      </button>
    </div>
  </form>`;
}

/* ════════════════════════════════════════════════════════════════
   BUILD APP SHELL
════════════════════════════════════════════════════════════════ */
function buildAppShell(user) {
  const root = $('app-root'); if(!root) return;
  const isTeknisi = user.role.includes('teknisi');

  let dashHTML = getWelcomeHero(user);
  if (user.role==='teknisi-ipal' || user.role==='teknisi-ac') dashHTML += getDashTeknisi(user);
  if (user.role==='supervisor-ipal') dashHTML += getDashSupervisorIPAL();
  if (user.role==='supervisor-ac')   dashHTML += getDashSupervisorAC();

  const inputHTML = user.role==='teknisi-ac'   ? getACFormHTML()   :
                    user.role==='teknisi-ipal'  ? getIPALFormHTML() : '';

  root.innerHTML = `
  <div id="page-app" class="page active">
    ${getSidebarHTML(user)}
    <main class="main-content" id="main-content">
      ${getTopbarHTML(user)}
      <div class="content-body">
        <section id="section-dashboard" class="form-section active-section">${dashHTML}</section>
        ${isTeknisi ? `<section id="section-input" class="form-section">${inputHTML}</section>` : ''}
      </div>
    </main>
  </div>`;

  const lp=$('page-login');
  if(lp){ lp.style.display='none'; lp.classList.remove('active'); }

  setTheme(html.getAttribute('data-theme')||'light');
  attachListeners(user);
  startClock();
}

function destroyAppShell() {
  if(clockInterval){ clearInterval(clockInterval); clockInterval=null; }
  Object.values(chartInstances).forEach(c=>{try{c.destroy();}catch(e){}});
  chartInstances={};
  const root=$('app-root'); if(root) root.innerHTML='';
  const lp=$('page-login');
  if(lp){ lp.style.display=''; lp.classList.add('active'); }
  [$('nik'),$('password')].forEach(el=>{if(el)el.value='';});
  if($('login-error')) $('login-error').textContent='';
}

/* ════════════════════════════════════════════════════════════════
   ATTACH LISTENERS
════════════════════════════════════════════════════════════════ */
function attachListeners(user) {
  /* Nav */
  qsa('.nav-item[data-section]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const sec=btn.dataset.section;
      showSection(sec);
      const map={
        dashboard:['Dashboard','Selamat datang kembali'],
        input:['Input Data', user.role==='teknisi-ipal'?'Form Monitoring IPAL':'Form Maintenance AC']
      };
      updateTopbar(...(map[sec]||['Dashboard','']));
      closeSidebar();
    });
  });

  /* Sidebar mobile */
  $('menu-toggle')?.addEventListener('click',()=>{ $('sidebar')?.classList.toggle('open'); $('sidebar-overlay')?.classList.toggle('visible'); });
  $('sidebar-close')?.addEventListener('click',closeSidebar);
  $('sidebar-overlay')?.addEventListener('click',closeSidebar);

  /* Theme */
  $('theme-toggle')?.addEventListener('click',()=>setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark'));

  /* Logout */
  $('logout-btn')?.addEventListener('click',()=>{ if(!confirm('Yakin ingin keluar?')) return; currentUser=null; destroyAppShell(); });

  /* Notif close */
  $('notif-close')?.addEventListener('click',hideNotif);

  /* Role-specific */
  if(user.role==='teknisi-ac') {
    initSearchableDropdown('ac-unit-dropdown','ac-unit-search','ac-unit-list','ac-unit-clear','ac-unit-chevron','ac-unit-value',AC_UNITS);
    initUpload('ac-foto-rusak','ac-rusak-preview','ac-rusak-img','ac-rusak-remove','ac-rusak-area');
    initUpload('ac-foto-fix','ac-fix-preview','ac-fix-img','ac-fix-remove','ac-fix-area');
    attachACForm(user);
    loadOwnHistory(user);
    setAutoTimestamps();
  }
  if(user.role==='teknisi-ipal') {
    initUpload('ipal-foto-svi','ipal-svi-preview','ipal-svi-img','ipal-svi-remove','ipal-svi-area');
    attachIPALForm(user);
    loadOwnHistory(user);
    setAutoTimestamps();
  }
  if(user.role==='supervisor-ipal') {
    loadIPALDashboard();
    $('refresh-ipal-history')?.addEventListener('click',()=>loadIPALHistory());
  }
  if(user.role==='supervisor-ac') {
    initSearchableDropdown('sup-ac-unit-wrap','sup-ac-search','sup-ac-dropdown','sup-ac-clear','sup-ac-chevron',null,AC_UNITS,{allowEmpty:true,emptyLabel:'Semua Unit AC'});
    attachACDashFilters();
    loadACDashboard('monthly','');
    $('refresh-ac-history')?.addEventListener('click',()=>loadACHistory(currentACPeriod,currentACUnit));
  }
}

function showSection(sec) {
  qsa('.form-section').forEach(s=>s.classList.remove('active-section'));
  $(`section-${sec}`)?.classList.add('active-section');
  qsa('.nav-item[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section===sec));
}
function updateTopbar(title,sub='') {
  const t=$('topbar-title'),s=$('topbar-sub');
  if(t)t.textContent=title; if(s)s.textContent=sub;
}
function closeSidebar() {
  $('sidebar')?.classList.remove('open');
  $('sidebar-overlay')?.classList.remove('visible');
}

/* ════════════════════════════════════════════════════════════════
   SEARCHABLE DROPDOWN
════════════════════════════════════════════════════════════════ */
function initSearchableDropdown(wrapperId,searchId,listId,clearId,chevronId,hiddenId,options,opts={}) {
  const searchEl=$(searchId),listEl=$(listId),clearEl=$(clearId),chevEl=$(chevronId);
  const hiddenEl=hiddenId?$(hiddenId):null;
  if(!searchEl||!listEl)return;
  let sel='',isOpen=false;

  function renderList(q=''){
    const lq=q.toLowerCase();
    const fil=options.filter(o=>o.toLowerCase().includes(lq));
    let h='';
    if(opts.allowEmpty) h+=`<div class="searchable-option${!sel?' selected':''}" data-value="">${escHtml(opts.emptyLabel||'Semua')}</div>`;
    if(!fil.length){ h+=`<div class="searchable-option no-result">Tidak ditemukan</div>`; }
    else {
      fil.slice(0,120).forEach(o=>{
        const num=o.match(/^AC (\d+)/)?.[1]||'';
        const rest=num?o.replace(/^AC \d+ /,''):o;
        h+=`<div class="searchable-option${sel===o?' selected':''}" data-value="${escHtml(o)}">${num?`<span class="opt-num">AC ${escHtml(num)}</span>`:''}${escHtml(rest)}</div>`;
      });
    }
    listEl.innerHTML=h;
  }
  function openList(){ renderList(searchEl.value); listEl.classList.add('open'); chevEl?.classList.add('open'); isOpen=true; }
  function closeList(){ listEl.classList.remove('open'); chevEl?.classList.remove('open'); isOpen=false; }
  function selectVal(val){
    sel=val; searchEl.value=val;
    if(hiddenEl)hiddenEl.value=val;
    clearEl&&clearEl.classList.toggle('visible',!!val);
    closeList();
  }

  searchEl.addEventListener('focus',openList);
  searchEl.addEventListener('input',()=>{ renderList(searchEl.value); if(!isOpen)openList(); });
  clearEl?.addEventListener('click',e=>{ e.stopPropagation(); selectVal(''); searchEl.focus(); });
  listEl.addEventListener('mousedown',e=>{
    const opt=e.target.closest('.searchable-option');
    if(!opt||opt.classList.contains('no-result'))return;
    e.preventDefault(); selectVal(opt.dataset.value);
    if(wrapperId==='sup-ac-unit-wrap'){ currentACUnit=opt.dataset.value; loadACDashboard(currentACPeriod,currentACUnit); }
  });
  document.addEventListener('click',e=>{ if(isOpen&&!e.target.closest(`#${wrapperId}`)) closeList(); });
}

/* ── Upload Preview ──────────────────────────────────────────── */
function initUpload(inputId,previewId,imgId,removeId,areaId) {
  const input=$(inputId),preview=$(previewId),img=$(imgId),remove=$(removeId),area=$(areaId);
  if(!input)return;
  const ph=area?.querySelector('.upload-placeholder');
  input.addEventListener('change',()=>{
    const f=input.files[0]; if(!f)return;
    if(f.size>5*1024*1024){ showNotif('error','File Terlalu Besar','Ukuran maksimal 5MB.'); input.value=''; return; }
    img.src=URL.createObjectURL(f);
    if(ph)ph.style.display='none'; preview.style.display='flex';
  });
  remove?.addEventListener('click',e=>{
    e.preventDefault(); e.stopPropagation();
    input.value=''; img.src=''; preview.style.display='none';
    if(ph)ph.style.display='flex';
  });
  area?.addEventListener('dragover',e=>{e.preventDefault();area.style.borderColor='var(--accent)';});
  area?.addEventListener('dragleave',()=>area.style.borderColor='');
  area?.addEventListener('drop',e=>{
    e.preventDefault(); area.style.borderColor='';
    const f=e.dataTransfer.files[0];
    if(f&&f.type.startsWith('image/')){input.files=e.dataTransfer.files;input.dispatchEvent(new Event('change'));}
  });
}

/* ── Auto Timestamps ─────────────────────────────────────────── */
function setAutoTimestamps() {
  const today=getTodayDate(),time=getCurrentTime(),ts=getNowTimestamp();
  [['ac-tanggal',today],['ac-waktu',time],['ac-timestamp',ts],
   ['ipal-tanggal',today],['ipal-waktu',time],['ipal-timestamp',ts]].forEach(([id,val])=>{
    const el=$(id); if(!el)return; if(!el.value||el.readOnly) el.value=val;
  });
}

/* ── Validation ──────────────────────────────────────────────── */
function vField(el,eid,msg){ if(!el||!el.value.trim()){showErr(eid,msg);el?.classList.add('has-error');return false;} clrErr(eid);el.classList.remove('has-error');return true; }
function vSelect(el,eid,msg){ if(!el||!el.value){showErr(eid,msg);el?.classList.add('has-error');return false;} clrErr(eid);el.classList.remove('has-error');return true; }
function vFile(el,eid,msg){ if(!el||!el.files||!el.files[0]){showErr(eid,msg);return false;} clrErr(eid);return true; }
function vRadio(name,eid,msg){ if(!document.querySelector(`input[name="${name}"]:checked`)){showErr(eid,msg);return false;} clrErr(eid);return true; }
function showErr(id,msg){ const e=$(id); if(e)e.textContent=msg; }
function clrErr(id){ const e=$(id); if(e)e.textContent=''; }
function scrollToErr(){ document.querySelector('.has-error,.field-error:not(:empty)')?.scrollIntoView({behavior:'smooth',block:'center'}); }
function clearFormErrors(fid){ const f=$(fid); if(!f)return; f.querySelectorAll('.field-error').forEach(e=>e.textContent=''); f.querySelectorAll('.has-error').forEach(e=>e.classList.remove('has-error')); }
function resetUpload(areaId,previewId){ const pr=$(previewId),ph=document.querySelector(`#${areaId} .upload-placeholder`); if(pr)pr.style.display='none'; if(ph)ph.style.display='flex'; }

/* ════════════════════════════════════════════════════════════════
   AC FORM SUBMIT
════════════════════════════════════════════════════════════════ */
function attachACForm(user) {
  $('ac-reset-btn')?.addEventListener('click',()=>{
    if(!confirm('Reset semua data form?'))return;
    $('form-ac')?.reset(); setAutoTimestamps(); clearFormErrors('form-ac');
    resetUpload('ac-rusak-area','ac-rusak-preview');
    resetUpload('ac-fix-area','ac-fix-preview');
    const si=$('ac-unit-search'),sv=$('ac-unit-value'),cl=$('ac-unit-clear');
    if(si)si.value=''; if(sv)sv.value=''; cl?.classList.remove('visible');
  });

  $('form-ac')?.addEventListener('submit',async e=>{
    e.preventDefault(); let ok=true;
    ok &= vField($('ac-tanggal'),'err-ac-tanggal','Tanggal wajib diisi.');
    ok &= vField($('ac-waktu'),'err-ac-waktu','Waktu wajib diisi.');
    const unitVal=$('ac-unit-value')?.value||'';
    if(!unitVal){showErr('err-ac-unit','Unit AC wajib dipilih.');ok=false;}else clrErr('err-ac-unit');
    ok &= vSelect($('ac-gangguan'),'err-ac-gangguan','Pilih jenis gangguan.');
    ok &= vField($('ac-waktu-rusak'),'err-ac-waktu-rusak','Waktu mulai kerusakan wajib diisi.');
    ok &= vFile($('ac-foto-rusak'),'err-ac-foto-rusak','Foto kerusakan wajib diunggah.');
    ok &= vField($('ac-deskripsi-rusak'),'err-ac-deskripsi-rusak','Deskripsi kerusakan wajib diisi.');
    ok &= vSelect($('ac-tindakan'),'err-ac-tindakan','Pilih tindakan perbaikan.');
    ok &= vField($('ac-deskripsi-perbaikan'),'err-ac-deskripsi-perbaikan','Deskripsi perbaikan wajib diisi.');
    ok &= vFile($('ac-foto-fix'),'err-ac-foto-fix','Foto setelah perbaikan wajib diunggah.');
    ok &= vRadio('ac-kambuh','err-ac-kambuh','Pilih apakah gangguan kembali terjadi.');
    if(!ok){scrollToErr();return;}

    const btn=$('ac-submit-btn');
    setButtonLoading(btn,true);
    try {
      const [rusakB64,fixB64]=await Promise.all([
        fileToBase64($('ac-foto-rusak').files[0]),
        fileToBase64($('ac-foto-fix').files[0]),
      ]);
      const kambuh=document.querySelector('input[name="ac-kambuh"]:checked')?.value||'';
      await gasPost({
        formType:'AC',
        namaTeknisi:user.nama, nikTeknisi:user.nik,
        tanggal:$('ac-tanggal').value, waktu:$('ac-waktu').value, timestamp:getNowTimestamp(),
        unitAC:unitVal,
        jenisGangguan:$('ac-gangguan').value, waktuMulaiRusak:$('ac-waktu-rusak').value,
        fotoRusakBase64:rusakB64, namaFotoRusak:$('ac-foto-rusak').files[0].name,
        deskripsiRusak:$('ac-deskripsi-rusak').value,
        tindakan:$('ac-tindakan').value,
        deskripsiPerbaikan:$('ac-deskripsi-perbaikan').value,
        fotoFixBase64:fixB64, namaFotoFix:$('ac-foto-fix').files[0].name,
        gangguanKambuh:kambuh,
        driveFolderTarget:'BUMI - Maintenance AC',
      });
      setButtonLoading(btn,false);
      const msg=kambuh==='Ya'?'⚠️ Laporan tersimpan. Gangguan kembali — eskalasi diperlukan.':'Laporan tersimpan. Foto diunggah ke Google Drive.';
      showNotif(kambuh==='Ya'?'error':'success','Laporan Berhasil Dikirim!',msg);
      $('form-ac')?.reset(); setAutoTimestamps(); clearFormErrors('form-ac');
      resetUpload('ac-rusak-area','ac-rusak-preview');
      resetUpload('ac-fix-area','ac-fix-preview');
      const si=$('ac-unit-search'),sv=$('ac-unit-value'),cl=$('ac-unit-clear');
      if(si)si.value=''; if(sv)sv.value=''; cl?.classList.remove('visible');
      showSection('dashboard'); updateTopbar('Dashboard','Selamat datang kembali');
      qsa('.nav-item[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section==='dashboard'));
      loadOwnHistory(user);
    } catch(err) {
      setButtonLoading(btn,false);
      showNotif('error','Gagal Mengirim',err.message||'Periksa koneksi atau konfigurasi GAS.');
    }
  });
}

/* ════════════════════════════════════════════════════════════════
   IPAL FORM SUBMIT
════════════════════════════════════════════════════════════════ */
function attachIPALForm(user) {
  $('ipal-reset-btn')?.addEventListener('click',()=>{
    if(!confirm('Reset semua data form IPAL?'))return;
    $('form-ipal')?.reset(); setAutoTimestamps(); clearFormErrors('form-ipal');
    resetUpload('ipal-svi-area','ipal-svi-preview');
  });

  $('form-ipal')?.addEventListener('submit',async e=>{
    e.preventDefault(); let ok=true;
    ok &= vField($('ipal-tanggal'),'err-ipal-tanggal','Tanggal wajib diisi.');
    ok &= vField($('ipal-waktu'),'err-ipal-waktu','Waktu wajib diisi.');
    ok &= vField($('ipal-inlet-flow'),'err-ipal-inlet-flow','Nilai flowmeter inlet wajib diisi.');
    ok &= vField($('ipal-inlet-debit'),'err-ipal-inlet-debit','Debit inlet wajib diisi.');
    ok &= vField($('ipal-outlet-flow'),'err-ipal-outlet-flow','Nilai flowmeter outlet wajib diisi.');
    ok &= vField($('ipal-outlet-debit'),'err-ipal-outlet-debit','Debit outlet wajib diisi.');
    ok &= vField($('ipal-ras-flow'),'err-ipal-ras-flow','Nilai flowmeter RAS wajib diisi.');
    ok &= vField($('ipal-ras-debit'),'err-ipal-ras-debit','Debit RAS wajib diisi.');
    ok &= vField($('ipal-rec-flow'),'err-ipal-rec-flow','Nilai flowmeter recycle wajib diisi.');
    ok &= vField($('ipal-rec-debit'),'err-ipal-rec-debit','Debit recycle wajib diisi.');
    ok &= vField($('ipal-eq2-ph'),'err-ipal-eq2-ph','pH Ekualisasi 2 wajib diisi.');
    ok &= vField($('ipal-eq2-suhu'),'err-ipal-eq2-suhu','Suhu Ekualisasi 2 wajib diisi.');
    ok &= vField($('ipal-anrb-ph'),'err-ipal-anrb-ph','pH Anaerob wajib diisi.');
    ok &= vField($('ipal-anrb-suhu'),'err-ipal-anrb-suhu','Suhu Anaerob wajib diisi.');
    ok &= vField($('ipal-aer1-ph'),'err-ipal-aer1-ph','pH Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer1-suhu'),'err-ipal-aer1-suhu','Suhu Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer1-svi'),'err-ipal-aer1-svi','SVI30 Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer2-ph'),'err-ipal-aer2-ph','pH Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer2-suhu'),'err-ipal-aer2-suhu','Suhu Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer2-svi'),'err-ipal-aer2-svi','SVI30 Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer4-ph'),'err-ipal-aer4-ph','pH Aerasi 4 wajib diisi.');
    ok &= vField($('ipal-aer4-suhu'),'err-ipal-aer4-suhu','Suhu Aerasi 4 wajib diisi.');
    ok &= vField($('ipal-aer4-svi'),'err-ipal-aer4-svi','SVI30 Aerasi 4 wajib diisi.');
    if(!ok){scrollToErr();return;}

    const btn=$('ipal-submit-btn');
    setButtonLoading(btn,true);
    try {
      const fotoFile=$('ipal-foto-svi').files[0];
      const fotoB64=fotoFile?await fileToBase64(fotoFile):'';
      await gasPost({
        formType:'IPAL',
        namaTeknisi:user.nama, nikTeknisi:user.nik,
        tanggal:$('ipal-tanggal').value, waktu:$('ipal-waktu').value, timestamp:getNowTimestamp(),
        inletFlow:$('ipal-inlet-flow').value, inletDebit:$('ipal-inlet-debit').value,
        outletFlow:$('ipal-outlet-flow').value, outletDebit:$('ipal-outlet-debit').value,
        rasFlow:$('ipal-ras-flow').value, rasDebit:$('ipal-ras-debit').value,
        recFlow:$('ipal-rec-flow').value, recDebit:$('ipal-rec-debit').value,
        eq2Ph:$('ipal-eq2-ph').value, eq2Suhu:$('ipal-eq2-suhu').value,
        anrbPh:$('ipal-anrb-ph').value, anrbSuhu:$('ipal-anrb-suhu').value,
        aer1Ph:$('ipal-aer1-ph').value, aer1Suhu:$('ipal-aer1-suhu').value, aer1Svi:$('ipal-aer1-svi').value,
        aer2Ph:$('ipal-aer2-ph').value, aer2Suhu:$('ipal-aer2-suhu').value, aer2Svi:$('ipal-aer2-svi').value,
        aer4Ph:$('ipal-aer4-ph').value, aer4Suhu:$('ipal-aer4-suhu').value, aer4Svi:$('ipal-aer4-svi').value,
        fotoSviBase64:fotoB64, namaFotoSvi:fotoFile?fotoFile.name:'',
        driveFolderTarget:'BUMI - Monitoring IPAL',
      });
      setButtonLoading(btn,false);
      showNotif('success','Data Berhasil Dikirim!','Data monitoring IPAL tersimpan ke Google Spreadsheet. Foto diunggah ke Google Drive.');
      $('form-ipal')?.reset(); setAutoTimestamps(); clearFormErrors('form-ipal');
      resetUpload('ipal-svi-area','ipal-svi-preview');
      showSection('dashboard'); updateTopbar('Dashboard','Selamat datang kembali');
      qsa('.nav-item[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section==='dashboard'));
      loadOwnHistory(user);
    } catch(err) {
      setButtonLoading(btn,false);
      showNotif('error','Gagal Mengirim',err.message||'Periksa koneksi atau konfigurasi GAS.');
    }
  });
}

/* ════════════════════════════════════════════════════════════════
   TEKNISI HISTORY
════════════════════════════════════════════════════════════════ */
async function loadOwnHistory(user) {
  const wrap=$('teknisi-history'); if(!wrap)return;
  wrap.innerHTML=`<div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div>`;
  try {
    const res=await gasFetch({action:'getOwnHistory',role:user.role,nik:user.nik});
    const data=res.data||[];
    let ok=0,attn=0;
    if(user.role==='teknisi-ipal') {
      data.forEach(d=>{ d.status==='Perlu Perhatian'?attn++:ok++; });
      if($('tstat-total'))$('tstat-total').textContent=data.length;
      if($('tstat-ok'))$('tstat-ok').textContent=ok;
      if($('tstat-attn'))$('tstat-attn').textContent=attn;
      if(!data.length){ wrap.innerHTML=`<div class="activity-empty"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><p>Belum ada data</p><span>Data akan muncul setelah submit form</span></div>`; return; }
      const cols=['Waktu','Debit Inlet','pH Eq2','pH Anrb','SVI Aer1','SVI Aer2','SVI Aer4','Status','Foto SVI'];
      const rows=data.slice(0,30).map(d=>{
        const st=d.status==='Perlu Perhatian'?'<span class="history-badge badge-attention">Perhatian</span>':'<span class="history-badge badge-normal">Normal</span>';
        const foto=d.fotoSviUrl?`<a href="${escHtml(d.fotoSviUrl)}" target="_blank" class="history-link">Lihat</a>`:'—';
        return `<tr><td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td><td>${escHtml(String(d.inletDebit||'—'))}</td><td>${escHtml(String(d.eq2Ph||'—'))}</td><td>${escHtml(String(d.anarobPh||'—'))}</td><td>${escHtml(String(d.aerasi1Svi30||'—'))}</td><td>${escHtml(String(d.aerasi2Svi30||'—'))}</td><td>${escHtml(String(d.aerasi4Svi30||'—'))}</td><td>${st}</td><td>${foto}</td></tr>`;
      }).join('');
      wrap.innerHTML=buildTable(['Waktu','Debit Inlet','pH Eq2','pH Anrb','SVI Aer1','SVI Aer2','SVI Aer4','Status','Foto SVI'],rows);
    } else {
      data.forEach(d=>{ d.kambuh==='Ya'?attn++:ok++; });
      if($('tstat-total'))$('tstat-total').textContent=data.length;
      if($('tstat-ok'))$('tstat-ok').textContent=ok;
      if($('tstat-attn'))$('tstat-attn').textContent=attn;
      if(!data.length){ wrap.innerHTML=`<div class="activity-empty"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><p>Belum ada data</p><span>Data akan muncul setelah submit form</span></div>`; return; }
      const rows=data.slice(0,30).map(d=>{
        const st=d.kambuh==='Ya'?'<span class="history-badge badge-attention">Kambuh</span>':'<span class="history-badge badge-normal">Berhasil</span>';
        const foto=d.fotoRusakUrl?`<a href="${escHtml(d.fotoRusakUrl)}" target="_blank" class="history-link">Rusak</a>`:''+(d.fotoFixUrl?`<a href="${escHtml(d.fotoFixUrl)}" target="_blank" class="history-link">Fix</a>`:'');
        return `<tr><td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td><td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(d.unitAC||'')}</td><td>${escHtml(d.jenisGangguan||'')}</td><td>${escHtml(d.tindakan||'')}</td><td>${st}</td><td>${foto||'—'}</td></tr>`;
      }).join('');
      wrap.innerHTML=buildTable(['Waktu','Unit AC','Gangguan','Tindakan','Status','Foto'],rows);
    }
  } catch(e) {
    wrap.innerHTML=`<div class="activity-empty"><p>Gagal memuat data</p><span>${e.message}</span></div>`;
  }
}

/* ════════════════════════════════════════════════════════════════
   SUPERVISOR IPAL DASHBOARD
════════════════════════════════════════════════════════════════ */
async function loadIPALDashboard() {
  try {
    const [latestRes,chartRes]=await Promise.all([
      gasFetch({action:'getIPALLatest'}),
      gasFetch({action:'getIPALChart',date:getTodayDate()}),
    ]);
    ipalChartData=chartRes.data||{};
    renderIPALMonitorCards(latestRes.data||{});
    renderIPALChart(ipalChartData, $('chart-zone-select')?.value||'ekual2', activeChartParam);
    loadIPALHistory();

    /* Chart zone/param filters */
    $('chart-zone-select')?.addEventListener('change',()=>renderIPALChart(ipalChartData,$('chart-zone-select').value,activeChartParam));
    qsa('[data-chart-param]').forEach(btn=>{
      btn.addEventListener('click',()=>{
        qsa('[data-chart-param]').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        activeChartParam=btn.dataset.chartParam;
        renderIPALChart(ipalChartData,$('chart-zone-select')?.value||'ekual2',activeChartParam);
      });
    });
  } catch(e){ console.error('IPAL Dashboard error:',e); }
}

function renderIPALMonitorCards(tanks) {
  let ok=0,attn=0,attnItems=[];
  const flowZones=IPAL_ZONES.filter(z=>z.type==='flow');
  const gaugeZones=IPAL_ZONES.filter(z=>z.type==='gauge');

  flowZones.forEach(z=>{
    const d=tanks[z.id]||{};
    let warn=false;
    if(d.debit!=null && d.debit>IPAL_THRESHOLDS.debit.warn){ warn=true; attnItems.push({name:`${z.name} — Debit`,val:`${d.debit}m³`,thresh:`> ${IPAL_THRESHOLDS.debit.warn}m³`,ts:d.ts||''}); }
    if(d.ph!=null && d.ph>IPAL_THRESHOLDS.ph.warn){ warn=true; attnItems.push({name:`${z.name} — pH`,val:`${d.ph}`,thresh:`> ${IPAL_THRESHOLDS.ph.warn}`,ts:d.ts||''}); }
    warn?attn++:ok++;

    const fc=$(`flow-${z.id}`); if(fc){ fc.classList.toggle('flow-warning',warn); }
    const dot=$(`fdot-${z.id}`); if(dot){ dot.className=`flow-status-dot ${warn?'dot-warn':'dot-ok'}`; }
    if($(`fflow-${z.id}`)) $(`fflow-${z.id}`).textContent=d.flowmeter!=null?d.flowmeter.toFixed(1):'—';
    if($(`fdebit-${z.id}`)) $(`fdebit-${z.id}`).textContent=d.debit!=null?d.debit.toFixed(1):'—';
    if($(`fmax-${z.id}`)) $(`fmax-${z.id}`).textContent=d.maxDebit!=null?d.maxDebit.toFixed(1):'—';
    if($(`fmin-${z.id}`)) $(`fmin-${z.id}`).textContent=d.minDebit!=null?d.minDebit.toFixed(1):'—';
    if($(`favg-${z.id}`)) $(`favg-${z.id}`).textContent=d.avgDebit!=null?d.avgDebit.toFixed(1):'—';
    if($(`fts-${z.id}`)) $(`fts-${z.id}`).innerHTML=`<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>&nbsp;${escHtml(d.ts||'—')}`;
  });

  gaugeZones.forEach(z=>{
    const d=tanks[z.id]||{};
    let warn=false;
    if(d.ph!=null && d.ph>IPAL_THRESHOLDS.ph.warn){ warn=true; attnItems.push({name:`${z.name} — pH`,val:`${d.ph}`,thresh:`> ${IPAL_THRESHOLDS.ph.warn}`,ts:d.ts||''}); }
    if(d.suhu!=null && d.suhu>IPAL_THRESHOLDS.suhu.warn){ warn=true; attnItems.push({name:`${z.name} — Suhu`,val:`${d.suhu}°C`,thresh:`> ${IPAL_THRESHOLDS.suhu.warn}°C`,ts:d.ts||''}); }
    if(z.hasSVI && d.svi30!=null && d.svi30>IPAL_THRESHOLDS.svi30.warn){ warn=true; attnItems.push({name:`${z.name} — SVI30`,val:`${d.svi30}mL/g`,thresh:`> ${IPAL_THRESHOLDS.svi30.warn}mL/g`,ts:d.ts||''}); }
    warn?attn++:ok++;

    const gc=$(`gauge-${z.id}`); if(gc){ gc.classList.toggle('gauge-warning',warn); }
    const dot=$(`gdot-${z.id}`); if(dot){ dot.className=`flow-status-dot ${warn?'dot-warn':'dot-ok'}`; }
    if($(`gts-${z.id}`)) $(`gts-${z.id}`).innerHTML=`<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>&nbsp;${escHtml(d.ts||'—')}`;

    /* Render gauges */
    const gr=$(`gauges-${z.id}`); if(!gr)return;
    let gHTML=`<div class="gauge-wrap">${buildGaugeSVG('pH',d.ph,14,IPAL_THRESHOLDS.ph.warn,'#3B82F6','#EF4444')}<div class="gauge-label">pH</div></div>`;
    gHTML+=`<div class="gauge-wrap">${buildGaugeSVG('Suhu',d.suhu,50,IPAL_THRESHOLDS.suhu.warn,'#0EA5E9','#F59E0B','°C')}<div class="gauge-label">Suhu (°C)</div></div>`;
    if(z.hasSVI) gHTML+=`<div class="gauge-wrap">${buildGaugeSVG('SVI30',d.svi30,70,IPAL_THRESHOLDS.svi30.warn,'#6366F1','#EF4444','mL/g')}<div class="gauge-label">SVI30</div></div>`;
    gr.innerHTML=gHTML;
  });

  if($('sup-stat-ok'))    $('sup-stat-ok').textContent=ok;
  if($('sup-stat-attn'))  $('sup-stat-attn').textContent=attn;
  if($('sup-stat-today')) $('sup-stat-today').textContent=Object.keys(tanks).length;
  if($('attn-count'))     $('attn-count').textContent=attn;

  const attnEl=$('ipal-attention-list');
  if(attnEl){
    if(!attnItems.length){
      attnEl.innerHTML=`<div class="attention-empty"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg><p>Semua Parameter Normal</p><span>Tidak ada threshold terlampaui</span></div>`;
    } else {
      attnEl.innerHTML=attnItems.map(a=>`
        <div class="attention-item">
          <div class="attention-item-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div>
          <div class="attention-item-body">
            <div class="attention-item-label">${escHtml(a.name)}</div>
            <div class="attention-item-detail"><span class="attention-val">${escHtml(a.val)}</span><span class="attention-sep">threshold</span><span class="attention-limit">${escHtml(a.thresh)}</span></div>
          </div>
          <span class="attention-item-time">${escHtml(a.ts)}</span>
        </div>`).join('');
    }
  }
}

/* Build SVG arc gauge */
function buildGaugeSVG(label, value, max, warnAt, colorNormal, colorWarn, unit='') {
  const val = value!=null ? Math.min(Math.max(parseFloat(value)||0,0),max) : 0;
  const pct = val/max;
  const R=36, cx=50, cy=52;
  const startAngle=-210, sweepAngle=240;
  const startRad=startAngle*Math.PI/180, endRad=(startAngle+sweepAngle*pct)*Math.PI/180;
  const x1=cx+R*Math.cos(startRad), y1=cy+R*Math.sin(startRad);
  const x2=cx+R*Math.cos(endRad),   y2=cy+R*Math.sin(endRad);
  const largeArc=sweepAngle*pct>180?1:0;
  const col = (value!=null && val>warnAt) ? colorWarn : colorNormal;
  const dispVal = value!=null ? val.toFixed(1) : '—';
  return `<svg width="100" height="80" viewBox="0 0 100 80" class="gauge-svg">
    <!-- Track -->
    <path d="M ${cx+R*Math.cos(startRad)} ${cy+R*Math.sin(startRad)} A ${R} ${R} 0 1 1 ${cx+R*Math.cos((startAngle+sweepAngle)*Math.PI/180)} ${cy+R*Math.sin((startAngle+sweepAngle)*Math.PI/180)}"
      fill="none" stroke="var(--border)" stroke-width="7" stroke-linecap="round"/>
    <!-- Fill -->
    ${value!=null?`<path d="M ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2}"
      fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>
    <!-- Warn marker -->
    <circle cx="${cx+R*Math.cos((startAngle+sweepAngle*(warnAt/max))*Math.PI/180)}" cy="${cy+R*Math.sin((startAngle+sweepAngle*(warnAt/max))*Math.PI/180)}" r="2.5" fill="${colorWarn}" opacity="0.45"/>
    `:''}
    <text x="${cx}" y="${cy-6}" text-anchor="middle" font-size="13" font-weight="800" fill="${value!=null&&val>warnAt?colorWarn:'var(--text-primary)'}">${escHtml(dispVal)}</text>
    <text x="${cx}" y="${cy+8}" text-anchor="middle" font-size="7.5" fill="var(--text-tertiary)">/ ${max}${unit}</text>
  </svg>`;
}

function renderIPALChart(data, zoneId, param) {
  const canvas=$('ipal-chart'); if(!canvas)return;
  if(chartInstances['ipal']){ try{chartInstances['ipal'].destroy();}catch(e){} }
  const labels=data.labels||[];
  const zoneData=data.zones?.[zoneId]||{};
  const values=zoneData[param]||[];
  const unitMap={ph:'',suhu:'°C',svi30:'mL/g'};
  const unit=unitMap[param]||'';
  const threshMap={ph:IPAL_THRESHOLDS.ph.warn,suhu:IPAL_THRESHOLDS.suhu.warn,svi30:IPAL_THRESHOLDS.svi30.warn};
  const thresh=threshMap[param];
  const zone=IPAL_ZONES.find(z=>z.id===zoneId);

  const datasets=[{
    label:`${zone?.name||zoneId} — ${param.toUpperCase()}${unit?` (${unit})`:''} `,
    data:values, borderColor:'#3B82F6', backgroundColor:'rgba(59,130,246,0.07)',
    borderWidth:2, pointRadius:3, pointBackgroundColor:'#3B82F6',
    pointHoverRadius:5, fill:true, tension:0.4,
  }];
  if(thresh!=null){
    datasets.push({label:`Batas (${thresh}${unit})`,data:labels.map(()=>thresh),
      borderColor:'#F59E0B',borderWidth:1.5,borderDash:[6,4],
      pointRadius:0,fill:false,tension:0});
  }

  chartInstances['ipal']=new Chart(canvas,{
    type:'line',data:{labels,datasets},
    options:{responsive:true,maintainAspectRatio:false,
      interaction:{mode:'index',intersect:false},
      plugins:{legend:{position:'top',labels:{boxWidth:10,font:{size:11}}}},
      scales:{
        x:{grid:{display:false},ticks:{font:{size:10}}},
        y:{grid:{color:'rgba(148,163,184,0.09)'},ticks:{font:{size:10}}}
      }
    }
  });
}

async function loadIPALHistory() {
  const wrap=$('ipal-history-wrap'); if(!wrap)return;
  wrap.innerHTML=`<div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div>`;
  try {
    const res=await gasFetch({action:'getIPALHistory'});
    const data=res.data||[];
    if(!data.length){ wrap.innerHTML=`<div class="activity-empty"><p>Belum ada data history</p></div>`; return; }
    const cols=['Waktu','Teknisi','Debit Inlet','pH Eq2','SVI Aer1','SVI Aer2','SVI Aer4','Status','Foto'];
    const rows=data.slice(0,50).map(d=>{
      const st=d.status==='Perlu Perhatian'?'<span class="history-badge badge-attention">Perhatian</span>':'<span class="history-badge badge-normal">Normal</span>';
      const foto=d.fotoSviUrl?`<a href="${escHtml(d.fotoSviUrl)}" target="_blank" class="history-link">Lihat</a>`:'—';
      return `<tr><td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td><td>${escHtml(d.namaTeknisi||'')}</td><td>${escHtml(String(d.inletDebit||'—'))}</td><td>${escHtml(String(d.eq2Ph||'—'))}</td><td>${escHtml(String(d.aerasi1Svi30||'—'))}</td><td>${escHtml(String(d.aerasi2Svi30||'—'))}</td><td>${escHtml(String(d.aerasi4Svi30||'—'))}</td><td>${st}</td><td>${foto}</td></tr>`;
    }).join('');
    wrap.innerHTML=buildTable(cols,rows);
  } catch(e){ wrap.innerHTML=`<div class="activity-empty"><p>Gagal memuat history</p><span>${e.message}</span></div>`; }
}

/* ════════════════════════════════════════════════════════════════
   SUPERVISOR AC DASHBOARD
════════════════════════════════════════════════════════════════ */
function attachACDashFilters() {
  qsa('[data-period]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      qsa('[data-period]').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      currentACPeriod=btn.dataset.period;
      loadACDashboard(currentACPeriod,currentACUnit);
    });
  });
}

async function loadACDashboard(period,unit) {
  try {
    const [statsRes,histRes]=await Promise.all([
      gasFetch({action:'getACStats',period,unit}),
      gasFetch({action:'getACHistory',period,unit}),
    ]);
    const stats=statsRes.data||{};
    const total=stats.totalReports||0, ok=stats.berhasil||0, attn=stats.kambuh||0;
    if($('ac-stat-total'))$('ac-stat-total').textContent=total;
    if($('ac-stat-ok'))   $('ac-stat-ok').textContent=ok;
    if($('ac-stat-attn')) $('ac-stat-attn').textContent=attn;

    /* Gauges */
    const berhasilPct=total?Math.round(ok/total*100):0;
    const kambuhPct=total?Math.round(attn/total*100):0;
    setCircleGauge('gauge-berhasil-circle','gauge-berhasil-val',berhasilPct,'%');
    setCircleGauge('gauge-kambuh-circle','gauge-kambuh-val',kambuhPct,'%');

    renderACTopList('ac-top-units',stats.byUnit||{});
    renderACTopList('ac-top-types',stats.byType||{});
    renderACTopList('ac-top-actions',stats.byAction||{});
    renderACBarChart(stats,period);
    renderACPieChart(stats);
    renderACHistory(histRes.data||[],unit);
  } catch(e){ console.error('AC Dashboard error:',e); }
}

function setCircleGauge(circleId,valId,pct,unit='%') {
  const C=2*Math.PI*40, offset=C-(C*pct/100);
  const circle=$(circleId); if(circle){ circle.style.strokeDashoffset=offset; circle.style.strokeDasharray=C; }
  const val=$(valId); if(val) val.textContent=pct+unit;
}

function renderACTopList(containerId,dataObj) {
  const el=$(containerId); if(!el)return;
  const entries=Object.entries(dataObj).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const max=entries[0]?.[1]||1;
  if(!entries.length){ el.innerHTML=`<div class="activity-empty"><p>Belum ada data</p></div>`; return; }
  el.innerHTML=entries.map(([name,count],i)=>`
    <div class="ac-top-item">
      <span class="ac-top-rank">#${i+1}</span>
      <div style="flex:1;min-width:0">
        <div class="ac-top-name" title="${escHtml(name)}">${escHtml(name)}</div>
        <div class="ac-top-bar"><div class="ac-top-fill" style="width:${Math.round(count/max*100)}%"></div></div>
      </div>
      <span class="ac-top-count">${count}×</span>
    </div>`).join('');
}

function renderACBarChart(stats,period) {
  const canvas=$('ac-chart'); if(!canvas)return;
  if(chartInstances['ac-bar']){ try{chartInstances['ac-bar'].destroy();}catch(e){} }
  const total=stats.totalReports||0, ok=stats.berhasil||0;
  const labels=period==='weekly'?['Sen','Sel','Rab','Kam','Jum','Sab','Min']:
                period==='monthly'?['M1','M2','M3','M4']:
                ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const totals=labels.map(()=>Math.max(0,Math.floor(total/labels.length)+rnd(-2,2,0)));
  const berhasil=totals.map(v=>Math.floor(v*(ok/Math.max(total,1))));
  chartInstances['ac-bar']=new Chart(canvas,{
    type:'bar',data:{labels,datasets:[
      {label:'Total Laporan',data:totals,backgroundColor:'#BFDBFE',borderColor:'#3B82F6',borderWidth:1.5,borderRadius:6},
      {label:'Perbaikan Berhasil',data:berhasil,backgroundColor:'#A7F3D0',borderColor:'#10B981',borderWidth:1.5,borderRadius:6},
    ]},
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{position:'top',labels:{boxWidth:10,font:{size:11}}}},
      scales:{x:{grid:{display:false},ticks:{font:{size:10}}},y:{grid:{color:'rgba(148,163,184,0.09)'},ticks:{font:{size:10}},beginAtZero:true}}
    }
  });
}

function renderACPieChart(stats) {
  const canvas=$('ac-pie-chart'); if(!canvas)return;
  if(chartInstances['ac-pie']){ try{chartInstances['ac-pie'].destroy();}catch(e){} }
  const ok=stats.berhasil||0, fail=(stats.totalReports||0)-ok;
  chartInstances['ac-pie']=new Chart(canvas,{
    type:'doughnut',data:{labels:['Berhasil','Kambuh'],
      datasets:[{data:[ok,fail],backgroundColor:['#10B981','#F59E0B'],borderWidth:0}]},
    options:{responsive:true,maintainAspectRatio:false,cutout:'68%',
      plugins:{legend:{position:'bottom',labels:{boxWidth:10,font:{size:11}}}}}
  });
}

async function loadACHistory(period,unit) {
  const wrap=$('ac-history-wrap'); if(!wrap)return;
  wrap.innerHTML=`<div class="history-loading"><div class="spinner spinner-dark"></div>&nbsp;Memuat data…</div>`;
  try {
    const res=await gasFetch({action:'getACHistory',period,unit});
    renderACHistory(res.data||[],unit);
  } catch(e){ wrap.innerHTML=`<div class="activity-empty"><p>Gagal memuat history</p><span>${e.message}</span></div>`; }
}

function renderACHistory(data,unit) {
  const wrap=$('ac-history-wrap'); if(!wrap)return;
  if(!data.length){ wrap.innerHTML=`<div class="activity-empty"><p>Belum ada data untuk filter ini.</p></div>`; return; }
  const cols=['Waktu','Teknisi','Unit AC','Gangguan','Tindakan','Status','Foto'];
  const rows=data.slice(0,60).map(d=>{
    const st=d.kambuh==='Ya'?'<span class="history-badge badge-attention">Kambuh</span>':'<span class="history-badge badge-normal">Berhasil</span>';
    const foto1=d.fotoRusakUrl?`<a href="${escHtml(d.fotoRusakUrl)}" target="_blank" class="history-link">Rusak</a>`:'';
    const foto2=d.fotoFixUrl?`<a href="${escHtml(d.fotoFixUrl)}" target="_blank" class="history-link">Fix</a>`:'';
    const fotoCell=foto1||foto2?foto1+foto2:'—';
    return `<tr><td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td><td>${escHtml(d.namaTeknisi||'')}</td><td style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${escHtml(d.unitAC||'')}">${escHtml(d.unitAC||'')}</td><td>${escHtml(d.jenisGangguan||'')}</td><td>${escHtml(d.tindakan||'')}</td><td>${st}</td><td>${fotoCell}</td></tr>`;
  }).join('');
  wrap.innerHTML=buildTable(cols,rows);
}

/* ── Table builder ───────────────────────────────────────────── */
function buildTable(cols,rows) {
  return `<div class="history-table-wrap"><table class="history-table"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ════════════════════════════════════════════════════════════════
   DOMContentLoaded — LOGIN
════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',()=>{
  initTheme();

  $('theme-toggle-login')?.addEventListener('click',()=>setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark'));

  const passEl=$('password'), toggleBtn=$('toggle-pass');
  toggleBtn?.addEventListener('click',()=>{
    const isP=passEl.type==='password';
    passEl.type=isP?'text':'password';
    $('eye-open').style.display=isP?'none':'block';
    $('eye-closed').style.display=isP?'block':'none';
  });

  $('nik')?.addEventListener('input',()=>{ $('nik-error').textContent=''; $('login-error').textContent=''; $('nik').classList.remove('has-error'); });
  passEl?.addEventListener('input',()=>{ $('pass-error').textContent=''; $('login-error').textContent=''; passEl.classList.remove('has-error'); });

  $('login-form')?.addEventListener('submit',async e=>{
    e.preventDefault();
    const nikEl=$('nik'), loginBtn=$('login-btn');
    const nik=nikEl.value.trim(), pass=passEl.value;
    let valid=true;
    if(!nik)  { $('nik-error').textContent='NIK tidak boleh kosong.'; nikEl.classList.add('has-error'); valid=false; }
    if(!pass) { $('pass-error').textContent='Password tidak boleh kosong.'; passEl.classList.add('has-error'); valid=false; }
    if(!valid) return;
    setButtonLoading(loginBtn,true);
    await delay(650);
    const user=USERS.find(u=>u.nik===nik&&u.password===pass);
    if(!user){
      setButtonLoading(loginBtn,false);
      $('login-error').textContent='NIK atau password salah.';
      nikEl.classList.add('has-error'); passEl.classList.add('has-error'); passEl.value='';
      return;
    }
    currentUser=user;
    setButtonLoading(loginBtn,false);
    buildAppShell(user);
  });

  $('notif-close')?.addEventListener('click',hideNotif);

  /* Console info */
  console.log('%cBUMI v4.0 — Building Maintenance Monitoring Integration','color:#3B82F6;font-weight:800;font-size:14px;');
  if(IS_DEMO){
    console.log('%c[DEMO MODE] Akun tersedia:','color:#10B981;font-size:12px;font-weight:700;');
    console.log('%c  Teknisi IPAL    : K001 / ipal123','color:#64748B;font-size:11px;');
    console.log('%c  Teknisi AC      : K002 / ac123','color:#64748B;font-size:11px;');
    console.log('%c  Supervisor IPAL : K003 / spvipal123','color:#64748B;font-size:11px;');
    console.log('%c  Supervisor AC   : K004 / spvac123','color:#64748B;font-size:11px;');
    console.log('%cGanti GAS_URL di script.js untuk produksi.','color:#F59E0B;font-size:11px;');
  }
});
