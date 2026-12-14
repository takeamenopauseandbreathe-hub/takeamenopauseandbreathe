# Netlify deployment notes

This is the source package for a Git-connected Netlify build. It is not a static-only deploy folder.

- `public/` is the publish directory. It contains the website, photos, thank-you pages and privacy notice.
- `functions/request-guide.mjs` is the Brevo guide-delivery function.
- `guides/*.pdf` are included in the function bundle and kept outside `public/`, so their URLs are not exposed as public downloads.
- `netlify.toml` sets the publish and functions directories. Keep the build command empty.

After the project is connected to this repository, add these Netlify environment variables under Project configuration > Environment variables:

- `BREVO_API_KEY`
- `BREVO_SENDER_EMAIL`
- `BREVO_SENDER_NAME` (optional; defaults to Lucy at Take A Menopause & Breathe)
- `BREVO_LIST_ID_FIVE_STEPS`
- `BREVO_LIST_ID_HRT_ALTERNATIVES`
- `BREVO_LIST_ID_MARKETING_FIVE_STEPS` and `BREVO_LIST_ID_MARKETING_HRT_ALTERNATIVES` (used only when the visitor ticks the optional marketing consent box)

Create two guide-request lists and two separate marketing opt-in lists in Brevo. Trigger each nurture sequence only from its matching marketing opt-in list, never from a guide-request list. Create the custom contact attributes `MARKETING_CONSENT`, `MARKETING_CONSENT_AT`, and `MARKETING_CONSENT_SOURCE` before launch. Then trigger a production deploy. The forms return a setup error until the required Brevo key, sender email and list IDs have been entered. Do not commit real API keys to GitHub or put them in public files.
