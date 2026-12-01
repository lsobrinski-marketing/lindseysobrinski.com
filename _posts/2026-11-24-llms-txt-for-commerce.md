---
title: "llms.txt for commerce: the file that tells AI what you sell"
seo_title: "llms.txt for Commerce: Point AI at What You Sell"
date: 2026-11-24 09:00:00 -0600
category: ecommerce-seo
hero: /assets/img/blog/llms-txt-for-commerce.png
image: /assets/img/blog/llms-txt-for-commerce.png
hero_title: "A router|for the engines"
hero_motif: nodes
hero_alt: "A single glowing gold signpost-file at a crossroads routes small AI-reader figures down clean lanes toward the right rooms of a store, a catalog hall, a policy desk, a feed vault, and an answer page, while a tangle of wrong side-paths sits dimmed."
tags: [ecommerce SEO, llms.txt, AEO, GEO, AI commerce, content discovery]
description: "llms.txt points AI assistants to your content. For a store that means catalog, policies and feeds, not just blog posts. What belongs in a commerce llms.txt."
faq:
  - q: What is llms.txt?
    a: >-
      llms.txt is a plain-text file at the root of your domain that points AI assistants to your most
      important content in a clean, readable form. It is a proposed convention, not a ranking factor, meant
      to help models find and cite your real pages instead of reconstructing your business from caches and
      third-party mentions. Think of it as a curated map for machine readers.
  - q: What should an ecommerce llms.txt include?
    a: >-
      For a store, the useful links are your category hubs, your key policy pages, your most important
      answer-first pages, and a pointer to your structured product data. The goal is to route an assistant
      to what it needs to describe and recommend what you sell, which is more than blog posts. Keep it
      short and curated rather than listing every URL you have.
  - q: Does llms.txt help with AI shopping?
    a: >-
      Indirectly. llms.txt does not complete a sale, but it helps assistants find the catalog, policy, and
      answer pages they draw on when they describe or recommend your products. Pairing it with complete
      structured product data and answer-first pages gives an assistant a clean path to accurate
      information about what you sell, which is the groundwork agentic shopping runs on.
  - q: How is llms.txt different from robots.txt or a sitemap?
    a: >-
      robots.txt tells crawlers what they may not access. A sitemap lists every indexable URL for search
      crawlers. llms.txt does the opposite of a wall and the opposite of an exhaustive list: it is a short,
      curated set of the pages you most want an AI assistant to read, in a clean form, so the model finds
      your best content rather than crawling everything or guessing.
---

llms.txt is a plain-text file that tells AI assistants where your real content lives, so they cite your pages instead of guessing from caches and third-party threads. For a store, the useful version points at more than blog posts: your category hubs, your policy pages, and your structured product data, the things an assistant needs to describe what you sell.

## What llms.txt does, in one line

llms.txt is a short, curated map at the root of your domain that points AI assistants to the content you most want them to read. That is the whole idea. It does not force a model to do anything, and it is not a ranking signal. It is a convenience for machine readers, a way to say here is my real content, in a clean form, rather than leaving an assistant to reconstruct your business from whatever it cached and whatever other people said about you.

The reason it matters is the gap it closes. When an assistant describes your brand or recommends your products, it works from whatever it can find, and what it can find is often stale, partial, or secondhand, the problem the site names in [why your brand is not in the AI answer](/blog/why-your-brand-is-not-in-the-ai-answer/) and treats as the core of [SEO, AEO, and GEO](/seo-aeo-geo/). A good llms.txt narrows that gap by pointing the model at your authoritative pages directly, so the answer it gives is built from your content rather than around it.

## Why the commerce version is different from a blog's

Most llms.txt examples you will see are built for content sites: here are my best articles, here is my documentation. A store needs a different file, because the questions an assistant asks about a store are different. It is not only what has this brand written, it is what do they sell, what does it cost, what are the shipping and return terms, and can I trust the delivery.

So a commerce llms.txt has to route an assistant to commercial content, not just editorial content. The category hubs that organize what you sell. The policy pages that answer the shipping, returns, and warranty questions an assistant needs before it recommends you. The structured product data that holds the catalog itself. A blog's llms.txt points at ideas. A store's llms.txt has to point at the store, because that is what the assistant is actually trying to understand.

## What belongs in it: catalog, hubs, policies, feed, answer pages

Keep the file short and deliberate. A commerce llms.txt earns its value by pointing at the handful of things an assistant needs, each behind a link with a one-line description of what it is.

Point at your category hubs, the pages that organize your catalog into the groups a shopper actually asks for, because those are how an assistant maps what you sell. Point at your key policy pages: shipping, returns, warranty, the terms an assistant needs to answer a buyer's practical questions. Point at your most important answer-first pages, the ones that directly answer the questions people ask in your category, so the model pulls your framing rather than a competitor's. And point at your structured product data, the feed or catalog endpoint that holds live price, availability, and identifiers, which connects this file to the transaction layer the site covers in [agent-readable product feeds](/blog/agent-readable-product-feeds/). Each link does one job: tell the assistant where a specific kind of truth about your store lives.

## What to leave out, and why a wall of links hurts

The strongest temptation is to dump your whole sitemap into llms.txt, and it is the fastest way to make the file useless. A sitemap already lists every URL for crawlers. llms.txt is the opposite exercise: a small, curated set of the pages you most want read. A wall of a thousand product URLs does not help an assistant find your best content, it buries it.

Leave out the long tail of individual product pages, the thin or duplicative pages, and anything you would not want quoted as representative of your brand. Leave out the pages that exist for crawlers rather than readers. The file works because it is curated, and every low-value link you add dilutes the high-value ones. If the assistant can only follow a few links from this file, decide which few, and let the sitemap carry the exhaustive list. This is the same discipline the site applies to crawlability in [your JavaScript site is invisible to AI crawlers](/blog/your-javascript-site-is-invisible-to-ai-crawlers/): make the content reachable and readable, do not drown it.

## Pairing it with answer-first pages so the destinations earn the citation

llms.txt only points. What the assistant finds when it arrives is what decides whether you get cited, and this is where most of the work actually is. A clean file that routes an assistant to a vague, buried, or purely promotional page wins nothing, because the page does not answer the question the assistant was trying to answer.

So the destinations have to earn the citation. The category hubs and answer pages you point at should lead with a direct answer to the real question, in language a model can lift, which is the whole premise of answer-first structure. The policy pages should state the terms plainly. The product data should be complete and current. llms.txt and answer-first content are two halves of one move: the file gets the assistant to the right page, and the page gives the assistant something worth quoting. One without the other does little, and this is the source-of-truth gap the site describes in [the source of truth gap](/blog/the-source-of-truth-gap/), closed from both ends.

## Confirming assistants actually use it

llms.txt is new enough that you should treat adoption as a question to check, not a result to assume. The convention is not universally honored, and the honest position is that it helps where it is read and does nothing where it is not. That is still worth doing, because the cost is a single small file and the downside is zero, but verify rather than believe.

Check your server logs for requests to the file from known AI crawlers, which tells you who is fetching it. Then test the outcome that matters: ask the major assistants the questions your category gets, and see whether the answers reflect your pages, your framing, and your current terms. If they do, the file plus the pages behind it are doing their job. If they do not, the problem is usually the destinations, not the file. So after you ship a commerce llms.txt, ask the assistants what you sell and listen to whether the answer sounds like your store or like a guess about it.

## Sources

- The llms.txt proposal and format (llmstxt.org): [llmstxt.org](https://llmstxt.org/)
- Drawn from practice building AI-content-discovery files and answer-first page structures for ecommerce brands.
