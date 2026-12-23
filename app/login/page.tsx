"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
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
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      window.location.href = "/";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login gagal. Periksa konfigurasi dan data akun.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-shell"><form className="auth-card" onSubmit={submit}>
    <Link href="/" className="auth-brand"><span className="brand-mark">a!</span><b>AnimaSiKeun!</b></Link>
    <span className="eyebrow">WELCOME BACK</span><h1>Masuk ke workspace.</h1><p>Akses proyek kreatif dan storyboard Anda.</p>
    <label>Email</label><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/>
    <label>Password</label><input type="password" autoComplete="current-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 8 karakter"/>
    {message&&<div className="auth-message">{message}</div>}
    <button className="primary-btn auth-submit" disabled={busy}>{busy?"Memproses…":"Masuk"}</button>
    <div className="auth-switch">Belum punya akun? <Link href="/signup">Daftar sekarang</Link></div>
  </form></main>;
}
