# Breevu — 1-on-1 RTC Web Application

**Breevu** (`Po26-Breevu`) is a 1-on-1 real-time communication (RTC) web application designed with privacy-first, canvas-masked video feeds and a swappable transport layer. This repository (`ChatApp`) contains the React (TypeScript) frontend, feature modules, and Supabase backend configuration.

## Project Overview

Rather than exposing raw camera feeds immediately upon connection, **Breevu** processes local media through an HTML5 `<canvas>` masking pipeline before transport. Mutual video reveals are governed by a deterministic dual-consent state machine.

### Core Tech Stack

* **Frontend:** React (TypeScript) + Vite
* **Media Transport:** ZEGOCLOUD (isolated behind a swappable transport adapter)
* **Backend & Signaling:** Supabase (Edge Functions, Migrations, and Realtime signaling)
* **Styling:** Custom CSS / Design tokens (Dark Navy `#0b1f3a`, Cyan `#38bdf8`, Warm Ribbon `#f97316`)

## Key Architectural Highlights

### 1. The Reveal Pipeline

1. **Capture:** Acquire local stream via `getUserMedia()`.
2. **Canvas Mask:** Apply real-time blur/masking on an offscreen `<canvas>` and capture the output via `captureStream()`.
3. **Dual Consent:** Exchange reveal intent and confirmation over **Supabase Realtime**.
4. **Swap & Send:** Seamlessly switch the outbound video track to the unmasked stream using `replaceTrack()` through the **ZEGOCLOUD** adapter.

### 2. Core Design Decisions

* **Swappable Transport Adapter:** **Breevu** wraps its media SDK behind a clean adapter interface so transport providers can be swapped without rewriting UI logic or creating vendor lock-in.
* **Decoupled Signaling:** **Supabase Realtime** handles session state, matchmaking, and reveal consent independently from the media transport plane.
* **Client-Side Visual Privacy:** Masking happens locally on the client before frames are transmitted, protecting users prior to mutual consent.

## Project Structure

```text
ChatApp/
├── .tours/                 # Guided codebase walkthroughs
├── public/                 # Static public assets
├── src/
│   ├── assets/             # Local SVGs and images (hero.png, react.svg, vite.svg)
│   ├── features/           # Feature-scoped modules
│   │   ├── auth-onboarding/
│   │   ├── call-room/
│   │   ├── matchmaking/
│   │   ├── realtime-safety/
│   │   └── supabase/
│   ├── lib/
│   │   └── supabase.ts     # Supabase client initialization
│   ├── pages/              # Top-level route/page components
│   ├── types/
│   │   ├── app.types.ts    # App-level TypeScript definitions
│   │   └── domain.types.ts # Pure business/app data types (User, CallSession)
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
│   ├── functions/          # Supabase Edge Functions
│   └── migrations/         # Database schema migrations
├── .env.example            # Environment variable template
├── .env.local              # Local secrets (do not commit)
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

> **Note:** As shared UI primitives (like `GenericButton`) are extracted, add a `src/components/ui/` folder so domain-agnostic components stay separate from `src/features/`.

## Component Design Conventions

When building reusable UI primitives:

* **Colocate Props:** Keep component props (e.g., `GenericButtonProps`) inside the component file rather than `domain.types.ts` to keep React types out of the pure data layer.
* **Extend Native Attributes:** Extend `ButtonHTMLAttributes<HTMLButtonElement>` and spread `...rest` onto the root element so `onClick`, `disabled`, `aria-*`, and `className` work natively.
* **Union Types over Booleans:** Prefer `variant?: "primary" | "secondary" | "danger"` over multiple boolean flags (`isPrimary`, `isDanger`).
* **Explicit `type`:** Default buttons to `type="button"` to prevent accidental form submissions.
* **Controlled Scaling:** When passing a numeric `size` prop to icon buttons, apply `objectFit: 'contain'` to the inner `<img>` and clear default button padding so the icon scales cleanly with the button box.

## Getting Started

### Prerequisites

* Node.js (v18+ recommended)
* npm

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure local environment variables
cp .env.example .env.local
# Fill in your Supabase and ZEGOCLOUD credentials inside .env.local

# 3. Start the development server
npm run dev

# 4. Build for production
npm run build
```

## Open Limits & Future Work

* Live `chrome://webrtc-internals` verification capture (codec layer, ICE candidate pair, RTT/jitter logging).
* Trust & safety features: content moderation, age verification, and reporting flows.
* Post-Quantum Cryptography (PQC) transport evaluation.
* Production billing optimization around ZEGOCLOUD's full-minute rounding.

## Team (`Po26-Breevu` · MIIT CSE)

* **Kyaw Nanda** — `2024-MIIT-CSE-028`
* **Kyaw Sis Thway** — `2024-MIIT-CSE-033`
* **Shwe Sin May Myint** — `2024-MIIT-CSE-036`
* **Hmue Thet Ko Ko** — `2024-MIIT-CSE-054`