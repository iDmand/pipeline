# Investment Pipeline Portal

A private, password-protected web portal to share your pipeline of opportunities
(public & private companies) with prospective LPs. Every visitor enters their
email before getting in, so you always know who has accessed it.

## What it does

- **One shared password** to enter (you decide it).
- **Email capture** — each visitor types their email, which is logged with a timestamp.
- **Pipeline view** — clean cards for each opportunity, filterable by Public/Private and status, with search and a detail view.
- **Admin page** (`/admin`) — protected by a separate password; shows everyone who accessed the portal and lets you export the list as CSV.
- **You edit one file** — `data/pipeline.json` — to manage your deals.

---

## 1. Run it locally

```bash
cd portal
npm install
cp .env.local.example .env.local   # then open .env.local and set your passwords
npm run dev
```

Open http://localhost:3000 . Use any email + the `SITE_PASSWORD` you set.

Visit http://localhost:3000/admin to see who logged in (use `ADMIN_PASSWORD`).

> Locally, access logs are kept in memory and reset when you stop the server.
> Set up Upstash (step 3) for permanent logging in production.

---

## 2. Add your deals

Edit `data/pipeline.json`. Change `fundName` / `tagline`, then add one object per
opportunity to the `deals` array. Fields:

| Field            | Notes |
|------------------|-------|
| `id`             | Any unique short string |
| `name`           | Company name |
| `type`           | `"Public"` or `"Private"` |
| `ticker`         | For public names (optional otherwise) |
| `sector`         | e.g. "Semiconductors" |
| `status`         | e.g. "Evaluating", "Evaluated — Pursuing", "Evaluated — Pass" |
| `conviction`     | 1–5 (shown as stars) |
| `geography`      | optional |
| `stage`          | for private deals, e.g. "Series A" |
| `thesis`         | your short investment thesis |
| `checkSize`      | e.g. "$250k" |
| `valuationOrCap` | valuation (private) or market cap (public) |
| `date`           | last updated, e.g. "2026-06" |
| `tags`           | array of strings |
| `links`          | array of `{ "label": "...", "url": "..." }` |
| `notes`          | optional extra notes |

Status colors are automatic: anything containing "pursuing/invest/commit" is green,
"pass" is grey, "evaluating" is amber.

---

## 3. Deploy free on Vercel

1. Put this `portal` folder in a GitHub repo (private is fine).
2. Go to **vercel.com**, sign in with GitHub, click **Add New → Project**, and import the repo.
   - If `portal` is a subfolder, set **Root Directory** to `portal`.
3. Before deploying, add **Environment Variables**:
   - `SITE_PASSWORD` — the password you give to LPs
   - `ADMIN_PASSWORD` — your private admin password
   - `SESSION_SECRET` — a long random string. Generate one with:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
4. Click **Deploy**. You'll get a URL like `your-portal.vercel.app`.
   Add a custom domain later in Vercel if you want.

### Durable access logging (recommended)

So the access log survives forever (not just in memory):

1. In your Vercel project, go to **Storage → Marketplace → Upstash for Redis** and create a free database.
2. Connect it to the project. Vercel auto-adds `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN`.
3. Redeploy. Done — logins are now stored permanently and visible at `/admin`.

---

## Updating the pipeline later

Edit `data/pipeline.json`, commit, and push. Vercel redeploys automatically in ~1 minute.

## A note on security

The shared-password model is appropriate for sharing with friends and prospective
LPs. It keeps casual visitors out and tells you who's looking, but it is not
bank-grade security — don't post anything you'd consider materially confidential
or under NDA without stronger controls. The site is also marked `noindex` so search
engines won't list it.
