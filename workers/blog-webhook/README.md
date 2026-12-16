# Babylovegrowth blog webhook (Cloudflare Worker)

Babylovegrowth (AI SEO content tool) posts each article
to this Worker. The Worker turns it into a Jekyll post and opens a **pull request**
on `blg/<slug>`. Nothing goes live until the PR is merged into `main`.

Live at: `https://blog-webhook.lsobrinski.workers.dev`

## What each PR contains

- `_posts/YYYY-MM-DD-<slug>.md` in the site's post format (title, seo_title, date
  in America/Chicago, permalink `/blog/<slug>/`, description, tags, FAQ moved
  into `faq:` front matter so `_layouts/post.html` renders it and its schema)
- `assets/img/blog/<slug>.<ext>`, the hero image copied from their CDN
- Em and en dashes auto-replaced (house style); the PR body says how many
- JSON-LD script tags stripped (the layout emits BlogPosting + FAQPage)

## Review checklist (also in every PR body)

1. Category: defaults to `seo`; change to the right slug in `_data/categories.yml`.
2. Voice and facts against the rules brief.
3. Read the sentences where dashes were replaced.
4. Delete any FAQ section duplicated in the body.

Then merge. Re-sends of the same article update the same branch and PR.

## Settings

Vars (wrangler.toml): `GITHUB_REPO`, `BASE_BRANCH`, `SITE_URL`, `DEFAULT_CATEGORY`.
Secrets (dashboard, type Secret): `BLOG_WEBHOOK_SECRET` (from the Babylovegrowth
wizard), `GITHUB_TOKEN` (fine-grained PAT, this repo only, Contents and Pull
requests read/write).

## Turning it off

Babylovegrowth > Settings > Connect your website > Webhook > Disconnect. Then
delete the Worker and revoke the GitHub token. No site files depend on it.
