# trading_competition

WinProFX trading competition landing page: hero, live leaderboard, prizes, rules and FAQ.

Static site — `index.html`, `styles.css`, `app.js`. No build step.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173

## Configure

- Competition end date, update interval and page size: `CONFIG` at the top of `app.js`
- Leaderboard data: `traders` in `app.js` (placeholder data — replace with a real API)
- Theme colours: `.dark` block at the top of `styles.css`
