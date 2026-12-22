# Fleamart

Find bazaars and flea markets for small sellers in Metro Manila.

## File structure

```
fleamart-app/
├── app/                          # Pages (Next.js App Router)
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx                # Wraps every page
│   ├── page.module.css
│   └── page.tsx                  # Home page
│
├── lib/                          # Backend logic (no screens)
│   ├── supabase/
│   │   └── server.ts             # Supabase connection
│   └── events/
│       ├── types.ts              # What an event looks like
│       ├── status.ts             # Now / this weekend / upcoming rules
│       └── repo.ts               # Read events from the database
│
├── supabase/
│   └── migrations/
│       └── 0001_init.sql         # Tables + security rules
│
├── tests/
│   └── events/
│       └── status.test.ts        # Tests for the date rules
│
├── public/                       # Images and icons
│
├── .env.local                    # Supabase keys (never commit)
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── next.config.ts
├── next-env.d.ts
├── package.json
├── README.md
└── tsconfig.json
```

## Stack

Next.js (App Router) + TypeScript, Supabase (Postgres, Auth, Storage), zod, date-fns + @date-fns/tz, Vitest.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # run the tests
```