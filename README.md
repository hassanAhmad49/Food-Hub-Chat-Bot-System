# FoodHub — Food Delivery Website + Ordering Chatbot

A modern food-delivery website with a built-in ordering chatbot. Browse the full
menu, order via the chat assistant or one-click buttons, track orders, and reach
out through a contact page. The chatbot is rule-based (no API key needed) and keeps
working even when the backend is offline.

## Features
- **Modern, responsive design** — design-token CSS, custom fonts, animated cards,
  gradient hero sections, chat bubbles, and toast notifications.
- **Full menu (32 items across 8 categories)** — pizzas, burgers, noodles, tacos,
  salads, drinks, desserts, and sides. The chatbot and the Menu page stay in sync.
- **Ordering chatbot** — order by item name ("order bbq chicken pizza"), browse a
  category ("order salad"), or pick by number. Also answers menu, pricing, delivery,
  payment, rewards, coupons, tracking, and support questions.
- **Order tracking & history** — track an order by ID; the Orders page lists active
  and past orders with live status.
- **Contact page** — contact form (posts to `/contact`), info cards, map, and FAQ.
- **Works offline** — every request tries the server first, then falls back to a
  client-side bot. Orders placed offline are stored in `localStorage`.
- **Persistent chat** — conversation history is saved in `localStorage`, so it
  survives navigating between pages and reloads.

## Tech
- Node.js + Express (backend, `server.js`)
- Vanilla HTML/CSS/JS frontend — no build step, no frameworks
- Rule-based chatbot (keyword matching), shared between server and client

## Project structure
| File | Purpose |
|------|---------|
| `index.html`  | Home — hero, track order, featured dishes, "How It Works" |
| `page2.html`  | Menu — all items, filterable by category |
| `page3.html`  | Orders — active orders, history, stats, tracking |
| `contact.html`| Contact — form, info cards, map, FAQ |
| `style.css`   | Shared design system and all page styles |
| `chatbot.js`  | Chat UI, toasts, and the offline fallback bot + order store |
| `server.js`   | Express server: static hosting + `/chat`, `/orders`, `/menu`, `/contact` |

## API endpoints
- `POST /chat` — `{ message, context? }` → `{ reply }`
- `GET /orders` — list of placed orders
- `GET /menu` — full menu object
- `POST /contact` — `{ name, email, subject?, message }` → `{ ok, message }`

## Run locally
1. Install Node.js 18+
2. In this folder run:
       npm install
       npm start
3. Open http://localhost:3000

> Tip: You can also open `index.html` directly as a file — the chatbot still works
> via its built-in offline fallback (orders are kept in your browser's localStorage).

## Deploy free on Render (so the chatbot works online)
1. Push this folder to a GitHub repo (do NOT commit `node_modules`).
2. Go to render.com -> New + -> Web Service -> connect the repo.
3. Settings:
   - Build Command:  `npm install`
   - Start Command:  `npm start`
   - Instance Type:  Free
4. Create Web Service. Render gives you a live link like
   `https://your-app.onrender.com` — both the website and the chatbot will work there.

Note: GitHub Pages alone cannot run `server.js`. Hosting the static files there will
still work because of the offline fallback bot, but use Render (or any Node host) if
you want the server-side `/orders`, `/menu`, and `/contact` endpoints.

## Notes & limitations
- Orders and contact messages are stored **in memory** on the server, so they reset
  when the server restarts. The stats shown on the Orders page are sample values.
- For production, swap the in-memory stores for a database and send contact form
  submissions via email.
