# Greedy Adventures Assistant

## 1. Project Overview

**Greedy Adventures AI Assistant** is a Next.js application that recreates the homepage of [Greedy Adventures](https://greedyadventures.com/) and extends it with an AI-powered booking assistant and an admin dashboard.

Instead of rebuilding the entire original website, the project recreates only its homepage, including the header, footer, and selected sections. Links to other pages, such as destinations, experiences, blogs, and policies, redirect visitors to the corresponding original Greedy Adventures webpages in a new browser tab.

### Key Features

1. **Homepage Recreation**
   - Recreated the original Greedy Adventures homepage using Next.js and React.
   - Implemented the header, footer, layout, and selected homepage sections.
   - Maintained navigation to the original website's remaining pages through external links that open in a new tab.

2. **AI Booking Assistant**
   - Added an interactive **Ask Me Anything** chat widget.
   - Integrated Google Gemini using the Vercel AI SDK.
   - Enabled visitors to explore skydiving packages, compare packages, and view available media.
   - Added booking and callback request functionality through structured UI cards and forms.

3. **Booking Management**
   - Implemented booking request submission through a dedicated API.
   - Added server-side form validation and duplicate-submission protection.
   - Stored booking requests in Neon PostgreSQL.
   - Generated a unique reference ID for each booking request.

4. **Callback Requests**
   - Added a callback request form for visitors who want the team to contact them.
   - Stored callback requests in Neon PostgreSQL.
   - Kept form submissions separate from the AI chat conversation.

5. **Admin Dashboard**
   - Built a protected `/admin` page to view submitted booking and callback requests.
   - Implemented simple predefined username/password-based authentication instead of a complete user registration and account management system.
   - Displayed booking and callback requests in separate tables.
   - Kept the dashboard read-only, allowing the admin to view submitted requests without editing their status.

### Project Approach

The project combines a recreated homepage, an AI-powered visitor interaction system, and a basic request-management dashboard.

The AI assistant helps visitors discover packages, compare available experiences, and initiate booking or callback requests. These submissions are stored in Neon PostgreSQL and can be viewed by the admin through the protected dashboard.

The approach keeps the original website's broader content accessible through external navigation while focusing development effort on the homepage and the additional AI-powered functionality.
## 2. How to Run

Follow these steps to run the Greedy Adventures AI Assistant locally.

### Prerequisites

- **Node.js:** Node.js 22 or later.
- **npm:** Comes bundled with Node.js.
- **Neon PostgreSQL:** A Neon database and its connection string.
- **Google AI Studio:** An API key for Gemini.
- **Clerk:** Publishable and secret keys for authentication.

### 1. Clone the Repository

```bash
git clone https://github.com/rushikesh71325-git/greedy-adventures-ai-assistant.git

cd greedy-adventures-ai-assistant
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Copy the variables from `.env.example` and configure the following:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
ADMIN_USER_IDS=

GOOGLE_GENERATIVE_AI_API_KEY=
DATABASE_URL=
```

**Environment variable details:**

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` – Clerk publishable key for frontend authentication.
- `CLERK_SECRET_KEY` – Clerk secret key for server-side authentication.
- `ADMIN_USER_IDS` – Comma-separated Clerk user IDs authorized to access the `/admin` dashboard.
- `GOOGLE_GENERATIVE_AI_API_KEY` – Google Gemini API key used by the AI booking assistant.
- `DATABASE_URL` – Neon PostgreSQL connection string used to store booking and callback requests.

### 4. Set Up the Database

Run the SQL migration files against your Neon PostgreSQL database in the following order:

1. `db/migrations/001_callbacks.sql`
2. `db/migrations/002_bookings.sql`

These migrations create the database tables required for storing callback and booking requests.

### 5. Start the Development Server

```bash
npm run dev
```

Open the following URL in your browser:

```text
http://localhost:3000
```

### 6. Run Fixed-Reply Tests (Optional)

The fixed-reply test script can be executed directly using Node.js:

```bash
node --experimental-strip-types scripts/test-fixed-replies.mjs
```

**Note:** A `test:fixed` script is not currently defined in `package.json`.

### 7. Build for Production

```bash
npm run build
npm run start
```

**Note:** Configure all required environment variables before running the application. The `/admin` dashboard also requires valid Clerk authentication and an authorized user ID.

## 3. Chat SDK

The project uses the **Vercel AI SDK** to build and manage the AI-powered chat experience.

### Why Vercel AI SDK?

Vercel AI SDK was selected because it integrates naturally with Next.js and provides the functionality needed to build a custom AI chat interface without implementing the entire conversation and streaming infrastructure from scratch.

Key capabilities used in this project:

- **Next.js Integration:** Works with Next.js App Router and API route handlers.
- **Streaming Responses:** Streams AI-generated responses to the chat interface instead of waiting for the complete response.
- **Tool Calling:** Supports structured tool calls that allow the assistant to retrieve package information, compare packages, display media, propose bookings, and request callbacks.
- **Schema Validation:** Uses Zod schemas to validate tool inputs and ensure that requested package and media IDs are valid.
- **Custom UI Rendering:** Provides access to `UIMessage.parts` through the React `useChat` hook, allowing tool results to be rendered as custom React components instead of plain text.
- **Provider Flexibility:** Separates the chat implementation from the underlying AI provider, making it easier to switch models or providers.

### How It Is Used

The chat implementation is divided between the frontend and backend:

- **Frontend:** `useChat` and `DefaultChatTransport` manage chat messages, user input, and communication with the chat API. Custom components render package cards, comparison cards, media cards, booking forms, and callback forms.
- **Backend:** `app/api/chat/route.ts` uses `streamText`, `convertToModelMessages`, and `toUIMessageStreamResponse` to process messages, execute assistant tools, and stream responses back to the frontend.


## 4. AI Model

The project uses **Google Gemini 3.5 Flash Lite** as the AI model for the booking assistant, integrated through the `@ai-sdk/google` provider package.

### Why Gemini?

Gemini was selected to power the conversational experience of the assistant, allowing visitors to ask questions about skydiving packages, destinations, pricing, eligibility, bookings, and other related information.

### How It Is Used

- **Model Integration:** The model is configured using the Google provider from `@ai-sdk/google`.
- **Environment Configuration:** The API key is securely configured through `GOOGLE_GENERATIVE_AI_API_KEY`.
- **Streaming Responses:** The model generates streaming responses through the Vercel AI SDK's `streamText()` function.
- **Tool Calling:** The assistant can invoke predefined tools to display packages, compare packages, show media, propose bookings, and request callbacks.
- **Knowledge Grounding:** The assistant uses project-specific package data, knowledge files, and instructions from `data/prompt.md` to answer visitor questions.
- **Provider Flexibility:** The model configuration is centralized in `app/api/chat/route.ts`, making it easier to change the model or provider without rewriting the entire chat implementation.

### Model Configuration

The model is initialized in `app/api/chat/route.ts`:

```typescript
google("gemini-3.5-flash-lite")
```

The model can be replaced by changing the provider/model configuration in the chat route, provided the new provider and model are compatible with the existing AI SDK implementation.

### Free-Tier API Issue

During development, a 403 error was encountered while accessing the Gemini API using the free tier. The exact cause and resolution should be documented here based on the API error and configuration changes made during development.

## 5. Data and Knowledge Base

The project uses structured JSON files and Markdown documents to provide the AI assistant with accurate information about Greedy Adventures' packages, policies, and services.

### Data Files

- **`data/packages.json`** – Contains structured information about six skydiving packages, including four tandem skydiving packages and two solo skydiving courses. Stores package prices, inclusions, exclusions, eligibility limits, source URLs, and homepage destination card information.
- **`data/reels.json`** – Contains metadata for 11 video reels, including video paths and poster images used by the chat assistant's media cards.
- **`data/prompt.md`** – Defines the AI assistant's behaviour, response guidelines, knowledge-grounding rules, tool usage instructions, and fixed-response rules.

### Knowledge Base

The `data/knowledge/` directory contains Markdown files that provide additional information to the AI assistant.

- **`cancellation.md`** – Cancellation policies and related conditions.
- **`weather-reschedule.md`** – Weather-related cancellations and rescheduling policies.
- **`eligibility.md`** – Package eligibility requirements and restrictions.
- **`payments.md`** – Payment-related information and policies.
- **`contact.md`** – Contact information and communication channels.
- **`blog-summaries.md`** – Summaries of selected Greedy Adventures blog articles covering skydiving destinations and courses.

### Reference and Verification Files

- **`original-site-booking.md`** – Contains information about the original website's booking process. Excluded from the AI system prompt to prevent confusion between the original website's booking flow and this project's booking request process.
- **`REPORT.md`** – Documents inconsistencies and missing information identified while reviewing the original Greedy Adventures website.

The report highlights differences in package prices, weight limits, altitude information, media delivery timelines, and rescheduling policies. It also identifies information that could not be verified, such as live slot availability, certain additional charges, and exact operating hours.

### Data Sources

The package information, policies, and blog summaries are based on publicly available content from the original [Greedy Adventures website](https://greedyadventures.com/), including its homepage, destination pages, terms and conditions, cancellation policy, privacy policy, and selected blog articles.

### Data Usage in the Application

- Package and media information is loaded from structured JSON files.
- Knowledge documents and assistant instructions provide context for answering visitor questions.
- Server-side validation checks requested package and media IDs against the available JSON data.
- Custom React components render structured information using verified project data rather than relying on AI-generated prices, image paths, or package URLs.

## 6. How It Stays Factual

The AI assistant is designed to provide information based on verified project data rather than relying entirely on model-generated responses.

Several mechanisms are implemented to improve response accuracy and prevent the assistant from displaying incorrect package information.

### 1. Server-Side Tool Validation

The assistant uses predefined tools in `app/api/chat/route.ts`:

- `showPackages`
- `comparePackages`
- `showMedia`
- `proposeBooking`
- `requestCallback`

Package and media IDs are validated against `data/packages.json` and `data/reels.json` using `lib/packages.ts`.

If an unknown ID is requested, the server returns an error instead of generating a card with unverified information.

### 2. Data-Driven UI Components

The application uses custom React components to display structured information:

- `PackageCard`
- `ComparePackagesCard`
- `ChatMediaCard`
- `BookingCard`
- `CallbackCard`

These components receive validated data from the application's JSON files and local media assets.

The model does not directly generate package prices, package URLs, or image paths for these cards. This keeps important displayed information tied to the application's data.

### 3. Prompt-Based Grounding

The assistant's behaviour is defined in `data/prompt.md`.

The instructions guide the model to:

- Answer using the available project knowledge and package information.
- Avoid inventing information that is not available in the knowledge base.
- Clearly communicate when requested information is unavailable.
- Use responses such as "I don't have that in our listed packages" or "I'm not sure about that" when information is missing.
- Request a callback when a visitor needs clarification or information that the assistant cannot verify.
- Mention conflicting source information with the corresponding figures and sources instead of silently choosing one.

### 4. Deterministic Fixed Replies

The application implements predefined responses through `lib/fixed-replies.ts`.

The `matchFixedReply` function intercepts certain contact-channel and booking-status questions before sending them to the Gemini model.

This ensures that specific questions receive consistent, predefined responses.

**Current limitation:** Fixed-reply matching uses lowercase literal substring checks (`text.includes(kw)`). Questions phrased differently from the configured keywords may not match and will be handled by the AI model instead.

### 5. Separation of AI Responses and Database Operations

Booking and callback submissions are handled through dedicated API routes rather than being directly executed by the AI model.

- Booking requests are submitted through `/api/bookings`.
- Callback requests are submitted through `/api/callbacks`.
- Both endpoints perform server-side validation before storing records in Neon PostgreSQL.

This separation ensures that the model can initiate the appropriate UI interaction without directly controlling database writes.

### Overall Approach

The AI model handles conversation and decides when to use predefined tools, while the application controls data validation, structured information display, and form submissions.

This combination of prompt instructions, validated data, deterministic responses, and application-controlled operations helps make the assistant more reliable and reduces the risk of displaying fabricated information.

## 7. Booking Flow

The booking process is designed to let visitors initiate booking requests through the AI assistant while keeping actual form submission and database operations under application control.

### How Booking Works

1. **Booking Proposal**
   - The visitor interacts with the AI assistant to explore available packages.
   - When a visitor wants to book a package, the model calls `proposeBooking({ packageId })`.
   - The server validates the package ID against `data/packages.json` and returns the corresponding package summary.
   - No database record is created at this stage.

2. **Booking Form**
   - The `BookingCard` component displays the selected package details and booking form.
   - The form includes:
     - Selected package summary.
     - Travel date picker.
     - Visitor name.
     - Phone number.
     - Optional note.
     - Confirm button.
   - The date picker allows dates starting from tomorrow (UTC) up to 12 months ahead (UTC).

3. **Booking Submission**
   - When the visitor clicks **Confirm**, the frontend sends a `POST` request directly to `/api/bookings`.
   - The booking form is submitted directly to the backend and does not pass through the AI model.

4. **Server-Side Validation**
   - `app/api/bookings/route.ts` validates the submitted data using Zod and a strict object schema.
   - Validation includes:
     - Valid package ID from `data/packages.json`.
     - Travel date in `YYYY-MM-DD` format within the permitted UTC date range.
     - Name: trimmed, 1–120 characters.
     - Phone number: trimmed, 7–30 characters, with 7–15 digits and an accepted phone-number format.
     - Optional note: maximum 500 characters.
     - Idempotency key: 8–64 characters.
     - Optional session ID: maximum 64 characters.

5. **Rate Limiting and Reference Generation**
   - A per-IP rate limit allows up to 5 booking requests per 10 minutes.
   - The server generates a unique 6-character booking reference using characters from `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`.
   - If a reference collision occurs, generation is retried up to 5 times.

6. **Database Storage**
   - Valid booking requests are inserted into the Neon PostgreSQL `bookings` table.
   - New requests receive the initial status `pending`.
   - The database uses `ON CONFLICT (idempotency_key) DO NOTHING` to prevent duplicate booking records when the same request is submitted multiple times.
   - Repeated submissions with the same idempotency key return the same booking reference.

### Booking Flow Summary

**AI Assistant → Booking Proposal → Booking Card → Confirm → API Validation → Neon PostgreSQL → Booking Reference**

### Important Note

This application collects booking requests; it does not directly confirm reservations with Greedy Adventures or the dropzone operators. Submitted requests remain `pending` until handled separately.

## 8. Privacy and Data Handling

The application keeps booking and callback form submissions separate from AI chat conversations to reduce unnecessary exposure of visitor contact information.

### 1. Contact Details and AI Model

- `BookingCard` and `CallbackCard` submit visitor information directly to their respective backend API routes:
  - `/api/bookings`
  - `/api/callbacks`
- Form fields such as visitor name, phone number, travel date, and optional notes are not sent to `/api/chat` or the Gemini model.
- The AI model does not directly receive booking or callback form submissions.
- However, if a visitor voluntarily types personal information, such as their name or phone number, into a chat message, that information becomes part of the message sent to the AI model.

### 2. Logging and Storage

- The `/api/chat`, `/api/bookings`, and `/api/callbacks` routes do not log request bodies or visitor phone numbers.
- Error handlers log only `error.message`.
- Chat conversations are not persisted in Neon PostgreSQL or stored on the application server's disk.
- Only submitted booking requests and callback requests are stored in Neon PostgreSQL.

### 3. Database Storage

The application stores two categories of visitor submissions:

- **Bookings (`bookings`):** Contains submitted booking details, travel dates, package information, contact details, reference IDs, and booking status.
- **Callbacks (`callbacks`):** Contains submitted callback request details and visitor contact information.

### Privacy Approach

The application separates conversational AI functionality from booking and callback data collection. This allows visitors to interact with the AI assistant without automatically sharing their booking form details with the AI model.

## 9. What's Missing

The project currently implements the core homepage, AI booking assistant, booking and callback request handling, and admin dashboard. However, some limitations remain:

- **Admin Dashboard:** `/admin` is read-only and displays up to 100 booking requests and 100 callback requests. It does not currently support status editing, search, filtering, or pagination.
- **Chat History:** Chat conversations are not stored in the database and cannot be viewed through the admin dashboard.
- **In-Memory Rate Limiting:** `createIpRateLimiter` in `lib/validation.ts` stores request counts in a per-process `Map`. The data resets when the server restarts and is not shared across serverless instances.
- **No Live Booking Integration:** Booking requests remain `pending` in Neon PostgreSQL and are not forwarded to Greedy Adventures' live booking system or dropzone operators.
- **UTC-Based Date Validation:** Booking date restrictions use UTC through `getBookingDateRangeUtc()` rather than the local time zones of individual dropzones.
- **Limited Website Recreation:** Only the homepage is recreated in Next.js. Destination, experience, blog, policy, and account pages redirect to the corresponding original Greedy Adventures webpages.


## 10. Future Improvements

If the project is extended further, the following improvements could be considered:

- **Improved Rate Limiting:** Move rate limiting to Redis or Upstash so request limits are maintained across server restarts and serverless instances.
- **Chat History:** Add chat session persistence so previous conversations can be stored and reviewed for support purposes.
- **Admin Dashboard Enhancements:** Introduce booking status transitions such as `confirmed` and `cancelled`, along with search, filtering, and pagination.
- **Operator Notifications:** Add notifications to inform the relevant team when a new booking or callback request is submitted.
- **Booking System Integration:** Connect submitted booking requests with the actual booking system or dropzone operators.
- **Automated Testing:** Add Playwright end-to-end tests covering `/api/chat`, `/api/bookings`, `/api/callbacks`, and `/admin`.
- **Date and Time Handling:** Support dropzone-specific time zones for more accurate booking date validation.