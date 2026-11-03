<div align="center">

# ✨ flexify ai

**Picture yourself anywhere. Generated in seconds.**

Upload one photo of yourself, pick or describe a scene, and flexify ai returns a realistic lifestyle photo of you in front of landmarks, supercars, yachts and private jets. Your face stays the same and the scene around you changes.

<!-- Add your live site here, e.g. [**🌐 Live Demo**](https://your-domain.com) · -->
[**🏗️ Architecture**](#️-architecture) · [**🚀 Getting Started**](#-getting-started) · [**🐛 Report a Bug**](https://github.com/Parth2040/flexifyAI/issues)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Driver_7-47A248?logo=mongodb&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--image--1-412991?logo=openai&logoColor=white)
![Polar](https://img.shields.io/badge/Payments-Polar-0062FF)
![PostHog](https://img.shields.io/badge/Analytics-PostHog_+_GA4-F54E00?logo=posthog&logoColor=white)

</div>

---

## 📸 Before → After

| Before | After |
|:---:|:---:|
| <img src="public/before-after/paris-before.jpg" width="320" alt="Original photo" /> | <img src="public/before-after/paris-after.jpg" width="320" alt="Generated in Paris" /> |
| <img src="public/before-after/jet-before.jpg" width="320" alt="Original photo" /> | <img src="public/before-after/jet-after.jpg" width="320" alt="Generated on a private jet" /> |
| <img src="public/before-after/supercar-before.jpg" width="320" alt="Original photo" /> | <img src="public/before-after/supercar-after.jpg" width="320" alt="Generated with a supercar" /> |

---

## 📖 About

Viral "luxury lifestyle" photos usually take a lot of prompt copying, re-generating and editing, and general image models often change your face. flexify ai is built for one job: **put the real you into a premium scene while keeping your identity recognisable.**

**How it works for the user**

1. **Sign in** with Google (or email).
2. **Upload** a clear JPG or PNG photo of yourself.
3. **Pick a scene.** Choose one of the curated reference images (jets, yachts, landmarks, cars) or upload your own.
4. **Describe** what you want in a short prompt.
5. **Generate.** 10 credits are deducted, the image is generated, and you can download it.
6. **Top up** credits with a one-time Polar checkout when you run low.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🧑‍🎨 **Identity-preserving generation** | A fixed master prompt tells `gpt-image-1` to keep the face from your photo exactly (no beautification or skin smoothing) and to swap it into the reference scene with matching lighting. |
| 🖼️ **Curated scene library** | 18 reference scenes served from `public/references/`, plus the option to upload your own reference image. |
| 📐 **Aspect-ratio matching** | The output size (square, 3:2 landscape or 2:3 portrait) is picked to match your uploaded photo. |
| 🔐 **Google OAuth 2.0** | Hand-written OAuth flow with a CSRF `state` cookie. No auth library needed. |
| 🍪 **Signed session cookies** | HMAC-SHA256 tokens in an `httpOnly` cookie, valid for 7 days. |
| 🛡️ **Route protection** | `proxy.ts` (Next.js 16's replacement for middleware) redirects signed-out visitors away from `/generate` and `/account`. |
| 💳 **Credit system** | Credits are bought through Polar. Spending is atomic and never lets a balance go below zero. |
| ↩️ **Automatic refunds** | If OpenAI fails, the 10 credits are given back right away. |
| 🧾 **Transaction history** | Every purchase, spend and refund is recorded and shown on the Account page. |
| 🔒 **Locked preview** | Users without enough credits see a blurred teaser image and a link to pricing. OpenAI is not called, so it costs nothing. |
| 🔁 **Idempotent webhooks** | Polar webhooks are signature-checked and de-duplicated by order ID, so an order is never credited twice. |
| 📲 **Telegram alerts** | Optional message to a Telegram chat for every successful payment. |
| 📝 **SEO blog** | Static blog posts at `/blog` and `/blog/[slug]`. |
| 📊 **Analytics** | PostHog page views and events, plus optional Google Analytics 4. |
| 🎞️ **Animated landing page** | Hero, before/after sliders, inspiration gallery, pricing and FAQ, built with Framer Motion. |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | Framework, routing and server rendering |
| **React 19** | UI library |
| **TypeScript 5** | Type safety |
| **Tailwind CSS 4** | Styling |
| **Framer Motion 12** | Animations and transitions |
| **Zustand 5** | Small UI store (modal state) |
| **next/font** | Fraunces, Manrope and IBM Plex Mono fonts |

### Backend (Next.js Route Handlers)
| Technology | Purpose |
|---|---|
| **Next.js Route Handlers** | REST API under `app/api/*` |
| **MongoDB** (official `mongodb` driver) | Users, credit ledger, processed webhooks, waitlist |
| **Node `crypto`** | HMAC session tokens, webhook signature checks |
| **`proxy.ts`** | Edge auth guard for protected pages |

### External Services
| Service | Purpose |
|---|---|
| **OpenAI Images API** (`gpt-image-1`, `/v1/images/edits`) | Image generation from the user photo and reference image |
| **Google OAuth 2.0** | Sign-in |
| **Polar** | One-time credit purchases and webhooks |
| **Telegram Bot API** *(optional)* | Payment notifications |
| **PostHog** / **Google Analytics 4** *(optional)* | Product analytics |
| **Vercel** | Hosting |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (React 19 client components)"]
        L["Landing page"] --> LG["/login"]
        LG --> G["/generate"]
        G --> A["/account"]
        L --> P[Pricing]
    end

    subgraph Next["Next.js 16 server"]
        PX["proxy.ts<br/>auth guard"]
        AUTH["/api/auth/*"]
        GEN["/api/generate"]
        ACC["/api/account<br/>/api/account/history"]
        CHK["/api/payments/checkout"]
        WH["/api/payments/webhook"]
        WL["/api/waitlist"]
    end

    DB[(MongoDB<br/>users · credit_transactions<br/>processed_events · waitlist)]

    G -.-> PX
    A -.-> PX
    LG --> AUTH
    G --> GEN
    A --> ACC
    P --> CHK

    AUTH <--> GOOGLE[Google OAuth]
    GEN --> OPENAI[OpenAI gpt-image-1]
    CHK --> POLAR[Polar checkout]
    POLAR -- signed webhook --> WH
    WH --> TG[Telegram bot]

    AUTH --> DB
    GEN --> DB
    ACC --> DB
    WH --> DB
    WL --> DB
```

### 🎨 Image generation flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as /generate page
    participant API as /api/generate
    participant DB as MongoDB
    participant AI as OpenAI gpt-image-1

    U->>C: Upload photo + choose scene + prompt
    C->>API: multipart/form-data (image, referenceImages, prompt, width, height)
    API->>API: Verify session cookie
    API->>DB: Atomically spend 10 credits (only if balance ≥ 10)
    alt Not enough credits
        API-->>C: 402 insufficientCredits
        C-->>U: Blurred locked preview + link to pricing
    else Credits spent
        API->>AI: images/edits (master prompt + user prompt, size matched to photo)
        alt Success
            AI-->>API: base64 image
            API-->>C: { image, tokens }
            C-->>U: Show and download result
        else OpenAI error
            API->>DB: Refund 10 credits
            API-->>C: 502 with error message
        end
    end
```

### 💳 Payment flow

```mermaid
sequenceDiagram
    participant U as User
    participant CK as /api/payments/checkout
    participant PL as Polar
    participant WH as /api/payments/webhook
    participant DB as MongoDB
    participant TG as Telegram

    U->>CK: POST { planId }
    CK->>PL: Create checkout (metadata: userId, planId)
    PL-->>U: Redirect to hosted checkout
    U->>PL: Pay
    PL->>WH: order.paid / order.created (signed)
    WH->>WH: Verify Standard Webhooks signature
    WH->>DB: Mark order:{id} processed (skip if duplicate)
    WH->>DB: Add plan credits and record transaction
    WH->>TG: "New payment" notification
    PL-->>U: Redirect to /payment/success
```

### 🧠 Design notes

- **Credits are spent before generation and refunded on failure.** The spend is a single `findOneAndUpdate({ _id, tokens: { $gte: 10 } }, { $inc: { tokens: -10 } })`, so two requests at the same time can't overspend a balance.
- **The master prompt is always sent first.** The user's prompt is added after it. Image 1 is the user (identity) and Image 2 is the reference (scene), and the prompt tells the model to keep Image 1's face and Image 2's setting and lighting.
- **Webhook idempotency.** Each order ID is inserted into `processed_events` with `_id: "order:<id>"`. A second insert fails on the unique key, so a repeated webhook is ignored.
- **Schema validation at three levels.** TypeScript interfaces, a MongoDB `$jsonSchema` validator on `users`, and unique indexes on `email` and `googleId`.
- **Reliable MongoDB Atlas connections.** `lib/db.ts` resolves `mongodb+srv://` SRV/TXT records itself using public DNS (1.1.1.1 / 8.8.8.8). This avoids the `querySrv ECONNREFUSED` error some ISPs and VPNs cause in the Next.js dev server.
- **Auth with no extra libraries.** Session tokens are `base64url(payload).base64url(HMAC-SHA256)` and are checked with `crypto.timingSafeEqual`. `lib/auth.ts` doesn't import `next/headers`, so `proxy.ts` can use it.

---

## 💰 Pricing & Credits

Each generation costs **10 credits**.

| Plan | Price | Credits | Generations |
|---|---|---|---|
| Starter | $4 | 100 | 10 |
| **Pro** ⭐ | $10 | 500 | 50 |
| Elite | $80 | 6,000 | 600 |

Plans are Polar **one-time products**. Their IDs come from environment variables, so the same code runs against Polar's sandbox and production.

---

## 🗄️ Data Model

**`users`**
```ts
{
  _id: ObjectId,
  provider: "google" | "email",
  googleId?: string,          // unique, sparse
  email: string,              // unique, lowercased
  name: string,
  image?: string | null,      // Google avatar
  tokens: number,             // credit balance
  createdAt: Date,
  lastLoginAt: Date
}
```

**`credit_transactions`** (index: `{ userId: 1, createdAt: -1 }`)
```ts
{
  userId: ObjectId,
  type: "purchase" | "spend",
  amount: number,             // always positive
  balanceAfter: number,
  reason: string,             // "plan:pro", "image_generation", "refund"
  createdAt: Date
}
```

**`processed_events`**: `{ _id: "order:<polarOrderId>", at: Date }`

**`waitlist`**: `{ name, email, createdAt }`

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/auth/google` | — | Starts Google OAuth (sets a CSRF `state` cookie) |
| `GET` | `/api/auth/google/callback` | — | Exchanges the code, saves the user, sets the session and redirects to `/generate` |
| `POST` | `/api/auth/login` | — | Email sign-in: `{ email }` |
| `POST` | `/api/auth/logout` | — | Clears the session cookie |
| `GET` | `/api/auth/me` | — | Returns the current user or `null` |
| `GET` | `/api/account` | 🔒 Session | User profile and live credit balance |
| `GET` | `/api/account/history` | 🔒 Session | Last 50 credit transactions, newest first |
| `POST` | `/api/generate` | 🔒 Session | `multipart/form-data`: `image`, `prompt`, optional `referenceImages`, `width`, `height`. Returns `{ image, unlocked, tokens }` |
| `POST` | `/api/payments/checkout` | 🔒 Session | `{ planId: "starter" \| "pro" \| "elite" }` returns `{ checkoutUrl }` |
| `POST` | `/api/payments/webhook` | Polar signature | Credits the buyer on `order.paid` / `order.created` |
| `POST` | `/api/waitlist` | — | `{ name, email }` adds an entry to the waitlist |

**Status codes from `/api/generate`:** `401` not signed in · `400` missing photo or prompt · `402` not enough credits · `502` generation failed (credits refunded) · `503` `OPENAI_API_KEY` not set.

---

## 🗺️ Pages

| Route | Description |
|---|---|
| `/` | Landing page: hero, before/after showcase, inspiration gallery, pricing, FAQ |
| `/login` | Google and email sign-in |
| `/generate` | 🔒 Upload, scene picker, prompt, generate, download |
| `/account` | 🔒 Credit balance and transaction history |
| `/blog`, `/blog/[slug]` | SEO blog posts |
| `/payment/success`, `/payment/cancel` | Polar checkout return pages |

---

## 📂 Project Structure

```text
flexifyAI/
├── app/
│   ├── layout.tsx                  # Fonts, SEO metadata, PostHog + GA providers
│   ├── page.tsx                    # Landing page
│   ├── providers.tsx               # PostHog client + page-view tracking
│   ├── globals.css
│   ├── login/page.tsx
│   ├── generate/page.tsx           # Main generator UI
│   ├── account/page.tsx            # Balance + history
│   ├── blog/page.tsx
│   ├── blog/[slug]/page.tsx
│   ├── payment/success/page.tsx
│   ├── payment/cancel/page.tsx
│   └── api/
│       ├── auth/{google,google/callback,login,logout,me}/route.ts
│       ├── account/route.ts
│       ├── account/history/route.ts
│       ├── generate/route.ts       # OpenAI image generation + credits
│       ├── payments/checkout/route.ts
│       ├── payments/webhook/route.ts
│       └── waitlist/route.ts
├── components/                     # Navbar, Hero, BeforeAfter*, InspirationGallery,
│                                   # Pricing, FAQ, Footer, Analytics, PrebookModal, ...
├── hooks/
│   ├── useSession.ts               # Client auth state via /api/auth/me
│   └── useGetStarted.ts
├── lib/
│   ├── auth.ts                     # HMAC session tokens (works in proxy.ts)
│   ├── session.ts                  # Cookie helpers for route handlers
│   ├── db.ts                       # MongoDB client + SRV resolution
│   ├── models/user.ts              # Users, credits, ledger, webhook idempotency
│   ├── polar.ts                    # Plans, checkout, webhook signature
│   ├── telegram.ts                 # Payment notifications
│   ├── blog.ts                     # Blog content
│   ├── references.ts               # AUTO-GENERATED list of scene images
│   └── url.ts                      # App origin helper
├── store/authStore.ts              # Zustand UI store
├── scripts/
│   ├── gen-references.mjs          # ref_img/ → public/references/ + lib/references.ts
│   └── db-check.mjs                # MongoDB connectivity check
├── ref_img/                        # Source scene images (drop new ones here)
├── public/
│   ├── references/                 # Served scene library (generated)
│   ├── before-after/               # Landing page showcase
│   ├── inspirations/               # Gallery images
│   ├── blog/                       # Blog images
│   └── locked-preview.jpg          # Blurred teaser for users without credits
├── proxy.ts                        # Protects /generate and /account
├── next.config.ts
├── .env.example
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) **20.9+** (required by Next.js 16)
- A MongoDB database ([MongoDB Atlas](https://www.mongodb.com/atlas) free tier works, or a local `mongod`)
- An [OpenAI API key](https://platform.openai.com/api-keys) with access to `gpt-image-1`
- A Google Cloud OAuth client (for Google sign-in)
- A [Polar](https://polar.sh) account (for payments)

### 1. Clone and install
```bash
git clone https://github.com/Parth2040/flexifyAI.git
cd flexifyAI
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string. Falls back to `mongodb://127.0.0.1:27017/flexify-ai` |
| `AUTH_SECRET` | ✅ | Signs session cookies. Generate with `openssl rand -base64 32` |
| `OPENAI_API_KEY` | ✅ | Used for image generation |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | ✅ | Google OAuth "Web application" client |
| `NEXT_PUBLIC_APP_URL` | ✅ | Public base URL (`http://localhost:3000` locally). Used for OAuth and payment redirects |
| `POLAR_ACCESS_TOKEN` | For payments | Polar organization access token |
| `POLAR_WEBHOOK_SECRET` | For payments | Polar webhook signing secret |
| `POLAR_ENVIRONMENT` | For payments | `sandbox` or `production` |
| `POLAR_PRODUCT_STARTER` / `_PRO` / `_ELITE` | For payments | Polar one-time product IDs |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Optional | Payment notifications |
| `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST` | Optional | PostHog analytics |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 |

### 3. Set up Google sign-in
In **Google Cloud Console → APIs & Services → Credentials**, create an **OAuth 2.0 Client ID** (type: Web application) and add this authorised redirect URI:
```text
http://localhost:3000/api/auth/google/callback
```
Add your production URL's `/api/auth/google/callback` as well when you deploy.

### 4. Set up Polar payments
1. Create three **one-time** products (Starter, Pro, Elite) and copy their IDs into `POLAR_PRODUCT_*`.
2. Add a webhook pointing to `https://<your-domain>/api/payments/webhook` and subscribe to `order.paid` (and/or `order.created`).
3. Keep `POLAR_ENVIRONMENT=sandbox` while testing.

> To test webhooks locally, expose port 3000 with a tunnel such as `ngrok` and use that URL in Polar.

### 5. Check the database connection (optional)
```bash
npm run db:check
```

### 6. Start the dev server
```bash
npm run dev
```
Open **http://localhost:3000**.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server (webpack) at `localhost:3000` |
| `npm run build` | Production build. Runs `gen:references` first through `prebuild` |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:check` | Connect to MongoDB, write and read a test user, then clean up |
| `npm run gen:references` | Copy `ref_img/` into `public/references/` and regenerate `lib/references.ts` |

### Adding new scenes
Drop JPG, PNG, WEBP or JFIF images into `ref_img/` and run:
```bash
npm run gen:references
```
The images are renamed to `ref-1…ref-N` and placed in a fixed shuffled order so similar scenes aren't shown next to each other. The scene picker on `/generate` updates automatically.

---

## ☁️ Deployment (Vercel)

1. Push the repo to GitHub and import it on [vercel.com](https://vercel.com/). The **Next.js** preset is detected automatically.
2. Add every variable from `.env.local` in **Project → Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_APP_URL` to your production domain (with `https://`).
4. Add `https://<your-domain>/api/auth/google/callback` to the Google OAuth client.
5. Point the Polar webhook at `https://<your-domain>/api/payments/webhook` and set `POLAR_ENVIRONMENT=production` with production product IDs.
6. In MongoDB Atlas, allow connections from Vercel (Network Access).

---

## 🔐 Security Notes

- Session cookies are `httpOnly`, `SameSite=Lax`, and `Secure` in production.
- Google OAuth checks a random `state` value against a short-lived cookie to block CSRF.
- Polar webhooks are verified with HMAC-SHA256 ([Standard Webhooks](https://www.standardwebhooks.com/)) using a constant-time comparison.
- `/api/generate` checks the session on the server. `proxy.ts` is only an early redirect.
- ⚠️ **Always set `AUTH_SECRET` in production.** Without it the app uses an insecure development secret.
- ⚠️ **Email login is prototype-grade.** `/api/auth/login` identifies users by email only and does not verify a password. Use Google sign-in in production, or add real credential checks (password or magic link) first.

---

## 🛣️ Roadmap

- [ ] Secure email login (magic link or password)
- [ ] Save generated images to a user gallery (object storage)
- [ ] Batch generation (several scenes at once)
- [ ] Scene categories and search in the reference picker
- [ ] Privacy policy and terms pages
- [ ] Automated tests for credit spending and webhook handling

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 🙏 Acknowledgements

- [Next.js](https://nextjs.org/) and [Vercel](https://vercel.com/)
- [OpenAI](https://platform.openai.com/) for `gpt-image-1`
- [Polar](https://polar.sh/) for payments
- [MongoDB](https://www.mongodb.com/)
- [Framer Motion](https://www.framer.com/motion/)

---

## 👤 Author

**Parth Patel**

- GitHub: [@Parth2040](https://github.com/Parth2040)
- LinkedIn: [Parth Patel](https://www.linkedin.com/in/path-patel/)
- flexify ai on Instagram: [@_flexify_ai](https://www.instagram.com/_flexify_ai/)
- Contact: [flexifyai321@gmail.com](mailto:flexifyai321@gmail.com)

<div align="center">

⭐ If you like this project, give it a star on GitHub.

</div>
