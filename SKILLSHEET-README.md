# SkillSheet

SkillSheet is a browser-based 30-day skill planner by Emmanuel Francis. It starts with beginner tracks for Python, guitar, piano, typing, C++, and Java. Learners can also enter another skill and receive a local 30-day starter schedule.

## Current build

- Pick a skill and learning goal.
- Choose a daily time budget and coach language.
- Open lessons, mark days complete, view weekly progress, and print a skill sheet.
- The plan is saved locally in the browser.
- The tutor and plan generator call secure same-origin serverless routes only after a learner checks the consent box.
- If the site is on GitHub Pages or another static host without the routes, it falls back to local starter schedules and does not send user messages.

## Publishing

The static planner can be published on GitHub Pages. Upload the updated `index.html` and the `skill-sheet.html`, `skill-sheet.css`, `skill-sheet-theme.css`, `skill-sheet-consent.css`, `skill-sheet.js`, and `skill-sheet-copy.js` files to the repository root. The AI endpoints do not run on GitHub Pages.

For live AI, deploy this repository on Vercel so the root `api/` functions run with the website. Vercel creates functions from files in the root `api/` folder ([Vercel Functions](https://vercel.com/docs/functions/runtimes/node-js)). The AI service key stays in the server environment, not in browser code.

1. Sign in to Vercel with the GitHub account that owns this repository and import `Emmanuelfrancy/skillswap`.
2. In the Vercel project, open **Settings → Environment Variables**.
3. Add `OPENAI_API_KEY` with your private API key, then add `OPENAI_MODEL` with a model ID enabled for your API account. Do not commit either value into this repository. Vercel stores environment variables for server functions ([Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)).
4. Redeploy and use the Vercel URL. The AI tutor and AI-generated 30-day plans are enabled there only after a learner opts in.

The user-facing opt-in and [privacy page](privacy.html) disclose the data sent to OpenAI. Function rate limits in this starter are best-effort, per running instance; before a large public launch, add durable abuse controls and account-level quotas. Learner plans and progress remain local to each browser until a database and accounts are added.
