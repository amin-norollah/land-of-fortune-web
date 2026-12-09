# PsychoRealm (Land of Fortune) — Product Requirements Document

---

## 1. Product Overview

**PsychoRealm** (publicly branded as **"Land of Fortune"**) is a multiplayer real-time strategy game delivered as a **Telegram Web App**. Players build and manage villages, gather resources, train armies, conquer territories on a hexagonal world map, and compete against other players — all within the Telegram messenger ecosystem.

---

## 2. Purpose & Motivation

The project was developed to bring an accessible, lightweight empire-building strategy game directly into **Telegram**, eliminating the need for native app installs. By leveraging Telegram's massive user base and its Mini App platform, the game aims to:

- **Lower the barrier to entry** for casual and mid-core strategy gamers.
- **Tap into viral growth** through Telegram's social graph and a built-in referral system.
- **Integrate with the TON blockchain** for a planned Token Generation Event (TGE), connecting in-game economy (coins) to real-world value.
- **Serve a global audience** with support for 12 languages, including RTL languages (Arabic, Farsi).

---

## 3. Target Audience

- Telegram users interested in casual-to-midcore strategy games.
- Crypto/Web3-savvy users attracted by potential TON blockchain token rewards.
- Social gamers who enjoy referral-based incentive loops.

---

## 4. Core Features

### 4.1 Village Management

- Build and upgrade **12 building types**: Palace, Farm, Barracks, Granary, Sawmill, Blacksmith, Embassy, Bakery, Fortress, Prison, Walls, Mine.
- Manage **5 resource types**: Wood, Stone, Iron, Food, Coins.
- Train **8 warrior types**: Settlers, Scouts, Swordsmen, Archers, Axemen, Spearmen, Cavalry, Heavy Cavalry.
- Population and happiness tracking.

### 4.2 World Map & Territory

- Hexagonal tile-based world rendered on **HTML5 Canvas**.
- Conquer and develop territories (Forestry, Mining, Agriculture, Fishing, Outposts).
- Found new villages using Settlers.

### 4.3 Combat System

- Three attack types: **Capture**, **Destroy**, **Raid**.
- Detailed **battle reports** with attacker/defender stats, loot, casualties.
- Battle news feed for kingdom-wide events.

### 4.4 Economy & Trading

- Resource production with rate-based accumulation and storage capacity limits.
- Marketplace for buying/selling resources.
- **Treasury system** — deposit coins for protection, upgradeable vault.
- **Farming rewards** — claim coins from active villagers.

### 4.5 Social & Growth

- **Referral system**: Earn 10% of friends' hourly coins, 5% from second-degree referrals.
- Friends list with activity tracking.
- Alliance/Squad system.

### 4.6 Engagement Mechanics

- **Chance Machine** — a slot-machine-style mini-game for bonus rewards.
- **Tasks / Airdrop system** — social media tasks, referral goals, in-game tutorials, and gameplay tasks.
- **Royal Family events** — kingdom-wide bonuses and defense buffs.

---

## 5. Technology Stack

| Layer              | Technology                                             |
| ------------------ | ------------------------------------------------------ |
| **Framework**      | Angular 18.2 (standalone components, signals)          |
| **Language**       | TypeScript 5.4                                         |
| **UI Library**     | PrimeNG 17 + PrimeIcons                                |
| **Styling**        | SCSS, mobile-first responsive, RTL support             |
| **State**          | RxJS Observables + Angular Signals                     |
| **i18n**           | ngx-translate (12 languages)                           |
| **Auth**           | JWT (access + refresh tokens), @auth0/angular-jwt      |
| **Login Methods**  | Telegram WebApp, Google OAuth, Manual (email/password) |
| **Data Transfer**  | REST API (JSON) + Protocol Buffers (battles, map data) |
| **Rendering**      | HTML5 Canvas (hexagonal map)                           |
| **Telegram SDK**   | @zakarliuka/ng-telegram-webapp                         |
| **Deployment**     | Docker + Nginx                                         |
| **Linting/Format** | ESLint + Prettier                                      |

---

## 6. Architecture Highlights

- **API Layer**: Centralized `HttpService` wrapping Angular `HttpClient`. All responses use a standardized `IResponse<T>` envelope. Base URL: `https://api.example.com/api/v1.2 (placeholder; set it in `environment.prod.ts`)`.
- **Auth Interceptor**: Automatically injects Bearer tokens; handles 403 errors with a token-refresh queue to prevent concurrent refresh race conditions.
- **Caching**: In-memory service-level caching (5–30 minutes depending on data volatility).
- **Protobuf Decoding**: Battle reports, battle news, and map data use Protocol Buffers for efficient transfer and are decoded client-side.
- **Lazy Loading**: The main game shell (`/main`) is lazy-loaded after authentication.

---

## 7. Supported Languages

English, Arabic (RTL), German, Spanish, Farsi (RTL), French, Hindi, Japanese, Portuguese, Russian, Swedish, Chinese — totalling **12 locales**.

---

## 8. Pages / Screens

| Route            | Screen   | Purpose                                      |
| ---------------- | -------- | -------------------------------------------- |
| `/login`         | Login    | Telegram auto-login, Google, or manual auth  |
| `/main/overview` | Overview | Player profile, level, scores, notifications |
| `/main/mine`     | Mine     | Resource management, trading, treasury       |
| `/main/world`    | World    | Hexagonal map, territory conquest, attacks   |
| `/main/friends`  | Friends  | Referral link, friends list, earnings        |
| `/main/tasks`    | Tasks    | Airdrop quests, social tasks, tutorials      |
| `/error`         | Error    | Fallback error page                          |

---

## 9. Deployment

- Containerized via **Docker** with an **Nginx** reverse proxy.
- Production container exposes port **4210**.
- Angular production build with strict bundle budgets (1 MB warning / 4 MB error for initial load).

---

## 10. Future / Planned

- **TON Blockchain integration** for token-based economy and TGE.
- Continued expansion of game content (buildings, units, map features).
- Deeper alliance/squad social mechanics.

---

_This PRD reflects the current state of the `PR_frontend` codebase as of February 2026._
