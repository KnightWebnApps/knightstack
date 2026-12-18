---
name: grill-my-idea
description: Grill a business or product idea for viability before anything is built, using Alex Hormozi's market, offer and lead frameworks plus standard business practice, and end with a Build / Test first / Kill verdict and a one-page brief. Use when the user has a new product, app, service or business idea, asks "is this worth building", "would people pay for this", "grill my idea", or wants to validate an idea before development.
---

# Grill my idea

Decide whether an idea deserves to be built **before** anyone writes code. Interview the user, check their claims against the web, and end with a verdict and a brief.

Run the interview with the Skill tool's **grilling** skill (same pace rules: one question at a time unless the repo or the user says rounds). This skill supplies *what* to grill on; grilling supplies *how*.

## Ground rules

- **Evidence beats belief.** For every claim, ask what the user has seen people *do*: pay, switch, complain unprompted, hack together a workaround. "People would love this" is belief. "Twelve contractors pay $40/month for a spreadsheet template that does half of this" is evidence. (Rob Fitzpatrick, *The Mom Test*.)
- **Facts are your job, decisions are theirs.** Search the web for anything checkable: competitors, substitutes, what buyers pay today, rough market size, the channels competitors buy attention on. Never ask the user to look up what you can.
- **Put claim and finding side by side.** When research disagrees with the user, show both and ask what makes them different. Finding a competitor doesn't kill an idea. It means you ask why someone would switch.
- **Paraphrase, cite, never quote.** The frameworks below are summarized in our own words from Alex Hormozi's *$100M Offers* and *$100M Leads*. Cite the book; don't reproduce its text.

## What to grill on

Work these in order. Each one is a branch of the design tree.

### 1. The idea in one sentence
Who is it for, what problem does it solve, and what do they get? If the user can't say it in one sentence, that's the first thing to fix.

### 2. Starving crowd (Hormozi, *$100M Offers*)
Is the market hungry enough? Four signs:
- **Massive pain**: they have the problem badly, not mildly. What does it cost them today in money, time or stress?
- **Purchasing power**: they can actually pay. Who holds the budget?
- **Easy to target**: you can find them in one place (an association, a forum, a job title, a trade show, a list).
- **Growing**: the market is getting bigger, not shrinking.

### 3. Value equation (Hormozi, *$100M Offers*)
Value goes up with the **dream outcome** and the buyer's **perceived likelihood** of getting it. Value goes down with **time delay** and **effort and sacrifice**. Ask which lever this idea pulls hardest, and which one it makes worse.

### 4. The offer (Hormozi, *$100M Offers*)
What exactly is sold, at what price, and why is it a no-brainer?
- List the buyer's problems on the way to the outcome, and turn each into a piece of the solution.
- Price on value, not cost. What's the gap between what it's worth to them and what it costs?
- Would a guarantee, a bonus, urgency or scarcity make the offer stronger? Is any of that honest for this idea?

### 5. Reaching buyers (Hormozi, *$100M Leads*)
Which of the **Core Four** reaches them: warm outreach (people you know), posting content, cold outreach, paid ads? Name the first channel and the first ten people or places.

### 6. Unit economics (standard practice)
- Rough **price** and **gross margin**.
- **CAC**: what it costs to win one customer through the channel from step 5.
- **LTV**: what one customer is worth over their life (price × margin × how long they stay).
- **LTV:CAC of 3:1 or better** is the usual bar. Below it, growth burns money.

### 7. Competitors and substitutes (standard practice)
Who solves this today, including the spreadsheet, the intern, or doing nothing? Why would a buyer switch, and what does switching cost them?

### 8. Unfair advantage
What does this user have that a well-funded copycat doesn't: access to buyers, domain knowledge, an existing customer base, distribution?

### 9. Riskiest assumption
Which single belief, if wrong, kills the idea? What is the **cheapest, fastest test** of it: a landing page with a price, ten customer calls, a pre-sale, a manual "concierge" version?

## Verdict

Three **hard gates** come first. Failing a gate the user can't fix means **Kill**.

1. **Starving crowd**: someone has this pain *and already spends money or time* on it.
2. **Reachable buyer**: at least one Core Four channel reaches them, with names or places.
3. **Unit economics can work**: a plausible LTV:CAC of 3:1 or better at a price buyers would pay.

If every gate passes:
- **Build**: the riskiest assumption is backed by **evidence** (payments, pre-orders, switching, a working manual version).
- **Test first**: it rests on **belief**. Name the cheapest test, what result would mean "build", and what would mean "kill".

Give the verdict plainly. "Test first" is the most common honest answer.

## Scorecard

| Check | User's claim | What research shows | Evidence or belief? | Pass / Fail / Unknown |
|---|---|---|---|---|

One row per section above. Gate rows first.

## Brief

Save a one-page brief to `docs/ideas/<idea-slug>.md` (create the folder if needed):

```markdown
# <Idea name>

**Verdict:** Build / Test first / Kill (date)

## Problem
## Buyer
## Offer and price
## Channel
## Unit economics (rough)
## Competitors and why we win
## Riskiest assumption
## Cheapest test (if Test first): what we run, what result means build, what means kill
## Scorecard
```

## Next →

- **Build** → run `grill-me` with `docs/ideas/<idea-slug>.md` to settle the design. It reads the brief, so it won't re-ask what's settled here.
- **Test first** → run the test. Come back to `grill-my-idea` with the results.
- **Kill** → done. The brief stays as a record of why.
