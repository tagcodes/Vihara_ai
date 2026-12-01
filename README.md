# Vihara MVP (concept)

A clickable concept MVP for an online auction site for bank-owned homes, built as part of a growth case study.

**This is not Vihara's live website.** Only the Baltimore home (2529-2531 E Monument St) is a real listing. Other homes, bids, people and the New York map data are sample data. House pictures are drawn illustrations.

## What's inside

- **Talk to me** (`#finder`): a split-screen home finder. Chat on the left asks 5 questions (area, bedrooms, budget, how you pay, repairs). The map and home cards on the right update after every answer, and any answer can be changed from the map. Scripted, no AI.
- **Home page** with the pitch: 125+ years of auctions, "Don't fear losing money or making the wrong move."
- **Search** with filters, including "only homes I can buy".
- **Listing pages** with a truth box (cash, inspection, occupancy, title), live bidding with simulated bidders, outbid alerts and anti-sniping.
- **Email-only sign-up** and a 3-step "register to bid" flow. Never asks for money or bank details.
- **Can I buy this?** 5-tap check, reminders, Pass it on / Send to my partner (RESPA safe: the sender gets nothing), the friend's landing page, Auction 101 and a checklist, saved homes, and a team growth dashboard.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # builds one self-contained file: dist/index.html
```

Built with React 18, Vite, Tailwind CSS and lucide-react icons. State is kept in the browser (localStorage).
