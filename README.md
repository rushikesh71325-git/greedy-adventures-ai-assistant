# Greedy Adventures AI booking assistant

A chat assistant on a copy of the Greedy Adventures homepage. It helps a
first-time skydiver choose a package and send a booking request.

Live: https://greedyadventures-ai.vercel.app
Repo: (https://github.com/rushikesh71325-git/greedy-adventures-ai-assistant.git)

## Run it

Requires Node 22+.

```
npm install
cp .env.example .env.local   # add the three values below
npm run dev
```

Env variables: `GOOGLE_GENERATIVE_AI_API_KEY`, `DATABASE_URL` (Neon Postgres).
Run `db/migrations/001_callbacks.sql` and `002_bookings.sql` once in the Neon SQL editor.
Fixed-answer tests: `npm run test:fixed`.

## Chat SDK: Vercel AI SDK 7

Open source, TypeScript, and built for Next.js (`useChat`, `streamText`,
typed tools). Tool results arrive as message parts, so I render cards
from tool output. I also looked at assistant-ui and CopilotKit. They
give more ready-made UI, but I needed a custom widget matching the
site's theme, so I wanted the thinnest layer. [ADD ANYTHING YOU
ACTUALLY COMPARED]

## Model: Gemini 3.5 Flash-Lite (free tier)

I first got a 403 ("free tier not available for this project"). A key
from a new project on a personal Google account fixed it. The provider
is isolated in `app/api/chat/route.ts`, so changing models is a
one-line edit. Free-tier content may be used by Google, so contact
details never go through the model.

## Data

Copied from greedyadventures.com on [DATE]. Every file records its
source URL.
- `data/packages.json`: 6 packages and courses
- `data/knowledge/*.md`: cancellation, weather, eligibility, payments, contact, blog summaries
- `data/knowledge/REPORT.md`: missing facts, conflicting figures, and
  passages I changed for this chat
- `data/prompt.md`: the assistant's behaviour rules

The homepage and package pages disagree on some prices (Mount Abu,
Nepal, Dubai). I kept both and the assistant quotes both with sources.
It never picks one.

## How it stays factual

1. Facts live in code and data. Tools (`showPackages`, `comparePackages`,
   `showMedia`, `proposeBooking`, `requestCallback`) validate ids
   against the data and return it. Cards render in code, so the model
   never types a price, link or image path.
2. The system prompt is `data/prompt.md` plus the data files. The
   model says "I don't have that in our listed packages" when the data
   is silent, and offers a callback form.
3. Questions about how the team will contact the visitor, and whether
   a booking is confirmed, get fixed answers from code
   (`lib/fixed-replies.ts`). The model sometimes altered the wording
   despite prompt rules. The match is a narrow allowlist, tested with
   20 cases.
4. The original site's booking flow (accounts, "My bookings", operator
   confirmation) is excluded from the prompt, because this chat does
   not do it.

## Booking

The model proposes a booking. Nothing is saved until the visitor
presses Confirm. Confirm posts straight to `/api/bookings`, which
validates with zod, rate-limits by IP, uses an idempotency key so a
double click saves once, and stores a `pending` row in Neon. The
confirmation says "Request received", never "booked". Callback requests
go to `/api/callbacks` the same way.

## Privacy

Names and phone numbers go from the form to the API only. They are
never sent to the model, and request bodies are not logged. Chats are
not stored.

## What's missing

- Booking requests are saved to this project's database. They are not sent to Greedy Adventures' real booking system.
- No admin view. Bookings and callbacks are read in the Neon console.
- Chats are not stored, so there is no conversation history.
- Rate limits are in memory, so they reset on serverless restarts. They need Redis or Upstash in production.
- Booking dates use UTC, so near midnight in India "tomorrow" can differ by a day.
- Only the homepage is copied. Other links open the original site in a new tab.
- Fixed answers match literal phrases, so unusual wording goes to the model.
- No phone, email or WhatsApp is published on the site, so the human handoff is a callback form.
- [ADD: anything you did not test, e.g. screen readers, older browsers]

## If this grew

Queue booking requests into their booking system, put the rate limiter
in Redis, move knowledge to a vector index once it outgrows the
prompt, store chats with a retention period, and add authenticated
admin access.