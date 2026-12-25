# NextShop - Smart Shopping. Smarter Recommendations.

## 1. Project Introduction
NextShop is a full-stack e-commerce website (React + Express + SQLite) whose main feature is a **Session-Based Next-Item Recommendation System**: it predicts which product a customer will explore next from the products opened in the current browsing session.

## 2. Problem Statement
Online stores have thousands of products. Many visitors are anonymous or new, so there is no long purchase history. We need recommendations that work from just the *current session*.

## 3. Objectives
- Build a working e-commerce site (auth, cart, wishlist, checkout simulation, orders, support).
- Record every interaction (view, cart, wishlist, purchase) with session id and timestamp.
- Learn item-to-item transitions from all sessions and use them to recommend the next product.
- Use popularity/rating as fallback when data is insufficient.
- Visualise the algorithm on a "Recommendation Insights" page.

## 4. Technologies Used
React + Vite, Tailwind CSS, React Router, Lucide icons | Node.js + Express | SQLite (better-sqlite3) | bcrypt hashing (bcryptjs) + express-session cookies | Recommendation engine in plain JavaScript.

## 5. System Architecture
```mermaid
flowchart LR
  B[React Frontend :5173] -- /api proxy --> S[Express API :5001]
  S --> R[recommender.js]
  S --> D[(SQLite nextshop.db)]
  R --> D
```
```mermaid
flowchart LR
  A[Customer Activity] --> T[Session Tracking<br/>user_interactions table] --> M[Transition Matrix<br/>P(next|item)] --> N[Next Product Recommendation]
  M -. not enough data .-> F[Popular / Top-rated fallback]
```

Folder layout:
```
nextshop/
  package.json            (npm run setup, npm start)
  server/  index.js  db.js  utils.js  recommender.js  routes/{auth,products,shopping,recommend,admin}.js
  client/  src/{api.js, context/, components/, pages/}
```

## 6. Database Structure
users, categories, products, sessions, user_interactions (session_id, user_id, product_id, product_name, interaction_type, timestamp), cart, wishlist, orders, order_items, support_messages. Foreign keys: products->categories, user_interactions->sessions/products/users, cart & wishlist->products/users, orders->users, order_items->orders. The DB file is created and seeded automatically on first start (32 products, demo user, 84 demo sessions).

## 7. Recommendation Algorithm
1. **Track**: each product view / add-to-cart / wishlist / purchase is saved with the session id.
2. **Sequence**: ordered by timestamp, each session is a sequence, e.g. `Laptop -> Mouse -> Keyboard`.
3. **Transitions**: for every consecutive pair A->B across all sessions add a weight to count(A,B) (view=1, cart=2, wishlist=2, purchase=3).
4. **Probability**: `P(B|A) = count(A,B) / sum of counts from A`.
5. **Score** for the current session: every viewed product votes for its next products; the latest product counts fully, earlier ones are multiplied by 0.6 per step back:
   `score(B) = sum over viewed A of 0.6^(steps back) * P(B|A)`. Already-seen products are excluded.
6. **Fallback**: if fewer than N candidates, fill with popular products (weighted interaction count), then rating.

**Example.** Sessions: `Laptop->Mouse->Keyboard`, `Laptop->Mouse->Bag`, `Laptop->Bag`.
Counts after Laptop: Mouse 2, Bag 1 -> P(Mouse|Laptop)=67%, P(Bag|Laptop)=33%.
Customer views Laptop then Mouse. After Mouse: Keyboard 1, Bag 1 (50% each).
score(Bag) = 0.6*0.33 + 1*0.5 = 0.70, score(Keyboard) = 0.5 -> Bag is recommended first.

Other sections: "Frequently explored together" = co-occurrence in the same session (SQL self-join); "Trending" = popularity; "Recently viewed" = latest views of the session/user.

## 8. Installation
Requirements: Node.js 18+ (macOS: `brew install node`).
```
cd nextshop
npm run setup
```
## 9. How to Run
```
npm start
```
Opens http://localhost:5173 (API on port 5001). The database is created on first run. To reset it, stop the app and delete `server/nextshop.db`.

## 10. Demo Login
`demo@nextshop.com` / `demo123`

Pages: Home, Shop, Categories, Product, Login/Signup, Cart, Checkout, Wishlist, My Orders, Profile, Support, `/insights` (Recommendation Insights), `/admin` (Admin dashboard).

## 11. Features
Registration/login with hashed passwords, session cookies, protected pages, search/filter/sort, cart & wishlist persisted in DB (guest data is merged on login), simulated checkout (no real payment), order statuses that advance Processing -> Shipped -> Delivered after 2 and 5 minutes, support form saved in DB, live recommendations, insights dashboard, admin stats.

## 12. Demo Script for Presentation
1. Open `/insights` in a fresh browser: sequence is empty, recommendations are popular fallbacks.
2. Open Laptop -> Wireless Mouse -> Laptop Bag.
3. Refresh `/insights`: sequence, transition probabilities and score bars now reflect your session.

## 13. Future Scope
Sequence models (Markov chains of higher order, GRU4Rec), content-based features, A/B testing, real payments, admin login, deployment on cloud with PostgreSQL.

## Notes
Product images load from loremflickr.com (keyword photos) and fall back to a blue placeholder if offline. The admin page is open for demo simplicity.
