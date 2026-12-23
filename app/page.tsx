'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Activity, ArrowUpRight, Clapperboard, Clock3, Film, LayoutDashboard, Plus, Search, Sparkles, WandSparkles, Video, X } from 'lucide-react';

type Project = { id:string; title:string; kind:string; status:string; updated:string; color:string };
const initial:Project[] = [];
const modes=[{id:'cartoon',label:'Animasi Kartun',desc:'Karakter, dialog, dan cerita',icon:Film},{id:'explainer',label:'Video Explainer',desc:'Edukasi dan presentasi',icon:Clapperboard},{id:'motion',label:'Motion Graphic',desc:'Teks, bentuk, dan transisi',icon:Activity},{id:'hybrid',label:'Hybrid AI',desc:'Gabungkan AI video dan motion',icon:WandSparkles}];

export default function Home(){
 const [projects,setProjects]=useState(initial);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [userEmail,setUserEmail]=useState('');
 const [configured,setConfigured]=useState(true);
 const [prompt,setPrompt]=useState('');
 const [mode,setMode]=useState('cartoon');
 const [ratio,setRatio]=useState('9:16');
 const [showCreate,setShowCreate]=useState(false);
 const [search,setSearch]=useState('');
 const [notice,setNotice]=useState('');
 const filtered=useMemo(()=>projects.filter(p=>p.title.toLowerCase().includes(search.toLowerCase())),[projects,search]);
 useEffect(()=>{
  let active=true;
  async function load(){
   try {
    const supabase=createClient();
    const {data:{user},error:authError}=await supabase.auth.getUser();
    if(authError) throw authError;
    if(!user){window.location.href='/login';return;}
    if(active)setUserEmail(user.email??'Creator');
    const {data,error}=await supabase.from('projects').select('id,title,video_mode,aspect_ratio,status,updated_at').order('updated_at',{ascending:false}).limit(50);
    if(error)throw error;
    if(active)setProjects((data??[]).map((p:any)=>({id:p.id,title:p.title,kind:`${modes.find(m=>m.id===p.video_mode)?.label??p.video_mode} · ${p.aspect_ratio}`,status:p.status,updated:new Date(p.updated_at).toLocaleDateString('id-ID'),color:'lavender'})));
   } catch(error) {
    if(active){setConfigured(false);setNotice(error instanceof Error?error.message:'Tidak dapat memuat proyek.');}
   } finally {if(active)setLoading(false);}
  }
  load();
  return ()=>{active=false;};
 },[]);
 async function create(){
  if(!prompt.trim()){setNotice('Tulis ide video terlebih dahulu.');return;}
  setSaving(true);
  try{
   const response=await fetch('/api/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:prompt.trim().slice(0,120),prompt:prompt.trim(),video_mode:mode,aspect_ratio:ratio,duration_seconds:30})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error??'Gagal menyimpan proyek.');
   const p=result.project;
   setProjects(v=>[{id:p.id,title:p.title,kind:`${modes.find(m=>m.id===p.video_mode)?.label??p.video_mode} · ${p.aspect_ratio}`,status:p.status,updated:'Baru saja',color:'lavender'},...v]);
   setPrompt('');setShowCreate(false);setNotice('Proyek berhasil disimpan ke workspace Anda. Generator video AI belum diaktifkan.');
  }catch(error){setNotice(error instanceof Error?error.message:'Gagal menyimpan proyek.');}
  finally{setSaving(false);}
 }
  if (loading) return <main className="auth-shell"><div className="auth-card"><b>Memuat workspace AnimaSiKeun…</b></div></main>;
 return <main className="shell">
  <aside className="sidebar">
   <a className="brand" href="#home"><span className="brand-mark">a!</span><span>AnimaSiKeun<span className="brand-dot">!</span><small>AI CREATIVE STUDIO</small></span></a>
   <div className="workspace"><span className="avatar">A</span><span><b>Personal workspace</b><small>{userEmail||'Loading account…'}</small></span><span className="chevron">⌄</span></div>
   <div className="nav-label">WORKSPACE</div>
   <nav><a className="nav-item active"><LayoutDashboard size={18}/>Dashboard</a><a className="nav-item" onClick={()=>setShowCreate(true)}><Sparkles size={18}/>Create video</a><a className="nav-item" href="#projects"><Film size={18}/>My projects</a><a className="nav-item" onClick={()=>setNotice("Asset library akan aktif pada tahap upload aset.")}>Asset library</a><a className="nav-item" onClick={()=>setNotice("Voice studio akan aktif setelah provider TTS terhubung.")}>Voice studio</a></nav>
   <div className="nav-label tools-label">PREFERENCES</div>
   <nav><a className="nav-item" onClick={()=>setNotice("Credit usage belum dibuka karena billing belum terhubung.")}>Credits & usage</a><a className="nav-item" onClick={()=>setNotice("Pengaturan akun akan tersedia di tahap berikutnya.")}>Settings</a></nav>
   <div className="sidebar-bottom"><div className="credit-card"><div className="credit-top"><span>CREATOR WORKSPACE</span><Sparkles size={16}/></div><b>Projects in your cloud</b><p>Your drafts are saved to your private workspace. AI rendering is not enabled yet.</p><div className="credit-track"><i/></div><small>{projects.length} saved project(s)</small></div></div>
  </aside>
  <section className="main">
   <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>Dashboard</b></div><div className="top-actions"><span className="status-dot"/><span className="saved-label">{loading?'Loading…':'Cloud workspace'}</span><button className="outline-btn" onClick={async()=>{await createClient().auth.signOut();window.location.href='/login';}}>Sign out</button><span className="avatar small-avatar">A</span></div></header>
   <div className="content">
    <div className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR CREATIVE SPACE</div><h1>Turn your ideas<br/><em>into motion.</em></h1><p>Ubah ide sederhana menjadi konsep video yang menarik.</p></div><div className="hero-art"><div className="sun"/><div className="art-card card-one"><span>✦</span><b>IDE</b><small>Imagine it</small></div><div className="art-card card-two"><Video size={24}/><b>CREATE</b><small>Animate it</small></div><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="spark spark-a">✳</div><div className="spark spark-b">✦</div></div></div>
    <div className="quick-create"><div className="quick-head"><div><span className="eyebrow dark-eyebrow"><WandSparkles size={14}/> VIDEO PROJECT PLANNER</span><h2>Mulai dari satu ide.</h2><p>Tulis ide video dan siapkan draft proyek kreatif.</p></div><span className="step-pill">STEP 01 / 03</span></div><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Contoh: Buat animasi kartun lucu tentang mahasiswa yang salah mengartikan COGS..."/><div className="create-controls"><div className="control-group"><label>FORMAT</label><select value={ratio} onChange={e=>setRatio(e.target.value)}><option>9:16</option><option>16:9</option><option>1:1</option></select></div><div className="control-group"><label>STYLE</label><select value={mode} onChange={e=>setMode(e.target.value)}>{modes.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></div><button className="primary-btn" onClick={()=>setShowCreate(true)}><Sparkles size={17}/> Create project <ArrowUpRight size={16}/></button></div></div>
    <div className="section-heading" id="projects"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Recent projects</h2></div><div className="project-actions"><div className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects"/></div><button className="new-btn" onClick={()=>setShowCreate(true)}><Plus size={16}/> New project</button></div></div>
    <div className="project-grid">{filtered.map(p=><article className="project-card" key={p.id}><div className={`project-thumb ${p.color}`}><div className="thumb-window"><span className="thumb-sun"/><span className="thumb-hill"/><span className="thumb-person">●</span></div><span className="format-tag">{p.kind.split(' · ')[1]}</span><button className="play-button" aria-label="Preview"><span>▶</span></button></div><div className="project-info"><div><h3>{p.title}</h3><p>{p.kind}</p></div><span className="project-menu">•••</span></div><div className="project-meta"><span className="draft-status"><i/>{p.status}</span><span><Clock3 size={13}/>{p.updated}</span></div></article>)}{filtered.length===0&&<div className="empty">{loading?'Memuat proyek dari cloud…':search?'Belum ada proyek yang cocok dengan pencarian.':'Belum ada proyek. Buat proyek pertama Anda di atas.'}</div>}</div>
    <div className="bottom-banner"><div className="banner-icon"><Sparkles size={22}/></div><div><b>Your next big idea starts here.</b><p>Susun konsep, kembangkan storyboard, lalu hidupkan idemu.</p></div><button onClick={()=>setShowCreate(true)}>Start creating <ArrowUpRight size={15}/></button></div>
    <footer>© 2026 AnimaSiKeun! <span>Made for curious creators.</span><span className="prototype-label">FOUNDATION PREVIEW</span></footer>
   </div>
  </section>
  {showCreate&&<div className="modal-backdrop" onClick={()=>setShowCreate(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">NEW PROJECT</span><h2>What shall we create?</h2></div><button className="icon-btn" onClick={()=>setShowCreate(false)}><X size={19}/></button></div><label className="modal-label">IDE VIDEO</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ceritakan ide videomu..."/><label className="modal-label">PILIH JENIS VIDEO</label><div className="mode-grid">{modes.map(m=><button key={m.id} className={`mode-card ${mode===m.id?'selected':''}`} onClick={()=>setMode(m.id)}><m.icon size={20}/><b>{m.label}</b><small>{m.desc}</small></button>)}</div><label className="modal-label">ASPECT RATIO</label><select className="modal-select" value={ratio} onChange={e=>setRatio(e.target.value)}><option>9:16</option><option>16:9</option><option>1:1</option></select><div className="modal-footer"><span>Disimpan ke akun Anda</span><button className="primary-btn" disabled={saving||!configured} onClick={create}>{saving?'Saving…':'Save project'} <ArrowUpRight size={16}/></button></div></div></div>}
  {notice&&<div className="toast" onClick={()=>setNotice('')}>{notice}<button><X size={14}/></button></div>}
 </main>;
}
