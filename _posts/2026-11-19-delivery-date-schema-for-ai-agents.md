---
title: "An AI shopping agent needs a delivery date it can parse, not a shipping-policy page"
seo_title: "Put your delivery date in schema, not the page"
date: 2026-11-19 09:00:00 -0600
category: ecommerce-seo
hero: /assets/img/blog/delivery-date-schema-for-ai-agents.png
image: /assets/img/blog/delivery-date-schema-for-ai-agents.png
hero_title: "A date it|can parse"
hero_motif: nodes
hero_alt: "A product card showing a delivery estimate twice: once as human-readable text on the rendered page and once as a small structured-data tag beside it, with an AI agent reaching for the structured tag while a greyed-out shipping-policy link it cannot read sits to the side."
tags: [AI commerce, structured data, shippingDetails, delivery date, ecommerce SEO, AEO]
description: "An AI shopping agent reads structured data, not your shipping-policy page. Put the delivery estimate in shippingDetails schema or lose the recommendation."
faq:
  - q: How do AI shopping agents find a product's delivery date?
    a: >-
      Through structured data, not page copy. Google's AI shopping surfaces build their answers from the
      Shopping Graph, which is fed by your Merchant Center feed and your on-page product structured data,
      and an agent that reads the page reads the markup rather than the rendered prose. If the delivery
      estimate exists only as human-readable text or appears after a checkout step, the agent has no field
      to parse and treats the date as unknown.
  - q: What schema exposes estimated delivery dates?
    a: >-
      On the page, the delivery estimate goes in the Offer's shippingDetails, specifically an
      OfferShippingDetails object with a deliveryTime made of a handlingTime and a transitTime expressed
      in days. In the Merchant Center feed, the equivalent fields are the shipping and delivery-time
      attributes. The page markup and the feed should agree, because the surfaces cross-check them.
  - q: Why show delivery dates before checkout?
    a: >-
      Because the shopper and the agent both decide before checkout. A human abandons less when the date
      is visible early, and an agent can only compare products on fields it can see on the product page or
      in the feed. A delivery estimate that first appears at the shipping step of checkout arrives after
      the recommendation has already been made, so it cannot influence it.
  - q: Does a delivery date affect whether an AI recommends my product?
    a: >-
      It can be decisive. When an agent assembles a short list, it favors products whose key facts it can
      verify, and delivery speed is one a shopper weights heavily. Between two comparable products, the one
      exposing a parseable, credible delivery date is the safer recommendation, and the one whose date is
      unreadable looks like an unknown the agent routes around.
---

A shopper reads your shipping-policy page. An AI shopping agent does not. It reads structured data. If your delivery estimate lives only in page copy or loads after a checkout step, the agent cannot see it, so it recommends the competitor whose date it can parse. Put the date in shippingDetails schema, not only on the page, and the agent can price your delivery promise into the recommendation instead of routing around it.

## Why the delivery date decides the recommendation, not just the purchase

For a human shopper, the delivery date is a conversion lever. Show it early and clearly and fewer people abandon, because the single most common checkout anxiety is whether the thing will arrive in time. That is well understood, and it is the subject of [why shoppers do not need free shipping, they need a date they can trust](/blog/shoppers-need-a-date-they-can-trust/).

For an AI shopping agent, the delivery date is something more consequential. It is a selection criterion, applied before the shopper ever sees your store. When an agent is asked for the best option that arrives by Friday, it is not browsing. It is filtering a set of candidates on fields it can read, and delivery speed is one of the fields a shopper weights most. A product with a parseable delivery date that meets the constraint stays in the set. A product whose date the agent cannot determine is an unknown, and an agent trying to minimize the shopper's risk treats an unknown as a reason to leave you out.

So the date is no longer only a nudge toward purchase at the end. It is a gate on whether you are recommended at all, at the start. That raises the stakes on where the date lives.

## What an AI agent can and cannot read on your product page

The mistake is assuming the agent sees what the shopper sees. It does not. A shopper sees the rendered page, including the delivery widget that loaded after the page settled and the link to the shipping-policy page in the footer. An agent reads the machine-readable layer: the product structured data in the markup and the product feed behind the listing. Those are different surfaces, and the gap between them is where delivery dates disappear.

Three common patterns put the date out of reach. A delivery estimate painted in by a script after load is often invisible to a crawler that does not execute that script, the same blind spot the site covers in [why your JavaScript site is invisible to AI crawlers](/blog/your-javascript-site-is-invisible-to-ai-crawlers/). A date written only in sentence form on a separate shipping-policy page is prose an agent is not going to parse into a field it can compare. And a date that exists only inside the checkout flow is behind a step the agent never reaches. In all three, the page looks complete to a person and blank to the machine making the recommendation.

An AI agent will not recommend what it cannot verify, and an unreadable delivery date is an unverifiable fact. The general version of this problem, the four fields an agent checks before it names you, is in [an AI agent will not recommend what it cannot verify](/blog/ai-agents-wont-recommend-what-they-cant-verify/). Delivery date is one of those fields, and it is the one most often left in a form only a human can read.

## Expose the date in schema: shippingDetails and deliveryTime

The fix is to state the delivery estimate as structured data on the product page, in the Offer's shippingDetails, and to match it in your feed. The relevant object is OfferShippingDetails, and inside it the deliveryTime, which is built from two parts: handlingTime, the days between order and dispatch, and transitTime, the days in transit. Expressed that way, an agent can add the two and compute an arrival window without reading a word of your copy.

```json
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "Example Product",
  "offers": {
    "@type": "Offer",
    "price": "49.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock",
    "shippingDetails": {
      "@type": "OfferShippingDetails",
      "shippingDestination": {
        "@type": "DefinedRegion",
        "addressCountry": "US"
      },
      "deliveryTime": {
        "@type": "ShippingDeliveryTime",
        "handlingTime": {
          "@type": "QuantitativeValue",
          "minValue": 0,
          "maxValue": 1,
          "unitCode": "DAY"
        },
        "transitTime": {
          "@type": "QuantitativeValue",
          "minValue": 2,
          "maxValue": 4,
          "unitCode": "DAY"
        }
      }
    }
  }
}
```

Two rules make this work rather than backfire. The markup has to match what the shopper is shown and what the feed declares, because the surfaces cross-check the three and treat a mismatch as a reason to doubt all of them. And the values have to be honest. A handling and transit window the agent can verify against reality earns trust; a date that is contradicted when the order actually ships trains the engine to stop believing your field. The schema is a promise exposed in a form a machine can hold you to.

## The checkout-only delivery estimate is invisible to agents

The most expensive version of this error is the delivery estimate that only appears at the shipping step of checkout. It is common, because many stores compute the date from the shopper's address and a carrier rate, which is not known until the cart stage. That is good personalization and bad visibility.

The reason it costs you is timing. The recommendation is made before checkout. An agent assembling a short list, and a shopper comparing options, both decide at the product stage, not the payment stage. A date that first surfaces after the product has been added to the cart arrives after the selection that would have put it in the cart. You have the information. It is just sitting one step past the moment it needed to be readable.

The move is to publish a default delivery window at the product level, in schema, for the common case, and let the precise address-based estimate refine it at checkout for the human. The agent gets a parseable date in time to use it. The shopper still gets the exact promise when it matters. You are not choosing between the two. You are making sure the earlier, machine-readable version exists at all.

## How this compounds with GTINs and agent-readable feeds

A delivery date does not work alone. It is one attribute in the larger job of making a catalog something an AI surface can read, trust, and recommend, which is the whole argument of [agent-readable product feeds](/blog/agent-readable-product-feeds/). The baseline there, complete and current feed data with accurate price and availability, is what lets the delivery field be believed rather than ignored.

It compounds most directly with identity. A GTIN is what lets an engine know the product on your page is the same product reviewed on a marketplace, which is how [a GTIN connects your marketplace reviews](/blog/gtin-connects-your-marketplace-reviews/) to the item an agent is considering. Pair a verifiable identity with a verifiable delivery date and a confirmed in-stock status, and you have assembled the short list of facts an agent needs to stand behind a recommendation. Each field strengthens the others, because an agent that can verify three of your claims extends more trust to the fourth.

## How to test what the agent actually sees

Do not assume the field is readable because it renders. Check the machine view directly.

Fetch your product page without executing JavaScript and look at the raw HTML for the shippingDetails block. If the delivery data only appears after the script runs, an agent that does not render will miss it. View the page through a structured-data testing tool and confirm the OfferShippingDetails, handlingTime, and transitTime are present and valid, not just present. Pull the same product in your Merchant Center feed and confirm the shipping and delivery-time attributes agree with the page markup. Then ask an AI assistant a delivery-constrained question about your category, something arrives-by shaped, and see whether your product is considered or skipped.

If the agent cannot name your delivery date back to you, neither can the one making a recommendation to a buyer. So before your next feed sync, ask the only question that matters here: when an agent reads your product page right now, can it parse a delivery date, or is the date you are proud of sitting on a policy page the machine will never open?

## Sources

- Schema.org, OfferShippingDetails and ShippingDeliveryTime (handlingTime, transitTime): [schema.org](https://schema.org/OfferShippingDetails)
- Google Search Central, product structured data and merchant listings (shipping and delivery fields): [developers.google.com](https://developers.google.com/search/docs/appearance/structured-data/product)
