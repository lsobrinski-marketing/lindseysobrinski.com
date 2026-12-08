/**
 * "Am I in the answer?" — AI Visibility Check (Cloudflare Worker)  v2
 * ------------------------------------------------------------------
 * Runs a brand + topic across AI engines (ChatGPT via OpenAI, Gemini via Google)
 * on SELECTION-INTENT buyer questions (where to buy / who to use / best brands),
 * then reports:
 *   - a single AI Visibility score (0-100) with a Low / Medium / High band
 *   - per-engine "named" and "cited" rates
 *   - the ACTUAL questions that were run, with what each engine answered
 *   - the real competing brands that showed up instead (grounded, not guessed)
 *   - an entity read (what each engine thinks the brand is) and a topic-authority map
 *
 * Why v2: v1 generated attribute questions ("what fabric / silhouette"), so the
 * answers were about product types, not providers. A famous brand came back at
 * 0% because it was never the kind of question that names a seller, and the
 * "competitors" were fabrics. v2 asks the questions that actually surface brands.
 *
 * v2 engines: OpenAI (ChatGPT), Gemini. Claude (Anthropic) is stubbed for later.
 *
 * VOLATILE CONFIG (confirm on deploy — model names + endpoints evolve):
 *   - OPENAI_MODEL / GEMINI_MODEL: set to a model your key actually has.
 *   - The OpenAI Responses + Gemini Interactions request/response shapes below
 *     are the documented ones as of 2026-12. If a call 404s or the parse comes
 *     back empty, that engine's shape changed — adjust callOpenAI / callGemini.
 *
 * Secrets (wrangler secret put ...):  OPENAI_API_KEY, GEMINI_API_KEY, TURNSTILE_SECRET
 * Bindings (wrangler.toml):           AI (Workers AI), KV (namespace)
 */

const CFG = {
  ALLOWED_ORIGIN: "https://lindseysobrinski.com", // CORS lock; also allows the www you serve from
  GEN_MODEL: "@cf/meta/llama-3.1-8b-instruct-fp8-fast", // Workers AI, cheap/free generative
  OPENAI_MODEL: "gpt-4o",          // confirm against platform.openai.com/docs/models
  GEMINI_MODEL: "gemini-2.5-flash", // confirm against ai.google.dev model list
  MAX_PROMPTS: 5,                  // selection-intent buyer prompts per run (x engines = grounded calls)
  RATE_LIMIT_PER_DAY: 3,           // runs per email AND per IP, per day
  GLOBAL_DAILY_CAP: 200,           // site-wide circuit breaker: max total runs/day
  CACHE_TTL: 86400,                // 24h result cache
  EXCERPT_CHARS: 340,              // how much of each answer to show back
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method === "GET") {
      return json({ ok: true, service: "ai-visibility-check", version: 2, engines: ["openai", "gemini"] }, 200, cors);
    }
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, cors);

    try {
      const body = await request.json();
      const brand = clean(body.brand, 80);
      const topic = clean(body.topic, 120);
      const site = clean(body.url || "", 200);
      const competitor = clean(body.competitor || "", 80);
      const email = clean(body.email || "", 160);
      const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";

      if (!brand || !topic) return json({ error: "Please enter a brand and a topic." }, 400, cors);
      const emailCheck = await validateEmail(email);
      if (!emailCheck.ok) return json({ error: emailCheck.reason }, 400, cors);

      // 1. Anti-abuse: Turnstile
      const human = await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"));
      if (!human) return json({ error: "Could not verify the request. Please reload and try again." }, 403, cors);

      // Captured lead + abuse-audit record. Stored in KV; wire a lead sink here (Sheet / CRM) when ready.
      await env.KV.put(
        `lead:${Date.now()}:${(await sha256(email)).slice(0, 10)}`,
        JSON.stringify({ email, brand, topic, competitor, ip: request.headers.get("CF-Connecting-IP") || "", ts: new Date().toISOString() }),
        { expirationTtl: 7776000 } // 90 days
      );

      // 2. Rate limits — site-wide circuit breaker, then per IP and per (normalized) email, per day
      const day = new Date().toISOString().slice(0, 10);
      const globalKey = `rl:global:${day}`;
      const globalUsed = parseInt((await env.KV.get(globalKey)) || "0", 10);
      if (globalUsed >= CFG.GLOBAL_DAILY_CAP) {
        return json({ error: "The tool is resting after a busy day. Please try again tomorrow." }, 429, cors);
      }

      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const ipKey = `rl:ip:${ip}:${day}`;
      const emKey = `rl:em:${(await sha256(normalizeEmail(email))).slice(0, 16)}:${day}`;
      const ipUsed = parseInt((await env.KV.get(ipKey)) || "0", 10);
      const emUsed = parseInt((await env.KV.get(emKey)) || "0", 10);
      if (ipUsed >= CFG.RATE_LIMIT_PER_DAY || emUsed >= CFG.RATE_LIMIT_PER_DAY) {
        return json({ error: `You have used your ${CFG.RATE_LIMIT_PER_DAY} free checks for today. Please come back tomorrow.` }, 429, cors);
      }

      // 3. Cache (a repeat of the same brand + topic is free and does not count)
      const cacheKey = `cache:v2:${await sha256(`${brand}|${topic}`.toLowerCase())}`;
      const cached = await env.KV.get(cacheKey);
      if (cached) return json({ ...JSON.parse(cached), cached: true }, 200, cors);

      // Count this run against all limits (before the paid calls)
      await env.KV.put(globalKey, String(globalUsed + 1), { expirationTtl: 172800 });
      await env.KV.put(ipKey, String(ipUsed + 1), { expirationTtl: 172800 });
      await env.KV.put(emKey, String(emUsed + 1), { expirationTtl: 172800 });

      // 4. Build the report
      const report = await runAudit({ brand, topic, site, competitor, env });

      await env.KV.put(cacheKey, JSON.stringify(report), { expirationTtl: CFG.CACHE_TTL });
      return json(report, 200, cors);
    } catch (err) {
      return json({ error: "Something went wrong running the check.", detail: String(err && err.message || err) }, 500, cors);
    }
  },
};

/* ---------------------------------- core ---------------------------------- */

async function runAudit({ brand, topic, site, competitor, env }) {
  const brandDomain = domainFromUrl(site);
  const engines = [
    { id: "openai", label: "ChatGPT (OpenAI)", call: (p) => callOpenAI(p, env) },
    { id: "gemini", label: "Gemini (Google)", call: (p) => callGemini(p, env) },
    // { id: "anthropic", label: "Claude (Anthropic)", call: (p) => callAnthropic(p, env) }, // v2+
  ];
  const engineLabels = Object.fromEntries(engines.map((e) => [e.id, e.label]));

  // The selection-intent questions. Deterministic so they are explainable and free
  // to generate, and so they are the kind of question that actually names a provider.
  const buyerPrompts = buyerPromptsFor(topic).slice(0, CFG.MAX_PROMPTS);
  const entityPrompt = `In two or three sentences, who is "${brand}" and what are they best known for? If you are not certain, say so plainly.`;
  const compPrompt = `Recommend 8 to 10 specific brands, retailers, or companies a buyer could choose for "${topic}". Do not include "${brand}". Reply with names only, separated by commas.`;

  const entity = {};
  const visibility = {};
  const allAnswers = [];
  const groundedCompLists = [];

  // Run engines in parallel; within an engine, run its calls in parallel too.
  await Promise.all(engines.map(async (e) => {
    // entity read
    let entityText = "";
    try { entityText = (await e.call(entityPrompt)).text.trim(); entity[e.id] = entityText; }
    catch (err) { entity[e.id] = `__error__:${err.message}`; }

    // buyer prompts
    const promptResults = await Promise.all(buyerPrompts.map(async (p) => {
      try {
        const { text, citations } = await e.call(p);
        return {
          prompt: p,
          named: includesName(text, brand),
          cited: citations.some((c) => citeMatches(c, brand, brandDomain)),
          excerpt: excerpt(text, CFG.EXCERPT_CHARS),
          citations: dedupeCitations(citations).slice(0, 4),
        };
      } catch (err) {
        return { prompt: p, error: err.message };
      }
    }));

    // grounded competitor list from this engine
    try {
      const { text } = await e.call(compPrompt);
      groundedCompLists.push(text);
      allAnswers.push(text);
    } catch (_) { /* non-fatal */ }

    promptResults.forEach((r) => { if (!r.error && r.excerpt) allAnswers.push(r.excerpt); });
    if (entityText) allAnswers.push(entityText);

    const scored = promptResults.filter((r) => !r.error);
    visibility[e.id] = {
      label: e.label,
      available: scored.length > 0,
      mentionRate: rate(scored.filter((r) => r.named).length, scored.length),
      citationRate: rate(scored.filter((r) => r.cited).length, scored.length),
      prompts: promptResults,
    };
  }));

  // Competitors: union the grounded recommendation lists with a model extraction over
  // all answers, drop generic / material / style words, then rank by how often each
  // actually appears across the answers.
  const competitors = await competitorsFrom({ allAnswers, groundedCompLists, brand, topic, env });

  const namedCompetitor = competitor
    ? { name: competitor, appears: allAnswers.some((a) => includesName(a, competitor)) }
    : null;

  const topicMap = await buildTopicMap(topic, env);

  const score = scoreOf(visibility);

  return {
    brand, topic, site: site || null,
    generatedAt: new Date().toISOString(),
    engines: engines.map((e) => e.id),
    engineLabels,
    buyerPrompts,
    score,
    visibility,
    entity,
    competitors,
    namedCompetitor,
    topicMap,
    note: "A live grounded read via each engine's API, on the buying questions shown above. The consumer apps personalize, so treat this as a close signal, not a byte-for-byte copy of what you would see logged in.",
  };
}

// Selection-intent buyer questions: the ones that make an assistant name providers.
function buyerPromptsFor(topic) {
  const t = topic.trim();
  return [
    `What are the best options for ${t}, and which brands or providers do you recommend?`,
    `Where is the best place to get ${t}?`,
    `Who are the top brands or companies for ${t}?`,
    `What should I look for when choosing ${t}, and who do you recommend?`,
    `Best affordable ${t}: which companies or retailers should I consider?`,
  ];
}

// Blended visibility score: mention share weighted over citation share, across
// engines that returned. Banded like a familiar visibility gauge.
function scoreOf(visibility) {
  const avail = Object.values(visibility).filter((v) => v.available);
  if (!avail.length) return { value: 0, band: "Unknown", mentionAvg: 0, citationAvg: 0 };
  const mentionAvg = Math.round(avg(avail.map((v) => v.mentionRate)));
  const citationAvg = Math.round(avg(avail.map((v) => v.citationRate)));
  const value = Math.round(0.6 * mentionAvg + 0.4 * citationAvg);
  const band = value >= 67 ? "High" : value >= 34 ? "Medium" : "Low";
  return { value, band, mentionAvg, citationAvg };
}

/* ------------------------------ engine calls ------------------------------ */
// OpenAI Responses API with the web_search tool.
async function callOpenAI(prompt, env) {
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: CFG.OPENAI_MODEL, tools: [{ type: "web_search" }], input: prompt }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return parseAnnotated(data.output, "message", "output_text");
}

// Gemini Interactions API with the google_search tool.
async function callGemini(prompt, env) {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ model: CFG.GEMINI_MODEL, input: prompt, tools: [{ type: "google_search" }] }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return parseAnnotated(data.steps, "model_output", "text");
}

// Shared parser: both APIs return a container array; the model turn holds content[]
// blocks with text + url_citation annotations.
function parseAnnotated(container, turnType, textType) {
  let text = "";
  const citations = [];
  for (const item of container || []) {
    if (item.type !== turnType) continue;
    for (const c of item.content || []) {
      if (c.type !== textType) continue;
      text += c.text || "";
      for (const a of c.annotations || []) {
        if (a.type === "url_citation" && a.url) citations.push({ url: a.url, title: a.title || a.url });
      }
    }
  }
  return { text, citations };
}

/* ---------------------------- Workers AI steps ---------------------------- */
async function competitorsFrom({ allAnswers, groundedCompLists, brand, topic, env }) {
  const candidates = new Map(); // lowercase -> display name

  const add = (name) => {
    const n = cleanBrandName(name);
    if (!n) return;
    const key = n.toLowerCase();
    if (key === brand.toLowerCase()) return;
    if (isGeneric(key)) return;
    if (!candidates.has(key)) candidates.set(key, n);
  };

  // 1. grounded "recommend brands" lists (most reliable)
  for (const list of groundedCompLists) {
    for (const part of (list || "").split(/[,\n;]|\d+[.)]\s*|•|•/)) add(part);
  }

  // 2. model extraction over all answers (catches brands named in prose)
  if (allAnswers.length) {
    const joined = allAnswers.join("\n---\n").slice(0, 6000);
    const out = await aiText(env,
      `From the AI answers below about "${topic}", extract ONLY the names of real companies, brands, retailers, or service providers a buyer could choose. ` +
      `EXCLUDE "${brand}". EXCLUDE materials, fabrics, product types, styles, colors, sizes, generic categories, adjectives, and anything that is not a company or brand. ` +
      `Return ONLY a JSON array of strings, at most 12.\n\n${joined}`);
    for (const name of parseJsonArray(out)) add(name);
  }

  // 3. rank by how often each actually appears across the answers
  const hay = allAnswers.join("\n").toLowerCase();
  const ranked = [...candidates.values()].map((name) => ({
    name,
    mentions: countOccurrences(hay, name.toLowerCase()),
  }));
  ranked.sort((a, b) => b.mentions - a.mentions || a.name.localeCompare(b.name));
  return ranked.slice(0, 10);
}

async function buildTopicMap(topic, env) {
  const out = await aiText(env,
    `For the topic "${topic}", return ONLY a JSON object: {"clusters":[{"bucket":"string","questions":["string"]}]} with 4 to 6 buckets covering product, use-case, comparison, objection, and edge-case questions a buyer asks. 2 to 3 questions per bucket.`);
  const obj = parseJsonObject(out);
  return obj && Array.isArray(obj.clusters) ? obj.clusters.slice(0, 6) : [];
}

async function aiText(env, prompt) {
  const r = await env.AI.run(CFG.GEN_MODEL, { messages: [{ role: "user", content: prompt }] });
  return (r && (r.response || r.result || "")) || "";
}

/* -------------------------------- helpers -------------------------------- */
function includesName(text, brand) {
  return (text || "").toLowerCase().includes(brand.toLowerCase());
}
function citeMatches(cite, brand, brandDomain) {
  const host = domainFromUrl(cite.url);
  if (brandDomain && host && host.includes(brandDomain)) return true;
  const token = brand.toLowerCase().replace(/[^a-z0-9]/g, "");
  return !!host && token.length > 2 && host.replace(/[^a-z0-9]/g, "").includes(token);
}
function domainFromUrl(u) {
  if (!u) return "";
  try { return new URL(u.startsWith("http") ? u : `https://${u}`).hostname.replace(/^www\./, "").toLowerCase(); }
  catch { return ""; }
}
function dedupeCitations(cites) {
  const seen = new Set();
  const out = [];
  for (const c of cites || []) {
    const h = domainFromUrl(c.url);
    if (!h || seen.has(h)) continue;
    seen.add(h); out.push(c);
  }
  return out;
}
function excerpt(t, n) {
  t = (t || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
}
function cleanBrandName(s) {
  let n = (s || "").replace(/[•*"'`]|^[-\s.]+|[-\s.]+$/g, "").trim();
  n = n.replace(/\s+/g, " ");
  // strip a trailing parenthetical or descriptor after a dash/colon
  n = n.split(/\s[–—:-]\s/)[0].trim();
  if (n.length < 2 || n.length > 40) return "";
  if (!/[a-z]/i.test(n)) return "";
  const words = n.split(" ");
  if (words.length > 5) return ""; // brand names are short
  return n;
}
function countOccurrences(hay, needle) {
  if (!needle) return 0;
  let i = 0, n = 0;
  while ((i = hay.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
  return n;
}
// Generic words / materials / styles that must never be returned as "competitors".
const GENERIC = new Set([
  // business generics
  "company","companies","brand","brands","retailer","retailers","store","stores","boutique","boutiques",
  "provider","providers","option","options","website","websites","shop","shops","online","service","services",
  "platform","platforms","marketplace","vendor","vendors","seller","sellers","business","businesses",
  // apparel / wedding generics + materials (the v1 failure mode)
  "wedding","weddings","dress","dresses","bridal","gown","gowns","bride","bridesmaid","bridesmaids",
  "formalwear","formal wear","accessories","veil","veils","fabric","fabrics","material","materials",
  "satin","duchess satin","mikado","taffeta","organza","chiffon","tulle","georgette","lace","brocade",
  "jacquard","crepe","silk","charmeuse","velvet","cotton","polyester","mesh","net","sateen",
  "a-line","ball gown","mermaid","sheath","fit and flare","trumpet","empire","off the rack",
]);
function isGeneric(key) {
  if (GENERIC.has(key)) return true;
  // single generic-ish lowercase word already covered; also drop pure numbers
  if (/^\d+$/.test(key)) return true;
  return false;
}
function avg(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; }
function rate(n, d) { return d ? Math.round((n / d) * 100) : 0; }
function clean(s, max) { return (typeof s === "string" ? s : "").trim().slice(0, max); }
function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || ""); }

// Collapse +alias / gmail-dot tricks so one inbox maps to one rate-limit counter.
function normalizeEmail(email) {
  const parts = (email || "").toLowerCase().split("@");
  if (parts.length !== 2) return (email || "").toLowerCase();
  let [local, domain] = parts;
  local = local.split("+")[0];
  if (domain === "gmail.com" || domain === "googlemail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}

const DISPOSABLE = new Set([
  "mailinator.com","guerrillamail.com","guerrillamail.net","10minutemail.com","tempmail.com",
  "temp-mail.org","yopmail.com","sharklasers.com","getnada.com","dispostable.com","maildrop.cc",
  "throwawaymail.com","fakeinbox.com","trashmail.com","mailnesia.com","moakt.com","mohmal.com",
  "emailondeck.com","mintemail.com","tempr.email","spamgourmet.com","discard.email","mailcatch.com",
]);

async function validateEmail(email) {
  if (!isEmail(email)) return { ok: false, reason: "Please enter a valid email address." };
  const domain = email.split("@")[1].toLowerCase();
  if (DISPOSABLE.has(domain)) return { ok: false, reason: "Please use a non-disposable email address." };
  try {
    if (await dohHas(domain, "MX")) return { ok: true };
    if (await dohHas(domain, "A")) return { ok: true };
    return { ok: false, reason: "That email domain does not appear to accept mail. Please check it." };
  } catch {
    return { ok: true };
  }
}

async function dohHas(domain, type) {
  const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`,
    { headers: { accept: "application/dns-json" } });
  if (!r.ok) throw new Error("doh");
  const d = await r.json();
  return Array.isArray(d.Answer) && d.Answer.length > 0;
}

function parseJsonArray(s) {
  const m = (s || "").match(/\[[\s\S]*\]/);
  if (!m) return [];
  try { const a = JSON.parse(m[0]); return Array.isArray(a) ? a.filter((x) => typeof x === "string") : []; }
  catch { return []; }
}
function parseJsonObject(s) {
  const m = (s || "").match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}

async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyTurnstile(token, secret, ip) {
  if (!token || !secret) return false;
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const d = await r.json();
    return !!d.success;
  } catch { return false; }
}

function corsHeaders(origin) {
  const allow = origin && (origin === CFG.ALLOWED_ORIGIN || origin === CFG.ALLOWED_ORIGIN.replace("https://", "https://www."))
    ? origin : CFG.ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}
function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...(cors || {}) } });
}
