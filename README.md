# Schola Saga — The Saga Dog Labs School of Music

Hub site for the Saga Dog Labs music tutors (Cantus, Polyphony, Etude). Next.js, deployed on Vercel at https://schola.sagadoglabs.com.

- Waitlist: `POST /api/waitlist` logs each entry and, if `RESEND_API_KEY` and `WAITLIST_TO` are set, emails it from noreply@sagadog.com.
- `node scripts/make-assets.mjs` regenerates the crest, icons and OG image.
