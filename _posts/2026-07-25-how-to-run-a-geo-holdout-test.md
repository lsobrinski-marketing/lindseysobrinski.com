---
title: "How to run a geo holdout test without fooling yourself"
seo_title: "How to run a geo holdout test (geo split testing)"
date: 2026-07-25 09:00:00 -0500
hub: /paid-media/measurement/
last_modified_at: 2026-12-02
category: paid-media
hero: /assets/img/blog/how-to-run-a-geo-holdout-test.svg
image: /assets/img/blog/how-to-run-a-geo-holdout-test.png
tool_link: /geo-holdout-planner.html
tool_link_label: "Open the Geo-Holdout Pilot Planner →"
tags: [incrementality testing, geo holdout, matched markets, measurement, paid media, media measurement]
description: "Everyone says 'run a holdout.' Almost nobody explains how to design one that gives a trustworthy answer. Here's the practical method, matched markets, duration, split size, reading the lift, and the ways these tests quietly go wrong."
faq:
  - q: What is a geo holdout test?
    a: >-
      A geo holdout test measures the causal impact of a channel by running it
      in one set of geographic markets and switching it off (or holding it at a
      baseline) in a matched set of comparison markets, then comparing outcomes.
      Because the only planned difference between the two groups is the media,
      the difference in results is the incremental lift the media caused. It's
      the workhorse method for measuring channels with no reliable click to
      attribute, like CTV, out-of-home, and audio.
  - q: Is geo holdout testing the same as geo split testing in Google Ads?
    a: >-
      Mostly, yes. Geo holdout testing, geo split testing, and geo experiments
      all name the same idea: you divide markets into a group that gets the
      media and a matched group that does not, then read the difference between
      them. In Google Ads the mechanics are geo-targeted campaigns and a region
      split, often called geo split testing, but the logic is identical to a
      holdout run on CTV, audio, or out-of-home. What makes any of them
      trustworthy is the match between the two market sets, not the platform you
      run them on.
  - q: How do I choose matched markets for a geo holdout test?
    a: >-
      Pick test and control markets that behaved similarly before the test, similar baseline sales trend, seasonality, and ideally similar size and
      demographics, so that, absent the media change, you'd expect them to keep
      tracking together. Use a pre-period of historical data to confirm they
      move in parallel. The more markets on each side, the more the idiosyncratic
      noise of any single city averages out. Poorly matched markets are the
      single most common reason a geo test produces a number you can't trust.
  - q: How do I read incremental lift from a geo holdout test?
    a: >-
      Establish what the test markets would have done without the media, usually by projecting their pre-period relationship to the control markets
      forward, then measure the gap between that expected baseline and what
      actually happened. That gap is the incremental outcome; divide the
      incremental revenue by the incremental spend to get incremental ROAS. The
      rigor lives in the counterfactual: a lift number is only as trustworthy as
      the baseline you're comparing against.
  - q: Why do geo holdout tests give misleading results?
    a: >-
      Usually because of a design flaw, not a measurement one: mismatched
      markets that weren't comparable to begin with, a test too short to clear
      the channel's lag, spillover between test and control (media or shipping or
      word of mouth crossing market lines), a seasonal event hitting one group
      harder, or moving the goalposts mid-test. Each quietly biases the lift.
      The defense is to design the test fully before it starts and to treat a
      too-good-to-be-true result as a reason to check the design, not celebrate.
---

To run a geo holdout test, split comparable markets into a test group that gets the media and a matched control group that does not, confirm the two tracked together in a pre-period, run it long enough to clear the channel's lag, then measure the gap against the control. That gap is the incremental lift the media caused. Geo holdout testing goes by other names, geo split testing in Google Ads and geo experiments in the research, but the method is the same.

**Update · December 2026.** The case for running your own geo-holdout just got stronger. AI shopping agents are starting to check out for people, with [Google](https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol/), [OpenAI](https://openai.com/index/buy-it-in-chatgpt/), and [Amazon](https://techcrunch.com/2025/04/03/amazons-new-ai-agent-will-shop-third-party-stores-for-you) all building agentic commerce, and OpenAI has begun [putting ads inside ChatGPT](https://www.nbcnews.com/tech/internet/openai-starts-testing-ads-chatgpt-rcna258242). Those are new capture surfaces, and a capture surface reports well whether or not it caused the sale. At the same time the retail-media industry has moved its own language to [incrementality as the currency](https://www.adexchanger.com/retail-media/how-incrementality-can-help-solve-retail-medias-measurement-problem/), because attribution lets every surface grade its own homework. A geo-holdout is the measurement that does not. The method below has not changed. The number of places that need it has.

Every measurement post, including [mine](/paid-media/measurement/), tells you to run a holdout. Far fewer explain how to design one that actually gives a trustworthy answer, which matters, because a badly designed incrementality test is worse than no test. It launders a wrong number into a confident one, and then you make budget decisions on it.

Here's the practical method, and the specific ways these tests quietly fool the people running them.

## The core idea: build the comparison the platform can't

Incrementality is the revenue that wouldn't have happened without the spend. You can't see it in a dashboard, because the dashboard only shows the people who were exposed. A geo holdout manufactures the missing half: it runs the channel in one set of markets (test) and holds it off in a matched set (control), so the only planned difference between them is the media. Whatever difference shows up in outcomes is the lift the media caused.

Everything that makes a geo test trustworthy or worthless comes down to one question: are your test and control markets *actually* comparable, so that without the media change you'd expect them to move together? Get that right and the rest is arithmetic. Get it wrong and no amount of clever analysis saves you.

{% include pillar-ai-visibility.html %}

## Step 1: match the markets

Choose test and control markets that behaved alike *before* the test, similar baseline sales trend, similar seasonality, ideally similar size and customer mix. Then prove it with data: pull a pre-period of history and confirm the two groups track in parallel. If test and control were already diverging before you touched anything, they'll keep diverging during the test, and you'll credit that drift to your media.

Two things strengthen the match. More markets on each side, so the quirks of any one city average out instead of dominating the read. And parallel *movement* in the pre-period specifically, not just similar averages, but the two groups rising and falling together, because that parallel relationship is the thing you'll extrapolate to build your baseline.

## Step 2: fix the duration and the metric before you start

Decide up front how long the test runs and exactly what you're measuring. Duration has to cover the channel's lag to effect, upper-funnel channels like CTV take time to show up in sales, so a two-week test reads them as dead when they're just slow, without running so long that seasonality and market drift creep in. Several weeks to a couple of months is a common range, weighted longer for brand and shorter for direct response. The number that sets both the window and the market count is the smallest lift you need to detect; the full sizing math lives in [how many markets and how long a geo-holdout needs](/blog/geo-holdout-sizing-markets-and-duration/).

Write the metric down before launch: incremental revenue, incremental orders, incremental new customers, whatever the decision needs. This sounds bureaucratic and it's actually the guardrail. The most common way honest people produce a false positive is extending the test until it finally shows the answer they were hoping for, then stopping. Pre-committing to duration and metric removes that temptation.

> A holdout you can stop whenever the number looks good isn't a test, it's a search for the week that flatters you. Fix the endpoint and the metric before launch, or you'll measure your own hope.

## Step 3: read the lift against a real baseline

To calculate the result, first build the counterfactual, what the test markets *would* have done without the media. The standard way: take the pre-period relationship between test and control and project it forward through the test window. That projection is your baseline. The gap between it and what the test markets actually did is the incremental outcome. Divide incremental revenue by incremental spend and you have [incremental ROAS](/blog/incremental-roas-the-number-a-cfo-trusts/).

The whole rigor lives in that baseline. "Lift" is meaningless without a defensible answer to "compared to what?" A number that compares actual results to a sloppy baseline is just a sloppy baseline wearing a lift's clothing.

{% include tool-geo-holdout.html %}

## The ways these tests go wrong

Almost every untrustworthy geo test fails at design, not analysis. The recurring culprits:

**Mismatched markets.** Test and control weren't comparable to begin with, so their natural divergence gets read as media effect. The number-one failure.

**Too short.** The test ended before the channel's impact had time to appear, especially for upper-funnel media. You conclude "no lift" when you measured "not yet."

**Spillover.** Test-market media, shipping, or word of mouth bleeds into control markets, adjacent cities, national press, a promo that ignores your geo lines, shrinking the apparent gap.

**A seasonal or external shock** that hits one group harder: a weather event, a regional holiday, a competitor's store opening. It masquerades as your media's effect.

**Moving the goalposts.** Changing the metric, the markets, or the end date once results start coming in. Each adjustment biases the answer toward what you expected.

The defense against all of them is the same: design the entire test, markets, duration, metric, analysis method, before it launches, and treat a too-good-to-be-true result as a prompt to re-check the design rather than a reason to celebrate. Incrementality is worth doing precisely because it's the one number that survives a [budget conversation](/paid-media/measurement/). It only earns that status if the test underneath it was honest with itself first. Before you run one, confirm a geo holdout is even [the right incrementality test for this channel](/blog/which-incrementality-test-to-run/); the harder part is usually [getting permission to turn working spend off long enough to read it](/blog/permission-not-statistics/). And if you cannot withhold spend by geography at all, the on-ramp below a geo-holdout is Eric Brinker's [budget mix test, the Plan C](/blog/the-budget-mix-test-is-a-plan-c/).

## Start small, but start

You don't need a perfect experimental apparatus to begin. Pick your most-argued-about channel, the one whose reported ROAS nobody quite believes, match a handful of markets on each side, fix a duration and a metric, and run it. The first honest holdout you run will teach you more about your media plan than a year of dashboards, because it answers the one question dashboards can't: not what happened alongside the spend, but what happened *because* of it.

Not sure you even need a vendor yet? Pilot it first: [run a geo-holdout pilot before you sign a measurement contract](/blog/geo-holdout-pilot-before-a-measurement-contract/). If what you want to measure is AI visibility itself, the method is the same, and honest measurement is part of [why a brand is or is not in the AI answer](/blog/why-your-brand-is-not-in-the-ai-answer/).

{% include tool-banner-ai-visibility.html %}
