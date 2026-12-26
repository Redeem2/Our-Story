# Our Story

Our Story is a warm, reusable monthsary and milestone archive built as a living digital love letter. The current UI runs with local demo data so the experience is visible immediately; the included Supabase schema is ready for persistent letters, events, and media.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Connect Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Create a Storage bucket named `keepsakes` and set its upload policies for authenticated users.
4. Copy `.env.example` to `.env.local` and add the project URL and anon key.
5. Replace the local arrays in `app/page.tsx` with Supabase queries or add a server-side data layer using `@supabase/supabase-js`.

## Product notes

- Gift Mode is the default and hides authoring affordances.
- Edit Mode is a lightweight UI state in this starter; production auth should use Supabase Auth and protect mutation routes server-side.
- The letter editor auto-saves its draft state in the UI. Wire the `onChange` handler to an upsert on `letters` with a debounce for database autosave.
- Store original media in the `keepsakes` bucket and persist public or signed URLs in `media_items`.
- Set `NEXT_PUBLIC_AMBIENT_MUSIC_URL` to a licensed MP3 URL, or paste one into the Design screen. The app intentionally does not bundle copyrighted recordings.
