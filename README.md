# AnimaSiKeun! — AI Creative Studio

Fondasi MVP untuk studio pembuatan video hybrid AI + motion graphics.

## Stack
- Next.js 15, React 19, TypeScript
- Tailwind CSS
- Supabase Auth, PostgreSQL, Storage (skema awal tersedia)
- Target deployment: Vercel
- Remotion + FFmpeg untuk worker render (tahap integrasi berikutnya)

## Status saat ini
Dashboard awal menyediakan tampilan workspace, pemilihan format dan gaya video, pencarian proyek, serta pembuatan draft lokal. Draft saat ini masih berada di state browser dan belum disimpan permanen.

**Generator AI belum aktif.** Belum ada autentikasi, penyimpanan proyek terhubung, provider image/video/TTS, maupun proses ekspor MP4 yang terhubung. Jangan menganggap dashboard ini sudah menghasilkan video.

## Jalankan lokal
1. Gunakan Node.js 20.9 atau lebih baru.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase.
4. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

## Supabase
1. Buat proyek Supabase.
2. Buka SQL Editor.
3. Jalankan `supabase/migrations/0001_initial_schema.sql`.
4. Tambahkan URL proyek dan anon key ke environment variables.

Skema menggunakan Row Level Security. Jangan pernah menaruh service-role key atau API provider di kode browser maupun GitHub.

## Deploy ke Vercel
Import repository ini di Vercel, tambahkan environment variables yang diperlukan, lalu deploy. Vercel akan memberikan alamat `*.vercel.app`.

## Roadmap MVP
1. Login/register dan profil pengguna.
2. CRUD proyek permanen via Supabase.
3. Generator script dan storyboard berbasis AI.
4. Library karakter, aset, subtitle, dan voice-over.
5. Integrasi provider image/video/TTS di sisi server.
6. Render worker Remotion/FFmpeg, progress job, dan ekspor MP4.
7. Credit ledger, metering, dan billing sebelum dibuka sebagai SaaS.
