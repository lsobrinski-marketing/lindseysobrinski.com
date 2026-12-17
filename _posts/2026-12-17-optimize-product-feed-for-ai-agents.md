---
title: "How to optimize your product feed for AI shopping agents"
seo_title: "Optimize your product feed for AI shopping agents"
date: 2026-12-17 10:00:00 -0600
category: ecommerce-seo
hero: /assets/img/blog/optimize-product-feed-for-ai-agents.png
image: /assets/img/blog/optimize-product-feed-for-ai-agents.png
hero_title: "Fix the|feed"
hero_motif: nodes
hero_alt: "A checklist on a screen beside a product feed file, with an AI agent reading the feed and green checks appearing next to GTIN, price, availability, and attribute fields."
tags: [AI commerce, product feed, Google Merchant Center, feed optimization, AI shopping, AEO]
description: "A step-by-step checklist to make an existing product feed readable by AI shopping agents, the attributes that matter, and the mistakes that break it."
faq:
  - q: How do I make my product feed readable by AI search engines?
    a: >-
      Clear feed disapprovals first, add a GTIN or MPN to every product, make
      titles specific, keep price and availability live and matched to the page,
      then add the attributes AI surfaces read: product highlights, structured
      details, variants, and product questions and answers. Fix them in that order,
      because a disapproved or unidentified product is invisible no matter how good
      its other fields are.
  - q: What is the single highest-impact feed fix?
    a: >-
      Clearing disapprovals. A disapproved product is invisible to an agent no
      matter how good its other fields are, so fixing approvals usually returns the
      most, fastest. Only once the feed is approved and flowing does adding
      attributes return anything.
  - q: Do ChatGPT and Perplexity use the same feed as Google Shopping?
    a: >-
      Not the same feed, but overlapping fields. Google's AI surfaces read your
      Merchant Center feed through the Shopping Graph. ChatGPT requires a separate
      feed built to OpenAI's own spec, which shares most field names with Google's.
      Perplexity accepts Google-format feeds through its own merchant program. A
      clean, complete Merchant Center feed is the foundation, and ChatGPT needs its
      own build on top.
  - q: How do I measure whether feed optimization worked?
    a: >-
      Track presence and citation share in AI answers before and after, then prove
      the revenue with a geo or audience holdout rather than a platform-reported
      figure. AI-referred traffic is small and tracked late, so the attributed
      number over-credits it. A holdout tells you what the feed work actually
      added.
---

To make a product feed readable by AI shopping agents, fix it in this order: clear every disapproval, add a resolvable GTIN or MPN to every product, make titles specific, keep price and availability live and matched to the page, then add the attributes agents now read. The feed is the catalog an agent queries, so each gap is a product it cannot recommend.

<figure class="figure">
  <img src="/assets/img/blog/optimize-product-feed-for-ai-agents-checklist.png" alt="A feed checklist, clear disapprovals, GTIN identifiers, live price and stock, specific titles, and AI attributes, flowing into an AI-readable product feed card that a shopping agent reads." loading="lazy" width="1200" height="675" style="width:100%;height:auto;border-radius:12px;">
  <figcaption>The fix order: clear disapprovals first, then add identifiers, keep price and stock live, make titles specific, and fill in the AI attributes. Each one makes more of the feed readable to the agent on the right.</figcaption>
</figure>

## Start with disapprovals, not attributes

Before you add anything, fix what is already broken. A feed with unresolved disapprovals is a feed with products an agent never sees. Pull the disapproval report in Merchant Center, group it by reason, and clear the biggest buckets first. The common causes are predictable: a price or availability that does not match the landing page, a missing or invalid identifier, an image problem, or a policy flag. Each one suppresses the product entirely, and Google's AI surfaces inherit that eligibility, so a product disapproved for Shopping is also absent from AI Mode and Gemini. The Diagnostics view in Merchant Center groups the errors by reason, which is where to start.

This is usually the fastest lift, because a disapproved product contributes zero regardless of how good its other fields are. Only once the feed is approved and flowing does adding attributes return anything.

## What are the required fields, in priority order?

An agent needs identity, then commerce basics, then specificity, in that order.

Identity is a GTIN or MPN plus brand on every product. The identifier is how an agent ties your product to data from other sources and confirms it is real, and products without one are the hardest to surface. Put it in the on-page Product schema too, because a feed-only identifier leaves [the page an island an AI crawler cannot connect](/blog/gtin-connects-your-marketplace-reviews/).

Commerce basics are price and availability, approved and current. These are the fields an agent checks before it will consider sending a shopper to buy, and they are the fields most likely to drift out of sync with the page.

Specificity is titles that say what the product is, the correct Google product category, clean primary images, and the core attributes for your vertical: size, color, material, gender, age group. A specific title is not a marketing name. "Merino crew sweater, charcoal, men's" works. "The Weekender" does not.

## Which AI attributes do agents read now?

Past the basics, AI surfaces read a newer set of attributes that Google added for conversational shopping, and most catalogs have left them empty. Filling them is how you move from merely present to actually chosen for a specific question.

Add product highlights, which are short benefit lines, four to six recommended, each up to one hundred fifty characters, benefits rather than specs. Add structured product details, the section, attribute, and value trios where the real specs live, up to one hundred per product. Tie your variants together so every color and size of one product is grouped as the same item. Add product questions and answers, up to thirty pairs, so the agent can answer "is it machine washable" or "does it come in a tall" from a field instead of guessing. Attach linked documents such as a spec sheet or manual, and submit a popularity signal where your platform supports one. Two of these have rules worth knowing before you start: grouping variants takes one shared group identifier and a single consistent group title across the set, not variant-specific words in it, and a linked document has to be crawlable without a login or the agent cannot open it.

These are the fields that let an agent answer a shopper's real question instead of returning a generic match. A paragraph of copy that mentions the material is not the same as a material attribute the agent can filter on.

## Is it one feed, or several?

It is several, and treating it as one is a common and expensive mistake. Google's AI surfaces, AI Mode, AI Overviews, and Gemini, read your Merchant Center feed through the Shopping Graph. ChatGPT does not read that feed. It requires a separate feed built to OpenAI's own product spec, which shares most of its field names with Google's format but is its own submission with its own flags. Perplexity accepts Google-format feeds through its own merchant program.

So the practical sequence is: get the Merchant Center feed clean and complete first, because it is the foundation and the widest-reach surface, then build the ChatGPT feed to OpenAI's spec on top of the same product data. The work compounds, because the data discipline is identical across all three. What differs is the submission, not the facts. Whether an [AI agent can actually buy from you](/blog/can-an-ai-agent-buy-from-you/) at the end of that answer is a separate question about checkout, and the rails there are still consolidating.

## How do you keep the feed and the page in parity?

An optimized feed still fails if it disagrees with the page. If the feed says in stock at forty dollars and the page says sold out at forty-five, the agent drops you, because it will not recommend a purchase on data it cannot trust. Put Product schema on the page, match it to the feed on price, availability, and title, and make sure both reflect what the shopper actually sees. Google cross-checks the feed, the markup, and the displayed page, and treats any mismatch as a reason to doubt all three.

Treat parity as a release check, not a one-time setup. The delivery promise is the sharpest case: the same [date a shopper needs to trust](/blog/delivery-date-schema-for-ai-agents/) is the field an agent needs to verify, so a stale estimate quietly costs you both.

## What mistakes break a feed for agents?

A handful of errors account for most of the damage:

- Price or a key spec that lives only in an image, so no field carries the value.
- Vague titles that read well to a person and tell a machine nothing.
- Availability that updates once a day while stock moves hourly, so the feed is confidently wrong.
- No GTIN, so the product cannot be corroborated against any other source.
- Marketing copy stuffed into the highlight and detail fields, which Google rejects, because those fields are for benefits and specs, not price, keywords, or store links.

Each one reads to an agent as missing or untrustworthy data, and the result is the same: the product is not in the consideration set. The checkout-facing version of the same discipline is the groundwork under [Merchant Center for AI checkout](/blog/merchant-center-for-ai-checkout/).

## How do you prove the feed work paid?

Feed work is measurable, so measure it. Track your presence and citation share in AI surfaces before and after, which is the leading indicator, then prove the revenue with a holdout rather than a platform-reported number. AI-referred traffic is small and tracked late, so the attributed figure over-credits it. A geo or audience holdout tells you what the feed work actually added, which is the number a finance team will fund the next round on. See [how to run a geo holdout test](/blog/how-to-run-a-geo-holdout-test/). That controlled number is what funds the next round of work, not the one the dashboard reports.

## Where this sits

This is the how-to under the feed guide. For what an agent-ready feed contains end to end, see [agent-readable product feeds](/blog/agent-readable-product-feeds/). For what "machine-readable" means in the first place, see [what machine-readable product data actually means](/blog/what-makes-product-data-machine-readable/). Both sit under the [AI commerce hub](/seo-aeo-geo/ai-commerce/).

## Sources

- Google Search Central and Merchant Center documentation on product structured data and feed attributes: [developers.google.com](https://developers.google.com/search/docs/appearance/structured-data/product)
- PPC Land, "8 Google Merchant Center attributes your feed needs for AI Mode," 2026 (product highlights, structured details, variants, questions and answers, document links, popularity rank): [ppc.land](https://ppc.land/8-google-merchant-center-attributes-your-feed-needs-for-ai-mode/)
