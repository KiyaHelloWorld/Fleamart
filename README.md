# Fleamart

Setup is done. Next steps:

1. Run `npm install` (downloads the packages into node_modules).
2. Run `npm run dev` and open http://localhost:3000.
3. Fill in `.env.local` with your Supabase URL and anon key (Part B).
4. Type the code for each file from the blueprint, Parts C to G.
5. Run `npm test` after Part E.

Your backend files:

- supabase/migrations/0001_init.sql (Part C)
- lib/supabase/server.ts (Part D)
- lib/events/types.ts, lib/events/status.ts (Part E)
- tests/events/status.test.ts (Part E)
- lib/events/repo.ts (Part F)
