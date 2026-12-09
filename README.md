<div align="center">

# Land of Fortune: web client

**The Angular client of [Land of Fortune](https://github.com/amin-norollah/land-of-fortune), a
multiplayer strategy game that runs as a Telegram Mini App.**

![Angular](https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white)
![PrimeNG](https://img.shields.io/badge/PrimeNG-17-0C4A6E)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)
![i18n](https://img.shields.io/badge/languages-12-8A2BE2)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

> **The story continues in [Kinhold](https://toyfox.app/en/apps/kinhold/).** Land of Fortune was our
> first take on a living kingdom. Kinhold is the next version of that idea and goes much further:
> instead of tapping through menus, you play a character in the world, rescue ducklings from fox
> camps and lead them home, then watch the animals build, research, marry and rule a kingdom of their
> own while you guide their Leader. It is an Android game in active development.

---

<p align="center">
  <img src="docs/screenshots/overview.png" width="200" alt="Player overview" />
  <img src="docs/screenshots/village.png" width="200" alt="Village view" />
  <img src="docs/screenshots/world-map.png" width="200" alt="Hexagonal world map" />
  <img src="docs/screenshots/palace.png" width="200" alt="Palace upgrade dialog" />
</p>

A full strategy game in a mobile web view: a canvas-rendered hex world you can pan and zoom, an
illustrated village with 12 upgradeable buildings, a live economy ticking in the header, battle
reports, a market, tasks and referrals. It opens inside Telegram in a couple of seconds and works in
any mobile browser too.

The game server lives in the main repository,
[land-of-fortune](https://github.com/amin-norollah/land-of-fortune), under `backend/`.

## Screens

| Route | Screen | What happens there |
|---|---|---|
| `/login` | Sign in | Automatic Telegram sign-in, or Google, or email and password; first-time character setup |
| `/main/overview` | Overview | Profile, ranking, scores, coin balance, farming rewards, chance machine |
| `/main/mine` | Resources | Storage, production rates, buy and sell on the market, treasury |
| `/main/world` | World | Village view, hex map, battle reports, alliances, royal family |
| `/main/friends` | Friends | Invite link and referral earnings |
| `/main/tasks` | Tasks | Main, tutorial, referral and special tasks with coin rewards |

<p align="center">
  <img src="docs/screenshots/login.png" width="180" alt="Sign in" />
  <img src="docs/screenshots/welcome.png" width="180" alt="Welcome" />
  <img src="docs/screenshots/resources.png" width="180" alt="Storage and market" />
  <img src="docs/screenshots/tasks.png" width="180" alt="Tasks" />
  <img src="docs/screenshots/friends.png" width="180" alt="Referrals" />
</p>

## What makes it tick

- **Canvas hex map.** The world is drawn on HTML5 canvas in blocks of 36 tiles. The client keeps
  fetched blocks for 30 minutes and only requests the ones it is missing; they arrive as
  **Protocol Buffers**, so a full viewport costs about 2 KB on the wire.
- **Telegram native.** Signs players in from the Mini App `initData` and turns the launch
  `start_param` into a referral code.
- **Safe token refresh.** `auth.interceptor.ts` holds requests while a single refresh call is in
  flight, so a burst of expired-token responses never turns into a stampede of refreshes.
- **Cache where it pays.** Services keep static rules and slow-changing data in memory; the full set
  of game rules arrives in one startup call.
- **12 languages, both directions.** English, Arabic, German, Spanish, Persian, French, Hindi,
  Japanese, Portuguese, Russian, Swedish and Chinese via `ngx-translate`, with right-to-left layouts.
- **Lazy game shell.** Everything under `/main` loads after sign-in, keeping the first paint light.

## Stack

| | |
|---|---|
| Framework | Angular 18 (standalone components, signals) |
| UI | PrimeNG 17, PrimeIcons, SCSS |
| State | RxJS and Angular signals |
| Auth | JWT access and refresh tokens (`@auth0/angular-jwt`) |
| Telegram | `@zakarliuka/ng-telegram-webapp` |
| Data | REST with a `{ status, data }` envelope; `protobufjs` for map and battle data |
| Storage | `@ngx-pwa/local-storage` |
| Serving | Docker multi-stage build, Nginx |

## Project layout

```
src/
├── app/
│   ├── pages/          login, main (overview, mine, world, friends, tasks), error
│   ├── components/     map and block canvas, village, battle reports, chance machine, squad, ...
│   └── shared/
│       ├── services/   one service per API area, plus canvas and map maths
│       ├── dialogs/    building, trade, map, signup, chance, reward, ...
│       └── Interceptors/auth.interceptor.ts
├── assets/
│   ├── i18n/           4 files per language: general, pages, components, info
│   ├── protobuf/       .proto files shared with the backend
│   └── version.json    the version shown on the login screen
└── environments/       API URL and Telegram bot link per build
```

## Getting started

Requirements: Node.js 20 and a running backend (see the
[backend README](https://github.com/amin-norollah/land-of-fortune/blob/master/backend/README.md)).

```bash
npm install
npm start          # http://localhost:4200, talks to http://localhost:3000/api/v1.2
```

| Script | Does |
|---|---|
| `start` | Dev server |
| `start:prod` | Dev server with the production configuration |
| `build:prod` | Production build into `dist/psycho-realm/browser` |
| `lint`, `prettier:fix` | Code style |
| `docker:build`, `docker:up`, `docker:down` | Build and run the Nginx image on port 4210 |

The API URL, Telegram link and Google client ID live in `src/environments/environment.ts`
(development) and `environment.prod.ts` (production).

### Make it yours

The original game is retired: its servers, domains, Telegram bot and social channels are gone and
every key it used has expired. Every project-specific value is now a placeholder you can replace:

| Placeholder | Where | Replace with |
|---|---|---|
| `api.example.com` | `src/environments/environment.prod.ts` | Your API domain |
| `https://t.me/your_bot/your_app` | `src/environments/*.ts` | Your Telegram bot and Mini App link |
| `YOUR_GOOGLE_CLIENT_ID` | `src/environments/*.ts` | Your Google OAuth client ID |
| `REPLACE_WITH_HASH_SIGNED_BY_YOUR_BOT` | `src/app/pages/login/login.component.ts` | Telegram `initData` signed by your bot |
| `app.example.com` | `nginx.server.conf`, `nginx_backup.conf` | Your app domain |
| `vars.SSH_PORT` and other secrets | `.github/workflows/ci.yml` | Your server's repository secrets and variables |

Playing locally with email sign-in needs none of them.

### Signing in locally

Inside Telegram the client signs players in automatically. Outside it, the behaviour depends on the
build:

- **Development build** (`npm start`): signs in with the sample Telegram users in
  `login.component.ts` (pick one with `?user=1`, `2` or `3`). Their data is a placeholder, so the
  backend rejects them until you replace it with `initData` signed by your own bot.
- **Production build**: shows the email, Google and Telegram sign-in dialog.

To play against a local backend, point `apiUrl` in `environment.prod.ts` at
`http://localhost:3000/api/v1.2`, run `npm run start:prod`, and use **Register** with any email.

## Deployment

The `Dockerfile` builds the app and serves it with Nginx (`nginx.conf`) on port 4210. The GitHub
Actions workflow in `.github/workflows/ci.yml` builds and ships it to the server over SSH on every
push to `master`; forks without the SSH secrets should disable it.

## License

[MIT](LICENSE) © Amin Norollah
