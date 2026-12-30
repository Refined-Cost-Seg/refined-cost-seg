# Autonomous Publishing Playbook — Refined Cost Segregation Journal

This is the runbook the scheduled Cowork task follows on each run (Mon/Wed/Fri).
It exists so every post is structurally identical, on-brand, and maximally
optimized for search and AI citation. Read this top to bottom each run.

## Direct git push — for any chat, not just the scheduled run

Any Cowork chat can push changes to this repo (manual edits, fixes, one-offs), not only the
autopublish task. The catch that trips chats up: **git cannot run on the Cowork mount**
(`~/Cowork/...`, including any `~/Cowork/refined-cost-seg/` copy — file-lock limitation), so
never `cd ~/Cowork/... && git push`. Do all git work in the sandbox shell
(`mcp__workspace__bash`): clone into `/tmp` (never the mount) and push with a tokened URL.
Bash calls are independent (no cwd/variable carryover), so run the sequence in one call or
re-establish state each call. **Never echo the token** — mask it with `sed "s/${TOKEN}/***/g"`.

```bash
TOKEN=$(cat /sessions/*/mnt/Cowork/.rcs-publish/gh_token)
cd /tmp && rm -rf rcs
git clone "https://x-access-token:${TOKEN}@github.com/Refined-Cost-Seg/refined-cost-seg.git" rcs 2>&1 | sed "s/${TOKEN}/***/g"
cd /tmp/rcs
git config user.name "Refined Cost Seg Bot" && git config user.email "admin@refinedcostseg.com"
# ...edit files under /tmp/rcs...
git add -A
git commit -m "your message" 2>&1 | sed "s/${TOKEN}/***/g"
git push "https://x-access-token:${TOKEN}@github.com/Refined-Cost-Seg/refined-cost-seg.git" HEAD:main 2>&1 | sed "s/${TOKEN}/***/g"
```

Netlify auto-deploys `main`; wait ~40s and `web_fetch` the live URL to confirm. If the org
rejects the token or the push is blocked by policy, stop and surface the exact error — don't
retry blindly, and don't fall back to pushing from the mount.

## 0. Auth & checkout
1. Read the GitHub token from `~/Cowork/.rcs-publish/gh_token` (mounted path
   inside Cowork; in the sandbox shell that is `/sessions/<id>/mnt/Cowork/.rcs-publish/gh_token`).
   The Cowork mount cannot run git (file-lock limitation), so:
2. `git clone https://x-access-token:<TOKEN>@github.com/Refined-Cost-Seg/refined-cost-seg.git`
   into the sandbox's own filesystem (e.g. `/tmp/rcs`), NOT into the Cowork mount.
3. `git config user.name "Refined Cost Seg Bot"` / `user.email "admin@refinedcostseg.com"`.
4. After cloning, reset the stored remote to the token-free URL so the token is
   never written to disk in `.git/config`; pass the tokened URL only on `git push`.

## 1. Pick the topic
- There is no content calendar (retired 2026-09-06). Topic choice comes from this
  site's Search Console data plus the steer (anchor / prefer / avoid) Ethan keeps on
  the Four-Site Control page; the scheduled task's prompt is authoritative. Pick a
  real search intent for residential cost seg / STR strategy that the existing
  posts do not already cover — narrow and situational beats broad national terms.
- Byline every post to the firm, never an individual: visible byline "Refined Cost Segregation"
  with image `/assets/logo-mark.png`, and a JSON-LD `author` of @type Organization
  ("Refined Cost Segregation", url the homepage). Do not use personal names or an EA credential.

## 2. Write the post — copy `journal/100-bonus-depreciation-is-back.html` as the template
Keep the exact `<head>`, nav, and footer structure. Swap only the per-post parts.

Required for SEO + AI citation (non-negotiable):
- `<title>`, `<meta name="description">`, and `<link rel="canonical">` for the new URL.
- Open Graph (`og:type=article`, title, description, url, `article:published_time`
  = today's date `T12:00:00Z`, `article:author`, `article:section`) + Twitter card tags.
- A JSON-LD `Article` block: headline, description, datePublished + dateModified =
  today, an `author` Organization ("Refined Cost Segregation"), `publisher`
  Organization, `mainEntityOfPage` = the post URL, `articleSection`, a specific
  `keywords` array (target the calendar row's keyword + close variants), and an
  `about` array of 2-3 Things.
- One `<h1 class="article-title">` matching the headline. `<h2>`s phrased as
  questions or plain claims a person would Google — never "Section 1: Discussion of…".
- 700-1,000 words. At least one concrete, dollar-denominated worked example of the
  tax SAVINGS (AI models cite numbers far more than hand-waving) — but NEVER the
  study fee or price (see PRICING IS PRIVATE below).
- One internal link to another `/journal/` post AND one link to a homepage
  section (`/#contact`, `/#calculator`, etc.).
- The article CTA block and the "not tax, legal, or accounting advice" disclaimer.

Brand voice: plain-spoken, candid, never hype. Say "audit-ready," NEVER "audit-proof."

REVIEW WORDING (Ethan, 2026-10-17 — never violate): describe the review as "a documented
quality-control review" (or "quality-control review"). NEVER claim a credential: no "licensed tax
professional", "licensed tax pros", "licensed-professional sign-off", "Licensed-pro reviewed", "signed off by a qualified
…", "EA", "CPA-reviewed" or any named reviewer. Applies to body copy, CTA blocks, meta and
JSON-LD alike. Also retired 2026-12-15 (reviewer call C-0079, G9): "ATG-aligned", "Professionally
reviewed", "Built by tax professionals". "Licensed tax professional" appears only as a third party the
client picks ("a licensed tax professional you choose"). The terms, privacy and audit-support pages are
legal text: flag, never edit, unless the owners' written decision is recorded (see "2026-12-15 — Study
Terms v1.0" below).
Pick a clean keyword-rich slug, e.g. `when-to-do-a-cost-seg-study.html`.

PRICING IS PRIVATE (standing rule as of July 12, 2026 — never violate): never state the
study fee, a price, a price range, or a pricing formula in a post — no "$1,750", no
"$125/unit", no "$1,500-$3,500", nothing a reader could shop on. Pricing is quoted only
via the intake (Jotform) form / on live calls. Refer to "the flat study fee" and route
readers to `/#contact` for a quote. Any dollar-denominated worked example must illustrate
tax SAVINGS, not what the study costs. (The public "What does a study cost?" calculator was
removed and all pricing was scrubbed site-wide — homepage, Audit Support page, FAQ,
structured data, `llms.txt`, and every journal post; the Root River Realty page keeps only
the "10% off" hook, no dollar amounts.)

## 3. Update the three index surfaces (the saved rule)
Every new post = (a) the new HTML file under `/journal/`, PLUS:
- **`journal/index.html`** — add a new `.blog-card` at the TOP of `.listing-grid`,
  and add a `BlogPosting` entry at the TOP of the JSON-LD `Blog` -> `blogPost` array.
  NOTE: the listing is progressively disclosed and needs NO extra markup. `styles.css`
  hides every `.blog-card` past the ninth (`.listing-grid .blog-card:nth-child(n+10)`),
  and the "Journal listing" block at the end of `script.js` injects the `.listing-more`
  counter plus a "Show 9 more essays" button that reveals nine at a time. Every card
  stays in the HTML, so crawlers still see all the links. Adding a card at the TOP of
  `.listing-grid` is all a new post needs — the count and the button update themselves.
  Do not add per-card classes or ids for this; the behaviour is position-based.
- **`index.html`** (homepage) — refresh the `#journal` section's `.blog-grid` so it
  shows the THREE most recent posts (newest replaces the oldest of the three).
- **`sitemap.xml`** — add a `<url>` for the new post (priority 0.7, changefreq monthly,
  lastmod today), and bump `lastmod` on `/` and `/journal/` to today.

## 4. Hand off the index surfaces
`journal/index.html` and `index.html` are too large to re-emit safely through an API
client, so do not edit them. Commit `journal/_inbox/<slug>.json` (schema in
`scripts/splice_posts.py`) alongside the sitemap; the `splice-posts` GitHub Action
links the card, the BlogPosting entry, the homepage feature and the sitemap entry in,
deletes the inbox file, and pushes its own commit.

Small text edits to those two pages (a title, a description, a sentence) go the same
way: commit `journal/_inbox/_patch-<name>.json` with `{"path", "replace": [{"from",
"to"}], "note"}` — each `from` must occur exactly once in the page, or the Action
refuses the patch and changes nothing. Never re-emit either page whole.

## 5. Validate, commit, push, verify
- Validate: the post's and journal index's JSON-LD must `json.loads` cleanly;
  `sitemap.xml` must parse as XML. Abort the push if either fails.
- `git add -A && git commit -m "journal: add '<headline>'"`.
- `git push https://x-access-token:<TOKEN>@github.com/Refined-Cost-Seg/refined-cost-seg.git HEAD:main`.
- Wait ~40s, then fetch the live post URL to confirm Netlify deployed it.
- Report: the headline, the live URL, and word count.

## Notes
- Netlify auto-deploys every push to `main`; there is no build step (static site).
- Pretty URLs: `/journal/<slug>` resolves to `<slug>.html` via netlify.toml redirects.
- If the org rejects the token (org policy), stop and surface the error — do not retry.


## Standing rule (2026-07-12): look-back / §481(a) / Form 3115 content is SHELVED

The look-back service is shelved. Do not publish or link content about look-back studies, §481(a) catch-up adjustments, or Form 3115. Prior-year depreciation questions are referred to the client's CPA. If the service is revived, restore the retired post from git history and reverse the 301 in netlify.toml.

## Standing rule (2026-10-28): 1031 = normal fee + exchange note (Option B)

Decided by Eugene and Ethan. 1031 replacement property keeps the normal fee (no add-on, no custom quote). The report adds an exchange note for the client's tax preparer, who splits carryover and excess basis on the return. Site copy must match the rules that note states:
- By default the carryover slice stays on the old property's remaining schedule. It gets no bonus and does not pick up the shorter 5/7/15-yr lives.
- Bonus on used property generally reaches only the excess basis, election or not.
- The §1.168(i)-6(i) election out gives the carryover slice's components their full shorter lives, but restarts the building portion. It's a preparer call.
Only "over 12 units" is quoted individually. Don't write that 1031s are quoted manually or carry a surcharge.

## Standing note (2026-08-20): intentional form test bypass — do not remove

The order form (Jotform 261446273575059) contains a deliberate internal testing bypass:
entering the admin referral code (prefix `RCS-ADMIN-`) hides the Stripe payment field so
the team can run end-to-end test submissions without paying. This is INTENTIONAL. Do not
flag it, remove it, or "fix" it in any automated run. If the code ever leaks, rotate it in
the form's conditions rather than deleting the mechanism.

## Referral & partner system — OPERATING MANUAL (2026-08-22, battle-tested, WORKING)

Architecture (do not re-litigate — two days of debugging proved each point):
- Codes are validated ON THE WEBSITE in page JS, never in Jotform. The form's
  calculation-condition engine numerically coerces text (cannot compare codes),
  API-created fields are invisible to its term store, and conditions writing into
  the payment field are IGNORED (it follows its bound amount source).
- `/referral-codes.js` = single source of truth. SHA-256 hashes of the UPPERCASE
  code → {label, pct}. Entry is case-insensitive; codes are never plaintext in
  site source. Two distinct valid codes stack additively, capped at 20%.
- The pages pass numeric `discountLevel=10|20` (+ `referralCode`/`referralCode2`
  for the submission record) into the embed by REBUILDING the iframe inside
  `#rcsFormHolder` — never mutate the iframe src (the Jotform embed handler
  re-asserts its own URL and detaches nodes). A "(v#)" marker in the code-box
  helper line identifies the deployed page version (cache check: hard-refresh
  until current).
- Form side: builder-created field "Discount Level" (name `discountLevel`, qid
  374 — MUST remain builder-created); Form Calculation widgets: Final Total
  (qid 377) = {Calculation}×(1−{discountLevel}/100) and the savings display
  (qid 378) = {Calculation}−{Final Total}, both with Decimal Places 2; the
  STRIPE PAYMENT AMOUNT SOURCE = Final Total ONLY (payment field settings — if
  the total ever looks like two numbers added together, this got multi-selected
  or re-pointed). NO pricing conditions exist or should exist. The savings
  widget shows only via condition IF Discount Level Is Filled → Show.
- Intentional test bypass: the admin referral code (prefix `RCS-ADMIN-`; the
  code itself lives in Drive > Workflows > 02_ADMIN_KEY.md, never in this repo)
  hides the payment field for free end-to-end test submissions. Keep it; rotate
  if leaked. Never write it into a file, a PR, or a chat. (Until 2026-09-14 it
  doubled as the access code of the quick quote /qq-x7k4; that page was retired
  2026-12-16.)
  It is entered in the SITE code box like any code (it lives in referral-codes.js
  as an admin entry, pct 0): the page shows the neutral "Code accepted" banner
  (see the lane-labels bullet below) and prefills testMode=Yes into the hidden
  builder-created "Test Mode" RADIO (qid 379), which the hide-payment rule keys
  on. lookup() must preserve the admin flag.
  HARD RULE: prefilled TEXT fields are invisible to ALL Jotform condition types;
  only RADIO/choice fields carry URL prefills into conditions (the areYou25
  pattern). Numeric prefills that feed WIDGET equations (discountLevel) work
  because widgets read the calc engine, not condition terms.
- Lane labels in referral-codes.js are PUBLIC TEXT (they render in the code box
  and anyone can read the file). The two no-payment lanes are therefore named
  "Partner A" (paid) and "Partner B" (admin), and both show one neutral banner,
  "✓ Code accepted — complete and submit your details below." Never restore a
  label or banner that describes what the lane does; the flags do the work and
  the bridge verifies the lane server-side. (review #3, 2026-09-06)
- Public copy: "referral code" only — never "discount code" — on public pages.
  Partner landing pages (noindex) may say "10% off".

TO ADD A NEW REFERRING PARTNER — Claude does ALL of it via git, no Jotform:
1. Hash: node -e "console.log(require('crypto').createHash('sha256').update('CODEUPPERCASE').digest('hex'))"
2. Append one line to /referral-codes.js ({hash: {label, pct}}).
3. Optional partner landing page: follow root-river-realty.html (noindex header +
   pretty URL in netlify.toml; CTAs → /invest?referralCode=TheCode which
   auto-applies with a banner; page may state the discount).
4. git push. Live in ~60 seconds. NEVER add Jotform conditions for codes; never
   API-create Jotform fields expected to drive logic.
The manual path above (or the /pa-r7w2 tool) is now only for a partner who gets a
branded landing page. Everyone else uses the SELF-SERVE program (2026-10-16):
- `/partners` is the only public referral URL (CPA pages, footers, homepage FAQ);
  `/refer` is the past-client twin, linked only from the T7 delivery email and the
  bridge's invite texts/emails. Both embed Jotform 262886193102055 with a hidden
  source (q16 = refer|partners). `/friend?code=X` is the share link → /invest.
- The bridge (`src/Referrals.js`) mints `NAME-XXXX`, commits one neutral line
  ("Client referral" / "Partner referral", pct 10 or 20) to referral-codes.js,
  creates the monday Referral Partners item, files the signed agreement and emails
  the link. Referrers live in the ledger `Referrers` tab, not in 12_PARTNER_ROSTER.
- The program terms appear in six places: Jotform terms (the binding text),
  /partners + /refer FAQs, the bridge welcome email, the CPA-page FAQ and the
  homepage FAQ. Change all six together.


## No-payment lanes & two-phase form map (2026-08-24)

The order form is TWO PHASES on the SAME form: phase 1 (contact + property basics
+ payment) submits, then the thank-you/notification hands the client a prefill
link with fillMode=details&paymentRef={id}&... which opens the SAME form in
questionnaire mode (Step 2 of 2) for a second submission. fillMode=details via
URL works standalone (proven 2026-08-24).

No-payment lanes (both enter their code in the site code box; both prefill
testMode=Yes into the hidden-or-CSS-hidden "Test Mode" radio, qid 379):
- The admin code (admin:true, prefix `RCS-ADMIN-`) — internal testing.
- A PREPAID code (paid:true in referral-codes.js) — clients who paid externally.
  Rotate/mint per arrangement: one line + push. Never publish prepaid codes.
Payment visibility is CONDITIONAL-SHOW ONLY: the gate rule shows step-1 pieces
WITHOUT Payment Amount; a separate rule shows Payment Amount when [gate AND
Test Mode != Yes]. NEVER add a Hide rule against a Show rule: in this form's
engine SHOW BEATS HIDE regardless of order (proven 2026-08-24; the old
RCS-ADMIN hide rule never worked in order mode for this reason).
Correction to the prefill rule: prefilled TEXT fields DO drive field-type SHOW
rules (fillMode=details proves it); they are invisible ONLY to calc-type terms.
Radios work everywhere. Phase-1 no-payment submissions flow into the same
Step-2 handoff as paid orders.

Thank-you page (thanktext, set via API 2026-08-24): includes a "Continue to
Step 2" button carrying the fillMode=details handoff link with paymentRef +
property prefills — shown to all submitters (conditional phrasing), so paid,
prepaid, and test lanes all reach the questionnaire immediately as well as by
email. If the builder overwrites it, the canonical HTML is in this repo's git
history (commit "thank-you Step 2 button").

Demo findings (2026-08-25 full E2E): system verified working in all lanes.
Two hardening notes: (1) Form Calculation widgets corrupt on EMPTY operands in
parenthesized form — write discounts as {A}-{A}*{x}/100, never {A}*(1-{x}/100)
(the latter evaluated to NEGATIVE base with x empty; Stripe clamped, but fix
the formula). (2) isAdvancedSignature=Yes on ANY signature field turns on the
form-wide Jotform Sign ceremony (doc preview + consent modal) for EVERY
submission — keep signature fields isAdvancedSignature=No.
Audit-support signature system: decline/scope acknowledgment texts (qids
380/382) + required signatures (381/383) shown by radio-driven conditions;
audit radio has no default and is required.

Demo addendum (2026-08-25 late): TWO more engine lessons. (1) Adding any
signature field with isAdvancedSignature=Yes silently sets form property
useJotformSign=Yes, which SERVER-RENDERS the submit button display:none and
runs the Sign ceremony; turning the questions back to No does NOT clear it —
clear properties[useJotformSign]=No explicitly (done). (2) Condition terms
cannot read Form Calculation widget values (the flooring "hide submit until
total=100" guard could never unmatch and silently blocked ALL Step-2
submissions; rule deleted 2026-08-25). Flooring fields 68-76 now default to 0
so their sum widget is always defined. In-form completeness policing must use:
visible widget math (display), required builder-made radios (attestation), or
Make-side post-submission checks — never condition terms against widgets.

## Engine: aggressive-default site utilities + reviewer pare-back (2026-08-26)
Owner directive (Ethan): the engine defaults AGGRESSIVE and reviewers pare
back. Approval is pure governance — "Suggested" and "Approved" produce
identical dollars (Project_Assets col S ignores the distinction; only
"Excluded" zeroes a row), so a submission's draft allocation IS the valid
report once a reviewer signs off. Reviewer decisions go in
Project_Assets!AC (starts with A=Approved, E/X=Excluded); the plug (A-017)
and BC renormalization keep tie-out exact on any combination.

Change made in Master Engine LIVE (1jwirbBwui3H7S5n-xrDaWpVOQ039MkfT5knSZx3JNbs):
- Automation_Rules rows 60-61: R-059 (A-015 Septic, $25K med) and R-060
  (A-016 Well, $15K med) trigger on Units>0 — i.e., suggested on EVERY
  property. Both assets pre-existed in Asset_Library rows 16-17 with
  validated cost tiers (VVV) but had no rules. Reviewer EXCLUDES when
  municipal (county record / closing docs).
- Building_Components G2 (Sewer/Septic), G7 (Water Well), G22 (Well J-Box)
  are now FORMULAS: auto "No" while the matching asset is not Excluded,
  auto-restore on exclusion. Prevents double-count; BC renormalizes.
- Engine architecture (decoded 2026-08-26): Automation_Rules row N ↔
  Suggested_Assets row N ↔ Project_Assets row N (formula-linked 1:1,
  coverage through row 64). Adding a default = one Automation_Rules row
  (+ Asset_Library row if the asset is new). Rules marked "HELD — market
  cost NOT approved" follow the Eugene sign-off protocol; never activate
  those without cost validation.
- Utility LATERALS (electric/water/phone/gas, ~$8K) remain in the 27.5-yr
  building split — moving them to 15-yr is a tax position needing Eugene's
  call + new library assets. Open item.
- Landscaping rules (R-043/R-044) compute qty 0 when Grounds Composition /
  Plant Density intake fields are blank — intake completeness item, catch
  in reviewer scrub.

## Source of truth: Drive → Workflows folder (2026-08-26)
The Google Drive "Workflows" folder is the company's operational source of
truth, numbered 00-10 with an index: 00_README_INDEX.md (catalog + start-here
paths), 01_RCS_MASTER_GUIDE.md (entire process start-to-finish, current),
02_ADMIN_KEY.md (PRIVATE owners' ops key — every system ID/recipe; supersedes
CLAUDE_CONTEXT_OWNERS.md), 03 Training Manual v3.5 (reviewer craft + email
library, still canonical), 04-10 reference docs. Superseded files live in its
ARCHIVE/ as "ZZ OLD (reason) — name". Material system changes update BOTH this
playbook AND 02_ADMIN_KEY.md the same day.

## Form helper-text pass (2026-08-26)
All six quality-tier dropdowns (qids 35-40) now carry rich descriptions with
concrete brand/material examples per tier + "Not sure? Choose Medium — the
reviewer verifies from photos." Grounds trio (170/172/173), land value (12),
fence LF (84), closet shelving LF (189) got examples; flooring fields 68-76
sublabels note the nine fields should total ~100%. COMPLIANCE FIX: the
contract-date sublabel (qid 174) previously named the Jan-19-2025 bonus cliff
— rewritten neutrally (never name the threshold in a question; manual Part
eight rule). Writes were query-param API edits; if a builder session was open
during them, re-verify in the builder.

## Cloud publishing + Make prune (2026-08-26 late)
All Cowork scheduled tasks are now CLOUD-FIRST (they run with Ethan's laptop
closed). Publishing auth: the official GitHub MCP connector (OAuth,
account-level, covers Refined-Cost-Seg org + Ethan-Tyler-Brooks repos) —
commits go through connector tools (get_file_contents / push_files), one
commit per publish; Netlify deploys main regardless of commit method. The
LOCAL git-token method in this playbook remains the fallback for local runs
(token files: .rcs-publish/gh_token for this repo, gh_token_pinedandy_rmg for
the other three sites). Never paste tokens into chats or task prompts.
Make is EXCLUSIVELY Cost Seg operations. Active scenarios are exactly three:
Intake Bridge 5102194, Lead Router Estimate 5989089, Lead Router Shortform
6001867. Deactivated 2026-08-26: Referral Code Sync 5642956 (dead qid-192
field — page-layer referral system replaced it), Order Bridge 5602490 +
Lead Router Order 5989105 (legacy order form). A briefly-created Make GitHub
passthrough tool was retired unused (token never set) — delete from MCP
Toolboxes at leisure.

## GitHub identity map (2026-08-26, verified in-browser)
TWO personal GitHub accounts (no orgs): "Refined-Cost-Seg" owns
refined-cost-seg; "Ethan-Tyler-Brooks" owns refined-mortgage-site-clean,
PineAndDandy, hubcityheatingandair. The Claude GitHub MCP connector is
authorized as Ethan-Tyler-Brooks, the "Claude Github MCP Connector" app is
installed on BOTH accounts (All repositories), and Ethan-Tyler-Brooks is a
collaborator on Refined-Cost-Seg/refined-cost-seg — so connector tools reach
all four repos. GitHub App rule to remember: user-token access = app
installed on the resource owner AND the user has repo permission — if a repo
ever 401s, check both halves. (A separate "Claude" app authorization on the
Refined-Cost-Seg account is the Claude Code PR app — unrelated, leave it.)

## 2026-09-01/02 — top-to-bottom review: what changed (READ THIS BEFORE the sections above that mention Make)
SUPERSEDES the "Cloud publishing + Make prune" Make paragraph and the Aug-26 form map where they conflict.
- **Make.com runs NOTHING (since 2026-08-28).** Fulfillment + lead routing = the Google Apps
  Script **RCS Bridge** (private repo github.com/Ethan-Tyler-Brooks/rcs-bridge, main de3d36b, 157
  tests; Apps Script project "RCS Bridge" running as admin@). Never reactivate a Make scenario.
  Kept on-demand only: the Sheets/Drive/Jotform passthrough tools and the parked upload webhook.
  Full ops key: Drive → RCS Share Folder › Workflows › 02_ADMIN_KEY.md (v3.12 as of 2026-10-16, file id
  `1hG95N6DdKTLBc8C59Ff2vAOCGrA3byJt`, now edited in place on that id; read the current version from `00_README_INDEX.md` `1Ad4UIuyIjhnZiJAZOiPd6fbkfkSibmA6` or `CLAUDE.md`).
- **Form 261446273575059 changes (2026-09-01):** q384/q385 flooring confirmation gated to Step 2
  (they had leaked into Step 1 for every visitor); q136 banded avg-stay radio HIDDEN, replaced by
  q386 number "average nights per booking" (never name the 7-day threshold in a question); new
  Step-2 questions q387 taxpayer/entity · q388 closing date · q389 first tax year · q390
  improvements list · q391 Mechanicals Photos · q392 accuracy & scope confirmation (required);
  q94 sewer / q95 well gained "Not sure"; q143 driveway asked on every file (Pavers, None added;
  144/145 shown when a type is chosen); q101 prior-depreciation upload REQUIRED when q32 = Yes;
  q169 referred-by email now follows q118/q119; q377 Final Total UNHIDDEN as "Your flat study fee
  (total)" (Step 1 only — the site promises the fee before payment).
  ENGINE LAW ADDENDUM: conditions are still not API-writable, but the Jotform MCP `edit_form`
  editor agent applies ONE rule per call reliably (~90 s); a six-rule batch silently never applied.
  Always verify with GET /form/{id}/properties?properties[]=conditions afterwards. New questions
  created by API are visible in Step 1 until their Fill-Mode show rule lands — set hidden=Yes on
  creation as the safety net (Show rules override hidden).
- **Engine v1.21 (2026-09-01):** Intake_Tracker = 108 columns A–DD (CU Sewer System · CV Private
  Well · CW Septic Likely · CX Well Likely · CY Taxpayer / Entity Name · CZ Closing Date · DA First
  Tax Year Claimed · DB Improvements Detail · DC Avg Nights Per Booking · DD Accuracy
  Confirmation). R-059/R-060 now trigger on Septic Likely / Well Likely = Yes (bridge-derived: No only
  on a stated Public Sewer / no well) — aggressive when unknown, evidence-led when known. The bridge
  checks the header row against its 108-header contract before every write; adding/renaming an
  Intake column without a bridge release breaks the build (loudly, by design). Master Engine title
  is now "…(Bridge-fed; …)". ZZ BACKUP 2026-09-01 in AUTOMATIONS/ARCHIVE.
- **monday:** the router flips a lead to Ordered only with payment evidence (Stripe record on the
  Step-1 q166, or the test/prepaid lane q379); otherwise it posts "verify in Stripe". The Review
  Pipeline board scrub and the Pre-Flight Reviewer task were retired 2026-08-27 — the reviewer's
  checklist is the per-P-folder "Needs — P-…" sheet + the bridge's build email.
- **Site pass (commits 8194cfe, 00350a1):** #process rewritten to the pay-first flow; deliverables
  named (report PDF + fixed-asset CSV + one-page CPA implementation letter); "fifteen-minute
  feasibility call" CTAs retired in all 34 posts (use "Start with the free instant estimate … or
  call us for a candid yes or no"); "What to have ready" blocks on / and /invest; privacy vendor
  line = Google Apps Script within Google Workspace. New posts must use the new CTA sentence.
- **Workflows folder moved** into RCS Share Folder › Workflows (ethan-owned, id
  1g5t0J2FRtOqyrl-ltBt4VUiD1B1w4J16); numbered set now 00–10 with PDFs for every doc, v3.6/v1.1/
  v2.2/v2.1 reissues, HTML sources beside the PDFs. 02_ADMIN_KEY.md stays Markdown.


## 2026-09-02 round 2 — what else changed (same review, second pass)
- **Bridge main = cc4371c (PRs #4–#5, 215 tests), nine standalone .gs files, SEVEN triggers** (weeklyReview Mondays 7 AM CT). New: daily form-schema drift detector (`checkSchema`, alerts "FORM SCHEMA DRIFT", monthly form snapshot to _assets/ARCHIVE); reviewer Gmail DRAFTS (T2 welcome, T3 ask) created in admin@ on every build — never auto-sent; milestone emails M1/M2 built but `MILESTONE_EMAILS=false`; `freeze("<sid>")` lever (Studies_Ledger row, anniversary, Workpaper Index skeleton, FROZEN); `weeklyReview()` five-number email; string-form date answers now parsed; same-poll Step-1/Step-2 pairs no longer create two monday items. Gmail-compose scope consented 2026-09-02.
- **Engine v1.22:** Reviewer_Review rows 31–39 (PIS date, contract date, year built, land source, 1031, prev-dep, taxpayer/entity, closing date, first tax year) with effective values feeding QC-002/012/021/023/026 and Report_Output rows 33–37. **Report script v1.32** (`_assets/build_report_v1_32.py` + validate_engine v1.32): effective dates drive bonus/convention; CPA letter + cover address the taxpayer/entity; validator finds the intake row by Project ID. Run with Python 3.12 + playwright==1.56.0.
- **Form:** q393 Personal Residence note (shown when q10 = Personal Residence, Step 1) + q25 hidden for Personal Residence; q118/q119/q169 hidden until a referral answer. Legacy forms renamed "ZZ ARCHIVED 2026-09-02 — …" (one UI Archive click still owed on 261878473886176). Autoresponder cannot be edited by API (emails array is a full replace; 8 KB URL cap) — UI only.
- **Site:** `/qq-x7k4` gated behind the admin code (SHA-256 in page JS, sessionStorage flag; commit f2be43a); root-river FAQ/intro fixed (3b235e6). **SUPERSEDED 2026-09-06 — see below.**

- **Live E2E proof 2026-09-02:** API-created Step-1 + Step-2 test submissions built a P-folder + engine copy in one poll, CU–DD populated, Septic/Well evidence-led, monday lead Ordered with test-lane evidence, M1 dry-run logged; found and fixed the two PR #5 defects; test artifacts cleaned up (ledger rows SKIP, Leads rows kept as TEST_CLEANED_UP so the router never re-routes them, monday items archived, submissions deleted; two admin@-owned test P-folders still to be trashed by an owner).


## `/qq-x7k4` is encrypted, not hidden (2026-09-06, review #3)

> **RETIRED 2026-12-16 (the owner: "Let's replace / retire instead").** The calculator, its encrypted payload and
> `tools/qq-encrypt.mjs` are deleted. `qq-x7k4.html` is a stub with no figures that sends the visitor to the quote
> desk `/qd-h4m9`; **keep the stub**: the scheduled site-freshness check compares that file on `main` with the page
> served at `/qq-x7k4`, and a missing file would read as a stale site. The `Disallow` lines stay in `robots.txt`. What replaced it: the quote desk records what a quote was priced on,
> and the bridge lever `RUN | feeFor price=… improvements=… units=…` reads what the fee formula gives (on purchase
> price plus improvements). The ciphertext is still in this repo's git history: it opens only with the access
> code, which was never committed. The section below is history; none of its steps apply any more.

A `hidden` div is not an access gate: the response body still carried every byte.
The page shipped the whole fee formula, both Audit Support prices and a live
stackable referral code to anyone who fetched the URL or opened the file on
raw.githubusercontent.com — against the standing PRICING IS PRIVATE rule. So the
calculator (the inner HTML of `#app` **plus its `<script>`**, as one string) is now
AES-256-GCM ciphertext embedded as base64 `salt` / `iv` / `ciphertext`. The key is
derived in the browser with `crypto.subtle`: PBKDF2-SHA-256, 250,000 iterations,
16-byte random salt, over the **trimmed, upper-cased admin access code**. On unlock
the page decrypts, injects the markup into `#app` and executes the payload's script.
A wrong code cannot produce plaintext — GCM authentication fails and the answer is
"Invalid code." There is no client-side flag to flip. `referral-codes.js` still
loads (hashes only) for a cheap SHA-256 pre-check and for the stacking figures.

**To change what the tool computes — two lines:**

```bash
# 1. Edit your LOCAL plaintext payload. It is deliberately NOT in this repo. Never commit it.
#    (Lost it? Unlock /qq-x7k4 in a browser and copy sessionStorage.rcs_qqx7k4_open.)
node tools/qq-encrypt.mjs ~/rcs-qq-payload.html qq-x7k4.html   # asks for the access code (no echo), rewrites the QQ-PAYLOAD block
```

Then commit `qq-x7k4.html` alone, and prove it before pushing — this must print nothing:

```bash
grep -Ein '\$[0-9]|[0-9],[0-9]{3}|PORTFOLIO|Prepaid|Internal test' qq-x7k4.html
```

Rules that go with it: the access code never appears in a committed file, a PR, or a
chat; rotating the code means re-running the tool (the old ciphertext will not open
with the new code) **and** re-hashing the admin entry in `referral-codes.js`;
`robots.txt` carries `Disallow: /qq-x7k4` in **every** user-agent group, because a
crawler that matches a named group ignores the `*` group entirely. Note also that
`publish = "."` means any new top-level path is served publicly — `tools/` is
reachable at /tools/qq-encrypt.mjs and must stay free of secrets and figures.


### The fee base is purchase price plus improvements (2026-12-15)

The owner's decision of 2026-12-15: the study fee is computed on the purchase price **plus the improvement
dollars the study covers**. The formula itself did not change and is not written here (pricing is private: it
lives in the bridge repo's `src/Nurture.js` and on the order form). What that means on this site:

- **`/qd-h4m9` (quote desk):** each study has an optional "Improvements in the study" box. It is sent to the
  bridge with the quote and recorded beside it; the quoter still types the price.
- **`/qq-x7k4` (quick quote): retired 2026-12-16** rather than re-encrypted with an improvements box (the
  owner's decision). The address is a stub that sends the visitor to the quote desk; the fee lookup is the bridge lever
  `RUN | feeFor price=… improvements=… units=…`.
- No public page shows a fee, so nothing else here moves.

## 2026-09-28/29 — paid-ads landing pages and the refund sentence

- **`/go/*` landing pages** (noindex header + meta, not in the sitemap, redirects in `netlify.toml`): cost-seg (A) + cost-seg-b, rental, luxury-str + -b, multifamily + -b, bonus + -b, extension. Every page: estimate section directly under the hero, Jotform iframe mounted on load (preconnects to form.jotform.com and cdn.jotfor.ms), `<noscript>` iframe kept (the daily pulse's breaker curls for `JotFormIFrame` / `form.jotform.com` and pauses campaigns whose page lacks it). Google tag AW-18476695308 on these pages only; the "LP Form Start (interaction)" conversion and Plausible `Form Start` fire once on first focus into the form, `LP View` on load. Keep all of that when editing a `/go/*` page.
- **`/go/extension`** stays up until the extension message comes out of the account on Oct 9; then remove the page and its redirect in one PR.
- **Refund sentence** (Ethan's written sign-off 2026-09-29), live on `/invest` (Secure checkout step) and `/` (Checkout & questionnaire step), PR #19: "If, after reviewing your questionnaire and photos, we conclude that a study would not be worth doing for your property, or we cannot complete it, your payment is refunded in full. Once your report is delivered, the fee is earned." Any change to it is legal text: Ethan's written sign-off first. It also lives in the bridge's T2/M1 emails; change both places together.
- **Push check:** once, a container push printed "Everything up-to-date" after a proxy 403 and PR #18 merged with no diff. After every push compare `git rev-parse origin/<branch>` with HEAD, and live-check the page after Netlify publishes.

## 2026-12-15 — Study Terms v1.0 live at `/terms` (reviewer call C-0079)

- **The decision, both owners.** Reviewer, on the Reviewer Calls sheet, C-0079, 2026-12-12: "G1 to G3 and G5 to G9 approved as written. G4 change … The terms can go live now." Ethan, 2026-12-14: "good to go live, better to have something imperfect than nothing." So `/terms` was published **before counsel review**. Counsel review still happens (who and at what quoted cost is agreed in writing by both owners first); a change after it is a new version number and a new effective date on the page, never a silent edit.
- **`/terms`** (`terms.html`, route in `netlify.toml`, in `sitemap.xml` and `llms.txt`): Study Terms v1.0, sections 1 to 15, and **Schedule A, Audit Support** (`/terms#schedule-a`). Section 10 carries the reviewer's G4 wording verbatim. The text's source is `LEGAL-BASE-RESOLUTION_HANDOFF_2026-12-12.md` in Drive ▸ Handoffs; the filed copy is `STUDY_TERMS_v1.0_2026-12-15.md` beside it. **Do not reword any of it.**
- **Linked from:** every footer (Terms, before Privacy), the `/go/*` fine print, and one sentence after the refund sentence on `/` and `/invest` ("Orders are under our Study Terms."). The refund sentence itself is unchanged.
- **Audit-support page:** "subject to the terms of your engagement agreement" (an agreement that never existed) now reads "provided under Schedule A of our Study Terms". Formal IRS representation is "a separate engagement with a licensed tax professional you choose", no longer "one of our licensed tax professionals".
- **G8, Extended off sale:** the 10-year tier reads "Not currently offered" on `/audit-support` and is out of the home service card, both JSON-LD blocks, `llms.txt` and the quote desk's selector (`qd-h4m9.html`). Still to do outside this repo: the order form's own Extended option (Jotform q113, a mapped question: its own change in rcs-bridge).
- **G9, credential phrases:** "ATG-aligned", "Professionally reviewed", "Built by tax professionals" and "reviewed by a licensed tax professional" are gone from every page, meta tag, JSON-LD block and `llms.txt`; the footer strip is "Audit-ready · Quality-control reviewed". Privacy lost the same three phrases (its "Last updated" is 2026-12-15); nothing else in the privacy policy moved.
- **Left as they were, on purpose (not in C-0079):** sentences that describe the method against the IRS Audit Techniques Guide in full words (home FAQ, two journal posts, `llms.txt`), "built by tax and real estate professionals", the typical-result figures and turnaround promises. Each is Ethan's call.
- **Not yet true:** the terms say an order is accepted by ticking a box on the order form; that box is not on the form yet (rcs-bridge open item). Section 1 names two ways to accept, the box or paying our invoice; an order paid on the form itself has neither until the box is added, so that box is the next step, not a nicety.

## 2026-10-15/16 — `/go/estimate`, the call-back form, Microsoft UET

- **`/go/estimate`** (`go-estimate.html`, route in `netlify.toml`, noindex, not in the sitemap) is the page both Google S4 ads and the Microsoft mirror point at (`?lp=est` / `?lp=est-b`). Two doors: the five-question **call-back Jotform 262876778805073** and **Order now** → `/invest` with the query string carried. The page prefills the call-back form's hidden fields by unique name: `textbox8` = gclid, or `msclkid:<id>` when there is no gclid; `textbox9`–`textbox12` = utm_source / medium / campaign / term; `textbox13` = `/go/estimate`. The bridge routes every submission to monday at Lead Status **Call back** (rcs-bridge PR #107) and reads the click id for conversions.
- **Sample report:** `samples/Sample_Cost_Segregation_Report.pdf` is the anonymized web copy (v1.3 of 2026-11-19: quantity, unit and allocated basis per unit on the asset pages, as production report v1.48; phone (414) 206-1948). `samples/Sample_Fixed_Asset_Schedule.csv` carries `Quantity` and `Unit` as its last two columns, as the delivered CSV does; the call-back autoresponder and thank-you page link it. Rebuild it from Drive `_samples` (builder + owner copy), never by editing the PDF. `samples/*` is noindex.
- **Microsoft Advertising UET tag `ti 343279456`** sits before `</head>` on `go-estimate.html` and `invest.html` only (PR #32), with `uetq.push('event','form_start',{})` beside the Google form-start conversion. `/invest` passes `msclkid` through to the main form (q407). Do not add UET (or the Google tag) to any other page.
- **Privacy disclosure (PR #34, 2026-10-16, Ethan's "Go"):** `/privacy` names the Google Ads tag (`/go/*`) and the Microsoft UET tag (`/go/estimate`, `/invest`), the click ids saved with the form, conversion reporting (hashed email and phone to Google) and an email opt-out. Adding an ad tag to any other page, or sending anything new to an ad platform, means updating that paragraph in the same PR. Counsel review of the text (and whether GPC must switch the tags off) is still open.

## Negotiated-price codes (2026-10-08) — one random code per negotiated fee

Ethan's decision: when a study fee is negotiated, mint ONE random code for that exact price. No prefix+price codes (the holder can retype the number), no cipher (page JS cannot keep a key). The code table is the translation.

- **Entry:** `"<sha256>": { label: "N-014", pct: 0, flat: 900, exp: "2026-11-07", once: true },` — `flat` = the study fee in whole dollars (Audit Support adds on top if the client picks it), `exp` = last valid day (Central), `once` = one deal. Partner C's reusable `flat: 1000` line has neither and behaves as before.
- **Page (v13, `referral-codes.js?v=5`):** a flat code sends `flatPrice403=1000` (only ticks the hidden radio q403) + `customPrice=<flat>` (hidden Number q417) + Audit Support preset to None; no `discountLevel`. A code past `exp` reads as "not recognized". `customPrice` is in the pass-through strip list.
- **Form:** Final Total q377 = `[({165}-{113})*(100-{374})/100*(1-{403})+({417}+1000*(1-min({417},1)))*{403}+{113}]` (a ticked q403 with no Custom Price still charges $1,000, never $0). **Applied 2026-10-08 15:55Z** (Code session, through the form-level `calculations` array; proven read-only 11/11 with `Handoffs/form_total_live_test.js` — full, Basic, Extended, 10%, 20%, Partner C on a new and a stale page, minted 900 / 900 + Basic / 2250 + Extended / 900 + a 10% code, `customPrice` without the tick). Minted codes charge their price from that moment.
- **Bridge (PR #77):** verifies the amount against this file, judges `exp` against the Step-1 submission date, flags a reused `once` code. The build never stops; an UNVERIFIED flat fee holds DELIVERY until Ethan ticks "Flat fee confirmed against the quote" on `00 REVIEW`. Every flat order carries a `FLAT FEE $X` flag.

**TO MINT A CODE (Ethan says "code for 900"):**
1. Make the code: `node -e "const c=require('crypto').randomBytes(5).toString('hex').toUpperCase();console.log(c.slice(0,5)+'-'+c.slice(5))"` — random, never a word, never contains the price.
2. Hash it (UPPERCASE, as typed): `node -e "console.log(require('crypto').createHash('sha256').update('THE-CODE').digest('hex'))"`.
3. Next serial label (`N-001`, `N-002`, … — look at `12_PARTNER_ROSTER.md` for the last one used). `exp` = today + 30 days unless Ethan says otherwise. `once: true`.
4. Add the line to `referral-codes.js`; in the same commit delete any line whose `exp` has passed. Branch → PR → merge on a green preview. Live in about a minute. No cache-buster bump is needed for a new line unless a client reports the code "not recognized" right after minting (then bump `?v=`).
5. Add a row to Drive `12_PARTNER_ROSTER.md` (serial, client, price, minted, expires). The code itself goes to Ethan in chat and nowhere else: not in this repo, not in a PR description, not in a doc.
6. Tell Ethan the code and the link `https://www.refinedcostseg.com/invest?referralCode=<code>` (auto-applies).


## 2026-12-21 — Google Business Profile link

- The verified profile is `https://www.google.com/maps?cid=12504386252303572233` (owner login admin@refinedcostseg.com). It sits in the standard footer's Contact column as "Find us on Google" (after the phone number), in `sameAs` / `hasMap` on the homepage and `/milwaukee-cost-segregation` JSON-LD, and in `llms.txt`. New pages and posts copy the footer with this line in it.
- The review request link (`https://g.page/r/CQkd1Z4LgYitEAI/review`) stays on `/feedback` only.
- Reviews on the site (Ethan, 2026-12-22: "Don't announce the total reviews until we hit 10, but include a snippet of the review, name in the reel"): the home page reel may carry a short quote from a public Google review with the reviewer's first name and last initial; the bridge writes it (`Google_Reviews` on the ledger). No review count, no average and no `aggregateRating` markup anywhere until there are ten. This replaces the 2026-12-21 line ("too early at two reviews").
- **Journal cards (2026-12-21):** `assets/journal-cards/<slug>.jpg` is a 1200x900 title card per post (title and logo only, never a price), made by `scripts/journal_cards.py`. `.github/workflows/journal-cards.yml` makes the card for each new post. They are the photos for the Google Business Profile posts. `og-image.png` (the share picture on every page) carried "From $1,750" until 2026-12-21; it now shows no price and no reclassification percentage. Never put either back.

## 2026-12-21 — "From our recent studies" reel on the home page

- **What it is (Ethan, 2026-12-21: "Add a scrolling banner to our website that shares compelling exciting data on recent closed clients"):** a navy band under the home page hero that scrolls figures from delivered studies. Markup shell in `index.html` (`#rcs-reel`, hidden until there is data), `highlights.js`, `highlights.css` (its own file, home page only: `styles.css` is cached for an hour).
- **The data is `assets/highlights.json`, and the bridge writes it** (rcs-bridge `src/Highlights.js`, commits "Highlights reel: … (rcs-bridge)" straight to `main` with the same token the referral codes use). Never edit that file by hand: the next delivery rewrites it. To change what shows, change the filters in the bridge (`HIGHLIGHTS_*`), hide a study on the ledger's `Highlights` tab, or `RUN | highlightsNow`. `HIGHLIGHTS_MODE=off` empties the file and the band hides.
- **What may be shown (Ethan, 2026-12-22: "Anonymize the cards enough so it's safe without permission"):** three kinds of item, all written by the bridge. (1) **Anonymous totals** (sums, medians, counts and averages across three or more studies). (2) **One card a featured study** (`kind: "study"`), made so that no client can be picked out: a kind of property and a Census region only when at least three different clients share that exact description (otherwise the wider one, down to "Residential rental"); never a state, a city, a year or decade built, a month, or a mention that the client left a review; figures in bands only ("15%+", "$50,000+" in $10,000 steps, "within 5 business days"); cards that read the same are shown once, and their order has nothing to do with delivery dates. (3) **A Google review** (`kind: "review"`): stars, a short quote of the reviewer's own public words, first name and last initial. A quote is never placed with, or tied to, a study card. Study Terms section 11 still reads "we do not publish anything from your file except as part of anonymous totals"; the owner's decision of 2026-12-22 is that a card built this way is safe without a client's permission. A word change in the Terms is a new version and the owners' call. Never a client's name, street, city, zip or exact dollar figure.
- **Wording rules that apply to the band:** "reclassified to shorter-life property" or "to 5- and 15-year property", never a savings or a tax figure; no fee; the note under it stays ("Every property is different; yours may be higher or lower."). No review count, no average and no `aggregateRating` markup until there are ten Google reviews (`HIGHLIGHTS_REVIEW_COUNT_MIN`). A review quote is the reviewer's words, cut only at a sentence end; the bridge drops a sentence that names a price, a link, a phone number or a phrase we do not use ("engineering", "audit-proof", "guaranteed").
- **The home page hero no longer advertises "20–35% typical basis reclassified"** (Ethan, 2026-12-22: "Let's pull the hero for now with % advertised"): the delivered studies ran under that range. Do not put a typical-percentage claim back in a hero without his word. Still on the site as of that day: the same range on `/friend`, the 15/25/35% tiers in the estimator, and "around 30%" in one journal post.
- **Accessibility:** the strip moves, so it keeps its Pause button, stops under the pointer and on keyboard focus, and under `prefers-reduced-motion` it is a still list scrolled sideways. Keep all three.
- **Not on the ad landing pages** (`/go-*`) or `/invest`: those are test pages; add the band there only as its own decision.

## 2026-12-22 — Privacy: emails to a client's tax advisor

"How we use it" gained one paragraph: a CPA or tax advisor the client names, with the client's yes to keeping them updated, may also be emailed about working with us (the bridge's `CpaDrip.gs` series). It promises that those emails never name the client, the property or the study. "Only to deliver" became "To deliver". Decision: Ethan, 2026-12-22, "Add it to privacy page". Change the bridge before this wording if that promise ever stops being true.

## 2026-12-22 — Quote desk: the Commercial tab

`/qd-h4m9` has two tabs, Residential (the desk as it was) and Commercial (a commercial or mixed-use building). The Commercial tab holds **no fee, no rule and no figure**: it sends what was typed to the bridge (`rcs-bridge` `src/Commercial.js`) and shows the triage the bridge answers with (Take it / Gene decides / Pass, the reasons, the building's life, the fee, what to ask). Keep it that way: pricing is never on the public site, and this page is public to anyone who has the address.

- **The bridge decides whether an invoice can go out.** `COMMERCIAL_QUOTES_MODE` is `preview` until Ethan switches it (the commercial Study Terms were published 2026-12-25, see below): the tab triages and prices, the Send section stays hidden, and nothing is saved. `off` hides the tab. `send` shows the Send section.
- **The screened benefit is shown in an amber box marked internal.** It is for the quoter only. Never copy it into a note, an invoice or an email.
- **A commercial quote in Recent quotes** has no Save and send buttons (a commercial study has no questionnaire link); once paid it shows three buttons for the site visit: to book, booked, done.
- The commercial terms page is `/terms/commercial` since 2026-12-25 (the section of that date below). It is legal text: the owners' written decision, recorded here, like `/terms`.

## 2026-12-24 — Referral wording: per new client, never per study

The reward is $250 **for each new client** (Affiliate Agreement v2.0 section 2: one fee a client however many properties or orders). `/partners`, `/partners/thanks`, `/refer` and `/samples` said "per study" or "for every study we deliver"; all now say new client. The fine print also carries the agreement's rule that someone who contacted us before using the link earns no reward, and `/refer` now has the disclosure rule `/partners` already had. Never write "per study" about the referral reward. No change to the agreement.

## 2026-12-25 — Commercial Study Terms v1.0 live at `/terms/commercial` (reviewer call C-0181)

- **The decision, both owners.** Reviewer, on the Reviewer Calls sheet, C-0181 ("Do you approve the commercial Study Terms v1.0 draft for publication?"), 2026-12-23 16:54Z: "Yes as recommended". Ethan, 2026-12-25, asked "Want me to publish the commercial Study Terms v1.0 as drafted: a new terms page on the site and a new Study Terms version line in the bridge by PR?": "Yes". Published before counsel review, like `/terms`. A change is a new version number and a new effective date on the page, never a silent edit.
- **`/terms/commercial`** (`terms-commercial.html`, route in `netlify.toml`): Commercial Study Terms v1.0, effective 2026-12-25, sections 1 to 16 and Schedule A, Audit Support. The text's source is `STUDY_TERMS_COMMERCIAL_v1.0_DRAFT_2026-12-22.md` in Drive ▸ Handoffs; the filed copy is `STUDY_TERMS_COMMERCIAL_v1.0_2026-12-25.md` beside it. Sections 1 to 16 are the draft word for word: the page was generated from the draft and compared with it. **Do not reword any of it.**
- **Two things on the page are not sentences of the draft.** (1) Schedule A is printed in full, the same block as on `/terms` byte for byte, where the draft says "Unchanged from the residential Study Terms v1.0, sections A1 to A5". (2) The grey card under the title ("These terms apply to every commercial cost segregation study ordered from Refined Cost Segregation on or after the effective date above. Your invoice names them. ...") follows the card on `/terms`.
- **Against the residential terms:** sections 1, 5, 9, 10, 12, 13 and 15 and Schedule A are the same; 2, 3, 4, 6, 7, 8, 11 and 14 differ; 16 is new. The draft's own record line left 11 and 14 off its list of changed sections: 11 adds site visits to the service providers and says what the site visitor receives, 14 adds "checklist".
- **Unlisted on purpose:** `noindex` (the meta tag and an `X-Robots-Tag` header), not in `sitemap.xml` or `llms.txt`, linked from no page. A commercial client reaches it from the invoice footer. The commercial line is not offered publicly yet. Listing the page is Ethan's call; then drop both `noindex` and add the sitemap and `llms.txt` lines.
- **Flagged, not changed (legal text, both owners decide):** the card on `/terms` says those terms apply to "every cost segregation study"; a commercial study is now ordered under the commercial terms. A carve-out there is a change to `/terms`.
- **The bridge still decides whether an invoice can go out.** `COMMERCIAL_QUOTES_MODE` stays `preview` until `COMMERCIAL_TERMS_URL` (this page) and `send` go in through `props_import.json` (rcs-bridge `docs/LIVE_SYSTEM.md` L117). The desk's preview line now reads "No invoice is sent until commercial quotes are switched on in the bridge."

## 2026-12-30 — Privacy: offers by text, only with a yes

"Texts and phone calls" no longer says "We do not send marketing texts" (Ethan, 2026-12-30: "Make the opt in text box a both/and to increase opt in" and "Make the privacy page update too"). It says offers such as referral rewards are texted only to people who agreed to them on the order form's text box or the text page. The box (q473, q115) and the page (Jotform `263436965442162`) name the offers since the same day; a yes given under the older words covers study texts only, and the bridge tells the two apart by the words on file. Keep all three in step.
