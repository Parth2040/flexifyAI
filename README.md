<div align="center">

# ✨ flexify ai

**Picture yourself anywhere. Generated in seconds.**

Upload one photo of yourself, pick a scene, and flexify ai creates a realistic photo of you in front of landmarks, supercars, yachts and private jets.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--image--1-412991?logo=openai&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

</div>

---

## 📸 Before → After

| Before | After |
|:---:|:---:|
| <img src="public/before-after/paris-before.jpg" width="300" alt="Original photo" /> | <img src="public/before-after/paris-after.jpg" width="300" alt="Generated in Paris" /> |
| <img src="public/before-after/jet-before.jpg" width="300" alt="Original photo" /> | <img src="public/before-after/jet-after.jpg" width="300" alt="Generated on a private jet" /> |

---

## 📖 About

flexify ai is an AI photo generator for realistic lifestyle photos. General image tools often change your face or need long, copied prompts. flexify ai is built for one job: place the real you into a premium scene while keeping your face recognisable.

**How it works**

1. **Sign in** with Google.
2. **Upload** a clear JPG or PNG photo of yourself.
3. **Pick a scene** from the built-in library (jets, yachts, landmarks, cars) or upload your own.
4. **Add a short prompt** and click **Generate**. Each image costs 10 credits.
5. **Download** the result, and buy more credits through Polar when you run low.

---

## ✨ Key Features

- 🧑‍🎨 **Keeps your face the same.** A fixed master prompt tells the model to keep your facial features and change only the scene, outfit and lighting.
- 🖼️ **Scene library.** 18 curated reference scenes, plus the option to upload your own.
- 📐 **Matching shape.** The output is square, landscape or portrait to match your uploaded photo.
- 🔐 **Google sign-in** with signed, `httpOnly` session cookies.
- 💳 **Credit system.** Credit packs are bought through Polar. Spending is atomic, and credits are refunded if generation fails.
- 🧾 **Transaction history** of every purchase and generation on the Account page.
- 🔒 **Locked preview.** Users without enough credits see a blurred preview, and the AI is not called.
- 📝 **Blog and landing page** with before/after sliders, gallery, pricing and FAQ.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Zustand |
| **Backend** | Next.js API routes (Route Handlers), Node.js `crypto` |
| **Database** | MongoDB (official `mongodb` driver) |
| **AI** | OpenAI `gpt-image-1` (Images Edit API) |
| **Auth** | Google OAuth 2.0, HMAC-signed session cookies |
| **Payments** | Polar (one-time credit packs, webhooks), Telegram alerts |
| **Analytics & Hosting** | PostHog, Google Analytics 4, Vercel |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U["User (browser)"] --> FE["Next.js frontend<br/>Landing · Login · Generate · Account"]
    FE --> API["Next.js API routes<br/>/api/auth · /api/generate<br/>/api/account · /api/payments"]
    API --> DB[("MongoDB<br/>users · credit_transactions<br/>processed_events · waitlist")]
    API --> AI["OpenAI gpt-image-1"]
    API <--> G["Google OAuth"]
    API --> P["Polar checkout"]
    P -- "signed webhook" --> API
```

### Image generation flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as /api/generate
    participant DB as MongoDB
    participant AI as OpenAI

    U->>API: Photo + scene + prompt
    API->>API: Check session cookie
    API->>DB: Deduct 10 credits (only if balance ≥ 10)
    alt Not enough credits
        API-->>U: Blurred preview + link to pricing
    else Credits deducted
        API->>AI: Generate image
        alt Success
            AI-->>API: Image
            API-->>U: Show and download result
        else Failure
            API->>DB: Refund 10 credits
            API-->>U: Error message
        end
    end
```

### How the backend works

- **Generation:** `/api/generate` deducts credits before calling OpenAI. It sends your photo (identity), the reference scene and the prompt, and refunds the credits if the call fails.
- **Payments:** `/api/payments/checkout` creates a Polar checkout. After payment, Polar calls `/api/payments/webhook`. The server checks the signature, records the order ID so it is only credited once, adds the credits and sends a Telegram alert.
- **Auth:** Google OAuth with a CSRF `state` check. The session is a signed token in an `httpOnly` cookie, valid for 7 days. `proxy.ts` sends signed-out users from `/generate` and `/account` to `/login`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/auth/google` | Start Google sign-in |
| `GET` | `/api/auth/google/callback` | Finish sign-in and create a session |
| `GET` | `/api/auth/me` | Current user |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/account` | User profile and credit balance 🔒 |
| `GET` | `/api/account/history` | Credit transaction history 🔒 |
| `POST` | `/api/generate` | Generate an image 🔒 |
| `POST` | `/api/payments/checkout` | Start a Polar checkout 🔒 |
| `POST` | `/api/payments/webhook` | Polar payment webhook |

🔒 = sign-in required

---

## 📂 Project Structure

```text
flexifyAI/
├── app/
│   ├── page.tsx              # Landing page
│   ├── login/                # Sign-in page
│   ├── generate/             # Image generator
│   ├── account/              # Credits + history
│   ├── blog/                 # Blog pages
│   ├── payment/              # Checkout success / cancel
│   └── api/                  # Backend API routes
├── components/               # UI components (Hero, Pricing, FAQ, ...)
├── hooks/                    # useSession, useGetStarted
├── lib/
│   ├── auth.ts               # Session tokens
│   ├── db.ts                 # MongoDB connection
│   ├── models/user.ts        # Users, credits, transactions
│   ├── polar.ts              # Plans, checkout, webhook check
│   └── telegram.ts           # Payment alerts
├── scripts/                  # gen-references, db-check
├── ref_img/                  # Source scene images
├── public/                   # Static images (scenes, gallery, blog)
├── proxy.ts                  # Protects /generate and /account
└── .env.example
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js 20.9+, a MongoDB database, an OpenAI API key, Google OAuth credentials, and a Polar account (for payments).

```bash
# 1. Clone and install
git clone https://github.com/Parth2040/flexifyAI.git
cd flexifyAI
npm install

# 2. Add environment variables
cp .env.example .env.local

# 3. (Optional) Test the database connection
npm run db:check

# 4. Run the dev server
npm run dev
```

Open **http://localhost:3000**.

### Environment variables

See `.env.example` for the full list.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `AUTH_SECRET` | Signs session cookies (`openssl rand -base64 32`) |
| `OPENAI_API_KEY` | Image generation |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `NEXT_PUBLIC_APP_URL` | App base URL (`http://localhost:3000` locally) |
| `POLAR_ACCESS_TOKEN` / `POLAR_WEBHOOK_SECRET` | Polar payments |
| `POLAR_PRODUCT_STARTER` / `_PRO` / `_ELITE` | Polar product IDs |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Payment alerts (optional) |
| `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Analytics (optional) |

> In Google Cloud Console, add `http://localhost:3000/api/auth/google/callback` as an authorised redirect URI.

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run db:check` | Test the MongoDB connection |
| `npm run gen:references` | Rebuild the scene library from `ref_img/` |

---

## ☁️ Deployment

The app is deployed on **Vercel**:

1. Import the GitHub repo on [vercel.com](https://vercel.com/).
2. Add the environment variables, and set `NEXT_PUBLIC_APP_URL` to your domain.
3. Add `https://<your-domain>/api/auth/google/callback` to your Google OAuth client.
4. Point the Polar webhook at `https://<your-domain>/api/payments/webhook`.

---

## 👤 Author

**Parth Patel**

- GitHub: [@Parth2040](https://github.com/Parth2040)
- LinkedIn: [Parth Patel](https://www.linkedin.com/in/path-patel/)

<div align="center">

⭐ If you like this project, give it a star on GitHub.

</div>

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
