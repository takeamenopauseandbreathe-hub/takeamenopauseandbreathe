# Take A Menopause & Breathe — website and email source package

This package contains the website source and prepared lead-magnet journeys for Lucy Telfer.

## Website and private guide files

- `public/` is the Netlify publish directory. It contains the website, accessibility details, Free Guides section, privacy notice, thank-you pages, images and branding assets.
- `functions/request-guide.mjs` is the server-side Netlify function that records a guide request in Brevo and emails the requested PDF.
- `guides/*.pdf` are deliberately kept outside `public/`. Netlify includes them in the function bundle so visitors cannot bypass the form by visiting a public PDF URL.
- `netlify.toml` explicitly sets `public` as the publish directory and `functions` as the function source directory.
- `substack/` contains publish-ready hub copy and the recurrence-risk/menopause planning article.
- `email-automation/` contains the transactional delivery copy and evergreen nurture sequences.

## Deployment route

This is a source package for a Netlify build. A static drag-and-drop deploy is not sufficient for the Brevo guide forms because it does not build the serverless function. Put these source files in the GitHub repository and connect that repository to the existing Netlify project, or deploy with the Netlify CLI/API.

The GitHub repository previously checked did not contain the current Free Guides updates, so do not connect it until it has been updated with this package. No live-site deployment or GitHub change has been made yet.

## Required Netlify environment variables

After the project is connected and before the forms can send guides, add these under **Project configuration → Environment variables**:

- `BREVO_API_KEY`
- `BREVO_SENDER_EMAIL`
- `BREVO_SENDER_NAME` (optional; defaults to Lucy at Take A Menopause & Breathe)
- `BREVO_LIST_ID_FIVE_STEPS`
- `BREVO_LIST_ID_HRT_ALTERNATIVES`
- `BREVO_LIST_ID_MARKETING` (used only when a visitor ticks the optional marketing consent box)

Keep the Brevo API key in Netlify environment variables. Never add the real key to GitHub, this ZIP, or browser code. The guide forms remain inactive until the required key, sender email and list IDs are supplied.

## Substack and Brevo setup still required

The Substack hub copy, recurrence-risk and menopause article, planner, transactional email wording, and two evergreen nurture sequences are prepared. They still need to be published/configured in the respective accounts. The website links point to the Substack home page so the pinned Start Here post can be the hub.
