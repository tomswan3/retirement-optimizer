# Retirement optimizer: rules for every session or thread

Single-file web app (`index.html`: CSS, controls, engine, optimizer, Money flow tab). No build step.
GitHub `main` deploys to Netlify automatically, so **pushing to main publishes the site**.

## Workflow
- Start with `git fetch` and work from the latest `origin/main`.
- Commit locally or on your own branch, report what changed, then stop.
- Push to `main` or merge a pull request **only when Tommy says "merge"**. Each "merge" covers only the work just reported.
- Nearly everything lives in `index.html`, so run one thread at a time on it. If another branch landed first, rebase and re-run the checks before merging.
- Never ask for, store or use a GitHub token pasted in chat.

## This repo is public
Never commit personal financial inputs, share links with settings, or real account figures, including in tests, commit messages and pull requests. Defaults in `CTRLS` must stay a generic example.

## Before you report work as done
1. `node tests/check.js` must pass.
2. Open the page in a real browser and look at it at desktop width and 390 px wide (no sideways scroll, no console errors). Check the Money flow tab if you touched it.
3. If results change for the same inputs, say by how much and why. Never call a regression check passed if numbers moved.

## Model rules that are easy to break
- Everything is in constant real dollars, pre-tax salary-equivalent. Tax-free money is grossed up; pension, salary and rent are at face value.
- Salary above the live-on amount is taxed **before** it is invested.
- Lifetime total and NPV count saved money once, when it is spent, plus what is left at the end.
- VA below a 50% rating offsets the pension, so only its tax advantage counts. At 50% or more it stacks.
- No pension before 20 years of service.
- Claiming Social Security before 67 while working triggers the earnings test (`ssPaid`): benefits are withheld, then credited at 67.
- Before 59½, only brokerage money and Roth contributions are penalty-free. Roth earnings and employer match are not.
- The bridge runs from stop-work to the later of draw age and Social Security age.
- Inputs live in the URL hash (`#`), never the query string, so they are not sent to the server. Links and saved data go through `setSafe`.
- A new control needs a `CTRLS` entry, `HELP` text, a `params()` field and a neutral default, so old links still work. Add a `TYP` range only when outside evidence supports one.

## Style
Assumptions lean cautious. Plain words: people with no finance background use this. Update dated figures (pay table, Medicare, TRICARE, Social Security) from official sources.
