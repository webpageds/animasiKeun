"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      setMessage(data.session ? "Akun berhasil dibuat. Anda akan diarahkan ke dashboard." : "Akun dibuat. Periksa email untuk verifikasi sebelum masuk.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Pendaftaran gagal. Periksa konfigurasi Supabase.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-shell"><form className="auth-card" onSubmit={submit}>
    <Link href="/" className="auth-brand"><span className="brand-mark">a!</span><b>AnimaSiKeun!</b></Link>
    <span className="eyebrow">START CREATING</span><h1>Buat akun creator.</h1><p>Workspace pribadi untuk ide-ide yang ingin Anda hidupkan.</p>
    <label>Nama</label><input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Nama Anda"/>
    <label>Email</label><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/>
    <label>Password</label><input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 8 karakter"/>
    {message&&<div className="auth-message">{message}</div>}
    <button className="primary-btn auth-submit" disabled={busy}>{busy?"Membuat akun…":"Buat akun"}</button>
    <div className="auth-switch">Sudah punya akun? <Link href="/login">Masuk</Link></div>
  </form></main>;
}
