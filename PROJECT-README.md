# Take A Menopause & Breathe — website and email source package

This package contains the website source and prepared lead-magnet journeys for Lucy Telfer.

## Website and private guide files

- `public/` is the Netlify publish directory. It contains the website, accessibility details, Free Guides section, privacy notice, thank-you pages, images and branding assets.
- `functions/request-guide.mjs` is the server-side Netlify function that records a guide request in Brevo and emails the requested PDF.
- `guides/*.pdf` are deliberately kept outside `public/`. Netlify includes them in the function bundle so visitors cannot bypass the form by visiting a public PDF URL.
- `netlify.toml` explicitly sets `public` as the publish directory and `functions` as the function source directory.
- The Substack articles and nurture-email copy are not part of this Netlify source archive; this archive is for the website deployment and guide delivery function.

## Deployment route

This is a source package for a Netlify build. A static drag-and-drop deploy is not sufficient for the Brevo guide forms because it does not build the serverless function. Put these source files in the GitHub repository and connect that repository to the existing Netlify project, or deploy with the Netlify CLI/API.

The repository `main` branch was older than the live site. The updated build source is now on the `netlify-free-guides-function` branch. Connect Netlify to that branch, not `main`. No live-site deployment has been made yet.

## Required Netlify environment variables

After the project is connected and before the forms can send guides, add these under **Project configuration → Environment variables**:

- `BREVO_API_KEY`
- `BREVO_SENDER_EMAIL`
- `BREVO_SENDER_NAME` (optional; defaults to Lucy at Take A Menopause & Breathe)
- `BREVO_LIST_ID_FIVE_STEPS`
- `BREVO_LIST_ID_HRT_ALTERNATIVES`
- `BREVO_LIST_ID_MARKETING_FIVE_STEPS` and `BREVO_LIST_ID_MARKETING_HRT_ALTERNATIVES` (used only when the visitor ticks the optional marketing consent box)

Keep the Brevo API key in Netlify environment variables. Never add the real key to GitHub, this ZIP, or browser code. Create two guide-request lists and two separate marketing opt-in lists in Brevo. Trigger each nurture sequence only from its corresponding marketing opt-in list; never trigger marketing emails from a guide-request list. Create the custom contact attributes `MARKETING_CONSENT`, `MARKETING_CONSENT_AT`, and `MARKETING_CONSENT_SOURCE` before launch. The guide forms remain inactive until the required key, sender email and list IDs are supplied.

## Account setup still required

The Substack hub and article need to be published in Substack. The transactional guide emails are sent by the Netlify function after its Brevo settings are entered. Configure the evergreen marketing sequences in Brevo, triggered only by the matching marketing opt-in list. The website links point to the Substack home page so the pinned Start Here post can be the hub.
