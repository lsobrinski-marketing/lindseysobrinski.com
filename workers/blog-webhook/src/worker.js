// Babylovegrowth -> lindseysobrinski.com blog webhook.
//
// Babylovegrowth POSTs one article as JSON (contract:
// https://www.babylovegrowth.ai/docs/integrations/webhook). This Worker turns
// it into a Jekyll post in the site repo and opens a pull request. Nothing goes
// live until the PR is merged into main, which triggers the GitHub Pages build.
//
// Per article, on branch blg/<slug>:
//   _posts/YYYY-MM-DD-<slug>.md          front matter in the site's post format
//   assets/img/blog/<slug>.<ext>         hero image, copied from their CDN
// Re-sends of the same article (retries, edits) update the same branch and PR.
//
// Secrets (Worker > Settings > Variables and Secrets, type "Secret"):
//   BLOG_WEBHOOK_SECRET  the token from the Babylovegrowth webhook wizard
//   GITHUB_TOKEN         fine-grained PAT, this repo only, Contents + Pull requests: read/write
// Plain vars (wrangler.toml [vars], or the dashboard as "Text"):
//   GITHUB_REPO   lsobrinski-marketing/lindseysobrinski.com
//   BASE_BRANCH   main
//   SITE_URL      https://lindseysobrinski.com
//   DEFAULT_CATEGORY  seo   (must match a slug in _data/categories.yml)

const GH = 'https://api.github.com';

export default {
  async fetch(request, env) {
    if (request.method === 'GET') {
      return json({ ok: true, service: 'blog-webhook' });
    }
    if (request.method !== 'POST') {
      return json({ success: false, error: 'Method not allowed' }, 405);
    }
    if (!authorized(request, env)) {
      return json({ success: false, error: 'Invalid token' }, 401);
    }

    let article;
    try {
      article = await request.json();
    } catch {
      return json({ success: false, error: 'Body is not valid JSON' }, 400);
    }

    const slug = cleanSlug(article.slug || article.title || '');
    if (!slug || !article.title) {
      return json({ success: false, error: 'Article needs a title and slug' }, 400);
    }

    try {
      const pr = await publishAsPullRequest(article, slug, env);
      const site = (env.SITE_URL || 'https://lindseysobrinski.com').replace(/\/$/, '');
      // The page is live only after the PR is merged. Babylovegrowth verifies the
      // link and silently skips it if it doesn't load yet, then finds the post
      // later via the sitemap (or "Check now" in their dashboard).
      return json({ success: true, link: `${site}/blog/${slug}/`, pull_request: pr.html_url });
    } catch (err) {
      const status = err.status && err.status >= 500 ? 502 : 500;
      return json({ success: false, error: `GitHub: ${err.message}` }, status);
    }
  },
};

// ---------- auth ----------

function authorized(request, env) {
  const secret = env.BLOG_WEBHOOK_SECRET || '';
  const bearer = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const sent = bearer || request.headers.get('x-api-key') || '';
  return secret.length > 0 && safeEqual(sent, secret);
}

function safeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// ---------- article -> Jekyll post ----------

function cleanSlug(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

// House style: no em or en dashes anywhere. Counted so the PR can say so.
function stripDashes(text, counter) {
  return String(text ?? '')
    .replace(/(\d)\s*[–—]\s*(\d)/g, (_, a, b) => { counter.n++; return `${a} to ${b}`; })
    .replace(/\s*—\s*/g, () => { counter.n++; return ', '; })
    .replace(/\s+–\s+/g, () => { counter.n++; return ', '; })
    .replace(/–/g, () => { counter.n++; return '-'; });
}

function yamlStr(s) {
  // JSON strings are valid YAML double-quoted scalars.
  return JSON.stringify(String(s ?? '').replace(/\s+/g, ' ').trim());
}

function htmlToText(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function faqFrom(article) {
  const ld = article.faqJsonLd;
  const items = ld && Array.isArray(ld.mainEntity) ? ld.mainEntity : [];
  return items
    .map((q) => ({
      q: htmlToText(q.name),
      a: htmlToText(q.acceptedAnswer && q.acceptedAnswer.text),
    }))
    .filter((f) => f.q && f.a);
}

// Splits markdown into the text before the first "## " and one chunk per H2.
function h2Sections(md) {
  const parts = md.split(/\n(?=## )/);
  return { head: parts[0], sections: parts.slice(1) };
}

// "## FAQ" with "### Question" + answer paragraphs -> faq front matter, so the
// layout renders it once with FAQPage schema. Returns the remaining markdown.
function extractFaq(md) {
  const { head, sections } = h2Sections(md);
  const faq = [];
  const kept = sections.filter((s) => {
    if (!/^##\s+(FAQ|FAQs|Frequently asked questions)\s*$/im.test(s.split('\n')[0])) return true;
    for (const block of s.split(/\n(?=### )/).slice(1)) {
      const [qLine, ...rest] = block.split('\n');
      const q = qLine.replace(/^###\s+/, '').trim();
      const a = rest.join('\n').replace(/\s+/g, ' ').trim();
      if (q && a) faq.push({ q, a });
    }
    return faq.length === 0; // keep the section if nothing parsed
  });
  return { md: [head, ...kept].join('\n'), faq };
}

function cleanBody(markdown) {
  let md = String(markdown ?? '').replace(/\r\n/g, '\n');
  // JSON-LD is emitted by _layouts/post.html; never duplicate it from the body.
  md = md.replace(/<script[\s\S]*?<\/script>/gi, '');
  // The layout prints the title; drop a leading H1 that repeats it.
  md = md.replace(/^\s*#\s+.*\n+/, '');
  // The layout shows the hero; drop a leading image that repeats it.
  md = md.replace(/^\s*!\[[^\]]*\]\([^)]*\)\s*\n+/, '');
  // The layout builds its own outline; drop a hand-written TOC section.
  const { head, sections } = h2Sections(md);
  md = [head, ...sections.filter((s) => !/^##\s+Table of contents\s*$/i.test(s.split('\n')[0]))].join('\n');
  // Vendor credit lines ("Made with help from…", "Created with help from…", or
  // any line that is only a link to babylovegrowth.ai), wherever they appear.
  md = md.replace(/^[ \t]*\[[^\]\n]*\]\(https?:\/\/(?:www\.)?babylovegrowth\.ai[^)\n]*\)[ \t]*$/gim, '');
  md = md.replace(/^[ \t]*[^\n]{0,40}with help from BabyLoveGrowth[^\n]{0,40}$/gim, '');
  const out = extractFaq(md);
  return { md: out.md.replace(/\n{3,}/g, '\n\n').trim() + '\n', faq: out.faq };
}

function chicagoDate(iso) {
  const d = iso ? new Date(iso) : new Date();
  const safe = isNaN(d) ? new Date() : d;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      timeZoneName: 'shortOffset',
    }).formatToParts(safe).map((p) => [p.type, p.value]),
  );
  const off = (parts.timeZoneName || 'GMT-6').replace('GMT', '');
  const m = off.match(/^([+-])(\d{1,2})(?::?(\d{2}))?$/);
  const offset = m ? `${m[1]}${m[2].padStart(2, '0')}${m[3] || '00'}` : '-0600';
  const hour = parts.hour === '24' ? '00' : parts.hour;
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    stamp: `${parts.year}-${parts.month}-${parts.day} ${hour}:${parts.minute}:${parts.second} ${offset}`,
  };
}

function buildPost(article, slug, heroPath, dashes) {
  const date = chicagoDate(article.createdAt);
  const title = stripDashes(article.title, dashes);
  const description = stripDashes(article.metaDescription || '', dashes);
  const keywords = String(article.keywords || '').split(',').map((k) => k.trim()).filter(Boolean);
  const cleaned = cleanBody(article.content_markdown || htmlToText(article.content_html));
  const ldFaq = faqFrom(article);
  const faq = (ldFaq.length ? ldFaq : cleaned.faq).map((f) => ({ q: stripDashes(f.q, dashes), a: stripDashes(f.a, dashes) }));
  const body = stripDashes(cleaned.md, dashes);

  const fm = [
    '---',
    'layout: post',
    `title: ${yamlStr(title)}`,
    `seo_title: ${yamlStr(title)}`,
    `date: ${date.stamp}`,
    `slug: ${slug}`,
    `permalink: /blog/${slug}/`,
    '# Check the category: must be a slug in _data/categories.yml.',
    `category: ${article.category || ''}`,
  ];
  if (heroPath) {
    fm.push(`hero: ${heroPath}`, `image: ${heroPath}`);
    fm.push(`hero_alt: ${yamlStr(stripDashes(article.heroImageAlt || title, dashes))}`);
  }
  fm.push(`description: ${yamlStr(description)}`);
  if (keywords.length) fm.push(`tags: [${keywords.map(yamlStr).join(', ')}]`);
  fm.push('source: babylovegrowth');
  fm.push(`blg_id: ${Number(article.id) || 0}`);
  if (faq.length) {
    fm.push('faq:');
    for (const f of faq) {
      fm.push(`  - q: ${yamlStr(f.q)}`, `    a: ${yamlStr(f.a)}`);
    }
  }
  fm.push('---', '');

  return {
    path: `_posts/${date.day}-${slug}.md`,
    content: fm.join('\n') + '\n' + body,
    faqCount: faq.length,
    title,
  };
}

// ---------- GitHub ----------

async function gh(env, path, opts = {}) {
  const res = await fetch(`${GH}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'lindseysobrinski-blog-webhook',
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (res.status === 404 && opts.allow404) return null;
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(`${res.status} ${data.message || res.statusText} (${path})`);
    e.status = res.status;
    throw e;
  }
  return data;
}

function b64FromString(s) {
  return b64FromBytes(new TextEncoder().encode(s));
}

function b64FromBytes(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function putFile(env, repo, branch, path, contentB64, message) {
  const existing = await gh(env, `/repos/${repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(branch)}`, { allow404: true });
  if (existing && existing.content && existing.content.replace(/\n/g, '') === contentB64) return;
  await gh(env, `/repos/${repo}/contents/${encodeURI(path)}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: contentB64,
      branch,
      ...(existing && existing.sha ? { sha: existing.sha } : {}),
    }),
  });
}

async function fetchHero(url) {
  if (!url || !/^https:\/\//i.test(url)) return null;
  const res = await fetch(url, { cf: { cacheTtl: 0 } });
  if (!res.ok) return null;
  const type = (res.headers.get('content-type') || '').toLowerCase();
  const ext = type.includes('png') ? 'png'
    : type.includes('webp') ? 'webp'
    : type.includes('jpeg') || type.includes('jpg') ? 'jpg'
    : (url.match(/\.(png|jpe?g|webp)(?:\?|$)/i) || [])[1]?.toLowerCase().replace('jpeg', 'jpg');
  if (!ext) return null;
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length > 8 * 1024 * 1024) return null;
  return { ext, b64: b64FromBytes(bytes) };
}

async function publishAsPullRequest(article, slug, env) {
  const repo = env.GITHUB_REPO || 'lsobrinski-marketing/lindseysobrinski.com';
  const base = env.BASE_BRANCH || 'main';
  const branch = `blg/${slug}`;
  const owner = repo.split('/')[0];

  // Branch: create from main, or reuse it on a re-send.
  const ref = await gh(env, `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`, { allow404: true });
  if (!ref) {
    const baseRef = await gh(env, `/repos/${repo}/git/ref/heads/${encodeURIComponent(base)}`);
    await gh(env, `/repos/${repo}/git/refs`, {
      method: 'POST',
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: baseRef.object.sha }),
    });
  }

  article.category = article.category || env.DEFAULT_CATEGORY || 'seo';

  let heroPath = null;
  const hero = article.featureImageEnabled === false ? null : await fetchHero(article.heroImageUrl).catch(() => null);
  if (hero) {
    heroPath = `/assets/img/blog/${slug}.${hero.ext}`;
    await putFile(env, repo, branch, heroPath.slice(1), hero.b64, `Babylovegrowth hero image: ${slug}`);
  }

  const dashes = { n: 0 };
  const post = buildPost(article, slug, heroPath, dashes);

  // In-body images: copy each into the repo so posts survive cancelling the
  // vendor (their CDN links would break). Drop the vendor's screenshot of this
  // site, which they insert near the CTA.
  let n = 0;
  const images = [...post.content.matchAll(/!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g)];
  for (const [whole, alt, url] of images) {
    if (/^lindsey\s*sobrinski(\.com)?$/i.test(alt.trim())) {
      post.content = post.content.replace(new RegExp(`\\n*${whole.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n*`), '\n\n');
      continue;
    }
    const img = await fetchHero(url).catch(() => null);
    if (!img) continue;
    n += 1;
    const path = `/assets/img/blog/${slug}-${n}.${img.ext}`;
    await putFile(env, repo, branch, path.slice(1), img.b64, `Babylovegrowth image ${n}: ${slug}`);
    post.content = post.content.split(`](${url})`).join(`](${path})`);
  }
  await putFile(env, repo, branch, post.path, b64FromString(post.content), `Babylovegrowth article: ${post.title}`);

  const open = await gh(env, `/repos/${repo}/pulls?state=open&head=${encodeURIComponent(`${owner}:${branch}`)}`);
  if (open.length) return open[0];

  const checklist = [
    `New article from Babylovegrowth (id ${article.id}, keyword "${article.keywords || ''}").`,
    '',
    `Will publish at: ${(env.SITE_URL || 'https://lindseysobrinski.com').replace(/\/$/, '')}/blog/${slug}/`,
    '',
    'Nothing is live until this PR is merged. Merge to publish; close it to reject.',
    '',
    'Before merging, check:',
    `- [ ] Category is right (set to \`${article.category}\`; must be a slug in \`_data/categories.yml\`)`,
    '- [ ] Voice and facts match the rules brief',
    `- [ ] Dashes: ${dashes.n} em/en dash${dashes.n === 1 ? '' : 'es'} auto-replaced; read those sentences`,
    `- [ ] Hero image: ${heroPath ? `\`${heroPath}\`` : 'none sent; add one or the post uses the site default'}`,
    `- [ ] FAQ: ${post.faqCount} item${post.faqCount === 1 ? '' : 's'} in front matter (rendered once, with FAQPage schema)`,
  ].join('\n');

  return gh(env, `/repos/${repo}/pulls`, {
    method: 'POST',
    body: JSON.stringify({
      title: `Blog (Babylovegrowth): ${post.title}`,
      head: branch,
      base,
      body: checklist,
    }),
  });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
