# Synora 乂 Development — Website

React + TypeScript + Vite website, Vercel deploy ke liye ready.

## Pages
- `/` — Home (hero, key features, "Join the Hub" section)
- `/our-team` — Our Team (3 members with role tags)

## Naye features (latest update)
- Stats section: sirf "24/7 Support" aur "70% Free / 30% Paid" dikhta hai
- Our Team page: har member ke multiple role tags hain (pills)
- Navbar mobile bug fix — "Our Team" link ab guaranteed dikhega hamburger menu me
- Copy protection: right-click, Ctrl+S, Ctrl+U, dev tools shortcuts disabled with warning toast
- Open Graph / Twitter Card meta tags — jab link kahin bhi share karoge (Discord, WhatsApp, Telegram) to professional preview card dikhega `public/og-image.png` ke saath

## Deploy se pehle: environment variables

Deploy karne se **pehle** ye env vars zaroor set karo, warna site placeholder domain aur broken image upload ke saath live ho jayegi.

### 1. `VITE_BASE_URL`
Local ke liye: `.env.example` ko `.env.local` mein copy karo aur apna domain daalo:
```bash
cp .env.example .env.local
```
Phir `.env.local` mein:
```
VITE_BASE_URL=https://synora-dev.vercel.app
```
Vercel dashboard pe: **Project → Settings → Environment Variables** mein `VITE_BASE_URL` add karo (Production + Preview dono ke liye), apne actual domain ke saath. Ye set na karne par site build-time placeholder pe fallback karegi.

### 2. `BLOB_READ_WRITE_TOKEN` (image upload ke liye)
Admin panel mein project/partnership logo upload Vercel Blob use karta hai (`api/upload.ts`).
1. Vercel dashboard → apna project → **Storage** tab → **Create Database** → **Blob**
2. Blob store ko project se connect karo — Vercel automatically `BLOB_READ_WRITE_TOKEN` env var set kar dega
3. Redeploy karo taaki naya env var pick ho jaaye

Bina is token ke, `/api/upload` route fail hoga aur admin ko error dikhega ("Upload failed") — lekin admin URL field mein direct image link paste karke bhi kaam chala sakta hai (upload optional hai, URL field hamesha available hai).

## Local me chalane ke liye

```bash
npm install
cp .env.example .env.local   # phir VITE_BASE_URL update karo
npm run dev
```

## GitHub pe changes push karne ke liye (existing repo update)

Agar tum already GitHub web upload / github.dev se kaam kar rahe ho:
1. github.dev pe apna repo kholo
2. Updated files ko upload/replace karo (jo niche list hai)
3. Source Control tab se commit + push karo

Vercel automatically naya deployment trigger kar dega — kuch minute me live ho jayega.

## Is update me kin files me changes hain
```
src/pages/Home.tsx
src/pages/OurTeam.tsx
src/components/Navbar.tsx
src/components/Layout.tsx
src/components/CopyProtection.tsx   ← naya file
src/styles/index.css
src/styles/layout.css
src/styles/pages.css
index.html
public/og-image.png                ← naya file
```

## OG image / domain note

`index.html` me Open Graph URLs `https://skyzra.vercel.app/` pe set hain. Agar tum custom domain add karte ho Vercel pe, to `index.html` me ye 3 jagah update kar dena:
- `og:image`
- `og:url`
- `twitter:image`

## Is update me kya naya hai (image upload, hardening, activity log)

- **Image upload (Vercel Blob)** — Admin panel me project/partnership images ab drag-drop ya click se upload ho sakti hain (`api/upload.ts` route). Direct URL paste karne ka option bhi hamesha available hai. Base64/localStorage me bade images store nahi hote ab.
- **Error Boundary** — Koi bhi unexpected crash ab white-screen ki jagah ek recovery screen dikhayega ("Back to Home" button ke saath).
- **Activity Log** — Admin panel me naya "Activity" tab hai jo login/logout, create/update/delete actions track karta hai (is device ke localStorage me, max 200 entries).
- **Input validation** — Project/Partnership URLs (button, redirect, image/logo) aur admin email ab format-validate hote hain save karne se pehle.
- **Login hardening** — 5 galat attempts ke baad 5-minute lockout, aur session 1 hour idle rehne par expire ho jaata hai.
- **`/partnerships` route** — ab proper page title/description deta hai aur sitemap me hai.
- **`/admin` aur 404 pages** — `noindex` meta tag set karte hain taaki Google unhe index na kare.

## Note: SPA 404 aur Google

Ye site ek Single Page App hai — `vercel.json` ka rewrite rule sabhi routes (`/api/*` ke alawa) ko `index.html` pe bhejta hai, taaki React Router client-side routing handle kar sake. Iska side-effect: koi bhi na-mili URL bhi HTTP status **200** return karti hai (asli 404 nahi), sirf page ke andar "Page not found" content dikhta hai. Humne `noindex` meta tag add kiya hai taaki Google is page ko index na kare, lekin agar tumhe strict HTTP 404 chahiye (kisi crawler/monitoring tool ke liye), to Vercel Edge Middleware use karna padega jo pehle route check kare — abhi ye implement nahi kiya gaya hai kyunki iske liye extra infra chahiye.

## Vercel pe deploy

Tumhara project already GitHub se connected hai aur Vercel pe live hai (`skyzra.vercel.app`). Bas updated files GitHub pe push karo — Vercel khud redeploy kar dega.

Naye project ke liye:
1. GitHub repo banao, code push karo
2. [vercel.com](https://vercel.com) → "Add New Project" → repo import karo
3. Framework: Vite (auto-detect), Deploy daba do

## Structure
```
src/
  components/
    icons.tsx          → all icons (no emojis)
    Navbar.tsx
    Footer.tsx
    Layout.tsx
    CopyProtection.tsx → right-click/save/devtools block + warning
    TerminalFeed.tsx   → hero ka animated signature element
  pages/
    Home.tsx
    OurTeam.tsx
  styles/
    index.css          → design tokens + base resets + copy-warning toast
    layout.css          → navbar/footer styles
    pages.css           → hero/features/team styles
```

Design: dark graphite background, signal-green accent, Space Grotesk (display) + JetBrains Mono (code/labels). Fully responsive — desktop/tablet pehle priority, mobile bhi clean. Reduced-motion respected.

## Copy protection ke baare me

Browser-level copy protection (right-click disable, Ctrl+S block) **determined user ko nahi rok sakta** — koi bhi browser dev tools ya view-source se HTML dekh sakta hai agar wo chahe. Ye protection casual copying discourage karta hai aur ek professional/official signal deta hai, lekin ye absolute security nahi hai. Agar code ko truly protect karna ho to server-side rendering ya backend logic me sensitive parts rakhna padega.

