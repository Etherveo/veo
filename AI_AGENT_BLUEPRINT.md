# BLUEPRINT — Instruksi AI Agent
## Portfolio Futuristik (Next.js + MongoDB Atlas Free Tier)

> **Cara pakai dokumen ini:** Ini adalah spesifikasi teknis lengkap untuk AI coding agent (Claude Code, Cursor, dll) yang akan membangun project ini dari nol. Ikuti urutan fase di bagian **§13 Roadmap Eksekusi**. Jangan menghardcode kredensial apa pun — semua secret wajib lewat environment variable. Jika ada ambiguitas yang tidak dijawab di dokumen ini, cek **§14 Asumsi & Open Items** dulu sebelum menebak.

---

## 1. Ringkasan Proyek

Website portfolio pribadi dengan nuansa **HUD sci-fi / cyberpunk / dashboard AI** — bukan landing page statis biasa. Pengunjung merasa sedang membuka sebuah operating system futuristik atau menu game AAA, lengkap dengan navigasi bergaya game, sound effect, animasi sinematik, dan sistem gamifikasi ringan (skill tree, achievement, secret mode).

Prinsip utama:
- **Cepat & ringan** meski terasa "berat" secara visual — animasi tidak boleh mengorbankan performa.
- **Adaptif penuh** di semua ukuran layar, dari HP kecil sampai monitor 2K.
- **Zero-cost infrastructure** — semua layanan yang dipakai punya free tier yang cukup untuk trafik portfolio pribadi.
- **Single-owner** — hanya ada satu akun (pemilik portfolio). Tidak ada pendaftaran publik.

---

## 2. Tech Stack (Final)

| Kategori | Pilihan |
|---|---|
| Bahasa | TypeScript |
| Framework | Next.js (App Router) |
| Styling | Tailwind CSS + CSS Variables + tailwindcss-animate |
| Animasi | Motion for React (micro-interaction), GSAP (sinematik), Lenis (smooth scroll) |
| 3D (opsional) | React Three Fiber + Drei + Three.js |
| Audio | Howler.js |
| Ikon | Lucide |
| State Management | Zustand |
| Data Fetching (client) | TanStack Query |
| Validasi | Zod |
| Form | React Hook Form |
| Database | **MongoDB Atlas — Free Tier (M0, 512MB)** |
| ODM | Mongoose |
| Auth | Custom (JWT + httpOnly cookie), bcrypt, tanpa library auth pihak ketiga agar alur OTP/PIN custom mudah dikontrol |
| Email | Nodemailer (SMTP via Resend SMTP relay *atau* Gmail App Password — keduanya gratis) |
| File Hosting | Multi-host fallback: Catbox, Qu.Ax, Uguu, Image2Url, Paste.rs (diambil & diadaptasi dari `tourl.js`) |
| Deployment | Vercel (Hobby/Free) |
| Analytics | Vercel Analytics (opsional) + custom visitor tracking di MongoDB |
| Monitoring | Sentry (opsional, free tier) |
| Package Manager | pnpm |
| Lint/Format | ESLint, Prettier, Husky (pre-commit) |

**Kenapa Zustand bukan Redux:** state yang dikelola (menu, audio, loading, inventory UI, transition, achievement, view mode) tidak butuh kompleksitas Redux.

**Kenapa arsitektur ini cocok dengan MongoDB Atlas Free (512MB):** karena semua file media (gambar project, dsb) **tidak disimpan sebagai binary di database** — hanya URL-nya. Jadi database tetap ringan (isinya cuma teks: project, pesan, log kunjungan, sesi auth), dan 512MB akan bertahan sangat lama.

---

## 3. Struktur Folder

```
src/
├── app/
│   ├── (site)/                     # Route publik — visitor-facing
│   │   ├── page.tsx                 # Home + loading intro
│   │   ├── projects/
│   │   ├── lab/
│   │   ├── skills/
│   │   ├── timeline/
│   │   ├── blog/
│   │   ├── contact/
│   │   └── layout.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── logout/page.tsx          # atau route handler langsung
│   ├── admin/                       # Route terproteksi — owner only
│   │   ├── page.tsx                 # Dashboard
│   │   ├── projects/
│   │   ├── messages/
│   │   ├── stats/
│   │   ├── uploads/
│   │   └── settings/
│   └── api/
│       ├── auth/
│       │   ├── login/route.ts
│       │   ├── logout/route.ts
│       │   └── otp/
│       │       ├── request/route.ts
│       │       └── verify/route.ts
│       ├── contact/route.ts
│       ├── track/
│       │   ├── visit/route.ts
│       │   └── duration/route.ts
│       ├── projects/route.ts
│       └── admin/
│           ├── projects/route.ts
│           ├── projects/[id]/route.ts
│           ├── upload/route.ts
│           ├── stats/route.ts
│           ├── messages/route.ts
│           └── view-mode/route.ts
│
├── assets/                          # STATIC, dibundle di repo (lihat §7.1)
│   ├── images/
│   ├── models/
│   ├── sounds/
│   └── fonts/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── cards/
│   ├── buttons/
│   ├── dialogs/
│   ├── animations/
│   ├── navigation/
│   └── effects/                     # termasuk FallbackImage (lihat §7.4)
│
├── features/
│   ├── home/                        # loading intro sequence
│   ├── projects/                    # mini inventory, project terminal
│   ├── skills/                      # skill tree
│   ├── timeline/                    # interactive timeline
│   ├── achievements/                # achievement system (client-side)
│   ├── secret-mode/                 # konami code easter egg
│   ├── music-player/
│   ├── dynamic-background/
│   ├── cursor-fx/
│   ├── blog/
│   ├── contact/
│   └── admin/                       # dashboard, visitor-mode toggle
│
├── lib/
│   ├── auth/                        # session, jwt, rate-limit helpers
│   ├── uploaders/                   # fungsi upload hasil adaptasi tourl.js
│   ├── mailer/                      # nodemailer setup + template OTP
│   └── db/                          # koneksi mongoose
│
├── models/                          # Mongoose schemas (§5)
├── stores/                          # Zustand stores
├── hooks/
├── config/
├── constants/
├── types/
├── utils/
├── styles/
└── middleware.ts                    # proteksi /admin/** & /api/admin/**

scripts/
└── seed-owner.ts                    # seed akun owner (lihat §6.1)
```

---

## 4. Environment Variables (`.env.example`)

```bash
# Database
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/portfolio

# Auth
JWT_SECRET=                      # random 64-byte hex, generate sekali & simpan aman
SESSION_COOKIE_NAME=portfolio_session

# Owner (dipakai HANYA oleh scripts/seed-owner.ts, jangan pernah dipakai runtime)
ADMIN_EMAIL=owner@example.com
ADMIN_PASSWORD=                  # dipakai sekali saat seeding, hapus setelah seed sukses
ADMIN_PIN=                       # 6 digit, dipakai sekali saat seeding

# Nodemailer — pilih SALAH SATU provider SMTP
SMTP_HOST=smtp.resend.com        # atau smtp.gmail.com
SMTP_PORT=465
SMTP_USER=resend                 # atau alamat gmail lo
SMTP_PASS=                       # Resend API key ATAU Gmail App Password
SMTP_FROM="Portfolio <no-reply@yourdomain.com>"

# Upload providers
CATBOX_USERHASH=                 # opsional, kosongkan untuk upload anonim

# App
NEXT_PUBLIC_SITE_URL=https://yourdomain.vercel.app
```

> ⚠️ `.env` masuk `.gitignore`. `.env.example` di-commit tanpa isi secret.

---

## 5. Skema Database (MongoDB Atlas Free — M0)

### 5.1 `owners` (koleksi singleton, hanya 1 dokumen)
```ts
{
  _id: ObjectId,
  email: string,              // penerima OTP
  passwordHash: string,       // bcrypt, cost ≥ 12
  pinHash: string,            // bcrypt, PIN 6 digit
  sessionVersion: number,     // increment ini setiap ganti password/PIN → invalidate semua sesi lama
  createdAt: Date,
  updatedAt: Date,
}
```

### 5.2 `auth_attempts` (rate limiting)
```ts
{
  _id: ObjectId,
  key: string,                 // contoh: "login:203.0.113.4" atau "otp_verify:reset_password"
  count: number,
  lockedUntil: Date | null,
  expiresAt: Date,             // TTL index — auto hapus setelah 1 jam
}
```
Index: `{ expiresAt: 1 }` dengan `expireAfterSeconds: 0`.

### 5.3 `otp_codes`
```ts
{
  _id: ObjectId,
  purpose: "reset_password" | "reset_pin",
  codeHash: string,            // JANGAN simpan plaintext OTP
  attempts: number,            // max 5, lihat §6.3
  consumed: boolean,
  expiresAt: Date,             // TTL index, 10 menit
}
```

### 5.4 `projects`
```ts
{
  _id: ObjectId,
  slug: string,                // unique
  title: string,
  description: string,
  techStack: string[],
  difficulty: "easy" | "medium" | "hard" | "expert",
  status: "completed" | "in_progress" | "archived" | "concept",
  repositoryUrl?: string,
  demoUrl?: string,
  version?: string,
  coverAssetId?: ObjectId,     // ref → assets
  galleryAssetIds: ObjectId[], // ref → assets
  order: number,
  published: boolean,
  createdAt: Date,
  updatedAt: Date,
}
```

### 5.5 `assets` (inti sistem upload fallback — lihat §7)
```ts
{
  _id: ObjectId,
  originalFileName: string,
  mimeType: string,
  sizeBytes: number,
  kind: "image" | "file" | "text",
  sources: [
    { provider: "catbox" | "quax" | "uguu" | "image2url" | "pasters", url: string, uploadedAt: Date, status: "ok" | "dead" }
  ],
  createdAt: Date,
}
```

### 5.6 `contact_messages`
```ts
{
  _id: ObjectId,
  name: string,
  email: string,
  message: string,
  read: boolean,
  createdAt: Date,
}
```

### 5.7 `visit_events` (raw log, diagregasi on-demand — lihat §11)
```ts
{
  _id: ObjectId,
  sessionId: string,           // random UUID di cookie, bukan PII
  path: string,
  country?: string,            // dari header geo Vercel
  durationSeconds?: number,
  createdAt: Date,
}
```

### 5.8 `blog_posts` (opsional, ringan)
```ts
{
  _id: ObjectId,
  slug: string,
  title: string,
  contentMd: string,
  published: boolean,
  createdAt: Date,
}
```

---

## 6. Sistem Autentikasi (Owner-Only, No Public Registration)

### 6.1 Seeding Akun Owner
- **Tidak ada endpoint register.** Satu-satunya cara membuat akun owner adalah lewat `scripts/seed-owner.ts`, dijalankan manual: `pnpm seed:owner`.
- Script membaca `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_PIN` dari `.env`, hash dengan bcrypt, lalu **upsert** ke koleksi `owners`.
- Script **menolak jalan lagi** jika dokumen owner sudah ada, kecuali dijalankan dengan flag `--force` (mencegah reset kredensial tidak sengaja).
- Setelah seed sukses, hapus `ADMIN_PASSWORD` dan `ADMIN_PIN` dari `.env` produksi.

### 6.2 Login & Logout
- `GET /login` — halaman form. Ada 2 mode: **Password** dan **PIN** (toggle).
- `POST /api/auth/login` — body `{ method: "password"|"pin", credential: string }`.
  - Cek rate limit dulu (lihat §6.4). Jika `lockedUntil > now`, tolak dengan 429.
  - `bcrypt.compare` terhadap `passwordHash` atau `pinHash`.
  - Sukses → set httpOnly, secure, sameSite=strict cookie berisi JWT `{ sub: ownerId, sessionVersion }`, reset counter rate limit, redirect ke `/admin`.
  - Gagal → increment counter.
- `POST /api/auth/logout` (dipanggil dari `GET /logout` via redirect atau langsung) — hapus cookie, redirect ke `/`.
- **PIN** adalah kredensial kedua yang lebih pendek (6 digit) untuk login cepat — bukan pengganti keamanan password, tapi kenyamanan. Tetap di-hash dengan bcrypt, tetap kena rate limit yang sama.

### 6.3 Reset Password / PIN via OTP (Nodemailer)
- **Ganti password ATAU PIN wajib lewat OTP — tanpa terkecuali**, bahkan kalau owner sedang login dan cuma mau ganti dari halaman Settings.
- Alur:
  1. `POST /api/auth/otp/request` — body `{ purpose: "reset_password" | "reset_pin" }`. Tidak perlu input email dari client (pakai email yang sudah tersimpan di `owners`, hindari enumeration). Rate limit: 1 request per 60 detik.
  2. Generate OTP 6 digit acak → **hash** → simpan di `otp_codes` (expired 10 menit) → kirim **plaintext** OTP ke email asli owner via Nodemailer.
  3. `POST /api/auth/otp/verify` — body `{ purpose, code, newCredential }`.
     - Ambil `otp_codes` terbaru & belum `consumed` untuk `purpose`.
     - Bandingkan hash. Cocok → update `passwordHash`/`pinHash`, **increment `sessionVersion`** (otomatis logout semua sesi lama), tandai `consumed: true`, kirim email konfirmasi.
     - Tidak cocok → `attempts += 1`.

### 6.4 Rate Limiting (5x percobaan, lock 1 menit)
Helper generik dipakai di **login** dan **verifikasi OTP**:
```ts
// lib/auth/rateLimit.ts
const MAX_ATTEMPTS = 5;
const LOCK_MS = 60_000;

export async function checkAndIncrement(key: string) {
  const record = await AuthAttempt.findOne({ key });
  if (record?.lockedUntil && record.lockedUntil > new Date()) {
    throw new RateLimitError(record.lockedUntil);
  }
  const updated = await AuthAttempt.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 3_600_000) } },
    { upsert: true, new: true }
  );
  if (updated.count >= MAX_ATTEMPTS) {
    updated.lockedUntil = new Date(Date.now() + LOCK_MS);
    updated.count = 0;
    await updated.save();
    throw new RateLimitError(updated.lockedUntil);
  }
}

export async function resetAttempts(key: string) {
  await AuthAttempt.deleteOne({ key });
}
```
- Key rate limit **dikombinasikan per-IP** (`login:<ip>`) supaya attacker dari IP lain tidak mengunci pemilik asli.
- *Rekomendasi tambahan (opsional):* tambah ambang global (misal 20 gagal dalam 1 jam dari IP manapun) → kirim email alert ke owner. Ini pengaman ekstra, bukan requirement wajib.

### 6.5 Middleware Proteksi Rute
```ts
// src/middleware.ts
export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(process.env.SESSION_COOKIE_NAME!)?.value;
  const payload = token && (await verifyJwt(token));
  if (!payload) return NextResponse.redirect(new URL("/login", req.url));

  const owner = await Owner.findById(payload.sub).lean();
  if (!owner || owner.sessionVersion !== payload.sessionVersion) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}
```

### 6.6 Dashboard Owner vs Visitor Mode
- Route `/admin/**` **terpisah total** dari route publik `(site)/**` — beda layout, beda komponen, tidak saling nge-import UI admin ke publik.
- **Visitor Mode Preview** (fitur khusus dari sisi owner): tombol "Preview as Visitor" di dashboard admin.
  - Set cookie ringan `viewAs=visitor` (short-lived, misal 1 jam) via `POST /api/admin/view-mode`.
  - Ketika `viewAs=visitor` aktif, semua elemen admin-only (badge "Owner", tombol edit inline di project card, quick-actions) **disembunyikan** meski `sessionVersion` masih valid — owner tetap login, cuma tampilannya disamarkan jadi visitor biasa.
  - Floating button kecil "Exit Visitor Mode" selalu muncul untuk kembali ke mode owner.
  - Implementasi: Zustand store `useViewModeStore` dibaca oleh komponen admin-only via wrapper `<OwnerOnly>{children}</OwnerOnly>`.

---

## 7. Sistem Upload Multi-Host + Fallback (Adaptasi dari `tourl.js`)

### 7.1 Aturan Local vs Remote (PENTING — sudah dikonfirmasi)
| Jenis Aset | Lokasi | Batasan |
|---|---|---|
| Aset statis bawaan project (logo, icon, font, SFX bawaan, texture UI) | **Lokal**, dibundle di `src/assets/` & di-commit ke repo | Total folder `assets/` disarankan < 50MB agar build Vercel tetap cepat; per-file idealnya < 2MB kecuali font/model 3D |
| File yang berasal dari **input owner** (upload project baru, screenshot, resume, dsb lewat dashboard admin) | **Remote**, via sistem fallback multi-host di bawah | Karena Vercel serverless **tidak punya disk permanen** — apa pun yang diupload setelah deploy wajib disimpan eksternal |

### 7.2 Provider yang Dipakai (hasil konfirmasi — 4 publik + Paste.rs, tanpa Codeteam)
| Provider | Tipe file | Catatan |
|---|---|---|
| Catbox | Semua tipe | Opsional `userhash` via env untuk histori akun, kosongkan untuk anonim |
| Qu.Ax | Semua tipe | Tanpa API key |
| Uguu | Semua tipe | Tanpa API key, biasanya retensi terbatas — cocok jadi salah satu mirror, bukan satu-satunya |
| Image2Url | **Khusus gambar** (jpg/png/gif) | Skip otomatis untuk file non-gambar |
| Paste.rs | **Khusus teks** (text/plain) | Skip otomatis untuk file biner |

> Catatan: `Codeteam` (dari `tourl.js` asli) sengaja **tidak dipakai** karena butuh admin key privat milik bot WA lo — di luar scope web ini.

### 7.3 Fungsi Uploader (Diadaptasi — Buffer-based, cocok untuk Vercel serverless)

```ts
// lib/uploaders/catbox.ts
import FormData from "form-data";

export async function uploadToCatbox(buffer: Buffer, mimeType: string, fileName: string): Promise<string> {
  const form = new FormData();
  form.append("reqtype", "fileupload");
  if (process.env.CATBOX_USERHASH) form.append("userhash", process.env.CATBOX_USERHASH);
  form.append("fileToUpload", buffer, { filename: fileName, contentType: mimeType });

  const res = await fetch("https://catbox.moe/user/api.php", { method: "POST", body: form as any, headers: form.getHeaders() });
  const result = (await res.text()).trim();
  if (!res.ok || !/^https?:\/\//i.test(result)) throw new Error(result || `Catbox failed (${res.status})`);
  return result;
}
```

```ts
// lib/uploaders/quax.ts
import FormData from "form-data";
import axios from "axios";

export async function uploadToQuax(buffer: Buffer, fileName: string): Promise<string> {
  const form = new FormData();
  form.append("files[]", buffer, fileName);
  form.append("expiry", "-1");
  const { data } = await axios.post("https://qu.ax/upload.php", form, { headers: form.getHeaders(), timeout: 30_000 });
  if (data?.success && data.files?.length) return data.files[0].url;
  throw new Error("Qu.Ax: invalid response");
}
```

```ts
// lib/uploaders/uguu.ts
import FormData from "form-data";

export async function uploadToUguu(buffer: Buffer, fileName: string): Promise<string> {
  const form = new FormData();
  form.append("files[]", buffer, fileName);
  const res = await fetch("https://uguu.se/upload", { method: "POST", body: form as any, headers: form.getHeaders() });
  const data = await res.json();
  const url = Array.isArray(data) ? data[0]?.url : data?.files?.[0]?.url;
  if (!url) throw new Error("Uguu: URL not found");
  return url;
}
```

```ts
// lib/uploaders/image2url.ts
import { FormData as FormDataNode, File } from "formdata-node";

const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/gif"];

export async function uploadToImage2Url(buffer: Buffer, mimeType: string, fileName: string): Promise<string> {
  if (!ALLOWED.includes(mimeType.toLowerCase())) throw new Error("Image2Url: unsupported type");
  const form = new FormDataNode();
  form.append("file", new File([buffer], fileName, { type: mimeType }));
  const res = await fetch("https://www.image2url.com/api/upload", { method: "POST", body: form as any });
  const json = await res.json();
  if (!json.success || !json.url) throw new Error(json.message || "Image2Url failed");
  return json.url;
}
```

```ts
// lib/uploaders/pasters.ts
import axios from "axios";

export async function uploadToPasteRs(text: string): Promise<string> {
  const { data } = await axios.post("https://paste.rs", text, { headers: { "Content-Type": "text/plain" } });
  return data.trim();
}
```

### 7.4 Orkestrator — Upload ke Semua Provider Relevan Sekaligus, Simpan Semua URL yang Berhasil

```ts
// lib/uploaders/orchestrator.ts
export async function uploadWithFallback(buffer: Buffer, mimeType: string, fileName: string) {
  const isImage = mimeType.startsWith("image/");
  const isText = mimeType === "text/plain";

  const attempts: Array<[string, () => Promise<string>]> = [
    ["catbox", () => uploadToCatbox(buffer, mimeType, fileName)],
    ["quax", () => uploadToQuax(buffer, fileName)],
    ["uguu", () => uploadToUguu(buffer, fileName)],
  ];
  if (isImage) attempts.push(["image2url", () => uploadToImage2Url(buffer, mimeType, fileName)]);
  if (isText) attempts.push(["pasters", () => uploadToPasteRs(buffer.toString("utf-8"))]);

  const results = await Promise.allSettled(attempts.map(([, fn]) => fn()));

  const sources = results
    .map((r, i) => (r.status === "fulfilled" ? { provider: attempts[i][0], url: r.value, uploadedAt: new Date(), status: "ok" as const } : null))
    .filter(Boolean);

  if (sources.length === 0) throw new Error("Semua provider upload gagal");
  return sources; // simpan SEMUA url sukses ke Mongo, bukan cuma yang pertama
}
```

**Kenapa upload ke semua provider sekaligus, bukan berhenti di yang pertama sukses:** karena free file host sering mati/dihapus sewaktu-waktu. Dengan menyimpan beberapa mirror sejak awal, sistem fallback di sisi render (di bawah) punya kandidat cadangan tanpa perlu re-upload.

### 7.5 Render dengan Fallback Otomatis (kalau 1 link error, coba link lain)

```tsx
// components/effects/FallbackImage.tsx
"use client";
import { useState } from "react";

type Source = { provider: string; url: string };

export function FallbackImage({ sources, alt, className }: { sources: Source[]; alt: string; className?: string }) {
  const [index, setIndex] = useState(0);
  if (index >= sources.length) {
    return <div className={className}>⚠ Asset tidak tersedia</div>;
  }
  return (
    <img
      src={sources[index].url}
      alt={alt}
      className={className}
      onError={() => setIndex((i) => i + 1)}
    />
  );
}
```
Gunakan komponen ini di semua tempat yang merender aset dari `assets.sources[]` (cover project, gallery, dsb).

### 7.6 Endpoint Upload Admin
- `POST /api/admin/upload` (terproteksi, hanya owner) — terima `multipart/form-data`, validasi ukuran (mis. cap 15MB) & tipe via `Zod` sebelum diteruskan ke `uploadWithFallback`, simpan hasil ke koleksi `assets`, kembalikan `assetId`.

---

## 8. Spesifikasi UI/UX

### 8.1 Konsep Visual
Perpaduan: Dashboard AI, HUD game sci-fi, Cyberpunk, Iron Man HUD, interface kapal luar angkasa. Bukan website biasa — pengunjung merasa membuka sebuah sistem.

### 8.2 Breakpoint Responsif (dideklarasikan eksplisit, bukan cuma andalan default framework)
```
320px 375px 390px 414px 480px 640px 768px 820px 912px 1024px 1280px 1440px 1536px 1920px 2560px
```
Setiap breakpoint harus diuji manual agar UI konsisten dari ponsel kecil sampai monitor 2K.

### 8.3 Loading Intro (Home, first load)
```
SYSTEM INITIALIZED
Loading Assets...
██████████████
Welcome Back.
[Nama/Codename Project]
```
→ kamera zoom ke Home setelah selesai. **Wajib** ada opsi skip (tap/klik/tekan tombol apapun) dan otomatis dilewati jika `prefers-reduced-motion` aktif.

### 8.4 Navigasi (bukan navbar biasa — menu game)
Item: `HOME · PROJECTS · LAB · SKILLS · TIMELINE · CONTACT · SETTINGS`

Transisi antar halaman:
- Layar glitch sekilas
- Suara klik futuristik
- Fade hologram
- Loading scanner
- Partikel animasi

### 8.5 Sound Design
| Interaksi | SFX |
|---|---|
| Hover | tik |
| Click | tch |
| Success | beep |
| Open Panel | shhhhhh |
| Achievement | ting~ |
| Loading | hum elektronik |

Semua SFX **wajib bisa dimatikan** lewat Settings (state disimpan di Zustand + persist ke `localStorage`). Karena browser modern memblokir autoplay audio, Howler.js baru boleh di-init setelah interaksi pengguna pertama (klik nav pertama kali biasanya cukup).

### 8.6 Fitur Portfolio (Full scope — sudah dikonfirmasi)

**Skill Tree** — pohon teknologi menggantikan progress bar biasa:
```
Programming
   JavaScript
      │
Node.js ── React
      │
   Next.js
```

**Interactive Timeline** — bukan daftar tahun linear, kamera bergerak mengikuti scroll antar tahun (2023 → 2026, dst).

**Project Terminal** — pengunjung bisa mengetik command ala terminal Linux:
```
> help
  projects
  about
  skills
  contact
```

**Achievement System** — contoh: *Explorer* (menjelajahi seluruh site), *Fast Reader* (membuka 10 project), *Hidden File* (menemukan easter egg). **Disimpan di `localStorage` sisi visitor** (bukan di database, karena visitor tidak punya akun) — opsional tambahkan counter agregat anonim di server (mis. "X% pengunjung menemukan Hidden File") sebagai bonus, bukan requirement inti.

**Mini Inventory** — tiap project jadi "item" dengan atribut: Status, Difficulty, Tech Stack, Repository, Demo, Version.

**Visitor Statistics** (ditampilkan di dashboard owner) — Visitors, Countries, Today's Visit, Most Viewed, Active User, Average Time. Lihat §11 untuk implementasi.

**Music Player** — tema: Cyber / Ambient / Space / Minimal / Off.

**Dynamic Background** — berubah berdasarkan waktu lokal browser: Siang → Sunlight, Malam → Neon + efek hujan/partikel.

**Cursor Effect** — trail, glow, ripple, magnetic button, scanner. Nonaktifkan di device touch-only (tidak ada cursor fisik).

**Interactive Loading per-Project**:
```
Decrypting Files...
███████░░░░
Checking Integrity...
██████████
Launching...
```

**Secret Mode** — trigger via Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`) via keyboard listener, atau command khusus di Project Terminal (mis. `sudo unlock`). Membuka tema/easter egg tersembunyi.

---

## 9. Peta Rute API

| Method | Route | Akses | Fungsi |
|---|---|---|---|
| GET | `/api/projects` | Publik | List project published |
| GET | `/api/projects/[slug]` | Publik | Detail project |
| POST | `/api/contact` | Publik | Kirim pesan kontak |
| POST | `/api/track/visit` | Publik | Log kunjungan (anonim) |
| POST | `/api/track/duration` | Publik | Log durasi sesi (beacon on unload) |
| POST | `/api/auth/login` | Publik | Login owner (password/PIN) |
| POST | `/api/auth/logout` | Owner | Hapus sesi |
| POST | `/api/auth/otp/request` | Publik* | Kirim OTP ke email owner |
| POST | `/api/auth/otp/verify` | Publik* | Verifikasi OTP + ganti password/PIN |
| GET/POST/PATCH/DELETE | `/api/admin/projects` | Owner | CRUD project |
| POST | `/api/admin/upload` | Owner | Upload aset via fallback chain |
| GET | `/api/admin/stats` | Owner | Agregasi visitor stats |
| GET | `/api/admin/messages` | Owner | List pesan kontak |
| POST | `/api/admin/view-mode` | Owner | Toggle visitor-mode preview |

*\* OTP request/verify publik secara route, tapi dikunci ke email owner yang sudah di-seed — tidak menerima parameter email dari client.*

---

## 10. Checklist Keamanan
- [ ] Password & PIN di-hash bcrypt, cost ≥ 12.
- [ ] Cookie sesi: `httpOnly`, `secure`, `sameSite=strict`.
- [ ] Rate limit 5x/60 detik di **login** dan **verifikasi OTP** (§6.4).
- [ ] OTP disimpan sebagai hash, bukan plaintext; expired 10 menit.
- [ ] `sessionVersion` di-increment tiap ganti password/PIN → logout paksa semua sesi lama.
- [ ] Tidak ada endpoint register publik sama sekali.
- [ ] `scripts/seed-owner.ts` menolak overwrite tanpa `--force`.
- [ ] Semua input divalidasi Zod di server (jangan percaya validasi client saja).
- [ ] Validasi tipe & ukuran file **sebelum** diteruskan ke provider upload eksternal (cegah upload executable/script).
- [ ] Tidak ada secret (API key, password, OTP) yang ter-log di console/error tracking.
- [ ] Security headers dasar (CSP, X-Frame-Options, dsb) via `next.config.js` atau middleware.

---

## 11. Visitor Statistics — Catatan Implementasi
Karena Vercel serverless tidak cocok untuk proses cron/background permanen, hindari job terjadwal untuk agregasi. Pendekatan yang dipakai:
1. Setiap page view → `POST /api/track/visit` mencatat 1 dokumen di `visit_events` (sessionId dari cookie non-PII, path, country dari header geo Vercel).
2. Saat `beforeunload`/`visibilitychange` → `POST /api/track/duration` (pakai `navigator.sendBeacon`) update `durationSeconds`.
3. Dashboard `/admin/stats` menjalankan **aggregation query on-demand** (bukan cron) terhadap `visit_events` — total visits, unique sessionId, group by country, top path by count, average durationSeconds.
4. "Active User" (real-time) didekati dengan menghitung sesi yang punya event dalam 5 menit terakhir — bukan websocket real-time, tapi cukup untuk skala portfolio.

---

## 12. Non-Goals (Sengaja Di Luar Scope)
- Tidak ada sistem pendaftaran/multi-user publik.
- Tidak ada payment/e-commerce.
- Tidak ada real-time websocket server (tidak cocok dengan Vercel serverless).
- Codeteam upload provider tidak diikutsertakan (butuh kredensial privat di luar scope web ini).
- Achievement/inventory visitor tidak persisten lintas device (karena visitor tanpa akun) — hanya `localStorage`.

---

## 13. Roadmap Eksekusi (urutan fase untuk AI agent)

1. **Scaffolding** — `pnpm create next-app` (TS + Tailwind + App Router), setup ESLint/Prettier/Husky.
2. **Design system dasar** — warna, tipografi, breakpoint (§8.2), komponen HUD dasar (panel, border glow, button).
3. **Koneksi MongoDB + Mongoose models** — semua schema di §5.
4. **Auth inti** — `scripts/seed-owner.ts`, login/logout, JWT + cookie, middleware proteksi (§6.1–6.5).
5. **OTP + Nodemailer + rate limiting** — request/verify OTP, reset password/PIN, alur wajib-OTP (§6.3–6.4).
6. **Sistem upload** — adaptasi fungsi uploader (§7.3), orkestrator (§7.4), `FallbackImage` (§7.5), endpoint admin upload (§7.6).
7. **Dashboard owner** — CRUD project, lihat pesan, lihat stats, toggle Visitor Mode (§6.6).
8. **Home + loading intro sequence** (§8.3).
9. **Navigasi + transisi halaman + SFX** (§8.4–8.5).
10. **Modul fitur**: Skill Tree, Timeline, Project Terminal, Achievement, Mini Inventory, Music Player, Dynamic Background, Cursor FX, Secret Mode (§8.6).
11. **Visitor tracking + stats view** (§11).
12. **Contact form** + notifikasi email ke owner saat ada pesan baru.
13. **Blog** (opsional, ringan — Markdown-based).
14. **Aksesibilitas & performa** — hormati `prefers-reduced-motion`, pastikan intro/animasi bisa di-skip, lazy-load 3D/asset berat, audit Lighthouse.
15. **Deploy** — Vercel + MongoDB Atlas (allowlist `0.0.0.0/0` untuk IP dinamis serverless, atau pakai integrasi native Atlas–Vercel), set semua env var, jalankan `pnpm seed:owner` sekali dari lokal/CI terhadap DB produksi, smoke test login + upload + OTP flow.

---

## 14. Asumsi & Open Items
- Domain `veo.vercel.app` di pesan awal dianggap **placeholder** — ganti dengan domain asli di deployment.
- PIN diasumsikan **6 digit numerik**; ubah di `scripts/seed-owner.ts` & validasi Zod kalau mau format lain.
- OTP diasumsikan **6 digit, expired 10 menit** — sesuaikan di `otp_codes` schema kalau perlu lebih ketat/longgar.
- SMTP provider belum ditentukan final (Resend SMTP vs Gmail App Password) — dua-duanya gratis & kompatibel dengan Nodemailer, tinggal pilih saat setup env.
- Cap ukuran upload 15MB adalah asumsi awal, sesuaikan dengan limit aktual tiap provider (limit free-tier provider pihak ketiga bisa berubah — cek langsung di dokumentasi masing-masing sebelum production).
- Blog dianggap fitur sekunder (ringan) karena tidak eksplisit dibahas ulang saat konfirmasi fitur — tetap disertakan karena bagian dari struktur folder awal.
