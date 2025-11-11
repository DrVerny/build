# Mini Crypto Exchange (demo)

A small static demo of a crypto exchange interface. It's purely client-side and uses mocked data and localStorage to simulate balances and trades.

Files added
- `index.html` — main UI
- `styles.css` — styling
- `script.js` — market simulation, trade handling, balances

How to run
1. Open `index.html` in a browser (double-click or use "Open File" in the browser).
2. The Markets table updates prices every ~2 seconds. Use the Trade form to place buy/sell orders.
3. Balances are stored in `localStorage` so they persist across reloads on the same machine.

Notes & limitations
- This is a demo only — not connected to any real market or backend.
- No security, authentication, or real order matching is implemented.
- Prices are randomly simulated for demo purposes.

If you want me to:
- Add an order book visualization
- Persist state to a tiny backend (Node/Express) or add tests
- Improve UX or add charts — tell me which and I'll extend it.
