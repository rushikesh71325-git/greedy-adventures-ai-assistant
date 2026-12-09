# Engineering Notes

## Architecture Decisions
- **Homepage & Styling**: Recreated the `greedyadventures.com` homepage in Next.js 16 App Router (`app/(site)/page.tsx`) using exact CSS variables, typography (`Inter` and `League Gothic` via `next/font/local` from `public/fonts/*.woff2`), and responsive rules extracted from the reference stylesheet (`app/globals.css`). External links to other pages route to `https://greedyadventures.com` via `components/ExternalLink.tsx` (`target="_blank" rel="noopener noreferrer"`).
- **Route Groups for Isolation**: Moved `ChatProvider`, `ChatFab`, and `ChatWidget` into `app/(site)/layout.tsx` so `/admin` routes never load chat UI and root `app/layout.tsx` stays minimal (avoiding `usePathname()` prerender issues under Next.js 16 `cacheComponents: true`).
- **Lazy Video Loading**: `MemoriesSection` and `ChatMediaCard` use `preload="none"` and omit `video.src` until the user clicks play, preventing 11 `.mp4` files (~30+ MB) from downloading on initial page load.

## AI Assistant & Grounding
- **SDK & Model**: Vercel AI SDK 7 (`ai`, `@ai-sdk/react`, `@ai-sdk/google`) with `google("gemini-3.5-flash-lite")` in `app/api/chat/route.ts`.
- **System Prompt Assembly (`lib/knowledge.ts`)**: Combines `data/prompt.md`, `data/packages.json`, `data/reels.json`, and `data/knowledge/*.md` (excluding `REPORT.md` and `original-site-booking.md`). Caches in memory only when `NODE_ENV === "production"` so development edits reload immediately.
- **Deterministic Fixed Replies (`lib/fixed-replies.ts`)**: Narrow phrase allowlist for contact-channel questions and booking-confirmation status questions, bypassing model generation via `createUIMessageStream` + `createUIMessageStreamResponse` (`scripts/test-fixed-replies.mjs` verifies 20 cases).
- **Server-Validated Tools**:
  - `showPackages`, `comparePackages`, `showMedia`, and `proposeBooking` validate all IDs on the server via `lib/packages.ts`. Unknown IDs return `{ error }` and render nothing in `ChatWidget.tsx`.
  - `stopWhen: [stepCountIs(3), hasToolCall("proposeBooking")]` stops the turn immediately after `proposeBooking` so the model does not narrate the original website's booking flow.

## Database & Persistence (Neon Postgres)
- **Migrations**:
  - `db/migrations/001_callbacks.sql`: `callbacks` table (`id`, `name`, `phone`, `note`, `source`, `created_at`).
  - `db/migrations/002_bookings.sql`: `bookings` table (`id`, `ref` unique, `idempotency_key` unique, nullable `session_id`, `package_id`, `name`, `phone`, `travel_date` DATE, `note`, `status` with `CHECK (status IN ('pending','confirmed','cancelled'))`, `created_at`).
- **Form Isolation & Security**:
  - `BookingCard` and `CallbackCard` post directly to `/api/bookings` and `/api/callbacks` (never through the model).
  - Strict Zod validation (`z.strictObject`), trimmed strings, phone regex + digit-count check, UTC date-range check (`getBookingDateRangeUtc()`), client `idempotencyKey` generated in `useEffect`/submit handler (outside render), 6-char `ref` generation without `0/O/1/I`, and per-IP in-memory rate limiting (5 requests / 10 min).
  - Request bodies and phone numbers are never logged.

## Admin Dashboard (`/admin`)
- Protected at the edge by `proxy.ts` (`clerkMiddleware` + `createRouteMatcher(["/admin(.*)"])` excluding `/admin/sign-in(.*)`) and on the server by `requireAdminUser()` in `lib/admin-auth.ts` checking `ADMIN_USER_IDS`.
- Signed-in users not in `ADMIN_USER_IDS` see a plain `"Not authorised"` view with `<SignOutButton>` and no database queries.
- `<ClerkProvider>` is scoped to `app/admin/layout.tsx` (`robots: { index: false, follow: false }`), with `/admin/sign-in/[[...sign-in]]` hiding the sign-up footer and no `/admin/sign-up` route.
- Renders newest-100 `bookings` and `callbacks` inside `<Suspense>` with server-formatted dates (`Asia/Kolkata` IST and `UTC` travel dates), plain-text cells, and status badges.

## Known Trade-offs & Verification Notes
- **Data Conflicts Found (`data/knowledge/REPORT.md`)**: Homepage/destination card prices/altitudes conflict with package pages for Mount Abu (`₹29,999` vs `₹35,400`), Nepal (`US$400`/`10,000 ft` vs `$750`/`13,000 ft`), and Dubai (`AED 2,199` vs `AED 2,749`), plus weight limits and media delivery times across `/terms` and package pages.
- **Sandbox Build Limitation**: `npm run build` failed in the restricted sandbox with `connect EPERM 127.0.0.1` from `@tailwindcss/turbopack`; `npx tsc --noEmit`, `npm run lint`, and `scripts/test-fixed-replies.mjs` all pass.
