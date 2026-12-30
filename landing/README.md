# Flygage — Standalone Launch Page

A single self-contained HTML pitch and early-access waitlist site for Flygage. No backend, Node.js, or database required.

## Open locally
Double-click `landing/index.html` or serve it with any static server.

## Host anywhere
Deploy the `landing/` folder directly to **GitHub Pages**, **Netlify**, **Vercel**, or **Cloudflare Pages**.

## Connect the waitlist form
By default, waitlist submissions are stored in `localStorage` under `flygage-waitlist` so you can test the flow immediately. To collect real emails, replace the marked `TODO` block inside `landing/index.html` with a `fetch()` call to Formspree, Resend, Supabase, or your own backend endpoint.
