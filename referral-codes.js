/* Refined Cost Segregation — referral/discount code fingerprints.
   Codes are stored as SHA-256 hashes of the UPPERCASE code, so the actual
   code strings are never visible in site source. To add a partner:
   1) hash it:  node -e "console.log(require('crypto').createHash('sha256').update('NEWCODEUPPERCASE').digest('hex'))"
   2) add one line below and push. (Or just tell Claude the code + percent.)
   Matching is case-insensitive. Two distinct valid codes stack additively,
   capped at 20%. The order form only ever receives the numeric discountTier.

   LABELS ARE PUBLIC TEXT. The hashes are safe, but a label is rendered on the
   page and read by anyone who opens the file, so the two no-payment lanes carry
   neutral names — a reader must not be able to learn from this file what a
   valid code buys. The `paid` and `admin` flags still drive the behaviour; the
   bridge verifies the lane server-side against these same hashes.
   `ref: 1` marks a referral-partner lane (2026-10-29): the checkout applies at most ONE such code per order;
   the bridge writes it on every self-serve sign-up line. Client-discount lanes (e.g. Multi-property) carry no flag.

   2026-09-14: the admin lane was rotated. It used to double as the /qq-x7k4
   access code, so one string both opened the internal calculator and switched
   off payment on the order form — and the old value is in this repo's git
   history. The page gate now pins its own fingerprint (see GATE_FINGERPRINTS
   in qq-x7k4.html) and this lane is a separate high-entropy code that is not
   typed by hand. Never merge them again, and never rotate one expecting the
   other to follow.
   2026-12-16: the /qq-x7k4 page was retired (its address lands on the quote desk).

   2026-09-25: `flat: <dollars>` = flat-price lane. The page prefills the
   hidden radio flatPrice403=<dollars> and presets Audit Support to None; the
   form charges exactly that amount (+ Audit Support only if the client
   re-selects it) and cancels any percentage code.

   2026-10-08: negotiated-price codes. `flat` may be ANY whole-dollar study
   fee: the page ticks the radio (flatPrice403=1000 is only the tick) and
   sends the amount as customPrice (form q417). Two optional keys:
     exp: "YYYY-MM-DD"  last day the code works (Central time). The page
                        ignores it afterwards; the bridge judges the order's
                        submission date against it.
     once: true         minted for one deal; the bridge flags a second order.
   One line per deal, a neutral serial label ("N-001"), 30-day exp, once:true.
   Who the serial belongs to lives in Drive 12_PARTNER_ROSTER.md, never here.
   Delete expired lines whenever you add one. Recipe: PUBLISHING-PLAYBOOK.md,
   "Negotiated-price codes".

   2026-11-19: `solo: 1` = a code that never stacks (the returning-client 10%,
   "same as our portfolio discount"). With a second percentage code on the
   order the page applies the single larger one, not the sum. The code itself
   lives in the bridge (Script Property RETURNING_CODE) and travels on the
   fast-lane link a person sends; a first-time buyer on it is flagged there. */
window.RCS_CODES = {
  "932c319f3ff6596ff79b69cf6c60f4124f6e971ff226e2d37cdec2dd481b1285": { label: "Partner A", pct: 0, paid: true, exp: "2026-11-06" },
  "f842c68c8e8b9c56dd7b3bc4d8b928e28d47a0cde6f078e437e70b42d9a0b66d": { label: "Partner B", pct: 0, admin: true },
  "6147a5d0e81da119302759100e6f3b3d39fdc1f3cf1da8522c56b821dc1486de": { label: "Root River Realty", pct: 10, ref: 1 },
  "24656b413306a8dbf2f4fb8f36e2d5e99de9929b346c546cace2e660c51940a4": { label: "Magnolia Tax Services", pct: 10, ref: 1 },
  "b6a5e8289b2577df99a2a539f7fecf0000695f20ad336a0dc1f729491d25b77b": { label: "Multi-property", pct: 10 },
  "bbab94e84fef703ed65593676e9d2250606df1ee2889add43d187a6986a56a04": { label: "Refined Mortgage Group", pct: 10, ref: 1 },
  "51b2b9c88938ec4502b7affc82cc265157cc2a2621fc1a31872986399601a5e1": { label: "N-001", pct: 0, flat: 1575, exp: "2026-11-23", once: true },
  "8fd172ddf478f8e2c1e7fe08d1580391adc3b81b9ffe46e51803b81893aa965f": { label: "Partner C", pct: 0, flat: 1000 },
  "f34b4f0266e4c905da8f302f5bf7e9607c23f19bb811a37674c1427ecd2abc75": { label: "Client referral", pct: 10, ref: 1 },
  "0c61cb6c8b988e8a540eba038a9ac0ccb2b436c6c8cb437cf57f893e412debde": { label: "Empowered Investor", pct: 10, ref: 1 },
  "69be40b8bf73b400219d84bc3067b56c830d582417b7b4240e5f466b99eedd2d": { label: "Returning client", pct: 10, solo: 1 },
  "132ffa630c30cf5dcfe3b3a5a74b9cfc445221236c7cef7507f7f8c3c244ef86": { label: "Nurture M4WQ7", pct: 10, exp: "2027-01-14" },
  "c67a1371a31d8353b469ea778418b358b15dd4d27cfa03569e821449006bbfe2": { label: "Client referral", pct: 10, ref: 1 },
  "d2bd64f49d917eb226bb47b1faeaba037d6eb383eb773352c5a663bb552e62c3": { label: "Partner referral", pct: 10, ref: 1 },
  "92c7f50b4a429e9a23ffd57ebf22d79d34303989e7680b63667537a65da41d1c": { label: "Nurture QWECF", pct: 10, exp: "2027-04-14" }
};
