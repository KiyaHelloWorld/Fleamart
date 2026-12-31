# Fleamart

Find bazaars and flea markets for small sellers in Metro Manila.

## How it works

```mermaid
flowchart TD
  O[Organizer fills in List your event] --> C{Form OK?}
  C -- No --> O
  C -- Yes --> P[(Saved as pending)]
  F[Admin pastes a Facebook or Instagram post] --> G[AI fills in the form, admin checks it]
  G --> P
  P --> Q[Admin signs in and reviews it]
  Q -- Edit --> Q
  Q -- Reject --> R[(Rejected, hidden)]
  Q -- Approve --> L[(Live on the home page)]
  L -- Take down --> R
  R -- Approve --> L
  L --> S[Seller filters and opens an event]
  S --> A[Seller applies on the organizer's own form or page]
```

- Only **approved** events are public. The database enforces this too, not just the pages.
- Contact emails are only visible to admins.
- Events drop off the home page by themselves once they end.
- Admins sign in with an emailed link. Only emails in `ADMIN_EMAILS` get in.

## Pages

| Page | Who | What it does |
| --- | --- | --- |
| `/` | Everyone | Happening now, This week and Upcoming, filtered by city and type |
| `/events/[slug]` | Everyone | Event details and the apply button |
| `/list-your-event` | Organizers | Sends an event for review |
| `/login` | Admins | Emails a sign-in link |
| `/admin` | Admins | Approve, reject, take down |
| `/admin/events/[id]` | Admins | Edit an event |
| `/admin/add` | Admins | Paste a post or screenshot and AI fills in the event |

## Setup

1. Run `npm install`.
2. In Supabase, open the SQL editor and run `supabase/migrations/0001_init.sql` (once per project).
3. Copy `.env.example` to `.env` and fill it in.
4. In Supabase Auth settings, add `http://localhost:3000/auth/callback` to the redirect URLs. Add your live site's `/auth/callback` when you deploy.
5. Run `npm run dev`.

Check your work with `npm test`, `npm run lint` and `npm run build`.

## Before launch

- Delete the sample events: `delete from events where slug like 'sample-%';`
- Set the same variables from `.env` on your host, with your live address as `NEXT_PUBLIC_SITE_URL`.
- The form takes at most 5 events a day per email and 30 an hour in total. Change the limits in `lib/events/admin-repo.ts`.

## File structure

```
app/
├── page.tsx                  # Home
├── events/[slug]/page.tsx    # Event page
├── list-your-event/          # Public form and its action
├── login/                    # Admin login
├── auth/callback/route.ts    # Turns the emailed link into a login
├── admin/                    # Review queue, edit page, add from a post
├── components/               # Shared form, event details, submit button
└── globals.css               # All the styles: phone first, then tablet (640px) and laptop (1024px)
lib/
├── ai/read-post.ts           # Sends a post to Claude and gets the details back
├── auth/                     # requireAdmin() and isAdmin()
├── events/
│   ├── repo.ts               # Public reads (approved only)
│   ├── admin-repo.ts         # Admin reads and all saves
│   ├── form.ts               # Form rules
│   ├── format.ts             # Dates and fees as text, in Manila time
│   ├── options.ts            # Cities and labels
│   ├── post.ts               # What the AI must return, and how it fills the form
│   ├── status.ts             # Now / this week / upcoming, canApply
│   └── types.ts
└── supabase/                 # server.ts (public key), admin.ts (secret key)
proxy.ts                      # Keeps admins signed in
supabase/migrations/          # Database setup
tests/events/                 # Tests
```
