# Fleamart

Find bazaars and flea markets for small sellers in Metro Manila.

## File structure

```
Fleamart/
├── app/                              # Pages and routes (Next.js App Router)
│   ├── admin/
│   │   └── page.tsx                  # Admin home (only admins can see it)
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts              # Turns the magic link into a login session
│   ├── login/
│   │   ├── actions.ts                # Server action: sends the magic link
│   │   └── page.tsx                  # Admin login form
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx                    # Wraps every page
│   ├── page.module.css
│   └── page.tsx                      # Home page: Now / This weekend / Upcoming
│
├── lib/                              # Backend logic (no screens)
│   ├── auth/
│   │   ├── admin.ts                  # requireAdmin(): blocks non-admins
│   │   └── is-admin.ts               # isAdmin(): checks ADMIN_EMAILS
│   ├── events/
│   │   ├── repo.ts                   # listPublicEvents, getPublicEventBySlug
│   │   ├── status.ts                 # liveBucket, groupForHome, canApply
│   │   └── types.ts                  # FleaEvent and related types
│   └── supabase/
│       ├── admin.ts                  # Full-access client (secret key, server only)
│       └── server.ts                 # Normal client (public key + login cookies)
│
├── supabase/
│   └── migrations/
│       └── 0001_init.sql             # events table + security rules + sample data
│
├── tests/
│   ├── auth/
│   │   └── is-admin.test.ts          # Tests for isAdmin()
│   └── events/
│       └── status.test.ts            # Tests for the date rules
│
├── public/                           # Images and icons
│
├── .env                              # Keys and settings (never commit)
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── next.config.ts
├── next-env.d.ts
├── package.json
├── README.md
└── tsconfig.json
```
