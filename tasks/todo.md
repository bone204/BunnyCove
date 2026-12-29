# Bunny Cove - Task Tracking & Implementation Checklist

## Project Status: In Progress (Phase 2: Authentication, Swagger & PostgreSQL)

### Phase 0: Project Setup & Specification

- [x] Create workspace directories (`mobile` and `server`)
- [x] Establish Master Project Rules ([AGENTS.md](../AGENTS.md))
- [x] Establish Master Project Specification & Database Architecture ([general.md](../general.md))
- [x] Integrate Master Rules ([AGENTS.md](../AGENTS.md)) and Specifications ([general.md](../general.md)) into agent context
- [x] Initialize tracking system (`tasks/lessons.md`, `tasks/todo.md`)

---

### Phase 1: Server Foundation & Real-Time Room Gateway (NestJS)

- [x] 1.1 Scaffold NestJS project in `server/` with clean TypeScript setup
- [x] 1.2 Install and configure WebSockets & validation packages
- [x] 1.3 Implement Common Architecture Layer (`response-codes.ts`, `transform.interceptor.ts`, `all-exceptions.filter.ts`)
- [x] 1.4 Implement Real-Time Room Module with generic Pluggable Game Engine architecture (`IGameEngine`, `GameRegistryService`)
- [x] 1.5 Setup Prisma ORM 7 with PostgreSQL schema (`User`, `MatchHistory`, `UserStats`)
- [x] 1.6 Verification & Testing: All automated WebSocket tests passed cleanly

---

### Phase 2: Authentication (JWT Access/Refresh, Login/Logout), Swagger UI & PostgreSQL Setup

- [x] 2.1 Install Dependencies:
  - `@nestjs/swagger`
  - `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`, `@types/bcrypt`, `cookie-parser`, `@types/cookie-parser`, `@prisma/adapter-pg`, `pg`, `@types/pg`
- [x] 2.2 PostgreSQL Setup & Prisma Service:
  - Create `docker-compose.yml` for local PostgreSQL instance (port 5432)
  - Create `src/common/prisma/prisma.service.ts` with PrismaPg adapter & in-memory fallback, plus `prisma.module.ts`
  - Update `prisma/schema.prisma` with `hashedRefreshToken` and generate client
- [x] 2.3 Setup Swagger Documentation:
  - Configure `DocumentBuilder` in `src/main.ts` at `/api/docs` with BearerAuth & custom title
- [x] 2.4 Implement Auth Module (3-Layer Clean Architecture):
  - DTOs: `register.dto.ts`, `login.dto.ts`, `refresh-token.dto.ts` with Swagger decorators (`@ApiProperty`) and `class-validator`
  - Strategy & Guards: `jwt.strategy.ts`, `jwt-auth.guard.ts`
  - `AuthService`: Password hashing via bcrypt, sign short-lived Access Token (15m) & long-lived Refresh Token (7d), token rotation, logout clearing
  - `AuthController`: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
  - Register new response codes in `src/common/constants/response-codes.ts`
- [x] 2.5 Verification & Automated Testing:
  - Compile build (`npm run build`)
  - Run verification script `test/verify-auth-flow.mjs` testing full register -> login -> profile -> refresh -> logout cycle -> All 6 steps passed!
- [x] 2.6 Media & Image Upload Architecture (Cloudinary):
  - Created `UploadModule`, `UploadService`, and `CloudinaryProvider`
  - Added `POST /upload/avatar` (with 400x400 auto-face-crop, WebP, automatic overwrite per user)
  - Added `POST /upload/chat-image` (multiplayer in-room chat ready, 1200px limit, WebP auto-compression)
  - Upgraded Prisma `MessageType` to include `IMAGE`
  - Automated integration test `test/verify-upload-flow.mjs` passed 100%
- [x] 2.7 Email Verification & Password Reset via Gmail (2-minute OTP):
  - [x] Update `prisma/schema.prisma` with `isEmailVerified` and `emailVerifiedAt`
  - [x] Add response codes in `response-codes.ts` and 120s OTP TTL in `defaults.ts`
  - [x] Install `nodemailer` and `@types/nodemailer`
  - [x] Create `EmailModule`, `EmailService` with Gmail SMTP, dev fallback, and Bunny Cove HTML templates
  - [x] Add DTOs: `verify-email.dto.ts`, `resend-verification.dto.ts`, `forgot-password.dto.ts`, `reset-password.dto.ts`
  - [x] Implement `AuthService` methods (`verifyEmail`, `resendVerification`, `forgotPassword`, `resetPassword`) with Redis TTL
  - [x] Add Swagger endpoints in `AuthController`
  - [x] Create automated persistent test suite `server/test/verify-email-flow.mjs` and plug into `verify-all.mjs`
  - [x] Run `npm run test:verify` and verify 100% pass (All 4 test suites passing)
- [x] 2.8 User Profile, Game Statistics & Match History Architecture (`UsersModule`):
  - [x] Create `UsersModule`, `UsersService`, and `UsersController`
  - [x] Implement `GET /users/me`: Personal info, aggregated summary stats (win rate, streaks, points, friends count), and recent matches
  - [x] Implement `PATCH /users/me`: Update display name and custom username (with uniqueness constraint check)
  - [x] Implement `GET /users/me/stats`: Game-by-game statistics and ELO rank breakdown
  - [x] Implement `GET /users/me/matches`: Paginated match history with opponent details
  - [x] Implement `GET /users/:identifier`: Safe public profile lookup without leaking email/credentials
  - [x] Create automated persistent test suite `server/test/verify-profile-flow.mjs` (All 9 steps passed 100%)
  - [x] Register in `server/test/verify-all.mjs` (All 5 test suites passing cleanly)

---

### Phase 3: Realtime In-Room Chat & Bunny Stickers (NestJS Server & Database)

- [x] 3.1 Sticker Catalog & Constant Definitions:
  - Create `server/src/common/constants/stickers.constant.ts` defining Bunny sticker pack & quick reactions
  - Register new response codes in `response-codes.ts`
  - Synchronize response codes with mobile constants and arb localization
- [x] 3.2 Database Schema & Chat Persistence:
  - Update `ChatMessage` model in `server/prisma/schema.prisma` with `roomCode`, `senderName`, and optional `senderId`
  - Re-generate Prisma Client (`npx prisma generate`)
- [x] 3.3 Chat Module Implementation (3-Layer Clean Architecture):
  - DTOs: `send-chat-message.dto.ts`, `send-sticker.dto.ts`, `chat-history-query.dto.ts`
  - `ChatService`: Save message, fetch room/match history with pagination, validate stickers, in-memory fallback
  - `ChatController`: `GET /chat/stickers`, `GET /chat/rooms/:roomCode/messages`, `GET /chat/matches/:matchId/messages`
  - `ChatGateway`: Socket.IO handler for `chat:send_message` with broadcast to room `chat:new_message`
  - `ChatModule`: Register controller, service, gateway, Prisma & Room dependencies
- [x] 3.5 Message Edit & Recall/Delete Architecture:
  - Add isEdited, editedAt, isDeleted, deletedAt to ChatMessage in schema.prisma
  - Implement edit and recall (delete) in ChatService, ChatController, and ChatGateway
  - Synchronize response codes for edit/delete
  - Extend verify-chat-flow.mjs with real-time edit and recall scenarios
- [x] 3.4 Verification & Automated Testing:
  - Create `server/test/verify-chat-flow.mjs` (Stickers catalog -> Realtime room chat -> Bunny stickers -> History persistence)
  - Register test suite in `server/test/verify-all.mjs`
  - Run `npm run test:verify` and verify 100% pass across all 7 test suites
  - Run `npm run lint` and `npm run build` for zero-error clean validation

---

### Upcoming Phases

- [ ] Phase 4: Implement Caro (Gomoku) 15x15 Game Engine on Server
- [ ] Phase 5: Implement Bingo 5x5 Game Engine on Server
### Phase 6: Initialize Flutter Client in `mobile/` with Clean Architecture (matching `tour_guide_client`)
- [x] 6.1 Configure Project Manifest & Localization:
  - Create `mobile/l10n.yaml` (arb-dir: `lib/core/config/lang/arb`)
  - Create `mobile/pubspec.yaml` aligned with `tour_guide_client` dependencies
  - Create `mobile/.env` & `mobile/.env.example`
- [x] 6.2 Setup Core Layer (`mobile/lib/core/`):
  - `config/lang/`: `l10n.dart` + `arb/app_en.arb`, `app_vi.arb`, `app_localizations.dart`, `app_localizations_en.dart`, `app_localizations_vi.dart`
  - `config/routes/`: `routes.dart` (`AppRouter.generateRoute`) with `_buildSlideRoute`
  - `config/theme/`: `color.dart` (Pastel palette), `theme.dart`, `typography.dart`
  - `error/`: `failures.dart` (`Failure`, `ServerFailure`, `CacheFailure`, `NetworkFailure`)
  - `network/`: `dio_client.dart` with token interceptor and connection error handling
  - `usecases/`: `usecase.dart` and `no_params.dart`
  - `utils/`: `navigation_utils.dart`
- [x] 6.3 Setup Common Layer (`mobile/lib/common/`):
  - `constants/`: `app_route.constant.dart`, `app_urls.constant.dart`, `app_colors.dart`, `app_default_image.constant.dart`, `response_codes.constant.dart`, `storage_keys.constant.dart`
  - `bloc/`:
    - `lang/`: `locale_cubit.dart` and `locale_state.dart`
    - `auth/`: `auth_state_cubit.dart` and `auth_state.dart`
  - `widgets/`:
    - `dialog/custom_dialog.dart`
    - `snackbar/custom_snackbar.dart`
    - `button/custom_button.dart`
- [x] 6.4 Setup Dependency Injection & Shared Exports:
  - `lib/service_locator.dart`: GetIt setup with SharedPreferences, DioClient, Cubits, Repositories, and UseCases
  - `lib/common_libs.dart`: Consolidated exports
- [x] 6.5 Setup Feature-based Clean Architecture Base (`lib/features/`):
  - `splash/`: `presentation/pages/splash_screen.page.dart` with animated logo and auth-check navigation
  - `auth/`:
    - `data/`: `data_sources/remote/auth_api_service.dart`, `data_sources/local/auth_local_service.dart`, `models/user_model.dart`, `repository/auth_repository_impl.dart`
    - `domain/`: `repository/auth_repository.dart`, `usecases/is_logged_in.dart`, `usecases/sign_in.dart`, `usecases/sign_up.dart`
    - `presentation/`: `bloc/auth_cubit.dart`, `bloc/auth_state.dart`, `pages/sign_in.page.dart`
- [x] 6.6 Setup App Entrypoint (`lib/main.dart`):
  - `runZonedGuarded`, `dotenv`, `setUpServiceLocator`, `ScreenUtilInit`, `MultiBlocProvider`, `MaterialApp` with `AppLocalizations.delegate`
- [x] 6.7 Standardize Response Code Synchronization & Error Localization:
  - [x] Update Project Rules in `AGENTS.md` and `tasks/lessons.md`
  - [x] Sync `ResponseCodesConstant` in `mobile/lib/common/constants/response_codes.constant.dart` 1:1 with BE `ResponseCodes`
  - [x] Add localized error messages into `mobile/lib/core/config/lang/arb/app_en.arb` and `app_vi.arb`
  - [x] Create `ErrorLocalizationExtension` helper in `mobile/lib/core/utils/error_localizer.dart` and export in `common_libs.dart`
  - [x] Update `DioException` handling in `AuthApiService` to map network timeouts to `ResponseCodesConstant.networkError`
  - [x] Update `SignInPage` to display localized errors via `context.getLocalizedError(...)`
  - [x] Run `flutter gen-l10n` and analyze project for verification
- [x] 6.8 Enforce Centralized Typography & Zero Inline TextStyle:
  - [x] Enhance `AppTypography` in `mobile/lib/core/config/theme/typography.dart` with complete Material 3 TextTheme & static accessors
  - [x] Refactor `AppTheme` in `mobile/lib/core/config/theme/theme.dart` to use `AppTypography`
  - [x] Refactor `CustomButton`, `CustomDialog`, and `CustomSnackBar` to use `common_libs.dart` and `Theme.of(context).textTheme`
  - [x] Refactor `SignInPage` and `SplashScreenPage` to use centralized typography instead of inline `TextStyle(...)`
  - [x] Update Typography enforcement in `AGENTS.md`, and `tasks/lessons.md`
  - [x] Verify clean compilation with `flutter analyze`
- [x] 6.9 Enforce Zero Hardcoded Text & Mandatory Localization (l10n):
  - [x] Add all missing UI keys into `app_en.arb` and `app_vi.arb` (sign-in description, validators, welcome message, hints, button labels)
  - [x] Run `flutter gen-l10n` to regenerate localized accessors
  - [x] Add `context.l10n` extension in `mobile/lib/core/config/lang/l10n.dart` and export in `common_libs.dart`
  - [x] Replace all hardcoded strings in `SignInPage`, `SplashScreenPage`, `CustomDialog`, `AppRouter` with `context.l10n`
  - [x] Update `AGENTS.md`, and `tasks/lessons.md` with strict Zero Hardcoded Text rules
  - [x] Verify clean compilation with `flutter analyze`
- [x] 6.10 Codebase Compliance Audit & Quality Enforcement (`/recheck` Skill):
  - [x] Perform exhaustive backend audit in `server/src/`: eliminate plain-string exceptions, enforce `{ code, message }` structured envelope in all controllers/services, fix fallback code in `AllExceptionsFilter`
  - [x] Clean 100% deep relative imports (`../../../../core/`) in `mobile/lib/` to clean package imports (`package:bunny_cove_app/...`), export `Failure`, `UseCase`, `NoParams` via `common_libs.dart`
  - [x] Fix runtime bug in `mobile/lib/main.dart` (registered `AppLocalizations.delegate` and `supportedLocales`)
  - [x] Create comprehensive `/recheck` skill in `.agents/skills/recheck/SKILL.md` with step-by-step verification runbook
  - [x] Verify 100% passing across all gates: `flutter analyze` (0 issues), `npm run lint` (0 warnings/errors), `npm run build`, and `npm run test:verify` (6/6 test suites passed)

---


### Phase 4: Implement Caro (Gomoku) 15x15 Game Engine on Server
- [x] 4.1 Build pluggable `CaroGameEngine` (`server/src/modules/games/engines/caro.engine.ts`) implementing `IGameEngine`:
  - [ ] 15x15 board initialization, Seat 0 (`X` Carrot) vs Seat 1 (`O` Berry Bow), 30s turn timer metadata, move history & latest move tracking
  - [ ] `PLACE_STONE` action validation (`NOT_YOUR_TURN`, `INVALID_MOVE`), 4-axis 5-in-a-row win detection returning exact `winningLine` coordinates, 225-move draw detection, and `SURRENDER` action
  - [ ] Register `CaroGameEngine` automatically inside `GamesModule` (`OnModuleInit`)
- [x] 4.2 Harden `RoomService` & `RoomGateway` for seamless SPA navigation:
  - [ ] Make `RoomService.joinRoom` idempotent when the active socket is already inside the target room (preserve host status and active `gameState`)
  - [ ] Include serialized `gameState` inside `RoomService.serializeRoom` and add `room:sync` WebSocket handler
- [x] 4.3 Add persistent verification suite `server/test/verify-caro-flow.mjs` and register in `server/test/verify-all.mjs`

### Upcoming Phases
- [ ] Phase 5: Implement Bingo 5x5 Game Engine on Server
- [ ] Phase 7: Connect Flutter Mobile with Server (Room, Games, Chat, Auth)
- [ ] Phase 8: iOS Specific Polish (Haptics, Audio, Slide Transitions)
### Phase 9: Initialize Next.js/React Web Client in `web/` (3-Layer Clean Architecture)

- [x] 9.1 Project Scaffolding & Core Configurations:
  - [x] Initialize Next.js 14+ project in `web/` (TypeScript, App Router, ESLint, Tailwind CSS)
  - [x] Configure environment files (`.env.example`, `.env.local` with API & Socket URLs)
  - [x] Install essential packages: `@reduxjs/toolkit`, `react-redux`, `react-hook-form`, `@hookform/resolvers`, `zod`, `socket.io-client`, `lucide-react`, `next-themes`, `clsx`, `tailwind-merge`
  - [x] Configure Tailwind CSS & "Honey Oak & Sweet Cream" Design Tokens in `globals.css` (CSS variables for Light & Dark mode)
  - [x] Integrate Merriweather serif font via `next/font/google` (`var(--font-merriweather)`)
  - [x] Enforce global utilities (`cursor-pointer`, `select-none`, `container mx-auto px-4`)
- [x] 9.2 3-Layer Clean Architecture & Infrastructure Setup:
  - [x] Domain Layer (`src/domain/`): `entities/` (`user.entity.ts`, `auth.entity.ts`, `room.entity.ts`, `chat.entity.ts`), `repositories/` (`auth.repository.ts`, `room.repository.ts`), `usecases/` (`login.usecase.ts`, `register.usecase.ts`, `get-me.usecase.ts`)
  - [x] Application Layer (`src/application/`): `dto/` (`auth.dto.ts`), `mappers/` (`user.mapper.ts`)
  - [x] Infrastructure Layer (`src/infrastructure/`):
    - [x] `constants/`: Sync `response-codes.ts` 1:1 with backend and mobile, `app-urls.ts`, `defaults.ts`
    - [x] `http/`: Base `HttpClient` wrapper with Bearer token injection, auto-refresh on 401, error envelopes
    - [x] `rtk/`: Redux Toolkit store (`store.ts`), `authSlice.ts`, `baseApi.ts` with tags, `authApi.ts` endpoints
    - [x] `socket/`: Singleton `SocketClient` (`socket-client.ts`) connected to NestJS Gateways
    - [x] `repositories/`: `RtkAuthRepository` implementing domain `AuthRepository` interface
    - [x] `locales/`: i18n dictionaries (`en.json`, `vi.json`), `useI18n` hook, and `useLocalizedError` hook
- [x] 9.3 Cross-Platform Shared UI Components (1:1 Parity with Mobile):
  - [x] `Button`: 16px radius (`rounded-2xl`), 52px height, 4 variants (Primary, Secondary, Ghost, Danger), loading spinner, active scale
  - [x] `Input`: 14px radius (`rounded-[14px]`), 50px height, 1px idle -> 2px focus border, prefix/suffix icons, password eye toggle, React Hook Form support
  - [x] `Card`: 20px radius (`rounded-[20px]`), 1px wood border, soft warm shadow, interactive hover states
  - [x] `Badge`: 999px capsule (`rounded-full`), px-3 py-1, variants (`roomCode`, `ready`, `rank`, `neutral`, `error`)
  - [x] `Toast`: 16px floating pill (`rounded-2xl`), status types (`success`, `error`, `warning`, `info`), `ToastProvider` & `useToast()`
  - [x] `Dialog`: 24px radius (`rounded-[24px]`), backdrop blur, status icon header, action buttons, support custom form children
  - [x] `Avatar`: Squircle/circle image with fallback initials, Host crown indicator, online dot
  - [x] `ThemeToggle`: Light/Dark toggle button on header
- [/] 9.4 Thin App Router & Presentation Pages:
  - [x] Root Layout (`src/app/layout.tsx`): Wrap `ThemeProvider`, `ReduxProvider`, `ToastProvider`, Merriweather font
  - [x] Header & Navigation (`src/presentation/components/layout/Header.tsx`): Logo, ThemeToggle, Language switcher, user avatar & dropdown, unverified email banner
  - [x] Complete Auth Suite (Strict Zero-Anonymous Play):
    - [x] Login (`(auth)/login/page.tsx` -> `LoginPage.tsx`): Zod validation, auto-redirect if logged in, returnUrl support
    - [x] Register (`(auth)/register/page.tsx` -> `RegisterPage.tsx`): Full input validation, immediate redirect to `/verify-email`
    - [x] Email Verification (`(auth)/verify-email/page.tsx` -> `VerifyEmailPage.tsx`): 6-digit OTP, 120s countdown timer, resend button
    - [x] Forgot/Reset Password (`(auth)/forgot-password/page.tsx` -> `ForgotPasswordPage.tsx`): 2-step OTP password reset
    - [x] Auth Route Protection Hook (`useAuthGuard.ts`): Guard protected routes and handle auto-redirects
  - [x] Home Page (`src/presentation/pages/HomePage.tsx`): Upgraded with Header, shared components, interactive room dialog, toasts, strict login prompt for room actions
    - [x] Bespoke "Floating Game Isles in Cloud Sea" Visual World: 3-layer rolling cloud waves, drifting clouds with warm sunrays, starlit dark mode
    - [x] Light Theme Harmony ("Honey Oak & Sweet Cream"): Eradicated mint hospital tint, established radiant honey carrot primary (`#FF8D1E`), warm oat cream (`#F8F5EE`), oak borders (`#E8DCCB`), and morning sunrise gradients
    - [x] Clean Island Cards & Capsule Pebble Buttons: Centered golden-ratio pills, removed clumsy bottom cloud SVGs, tactile micro-shadows
  - [ ] Lobby Page (`src/app/lobby/page.tsx` -> `LobbyPage.tsx`): Player card, Create room, Join room, Games carousel
  - [x] Caro 15x15 Arena & Realtime Room Chat (`src/app/caro/page.tsx` & `src/app/room/[code]/page.tsx` -> `CaroRoomPage.tsx`):
    - [ ] Clean Architecture layers: `caro.entity.ts`, `chatApi.ts` (stickers catalog & room message history), Web Audio tactile synth (`caroSound.ts`), heuristic Bunny Bot (`caroBot.ts`), full `vi.json` & `en.json` localization
    - [ ] Playful X/O Micro-Interactions (`CaroPiece.tsx`, `CaroBoard.tsx`, `PlayerMatchBar.tsx`): Chubby Carrot `X` & Berry Bow `O` vector pieces, `motion/react` spring squash-and-stretch stamp drop, 6-particle sparkle/heart radial burst, expanding ripple ring, breathing hover preview, pulsing latest-move aura, 30s turn progress bar, and 5-in-a-row golden laser + synchronized victory hop
    - [ ] Live In-Room Chat & Chibi Bunny Stickers (`BunnyStickerArt.tsx`, `RoomChatPanel.tsx`): 8 bespoke animated vector Chibi Bunny stickers (zero broken image fallbacks), 5 quick reaction capsule pills, real-time Socket.IO messaging (`chat:send_message`, `chat:send_sticker`, `chat:edit_message`, `chat:delete_message`), floating sticker speech bubbles over player avatars, and mobile unread badge drawer
    - [ ] Fix `HomePage.tsx` room code input length (`BUNNY-842` format up to 12 chars) and wire Create Room / Join Room / Carrot Isle / Chat Isle directly into authenticated live Caro & Chat rooms
- [/] 9.5 Verification & Responsive Optimization:
  - [ ] Responsive layout verification across Mobile (<640px), Tablet (640-1024px), Desktop (>1024px)
  - [x] Zero Hardcoded Text: 100% UI strings, toasts, and validation errors declared in `vi.json` & `en.json` via `useI18n()`
  - [x] 9.5.1 Global Design Token Synchronization & Natural Cozy Surface Redesign (Zero Hardcoded Hexes):
    - [x] Centralize 100% of Light & Dark RGB/CSS color tokens, elevation shadows, and button states in `web/src/app/globals.css` & `web/tailwind.config.ts`
    - [x] Replace neon wireframe `border-2` dark mode with warm elevated surfaces, `1px` hairline borders, and recessed game-isle wells
    - [x] Refactor all Web common components, Header, Background, HomePage, and Auth pages to eliminate 100% of hardcoded `#hex` color literals
    - [x] Verify with zero-hex regex audit (0 matches), `tsc --noEmit` (0 errors), `eslint src` (0 errors), and live reload on `http://localhost:3001`
  - [x] 9.5.2 RotatingText Kinetic Footer (`Footer.tsx` + `RotatingText.tsx` inspired by `qkit_website_v6` `dev` branch):
    - [x] Implement reusable `web/src/presentation/components/common/RotatingText.tsx` with grapheme-safe Vietnamese splitting (`Intl.Segmenter`), smooth auto-width spring morphing, staggered letter flip, and `prefers-reduced-motion` support
    - [x] Add rotating spring keyframes in `web/src/app/globals.css` and localized rotating word list in `web/src/infrastructure/locales/vi.json` & `en.json`
    - [x] Implement `web/src/presentation/components/layout/Footer.tsx` with massive `BUNNY` + color-cycling `<RotatingText />` pill, sliding-dot hover navigation, quick actions, and ecosystem badges (0 hardcoded `#hex`)
    - [x] Integrate `<Footer />` into `HomePage.tsx` and verify zero `#hex`, `tsc --noEmit`, `eslint src`, and live compilation on `http://localhost:3001`
  - [x] Run `npm run lint` and `npm run build` for zero-error clean validation (9/9 routes built cleanly)

---

### Phase 10: Production Dockerization & VPS Deployment (Docker Compose + Nginx + PostgreSQL/Redis)

- [x] 10.1 Production Readiness Adjustments:
  - [x] Update `server/src/modules/auth/auth.controller.ts` so HTTP-only cookie `secure` flag reads `process.env.COOKIE_SECURE === 'true'`
  - [x] Add `HealthController` (`/health`), Express `trust proxy`, and `.addServer('/api', 'Reverse Proxy (/api)')` in `server/src/main.ts` Swagger configuration
  - [x] Enable `output: 'standalone'` in `web/next.config.mjs` for lightweight Next.js production container
  - [x] Update `web/src/infrastructure/constants/app-urls.ts` and `socket-client.ts` so same-origin Nginx routing (`NEXT_PUBLIC_API_URL=/api`, dynamic `window.location.origin` resolution for Socket.IO) works seamlessly across any VPS IP, port, or domain
  - [x] Fix `RedisService` ioredis fallback when Upstash is disabled and sync `UploadController` avatar updates through `AuthService`
- [x] 10.2 Containerization (`Dockerfile` & `.dockerignore`):
  - [x] Create multi-stage `server/Dockerfile` (`node:22-bookworm-slim` with `openssl`, Prisma Client generation, automatic `prisma db push`, NestJS build, non-root runtime) and `server/.dockerignore`
  - [x] Create multi-stage `web/Dockerfile` (`node:22-bookworm-slim` standalone Next.js build) and `web/.dockerignore`
- [x] 10.3 Orchestration & Nginx Reverse Proxy:
  - [x] Create `deploy/nginx/default.conf` routing `/` -> `web:3000`, `/api/docs` -> `server:3001/api/docs`, `/api/*` -> `server:3001/*` (15MB body limit for uploads), and `/socket.io/` -> `server:3001/socket.io/` (WebSocket Upgrade headers)
  - [x] Create root `docker-compose.prod.yml` and `.env.production.example` orchestrating `postgres`, `redis`, `server`, `web`, and `nginx` with healthchecks and auto-restart (`unless-stopped`)
- [x] 10.4 Local Verification Before Deployment:
  - [x] Verify backend (`npm run lint`, `npm run build`) and web (`npm run lint`, `npm run build`) with zero warnings/errors
- [x] 10.5 VPS Provisioning & Live Deployment:
  - [x] Deploy isolated stack to `/opt/bunny-cove` (`127.0.0.1:8083`) on Ubuntu 24.04 VPS without disrupting existing projects
  - [x] Configure Edge Caddy automatic Let's Encrypt HTTPS + WSS at `https://bunnycove.42-112-26-21.sslip.io`
  - [x] Verify all 5 containers `Up (healthy)` and all live HTTPS endpoints (`/`, `/login`, `/register`, `/api/health`, `/api/docs`, `/api/chat/stickers`, `/socket.io/`) returning `200 OK`
