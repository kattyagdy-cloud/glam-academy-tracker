# Glam Academy

A shared learning tracker I designed and shipped for my AI consultancy start-up. Two partners at different starting levels each follow a personalised AI fluency plan, record progress and hours, add their own items and chat in a small built-in messenger.

Live demo with sample data. https://kattyagdy-cloud.github.io/glam-academy-tracker/

The real tracker runs at https://rococo-cobbler-ba966f.netlify.app, where sign-in is limited to the two partners.

## What it does

- Two personal plans across five levels, from AI fundamentals and small business needs to model and agent cost versus capability, AI security and governance (NIST, UK NCSC), workflow automation and multi-agent systems
- Progress tracking per item, hours logged, a readiness estimate for a first client based on actual pace
- Partners can add their own documents, videos and courses to a plan
- Long documents and books are summarised into key points that each cite the source and say how they relate to the business goal, followed by a quiz
- A private chat between the two partners

## Stack

- HTML, CSS and plain JavaScript, no build step
- Supabase for the database and email and password sign-in, with row level security so each partner can only change her own progress
- Netlify continuous deployment from the main branch of a private repository
- Built with Claude Code as my AI development agent. I set the requirements, the learning design and the look, reviewed each version and tested it with the other user

## Files

- `index.html`, `app.js`, `styles.css`. The front end
- `data/plan-data.json`. The learning plan
- `config.js`. Supabase settings. Empty in this copy, which runs the tracker in demo mode with progress saved in the browser
- `demo.js`. Sample progress, hours and chat messages for the public demo. Add `?reset=1` to the demo address to start again
- `setup.sql`, `grants.sql`, `chat.sql`. Database tables, access rules and the chat table
- `set-password.sql`. Sets a sign-in password for an existing user
- `materials/video-notes.md`. Research notes behind the plan structure

## Run it locally

Open `index.html` through any static web server, for example `npx serve .`. With `config.js` empty it runs in demo mode.

## Notes on this public copy

The Supabase project address and key, real email addresses and the original theme images were removed. Pictures showing branded characters or logos were replaced with original sketches and stand-ins, and the Russian settings guide in Olenka's plan is not included. Progress and chat messages live in the database and were never part of the code.
