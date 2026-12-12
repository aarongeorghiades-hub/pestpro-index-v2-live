#!/usr/bin/env node
// Compliance matchers for the US estate. THE single definition.
//
// Usage:  node scripts/gates.mjs --self-test
//         node scripts/gates.mjs ./.next/server/app/us/rats.html
//         node scripts/gates.mjs https://pestproindex.com/us/rats
//         node scripts/gates.mjs --estate     (every built /us route + parity)
//
// WHY THIS FILE EXISTS: the matchers were being retyped as ad-hoc shell in
// every round report. Retyped matchers drift, and a drifted matcher reports a
// clean pass it did not earn. S60 R9 typed a `ListItem`-shaped matcher for the
// hub's hasPart entries; it returned zero against a hub carrying 51 of them,
// and that false zero survived into S61 R8 because the matcher lived in prose
// rather than in code. This file is the answer to that.
//
// S61 R9 CODIFICATION. Seven matchers that lived only in round reports — the
// parity pair, the tag audit, the disclosure audit, the Law 120 price window,
// the non-Latin scan and the quotation audit — are now here, alongside the
// ASIN extractor that lives operationally in scripts/amazon-availability/
// check.mjs.
//
// S63 R3, LAW 178: THIS COMMENT CARRIES NO COUNT, DELIBERATELY. It used to read
// "Fifteen matchers, zero uncodified" and was still saying fifteen against
// sixteen. A figure maintained by hand in a comment is not a measurement and
// drifts silently. Every count this file reports is now derived from MATCHERS
// at runtime; run `--self-test` to see them.
//
// FOUR RULES THIS FILE ENFORCES ON ITSELF:
//
// 1. EVERY MATCHER IS PROBE-TESTED ON EVERY INVOCATION. Each carries a positive
//    probe it MUST match and a negative probe it MUST NOT. A matcher that
//    cannot fire proves nothing when it reports zero, and a gate that cannot
//    fail is theatre. `--self-test` runs the probes and nothing else; every
//    other run refuses to report if any probe fails.
//
// 2. EVERY COUNT NAMES ITS SURFACE. The same document yields different, all
//    correct, counts depending on what you read. The RSC flight payload
//    restates every string on the page, so folding it into a prose count
//    double-counts. Each matcher declares its surface and the report prints it
//    beside the number.
//
// 3. A MATCHER THAT CANNOT FAIL IS DECLARED AS AN INVENTORY, NOT A GATE.
//    M13 and M14 are the only two. They are labelled INVENTORY everywhere they
//    print, and M13's output is candidates, never findings (S59-B).
//
// 4. NO SECOND COPY. Where a matcher also lives in another script, this file
//    asserts the two are still identical rather than trusting them to be.
//    See the check.mjs divergence assertion in selfTest().

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import {
  DISCLOSURE_CURRENT,
  DISCLOSURE_SUPERSEDED,
  PRICE_DENIALS,
  CARD_LINK,
  QUOTE_SOURCE_FIXTURE,
  QUOTE_PRESENT,
  QUOTE_ALTERED,
  PAGE_WITH_UNVERIFIED_QUOTE,
  PAGE_WITH_VERIFIED_QUOTES,
  PAGE_WITH_SCARE_QUOTE,
  GRAPH_ROW_ORPHAN_IN,
  GRAPH_ROW_ORPHAN_OUT,
  GRAPH_ROW_ORPHAN_BOTH,
  GRAPH_ROW_LINKED,
  GRAPH_ROW_HUB,
  DIRENTS_WITH_ROUTES,
  DIRENTS_NON_ROUTES,
  ASIN_DECL_PRESENT,
  ASIN_DECL_ABSENT,
  US_SIDE_CLEAN,
  US_SIDE_DIRTY,
  UK_SIDE_CLEAN,
  UK_SIDE_DIRTY,
  LAW_HEADINGS_ALL_FORMS,
  LAW_REFERENCES_ONLY,
  US_FOOTER_AFFIRM,
  US_FOOTER_DENY,
  US_CARD_ANCHOR,
  US_CARD_DISCLOSURE_ONLY,
  UK_FOOTER_AFFIRM,
  UK_CARD_ANCHOR,
  UK_PAGE_DISCLOSURE,
  QUOTE_SPAN_GENUINE,
  QUOTE_SPAN_JS_DELIMITERS,
  SET_PAIR_EQUAL,
  SET_PAIR_DIFFERENT,
  SET_PAIR_PREFIX_TRAP,
  BLOCK_BODY_HTTP_200,
  CHALLENGE_BODY_HTTP_200,
  AMAZON_BOT_WALL_BODY,
  REAL_PAGE_ABOUT_CHALLENGES,
  ACCEPTED_SOURCE_BODY_S66R2,
  REAL_PAGE_WITH_TRIGGER_WORD,
  HTML_CARD_AFTER_PROSE,
  HTML_NO_CARD,
  CARD_COUNT_MAP,
  LINKS_TO_CARDING,
  LINKS_TO_BARE,
  CTA_PRESENT,
  CTA_FALSE_POSITIVES,
  ORDERING_MOVED,
  ORDERING_UNADJUDICATED,
  ORDERING_UNCHANGED,
  CARD_BEFORE_PRECEDENCE,
  CARD_AFTER_PRECEDENCE,
  NO_PRECEDENCE_CONTENT,
  HEADING_IDENTIFICATION,
  HEADING_HARM,
  HEADING_EFFICACY,
  HEADING_LEGAL,
  HEADING_NOT_PRECEDENCE,
  HEADING_PLAIN,
  EMPTY_BODY_HTTP_202,
  LARGE_CHALLENGE_BODY,
} from './fixtures.mjs';
import { UK_CLASSES, UK_SPELLING_RE } from './ukspelling.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const US_TAG = 'pestproindex2-20';
const UK_TAG = 'pestproindex2-21';

// ---------------------------------------------------------------------------
// SURFACES
// ---------------------------------------------------------------------------

function decode(s) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', pound: '£' };
  return s
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => (n.toLowerCase() in named ? named[n.toLowerCase()] : m));
}

// Card anchors are replaced by a sentinel BEFORE tags are stripped, so a
// prose-surface matcher can still measure distance to a card. Without this the
// href is an attribute and is gone by the time prose text exists, and no
// reader-facing proximity gate is possible at all.
const CARD_MARK = ' CARDLINK ';
// A CARD IS AN AMAZON PRODUCT LINK. ITS TAG IS AN ATTRIBUTE OF IT, NOT PART OF
// ITS DEFINITION — S64 R7.
//
// These three constants used to REQUIRE `?tag=`, which made an untagged card
// invisible to every matcher built on them. DETECTION MUST NOT DEPEND ON AN
// OPTIONAL ATTRIBUTE OF THE THING BEING DETECTED: a card missing its tag is a
// DEFECT, and a defect that makes the thing vanish from its own detector cannot
// be caught by anything downstream.
//
// MEASURED AT S64 R7 by rendering a real untagged card on /us/groundhogs
// (`affiliateTag=""`), which is a supported prop, and running every consumer:
//   G6   PASS   the price-proximity mark was never placed
//   M10  PASS   THE TAG GATE ITSELF SAW NO CARD TO CHECK
//   M11  PASS   the page read as non-carding, so the S59-C denial gate went
//               silent — this is the R2/R3 breach reconstructed as a trap
//   M12  PASS   price-proximity blind
//   M25  INV(0) the placement measure lost the page
//   M30  INV(0) the card vanished from the count; estate 376 -> 375
//   M33  FAIL   but with the WRONG MESSAGE, "affiliate footer on a page
//               rendering no card link". The footer was correct and the matcher
//               was wrong, and acting on that message would have removed a
//               required disclosure from a page carrying a live Amazon link.
//
// THE TAG IS NOW VERIFIED SEPARATELY, BY M10, WHICH FAILS ON AN UNTAGGED CARD.
// Detection finds the thing; verification rules on it. Group 1 is the ASIN and
// group 2 is the tag OR undefined.
const US_CARD_RE = /https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})(?:\?tag=([a-z0-9-]+))?/g;
// The UK mirror. Written without a tag group deliberately: the UK estate carries
// tagged and untagged /dp/ hrefs and M32 counts the links a reader can click,
// not the ones carrying a tag. M19 is what rules on tags, on both sides.
// The UK mirror. It never captured a tag at all, so nothing verified the UK tag
// on 378 rendered links; the tag is now group 2 here too and M10 rules on both
// estates. Measured at S64 R7: all 378 carry pestproindex2-21 correctly.
const UK_CARD_RE = /https:\/\/www\.amazon\.co\.uk\/dp\/([A-Z0-9]{10})(?:\?tag=([a-z0-9-]+))?/g;
// Either marketplace's card link, for the estate-agnostic measures. Declared as
// its own constant rather than composed at the call site so the two forms cannot
// drift apart from the two matchers that own them.
const EITHER_CARD_RE =
  /https:\/\/www\.amazon\.(?:com|co\.uk)\/dp\/[A-Z0-9]{10}(?:\?tag=[a-z0-9-]+)?/g;

// M34's THREE PATTERNS — S69 R4. DETECTION IS BY HOST, deliberately, because every
// pattern above requires "/dp/" and therefore cannot see a link whose defect is that it
// has no product path at all (Law 187).
const AMAZON_ANY_LINK_RE = /https?:\/\/(?:[a-z0-9-]+\.)*amazon\.[a-z.]{2,8}\/[^"'\s<>)]*/g;
// A product path: /dp/ or /gp/product/ or /gp/aw/d/, optionally behind a slug segment,
// followed by a well-formed 10-character ASIN that does not run on into more characters.
const AMAZON_PRODUCT_PATH_RE =
  /amazon\.[a-z.]{2,8}\/(?:[^/"'\s?]+\/)?(?:dp|gp\/product|gp\/aw\/d)\/[A-Z0-9]{10}(?![A-Z0-9])/;
// Search shapes, checked ONLY after product has been ruled out.
const AMAZON_SEARCH_SHAPE_RE =
  /amazon\.[a-z.]{2,8}\/(?:s[/?]|gp\/search|exec\/obidos\/search)|[?&](?:k|field-keywords|keywords)=/i;

function toProse(raw, { markCards = false } = {}) {
  let b = raw;
  if (markCards) b = b.replace(new RegExp(EITHER_CARD_RE.source, 'g'), CARD_MARK);
  b = b
    .replace(/<head\b[\s\S]*?<\/head>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  // Block-level closers become hard breaks first, so a sentence-integrity
  // reader never splices two list items into one verbless sentence.
  b = b.replace(/<\/(p|li|h[1-6]|div|td|th|tr|section|blockquote|dt|dd)>/gi, '\n');
  return decode(b.replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ');
}

// THE SCRIPT STRIP IS ONE DEFINITION AND IT IS NAMED — S64 R1.
//
// A Next route ships every string on the page TWICE: once in the rendered HTML a
// reader sees, and once restated inside a <script> block as the RSC flight
// payload. Any COUNT taken over the raw file therefore counts a single rendered
// occurrence more than once.
//
// PROVEN BY PROBE, NOT INFERRED (S64 R1). Four unique strings were inserted, one
// each into an authored /us route's prose, an authored /us route's card name,
// /us/products' own prose, and an authored UK route's prose. Every one of them
// was counted TWICE on the raw file and ONCE with scripts stripped. The
// suspicion under test was that the DERIVED index page /us/products was the
// double-counter; it is not, and it is not special — the whole estate is, and so
// is the UK side.
//
// AND THE DOUBLING IS NOT UNIFORM, WHICH IS WHY THE NUMBER CANNOT BE HALVED:
//   US card links        752 raw = 2 x 376 rendered          (uniform)
//   US disclosures       783 raw = 407 rendered + 376 script (NOT uniform: the
//                        layout footer's disclosure is never restated)
//   UK card links        711 raw = 2 x 333 + 45              (NOT uniform: the
//                        UK /products page builds its hrefs from a local helper,
//                        so the URL literal never enters the flight payload)
// A hand-applied correction factor would have been wrong on two of those three.
// THE SURFACE IS THE DEFECT, NOT THE NUMBER (Law 178 in the surface layer).
const stripScripts = (raw) => raw.replace(/<script\b[\s\S]*?<\/script>/gi, '');

const SURFACES = {
  // SERVED BYTES. The right surface for a GATE, which asks "is this string
  // served at all" — a tag, a price or a banned stem inside the flight payload
  // IS served, and must still fail. Never the right surface for a count.
  full: (raw) => raw,
  // WHAT A READER SEES, and nothing else removed. The right surface for a COUNT.
  // Scripts only: <style> and comments are left alone deliberately, because this
  // surface must keep href attributes intact for the card pattern to read.
  rendered: (raw) => stripScripts(raw),
  prose: (raw) => toProse(raw),
  proseCards: (raw) => toProse(raw, { markCards: true }),
};

// THE SINGLE PLACE A MATCHER'S DECLARED SURFACE IS APPLIED — S64 R1.
//
// It exists because selfTest() used to hand each probe fixture STRAIGHT to
// m.test(), bypassing the surface lookup that runDocument() performs. A probe
// that does not travel the production path proves nothing about production; that
// is the S63 R8 lesson, and until this function existed the two call sites could
// not be shown to agree because there was only one of them.
//
// It is not cosmetic. M30/M31/M32 each carry a negative probe consisting of the
// string they count placed INSIDE a <script> block. Those probes pass only
// because this function runs on the probe path too — revert it and the
// self-test fails loudly rather than silently reporting a doubled count again.
const surfaceOf = (m, text) => (SURFACES[m.surface] ? SURFACES[m.surface](text ?? '') : text);

const escapeLiteral = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------------------------------------------------------------------------
// SHARED DEFINITIONS
// ---------------------------------------------------------------------------

const BANNED_STEMS = ['verif', 'trust', 'vett'];

// The banned-word gate matches STEMS, not the three literal words.
//
// The exact-word matcher that used to stand here — the \b(verified|...)\b form
// — IS REMOVED, not kept alongside, because keeping both means the weaker one
// can be the one someone reaches for. It returned 0 on "verifiable", on
// "verification", on "trustworthy" and on "unvetted", every one of which makes
// the same claim in our own voice that the ban exists to stop. Assertion A in
// selfTest() asserts exactly that difference so the removal cannot be undone.
const bannedRe = new RegExp(String.raw`\w*(?:${BANNED_STEMS.join('|')})\w*`, 'gi');

// ---------------------------------------------------------------------------
// G3 IS NEGATION-AWARE — S64 R1, on the standing PM ruling carried from S63 R8.
// ---------------------------------------------------------------------------
//
// THE RULING: on the G3 hits as they stood, the prose was correct and the
// matcher was inverted. The flagged sentences exist to WITHHOLD a claim — "this
// page cannot independently verify the manufacturer's effectiveness claims",
// "an unverifiable population-reduction percentage". A gate that flags a REFUSAL
// to make a claim is backwards. Fix the matcher, never the prose.
//
// THE RULE IS BUILT FROM WHAT G3 EXISTS TO DETECT, NOT FROM THE HITS IT HAPPENS
// TO HAVE (Law 170). What CLAUDE.md bans is an ASSERTION, in this site's own
// voice, that something has been verified, vetted, or is trusted. Three things
// are not that, and each is its own class with its own probes:
//
//   NEGATED    a negator or a privative prefix puts the stem under negation.
//              "could not verify", "cannot independently verify", "unverifiable",
//              "unvetted", "mistrust". The sentence asserts the ABSENCE of the
//              very thing the ban exists to stop being asserted.
//   PRIVATIVE  the prefix is ON the token: un-, non-, dis-, mis-.
//   PROPER     a proper noun that happens to carry the stem. Already ratified as
//              Law 153: "Trustpilot", "TrustMark" and "wildlife trust" are names;
//              "our trusted picks" is a claim.
//
// EVERYTHING ELSE IS AN ASSERTION AND STILL FAILS. The gate did not get weaker in
// the general case; it got correct in three named ones.
//
// WHY A NEGATOR LIST IS NOT THE LAW 170 FAILURE. Law 170 forbids building a
// matcher from an enumerated list of INSTANCES OF THE THING IT DETECTS — G4's
// eighteen UK words could never enumerate English. Negation in English is a
// CLOSED GRAMMATICAL CLASS: the negators are function words and there are not
// more of them next month. The privative prefixes are likewise closed. The
// PROPER-NOUN set is the one place a list is genuinely a list, and it is
// therefore NAMED AND ATTRIBUTED rather than folded in silently (Law 138), one
// entry per name with the route it appears on.
//
// THE WINDOW IS BOUNDED AND STOPS AT THE SENTENCE (Law 7 — classify at token
// level with a bounded window, never at sentence level). A negator counts only
// if it falls within G3_NEG_WINDOW tokens BEFORE the stem AND after the last
// sentence terminator. Without the sentence stop, "We do not sell services.
// Every provider is verified." would exempt itself.
const G3_NEGATORS = new Set([
  'not', "n't", 'no', 'never', 'cannot', 'cant', 'without', 'nothing', 'none',
  'neither', 'nor', 'unable', 'fails', 'fail', 'failed', 'lacks', 'lack',
  'rather', 'instead', 'declines', 'declined', 'refuses', 'refused',
]);
const G3_NEG_WINDOW = 5;
const G3_PRIVATIVE_RE = /^(?:un|non|dis|mis)(?=verif|trust|vett)/i;

// NAMED PROPER NOUNS, EACH ATTRIBUTED. Case-sensitive and exact: "Vetter" is a
// name, "vetter" would not be. Adding one is a content decision and must be
// justified here, because this is the only part of G3 that is a list.
//   Vetter      R. S. Vetter / Rick Vetter, the UC Riverside entomologist cited
//               by name on /us/black-widow-spiders and /us/brown-recluse-spiders.
//   Trustpilot  Law 153, ratified.
//   TrustMark   Law 153, ratified.
const G3_PROPER_NOUNS = new Set(['Vetter', 'Vetters', 'Trustpilot', 'TrustMark', 'nationaltrust']);

// S67 R6 — A PROPER NOUN WHOSE STEM IS A SEPARATE WORD NEEDS THE WORD BEFORE IT.
// "Trustpilot" is one token and excludes itself; "National Trust" is two, and the
// token bannedRe matches is the bare "Trust". Extending G3 to the UK surface made
// this visible immediately: /best/moth-traps cites the National Trust as a source
// and reported TEN asserted trust claims, every one of them the organisation's
// name or its URL. Law 153 already settles what to do — a proper noun carrying the
// stem is a NAME, not a claim — and Law 94 says reporting those ten would have
// manufactured a defect class out of a matcher fault.
//
// EACH ENTRY IS NAMED AND ATTRIBUTED, and the check is on the IMMEDIATELY PRECEDING
// WORD only, so it cannot swallow a claim that merely happens to sit near the word.
//   National Trust  — cited as a source on /best/moth-traps (S66 R8) and elsewhere.
// S67 R8 — THE TWO-WORD GAP, GENERALISED RATHER THAN NAMED A THIRD TIME.
//
// "Trustpilot" and "TrustMark" are single tokens and exclude themselves. A name whose
// stem is a SEPARATE WORD — "National Trust", "wildlife trust" — is two tokens, and
// the token bannedRe matches is the bare stem. That gap was patched by name at S67 R6
// and again at S67 R7, which is the shape of a list rebuilding itself one entry at a
// time (Law 170). It is now a RULE about what precedes the stem.
//
// THE RULE, and it is deliberately narrow: the immediately preceding word makes the
// pair a NAMED BODY — an organisation, a charity, a scheme, a register. Two closed
// classes, both from Law 153's own reasoning that a proper noun carrying the stem is
// a name and not a claim:
//
//   (a) A CAPITALISED ORGANISATION NAME ending in the stem. "National Trust", "Woodland
//       Trust", "Wildlife Trust", "Canal and River Trust". Both words capitalised, so a
//       mid-sentence claim cannot reach it.
//   (b) A SMALL, NAMED SET OF LOWER-CASE COMMON NAMES for the same bodies, because
//       British usage writes them lower-case as often as not — "wildlife trust",
//       "woodland trust", "local trust". Law 153 names "wildlife trust" in terms; the
//       other two are the same body written the same way and are listed, not inferred
//       from a pattern, so the set stays auditable.
//
// WHAT THIS DELIBERATELY DOES NOT DO: it never excludes a bare stem, and it never
// looks further back than one word. "Our providers are trusted" has no preceder and
// still fires, which is the whole point of the gate.
const G3_ORG_PRECEDERS = new Set(['wildlife', 'woodland', 'local', 'national', 'river', 'heritage']);
function g3ProperPair(text, index, tok) {
  if (!/^(?:trust|Trust)$/.test(tok)) return null;
  const before = text.slice(Math.max(0, index - 40), index);
  const prev = (before.match(/([A-Za-z']+)\s*$/) || [, ''])[1];
  if (!prev) return null;
  // (a) both words capitalised — a proper name in running text
  if (/^[A-Z][a-z]+$/.test(prev) && /^[A-Z]/.test(tok)) return prev + ' ' + tok;
  // (b) the named lower-case forms of the same bodies
  if (G3_ORG_PRECEDERS.has(prev.toLowerCase()) && tok === 'trust') return prev + ' ' + tok;
  return null;
}

// S67 R8 — TWO RATIFIED PHRASE EXCLUSIONS. Both were reported at S67 R7 as hits that
// are not claims about a provider or a product, and both are ruled exclusions now.
// The match is on the PHRASE, so the stem alone is never excused by them.
//
//   "post-treatment verification"  — /guides/how-to-get-rid-of-bed-bugs. A description
//       of what a detection-dog survey is FOR. It asserts nothing about a provider.
//   "rebuilding customer trust"    — /guides/warehouse-pest-management. About the
//       READER'S OWN business after a failed BRC audit, not about anyone we list.
const G3_RATIFIED_PHRASES = [
  /post-treatment\s+verification/i,
  /rebuilding\s+customer\s+trust/i,
];
function g3RatifiedPhrase(text, index) {
  const window = text.slice(Math.max(0, index - 30), index + 30);
  return G3_RATIFIED_PHRASES.find((re) => re.test(window)) ? true : false;
}

// The text G3 classifies over. Tags are removed INSIDE test() rather than by
// declaring a different surface, because the gate must keep reading SERVED bytes
// (Law 62): a banned assertion restated in the flight payload is still served.
// Removing tags is not the same as removing scripts — a tag between "not" and
// "verify" would otherwise break the token window.
const plainText = (t) =>
  decode(String(t ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ');
const g3Tokens = plainText;

// Returns ONLY the asserted hits. Each excluded hit is returned separately by
// g3Classify so the report can name what was excluded and why, rather than
// printing a zero that hides three exclusions (Law 138).
//
// THE `strip` FLAG EXISTS ONLY SO ASSERTION G CAN PROVE THE TAG STRIP MATTERS.
// It is never passed false in production. One definition, one flag — the
// alternative was a second copy of the window logic inside the assertion, which
// is exactly what Law 166 forbids.
function g3Classify(t, { strip = true } = {}) {
  const text = strip ? g3Tokens(t) : String(t ?? '');
  const asserted = [];
  const excluded = [];
  for (const m of all(bannedRe, text)) {
    const tok = m[0];
    if (G3_PROPER_NOUNS.has(tok)) {
      excluded.push({ tok, why: 'PROPER', ctx: null });
      continue;
    }
    const pair = g3ProperPair(text, m.index, tok);
    if (pair) {
      excluded.push({ tok: pair, why: 'PROPER', ctx: null });
      continue;
    }
    if (g3RatifiedPhrase(text, m.index)) {
      excluded.push({ tok, why: 'RATIFIED-PHRASE', ctx: null });
      continue;
    }
    if (G3_PRIVATIVE_RE.test(tok)) {
      excluded.push({ tok, why: 'PRIVATIVE', ctx: null });
      continue;
    }
    // The bounded, sentence-stopped window before the stem.
    const before = text.slice(Math.max(0, m.index - 160), m.index);
    const sentence = before.split(/(?<=[.!?])\s+/).pop() ?? before;
    const words = sentence.toLowerCase().replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
    const window = words.slice(-G3_NEG_WINDOW);
    const neg = window.find((w) => G3_NEGATORS.has(w) || w.endsWith("n't"));
    if (neg) {
      excluded.push({ tok, why: `NEGATED(${neg})`, ctx: null });
      continue;
    }
    asserted.push(tok);
  }
  return { asserted, excluded };
}


// Any codepoint outside ASCII. Written with \u escapes deliberately: a literal
// control-byte character class makes this whole file register as binary, which
// silently breaks plain `grep` over it — found the hard way this round.
const NON_ASCII_RE = /[^\u0000-\u007F]/g;

// A currency AMOUNT. Deliberately not the token "price" — see G6.
const MONEY_RE = /\$\s?\d|\b\d[\d,]*(?:\.\d{2})?\s?(?:dollars|USD)\b/gi;

// The ASIN extractor. This is the SAME expression scripts/amazon-availability/
// check.mjs uses; assertion C in selfTest() asserts the two have not drifted.
const ASIN_RX_SOURCE = String.raw`asin=["']([A-Z0-9]{10})["']|asin:\s*["']([A-Z0-9]{10})["']`;

// US route clusters. A cross-cluster leak is a link from a page in one cluster
// to a page in another. Membership is what makes "cross" meaningful; without it
// the matcher fires on a page linking to its own siblings, and on a page
// linking to itself.
//
// MEMBERSHIP IS A SET, NOT A SINGLE VALUE — S62 R4 PM RULING. `cluster-flies`
// belongs to TWO clusters and always did: the overwintering invaders it shares a
// header nav with, and the fly family headed by /us/flies. The old model let a
// slug hold exactly one cluster, so whichever one it was put in, the links to
// the other read as leaks. That is what left G7 stuck at two failures from
// S61 R9 to S62 R3 with the question referred and unruled.
//
// MEASURED BEFORE CHOOSING THIS SHAPE (Law 44). /us/cluster-flies links to all
// five overwintering siblings AND to /us/flies and /us/fruit-flies, and all five
// overwintering pages link back to it. MOVING the slug into the fly cluster
// would therefore not have fixed anything — it converts 2 failing routes into 6,
// trading the fly leaks for ten overwintering ones. Only set membership closes it.
//
// THIS IS THE GENERAL MECHANISM, NOT A TWO-ROUTE EXCEPTION. Any slug may appear
// in any number of cluster lists; two pages are siblings when their cluster sets
// intersect. A future bridge page is defined the same way, by being listed twice.
const CLUSTERS = {
  joro: ['joro-spider', 'joro-spider-webs', 'joro-spider-range', 'are-joro-spiders-dangerous'],
  overwintering: [
    'stink-bugs-in-house',
    'how-to-get-rid-of-stink-bugs',
    'best-stink-bug-traps',
    'boxelder-bugs',
    'asian-lady-beetles',
    'cluster-flies',
  ],
  // /us/flies is the general head; cluster flies and fruit flies are the two
  // specific children a reader arrives at having identified the wrong fly.
  // S62 R5: fungus gnats join the fly cluster. Readers arrive at it having
  // decided they have fruit flies, which is the same wrong-fly path the cluster
  // already exists to serve.
  flies: ['flies', 'cluster-flies', 'fruit-flies', 'fungus-gnats'],
  // S62 R6. The three arachnids whose venom the sources treat as a medical
  // question. THIS IS NOT A "SPIDERS (GENERAL)" GROUPING AND DOES NOT REOPEN
  // LAW 158: no general head is created or implied, the scorpion is not a
  // spider, and the four Joro routes keep their own cluster untouched. What
  // these three share is that every source routes a bite or sting to medical
  // care rather than to a product.
  venomous: ['black-widow-spiders', 'brown-recluse-spiders', 'arizona-bark-scorpions'],
  // S62 R6. The two commensal rodents, which readers routinely mix up and whose
  // trap sizes, bait quantities and exclusion gaps all differ.
  rodents: ['house-mice', 'rats'],
  // S62 R5. The three moisture-and-harborage pages. They share no subject — the
  // earwig page carries zero silverfish content and vice versa — but they share
  // a root cause and a remedy, and a reader who has misidentified one of them is
  // looking for another. /us/silverfish also sits in a SECOND natural grouping,
  // the fabric-pest family it shares a header nav with, which is not declared as
  // a cluster; set membership (Law 172) means declaring this one does not
  // disturb that.
  // S63 R1: house centipedes join it. The intersection is not thematic but
  // sourced — Penn State names silverfish and firebrats among the prey, so one
  // member of this cluster eats another, and all four are found in the same
  // damp basements for the same reason.
  // S63 R1: millipedes join it. Colorado State publishes them in the SAME fact
  // sheet as centipedes for the same reason — both are moisture-dependent and
  // both die indoors as the air dries. They are deliberately NOT in
  // `overwintering`, whose members winter indoors on purpose.
  // S63 R2: sowbugs and pillbugs join it. Colorado State publishes all three of
  // millipedes, centipedes and sowbugs in ONE fact sheet, and states that the
  // controls effective for the first two are also effective for these — which is
  // a sourced intersection rather than a thematic one.
  moisture: [
    'silverfish',
    'camel-crickets',
    'earwigs',
    'house-centipedes',
    'millipedes',
    'sowbugs-pillbugs',
  ],
  // S62 R5. Declared once G7 became DIRECTIONAL — under the pre-R5 rule this
  // declaration would have newly failed two legitimate inbound links, which is
  // why S62 R4 measured it, declined to declare it, and referred the question.
  wood: ['termites', 'formosan-termites', 'carpenter-bees', 'powderpost-beetles'],
};
const clustersOf = (slug) => Object.keys(CLUSTERS).filter((c) => CLUSTERS[c].includes(slug));
const shareCluster = (a, b) => clustersOf(a).some((c) => clustersOf(b).includes(c));

// THE QUOTATION-SPAN EXTRACTOR — S62 R6, and it is shared so it cannot drift.
//
// Pairs each &ldquo; with the LAST &rdquo; before the next &ldquo;, because a
// source's own inches mark inside a quotation ("the top 12&rdquo; left loose",
// /us/groundhogs) makes a non-greedy match split the span in the wrong place.
//
// STRIPS NESTED JSX TAGS. Without that step a quotation carrying an <em> around
// a binomial -- "slightly larger than the common house fly, <em>Musca
// domestica</em>" -- can never match its source, and the S62 R6 calibration run
// produced exactly that false positive on four routes before the strip was
// added (Law 151: a false result from a stripper is a stripper bug until a
// known positive re-proves it).
function quoteSpans(text) {
  const op = [...text.matchAll(/&ldquo;/g)].map((m) => m.index);
  const cl = [...text.matchAll(/&rdquo;/g)].map((m) => m.index);
  const out = [];
  for (let k = 0; k < op.length; k++) {
    const o = op[k];
    const next = k + 1 < op.length ? op[k + 1] : text.length;
    const inner = cl.filter((c) => c > o && c < next);
    if (!inner.length) continue;
    const raw = text
      .slice(o + 7, Math.max(...inner))
      .replace(/<[^>]+>/g, '')
      .replace(/\{[^}]*\}/g, '');
    const q = decodeEntities(raw).replace(/\s+/g, ' ').trim();
    if (q) out.push(q);
  }
  return out;
}
const decodeEntities = (t) =>
  t
    .replace(/&ldquo;/g, '\u201c')
    .replace(/&rdquo;/g, '\u201d')
    .replace(/&rsquo;/g, '\u2019')
    .replace(/&lsquo;/g, '\u2018')
    .replace(/&mdash;/g, '\u2014')
    .replace(/&ndash;/g, '\u2013')
    .replace(/&deg;/g, '\u00b0')
    .replace(/&frac12;/g, '\u00bd')
    .replace(/&hellip;/g, '\u2026')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

// VISIBLE BODY EXTRACTION — S63 R5. A FUNCTION, NOT A MATCHER (S63 R8).
//
// ORDER IS THE RULE, not an implementation detail. <script> goes FIRST because a
// Next <script> block carries the RSC flight payload, which restates every
// string on the page; stripping tags before scripts double-counts the whole
// document. <style> and HTML comments go with it for the same reason.
//
// M24 IS RETIRED AND MUST NOT BE RE-REGISTERED. It wrapped this function in a
// registry entry named "Visible body text: scripts, styles and comments removed
// BEFORE tags" and returned the extracted text as a one-element array. It was
// structurally dead -- it declared surface `visible-body`, which runDocument()
// never builds -- and MEASURED AT S63 R8 IT WAS DEAD IN BOTH DIRECTIONS:
//
//   as shipped   INV(0) on all 61 built routes, 62 of 62 calls given `undefined`
//   as repaired  INV(1) on all 61 built routes, and no live negative exists
//
// A one-element array is a count that can only be 1 on any page carrying prose,
// and every route on the estate carries prose. That is a check that cannot fail
// (Law 167) reporting a number nothing computed against (Law 178), and its
// INV(0) read as a clean result for two rounds. IT IS AN EXTRACTOR, AND AN
// EXTRACTOR IS A HELPER. It stays codified here under Law 166 -- one definition,
// no second copy -- and M25 calls it for both limbs of its percentage so the
// numerator and denominator cannot drift apart.
//
// IT IS NOT A DUPLICATE OF SURFACES.prose, and that was measured before the
// retirement rather than assumed: the two disagree on all 61 routes, by 28 to
// 2,456 characters (toProse strips <head> and keeps hard line breaks; this does
// neither). Deleting it would have left M25 with no extractor.
function visibleBody(t) {
  const stripped = (t ?? '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  return decodeEntities(stripped.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

// An internal /us link, in EITHER form the estate actually uses. Group 1 is the
// site-relative form, group 2 the absolute one; callers read `m[1] ?? m[2]`.
const INTERNAL_LINK_RE = /href="\/us\/([a-z0-9-]+)"|href="https:\/\/pestproindex\.com\/us\/([a-z0-9-]+)"/gi;

const all = (re, s) => [...s.matchAll(new RegExp(re.source, re.flags))];
const hitStrings = (re, s) => all(re, s).map((m) => m[0]);

// Hits of `re` falling within `win` characters of any occurrence of `markRe`.
// M12's money finder with RSC chunk references removed (S70 R5). A reference is
// "$" + hex digits as the WHOLE of a JSON string: a quote, escaped or not, on both
// sides. Anything else stays money.
const RSC_REF_RE = /(?:\\?")\$[0-9a-f]+(?=\\?")/gi;
function nearMoneyNotRsc(text) {
  const refs = new Set(all(RSC_REF_RE, text).map((m) => m.index + m[0].indexOf('$')));
  const marks = all(EITHER_CARD_RE, text).map((m) => m.index);
  return all(MONEY_RE, text)
    .filter((m) => !refs.has(m.index))
    .filter((m) => marks.some((i) => Math.abs(i - m.index) <= 800))
    .map((m) => m[0]);
}

function near(text, markRe, re, win) {
  const marks = all(markRe, text).map((m) => m.index);
  if (!marks.length) return [];
  return all(re, text)
    .filter((m) => marks.some((i) => Math.abs(i - m.index) <= win))
    .map((m) => m[0]);
}

// ---------------------------------------------------------------------------
// THE FIFTEEN MATCHERS
// ---------------------------------------------------------------------------
//
// kind:  'gate'      — a hit is a defect; zero is a pass
//        'expect'    — the verdict is owned by expect(), not by hit count
//        'inventory' — cannot fail by construction; reports counts only
//
// scope: 'document'  — runs against one rendered route
//        'estate'    — needs the manifest and/or the hub as well
//        'source'    — runs against .ts/.tsx source text
//        'external'  — runs against a fetched source body

const MATCHERS = [
  {
    id: 'G1',
    kind: 'expect',
    scope: 'document',
    surface: 'full',
    name: 'Canonical is self-referential and appears exactly once',
    test: (t) => all(/<link rel="canonical" href="([^"]+)"/gi, t).map((m) => m[1]),
    expect: (hits, { url } = {}) =>
      hits.length !== 1
        ? `expected exactly 1 canonical, found ${hits.length}`
        : url && hits[0] !== url
          ? `canonical ${hits[0]} != requested ${url}`
          : null,
    probePos: '<link rel="canonical" href="https://x/">',
    probeNeg: '<link rel="alternate" href="https://x/">',
    // S61 R8 flag 5: the self-test probed G1's regex but never expect(), which
    // is what actually owns the verdict. These probe expect() directly.
    expectProbes: [
      { doc: '<link rel="canonical" href="https://x/">', url: 'https://x/', wantProblem: false },
      { doc: '<link rel="canonical" href="https://y/">', url: 'https://x/', wantProblem: true },
      {
        doc: '<link rel="canonical" href="https://x/"><link rel="canonical" href="https://x/">',
        url: 'https://x/',
        wantProblem: true,
      },
      { doc: '<p>no canonical here</p>', url: 'https://x/', wantProblem: true },
    ],
  },
  {
    id: 'G2',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'No hreflang / alternate / x-default (single-locale estate)',
    test: (t) => hitStrings(/hreflang|rel="alternate"|x-default/gi, t),
    probePos: '<link rel="alternate" hreflang="en-gb">',
    probeNeg: '<link rel="canonical" href="/">',
  },
  {
    id: 'G3',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'No ASSERTED verif/trust/vett claim in our own voice (negation-aware, S64 R1)',
    test: (t) => g3Classify(t).asserted,
    report: (hits) => `asserted: ${[...new Set(hits)].join(', ')}`,
    // THE POSITIVE LIMB IS UNCHANGED IN SUBSTANCE AND MUST STAY THAT WAY: the
    // gate still has to catch a plain assertion, and the stem form still has to
    // beat the exact-word form (assertion A). The added positives are the two
    // shapes a careless negation-aware rewrite would lose — a negator EARLIER IN
    // A DIFFERENT SENTENCE, and a negator further away than the window.
    probePos: [
      'every provider here is a trusted local firm',
      // the preceder rule must not excuse a claim merely because a capitalised
      // word sits in front of the stem
      'Every Manchester provider is trusted by our team',
      'a verifiable and tru' + 'sted listing',
      'We do not sell services. Every provider is veri' + 'fied.',
      'no part of the following claim is ours, and the supplier is nevertheless veri' + 'fied',
    ],
    probeNeg: [
      'a confirmed and reliable listing',
      // the three exclusion classes, one probe each
      'this page cannot independently veri' + 'fy the claim',
      'the listing carries an unveri' + 'fiable percentage',
      'R. S. Vetter, UC Riverside',
      // S67 R6 — the two-word proper noun, both limbs. The NEGATIVE is the
      // organisation's name and its URL, which must stay silent; the POSITIVE
      // limb below keeps a bare "trusted" firing, so the preceder rule cannot
      // quietly widen into an excuse for the claim itself.
      'The National Trust describes the damage',
      'consult a professional pest controller or your local wildlife trust',
      // S67 R8 — the generalised two-word rule and the two ratified phrases,
      // each probed on the shape it exists for.
      'donated to the Woodland Trust and the Canal and River Trust',
      'used for post-treatment verification after a heat treatment',
      'the cost of rebuilding customer trust after a failed audit',
      'see https://www.nationaltrust.org.uk/discover for the guidance',
      // THE PRODUCTION SHAPE, AND THE R8 LESSON APPLIED TO THIS GATE. A page
      // does not arrive as prose; it arrives as HTML with markup between the
      // negator and the stem. A plain-text fixture never exercises the tag
      // strip inside test(), so it would pass whether or not the strip is
      // there. Here the anchor's attribute words alone are more tokens than the
      // window, so this probe is SILENT only if the strip is really running.
      // Assertion G asserts precisely that, both ways, on every invocation.
      'this page could not <a class="text-blue-700 underline hover:no-underline" ' +
        'href="https://example.com/x">veri' + 'fy</a> the claim',
    ],
  },
  {
    id: 'G4',
    kind: 'gate',
    scope: 'document',
    surface: 'prose',
    name: 'No UK spellings on a US route (9 morphological classes)',
    // S62 R2: G4 WAS AN ENUMERATED LIST AND IS NOW A SET OF CLASSES. The list
    // form let "harbourage" ship on /us/camel-crickets at S62 R1 while G4
    // reported zero — the M8b failure, a matcher whose name is broader than its
    // body. The nine classes and every false-positive guard live in
    // scripts/ukspelling.mjs; each carries its own probePos and probeNeg and
    // ALL OF THEM RUN ON EVERY INVOCATION (see `classes` below and selfTest).
    test: (t) => hitStrings(UK_SPELLING_RE, t),
    classes: UK_CLASSES,
    probePos: 'the colour of the centre, and the licence behaviour of a neighbour',
    probeNeg: 'the color of the center, and every organism in it',
  },
  {
    id: 'G5',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'No UK affiliate tag, no amazon.co.uk, no GBP on a US route',
    test: (t) => hitStrings(/pestproindex2-21|amazon\.co\.uk|£/gi, t),
    probePos: 'tag=pestproindex2-21',
    probeNeg: 'tag=example-20',
  },
  {
    id: 'G6',
    kind: 'gate',
    scope: 'document',
    surface: 'proseCards',
    name: 'No price rendered adjacent to a card, in visible prose',
    // S61 R9 PM RULING. G6 used to match the token "price" on the prose
    // surface. That is a vocabulary, not a claim (Law 96): it fired on the
    // estate's own compliance sentences — "no price appears beside a card" —
    // failing a gate whose purpose those sentences serve. The class is now
    // stated as the ruling states it: A SENTENCE THAT DENIES A PRICE IS NOT A
    // PRICE. G6 detects a currency AMOUNT within 400 characters of a CARD, in
    // the text a reader actually sees.
    //
    // The card sentinel is why this reads `proseCards` and not `prose`.
    //
    // This is NOT a duplicate of M12. M12 reads served BYTES at plus/minus 800,
    // and so sees a price rendered into an attribute or into the RSC flight
    // payload that no reader ever reads. G6 reads what a reader reads. Two
    // surfaces, two windows, two populations (Law 62). Both can fail; neither
    // implies the other.
    test: (t) => near(t, new RegExp(CARD_MARK.trim(), 'g'), MONEY_RE, 400),
    probePos: 'Only $19.99 today.' + CARD_MARK + 'Buy it here.',
    probeNeg: [
      // The estate's own price-denial sentences, wired in permanently per the
      // ruling. If G6 ever fires on one of these again, G6 is wrong.
      ...PRICE_DENIALS.map((s) => s + CARD_MARK),
      // A category cost quoted far from any card is not a card-adjacent price.
      'Treatment can run $1,000 to $2,000 per the source.' + 'x'.repeat(500) + CARD_MARK,
      // A card with no money anywhere near it.
      'A reusable wooden snap trap.' + CARD_MARK + 'Twelve per pack.',
    ],
  },
  {
    id: 'G7',
    // ARMED AS A GATE AT S62 R6, after the routes it would have failed were fixed.
    //
    // ITS SUBJECT CHANGED. Until S62 R5 G7 counted cross-cluster links; the S62 R5
    // directionality ruling made every link case legitimate, so that class became
    // empty by construction and the matcher was reclassified an inventory under
    // Law 167. The ruling also named what G7 was actually FOR -- "orphans: a page
    // nothing links to, or a page linking nowhere" -- and THAT is what it now
    // tests. The cross-cluster count survives as an informational line in
    // runLinkGraph(), where it cannot be mistaken for a gate.
    //
    // TWO READINGS WERE RETIRED BY PM RULING AT S62 R6 BECAUSE NEITHER CAN FAIL:
    // "nothing links to it" COUNTING the hub (S54-H already gates every route
    // into the hub) and "no /us href of any kind" (the header nav always emits
    // one). Law 75 and Law 167: a check that can only pass is theatre.
    //
    // IT WAS NOT ARMED WHILE IT FAILED. At S62 R5 these readings returned 8 and 8
    // and the gate was deliberately left as an inventory rather than shipped red.
    kind: 'gate',
    scope: 'estate',
    surface: 'link-graph',
    name: 'No orphan route: every content route has a non-hub inbound link and an outbound link',
    test: (row) => {
      if (!row || row.slug === 'us') return []; // the hub is exempt by name
      const out = [];
      if (!row.inbound.length) out.push(`${row.slug}: no inbound link except the hub`);
      if (!row.outbound.length) out.push(`${row.slug}: no outbound link to another route`);
      return out;
    },
    // POSITIVE LIMB — three constructed rows, none of them an estate route.
    // Wrapped as { text } because the probe harness passes `p.text` to test();
    // the "text" here is a graph row object, not a string.
    probePos: [
      { text: GRAPH_ROW_ORPHAN_IN },
      { text: GRAPH_ROW_ORPHAN_OUT },
      { text: GRAPH_ROW_ORPHAN_BOTH },
    ],
    // NEGATIVE LIMB — a properly linked route, and the hub, which is exempt.
    probeNeg: [{ text: GRAPH_ROW_LINKED }, { text: GRAPH_ROW_HUB }],
  },
  {
    id: 'M8',
    kind: 'expect',
    scope: 'estate',
    surface: 'full',
    name: 'Hub JSON-LD hasPart entries (S54-H parity, third set)',
    // S61 R9 PM RULING: the ListItem-typed matcher is wrong, proven on disk
    // against a hub carrying 51 hasPart entries. The hub IS the known positive.
    // The wrong form is kept in assertion B below and asserted DEAD, so the
    // false zero cannot be reintroduced by retyping it from the S60 R9 report.
    test: (t) =>
      all(
        /"@type":"WebPage","name":"[^"]*","url":"https:\/\/(?:www\.)?pestproindex\.com(\/us\/[a-z0-9-]+)"/g,
        t,
      ).map((m) => m[1]),
    expect: (hits) => (hits.length ? null : 'hub carries zero hasPart entries'),
    probePos: '"@type":"WebPage","name":"Ants","url":"https://pestproindex.com/us/ants"',
    probeNeg: '"@type":"WebPage","name":"Ants","url":"https://example.com/uk/ants"',
  },
  {
    id: 'M9',
    kind: 'expect',
    scope: 'estate',
    surface: 'full',
    name: 'Hub rendered anchors to /us/* (S54-H parity, second set)',
    test: (t) => all(/<a[^>]+href="(\/us\/[a-z0-9-]+)"/g, t).map((m) => m[1]),
    expect: (hits) => (hits.length ? null : 'hub carries zero /us/* anchors'),
    probePos: '<a class="x" href="/us/ants">Ants</a>',
    probeNeg: '<a href="/uk/ants">Ants</a>',
  },
  {
    id: 'M10',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'Every Amazon product link carries its own estate\'s affiliate tag',
    // THIS IS THE VERIFICATION HALF OF THE S64 R7 SPLIT. Detection finds an
    // Amazon product link whether or not it carries a tag; this rules on the tag.
    //
    // IT NOW FAILS ON AN UNTAGGED CARD, WHICH IS THE WHOLE POINT. Before S64 R7
    // it was built on a tag-REQUIRING pattern, so a card with no tag produced no
    // match and THE TAG GATE ITSELF SAW NOTHING TO CHECK. An untagged card
    // earns nothing, is indistinguishable from an ordinary outbound link, and
    // made five other matchers go silent. A missing tag is now a VISIBLE
    // FAILURE rather than an absence.
    //
    // BOTH ESTATES, BY RULE RATHER THAN BY LIST. Each host has exactly one
    // correct tag; the pair is the rule and a third marketplace is covered by
    // adding a row (Law 170). M19 rules on the OTHER direction — the wrong
    // host or tag appearing on the wrong estate — and the two do not overlap.
    //
    // MEASURED AT S64 R7 ACROSS BOTH ESTATES AND BOTH STORE IDS: 375 US links
    // carrying pestproindex2-20, 378 UK links carrying pestproindex2-21, zero
    // wrong-estate tags, zero wrong hosts, and ONE untagged link which was the
    // control this round injected and then reverted.
    test: (t) => {
      const out = [];
      for (const [re, tag, host] of [
        [US_CARD_RE, US_TAG, 'amazon.com'],
        [UK_CARD_RE, UK_TAG, 'amazon.co.uk'],
      ]) {
        for (const m of all(re, t)) {
          if (m[2] === undefined) out.push(`UNTAGGED ${host} card: ${m[0]}`);
          else if (m[2] !== tag) out.push(`WRONG TAG on ${host}: ${m[0]}`);
        }
      }
      return out;
    },
    probePos: [
      'https://www.amazon.com/dp/B00NFRTVY6?tag=someoneelse-20',
      // THE UNTAGGED CARD — the case that used to vanish from this gate.
      '<a href="https://www.amazon.com/dp/B00NFRTVY6">buy</a>',
      '<a href="https://www.amazon.co.uk/dp/B00NFRTVY6">buy</a>',
      'https://www.amazon.co.uk/dp/B00NFRTVY6?tag=someoneelse-21',
    ],
    probeNeg: [
      CARD_LINK,
      `<a href="https://www.amazon.co.uk/dp/B00NFRTVY6?tag=${UK_TAG}">buy</a>`,
      // not a product link at all
      '<a href="https://www.amazon.com/gp/help">help</a>',
    ],
  },
  {
    id: 'M11',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'S59-C: no denial of earning on a page carrying a tagged card link',
    // The atomicity rule as a gate rather than as a count. Passing an affiliate
    // tag and replacing the disclosure are ONE change; a page carrying a tagged
    // link that also tells the reader the site earns nothing is the exact breach
    // S59-C forbids. A page with NEITHER is not a breach, which is why one
    // probeNeg is a bare denial with no card on the page.
    //
    // REBUILT FROM THE CONCEPT AT S64 R1, AND IT WAS REPORTING A FALSE ZERO.
    // It used to test `t.includes(DISCLOSURE_SUPERSEDED)` — ONE LITERAL
    // SENTENCE, "The link below is not a paid affiliate link." The estate serves
    // a SECOND, different denial from app/us/components/UsFooterCommissionNotice
    // .tsx — "We earn nothing if you buy through the links on this site." — and
    // the literal form could not see it. Law 170 exactly: a matcher whose NAME
    // states a concept, implemented as an enumerated instance.
    //
    // THE CLASS IS A DENIAL THAT THE PAGE EARNS. The shapes below are the
    // GRAMMATICAL forms such a denial takes — a negator bound to an earning
    // verb, to the noun "commission", or to "affiliate"/"paid" — not the
    // sentences this site happens to use today.
    //
    // THE DECISIVE NEGATIVE PROBE IS THE UK DISCLOSURE, "we may earn a small
    // commission at no extra cost to you." It carries "earn", "commission" and a
    // negator within four tokens, and it is NOT a denial: the negation attaches
    // to the cost, not to the earning. Any looser shape fires on it, which is
    // why each class is bound to the earning term rather than to proximity
    // (Law 115 — a class defined by meaning is not settled by nearby words).
    classes: [
      { id: 'earn-nothing', name: 'an earning verb negated directly',
        source: String.raw`\bearn(?:s|ed|ing)?\s+(?:nothing|no\b)`,
        pos: ['We earn nothing if you buy through the links on this site.',
              'this site earns no commission'],
        neg: ['we may earn a small commission at no extra cost to you',
              'PestPro Index earns from qualifying purchases'] },
      { id: 'no-commission', name: 'the commission itself negated',
        source: String.raw`\b(?:no|zero)\s+commission\b`,
        pos: ['there is no commission on this link'],
        neg: ['we may earn a small commission at no extra cost to you'] },
      { id: 'not-affiliate', name: 'the link denied as affiliate or paid',
        source: String.raw`\b(?:not|no)\s+(?:an?\s+)?(?:paid\s+)?(?:affiliate|sponsored)\b`,
        pos: ['The link below is not a paid affiliate link.',
              'no affiliate relationship exists'],
        neg: ['this is an affiliate link', 'we may earn a small commission at no extra cost to you'] },
      { id: 'do-not-earn', name: 'an auxiliary negation of earning',
        source: String.raw`\b(?:do(?:es)? not|don't|doesn't|cannot|can't|will not|won't|never)\s+(?:\w+\s+){0,2}earn`,
        pos: ['we do not earn anything from these links', 'this page will never earn a fee'],
        neg: ['we may earn a small commission at no extra cost to you'] },
    ],
    test: (t) => {
      // THE PREDICATE IS A *TAGGED* CARD, AND THAT IS NOT A RELAPSE INTO
      // TAG-DEPENDENT DETECTION — S64 R7. M11 asks whether the page EARNS, which
      // is a question about the tag, so filtering to tagged cards is this gate's
      // RULE rather than its detector. Detection stays tag-independent in
      // US_CARD_RE/UK_CARD_RE; M10 owns the untagged card as a defect.
      //
      // MEASURED, NOT ASSUMED: when the S64 R7 control rendered an untagged card,
      // UsToolCard correctly switched to its no-affiliate branch and the page
      // truthfully said it earns nothing. An unfiltered predicate fired there —
      // a FALSE POSITIVE on an honest page. An untagged card earns nothing, so a
      // denial beside it is true and is not an S59-C breach.
      const tagged = [...all(US_CARD_RE, t), ...all(UK_CARD_RE, t)].filter(
        (m) => m[2] !== undefined,
      );
      if (tagged.length === 0) return [];
      const text = plainText(t);
      const out = [];
      for (const c of MATCHERS.find((m) => m.id === 'M11').classes) {
        for (const m of all(new RegExp(c.source, 'gi'), text)) out.push(`${c.id}: ${m[0]}`);
      }
      return out;
    },
    probePos: [
      CARD_LINK + ' ' + DISCLOSURE_SUPERSEDED,
      // THE SHAPE THE OLD LITERAL COULD NOT SEE. This probe is the regression
      // test for the false zero itself.
      CARD_LINK + ' <p>We earn nothing if you buy through the links on this site.</p>',
    ],
    probeNeg: [
      CARD_LINK + ' ' + DISCLOSURE_CURRENT,
      DISCLOSURE_SUPERSEDED, // no card on the page: not a breach
      'We earn nothing if you buy through the links on this site.', // ditto
      CARD_LINK +
        ' <p>we may earn a small commission at no extra cost to you. As an Amazon ' +
        'Associate, PestPro Index earns from qualifying purchases.</p>',
    ],
  },
  {
    id: 'M12',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'Law 120: no currency amount within 800 bytes of a card link (served bytes)',
    // The structural companion to G6. This one reads SERVED BYTES, so it sees a
    // price rendered into an attribute or into the RSC flight payload that the
    // prose surface strips and no reader ever sees. Window and surface are both
    // stated, because the count is meaningless without them (Law 62).
    // S70 R5 — AN RSC REFERENCE IS NOT A DOLLAR AMOUNT (Law 151). The flight
    // payload addresses its own chunks as "$1", "$52", "$1a" — a dollar sign, hex
    // digits, and a JSON string quote on BOTH sides. MONEY_RE read those as money.
    // When the US top-picks box put tagged links into the payload, 14 routes
    // failed on nothing but those tokens (42 hits, all of this shape, read one by
    // one). The rule is exact: a whole JSON string that is only "$" + hex. A real
    // price inside a payload string carries other text, and a JSX child that is
    // only "$200" also renders as >$200< in the HTML, which this still catches.
    test: (t) => near(t, EITHER_CARD_RE, MONEY_RE, 800).length
      ? nearMoneyNotRsc(t)
      : [],
    probePos: '<p>Only $19.99</p>' + 'x'.repeat(700) + `<a href="${CARD_LINK}">buy</a>`,
    probeNeg: [
      '<p>a snap trap</p>' + `<a href="${CARD_LINK}">buy</a>`,
      '<p>$19.99</p>' + 'x'.repeat(900) + `<a href="${CARD_LINK}">buy</a>`,
      // S70 R5: production-shaped RSC references, escaped and unescaped, beside a card.
      `self.__next_f.push([1,"f:[\\"$\\",\\"$L51\\",null,{\\"children\\":[\\"$\\",\\"$52\\",null]}]"]) "$1a" ${CARD_LINK}`,
    ],
  },
  {
    id: 'M13',
    kind: 'inventory',
    scope: 'document',
    surface: 'full',
    name: 'S59-B non-Latin codepoint scan (CANDIDATES, never findings)',
    // Declared INVENTORY, not a gate, and labelled as such everywhere it
    // prints. The estate legitimately carries 23 distinct non-ASCII codepoints
    // (typographic quotes, dashes, degree signs, section marks). Under S59-B a
    // non-Latin character is a CANDIDATE defect only; it becomes a finding only
    // once the source body has been read and shown not to carry it. This
    // matcher cannot make that determination and does not pretend to.
    test: (t) => hitStrings(NON_ASCII_RE, t),
    probePos: 'between 70º and 85°F',
    probeNeg: 'between 70 and 85 F',
  },
  // M14 IS RETIRED AT S64 R4 ON THE M24 PRECEDENT, AND MUST NOT BE RE-REGISTERED.
  //
  // It declared `scope: 'source'` with `surface: 'source'` and NO RUNNER EVER
  // CALLED IT — measured across all five runner modes with the probe phase
  // excluded, 0 invocations, carried open as referral R8-2 since S63 R8.
  //
  // AND IT WAS A STRICT DUPLICATE OF M18, WHICH DOES RUN. Both are built from the
  // same ASIN_RX_SOURCE constant with identical logic; M18's own name already
  // said "shares M14 expression". PROVEN ON REAL CONTENT BEFORE RETIRING, not
  // assumed (Law 117): over all 467 .ts/.tsx files in app/, components/, lib/ and
  // data/, M14 and M18 each returned 595 occurrences with ZERO files disagreeing.
  //
  // NOTHING IS LOST. The expression survives in one place, M18 runs it in
  // runMachinery(), and assertion C still asserts it has not drifted from
  // scripts/amazon-availability/check.mjs. A second registry entry holding a copy
  // of an expression another entry already runs is the M24 case exactly: a
  // matcher that cannot report anything, reporting nothing, and reading as clean.
  //
  // Law 82 still binds THIS expression: it is silent on a surface that BUILDS
  // its own /dp/ URL rather than passing an asin prop. That remains true of M18
  // and is asserted by M18's own probes. It is not true of the availability job.
  // check.mjs keeps this prop expression (assertion C) and ALSO extracts literal
  // /dp/ URLs, then checks app/us ASINs against amazon.com and every other
  // population against amazon.co.uk. Law 141 — a US ASIN checked on amazon.co.uk
  // is not a verdict — is why those populations are not mixed.

  {
    id: 'M15',
    kind: 'gate',
    scope: 'external',
    surface: 'fetched-body',
    name: 'Law 164: a quotation must match its fetched source byte-for-byte',
    // Fires when a quotation is ABSENT from the source body. The negative probe
    // is a quotation that IS present; the positive probe is the same quotation
    // with one character changed, which is precisely the failure Law 164 exists
    // to catch and which a read-through audit misses.
    test: (quote, ctx = {}) => {
      const src = ctx.source ?? QUOTE_SOURCE_FIXTURE;
      return src.includes(quote) ? [] : [quote.slice(0, 60)];
    },
    probePos: QUOTE_ALTERED,
    probeNeg: QUOTE_PRESENT,
  },
  {
    id: 'M16',
    kind: 'gate',
    scope: 'source',
    surface: 'page-spans',
    name: 'Law 164 RELOCATED: every quotation span ON THE PAGE must match a fetched source',
    // WHY THIS EXISTS AND M15 IS NOT ENOUGH. M15 asks "does this quotation match
    // its source" and is only ever as good as the list it is handed. Between
    // S62 R3 and S62 R5 FIVE quotations reached live pages without ever entering
    // that list -- two on /us/groundhogs, one on /us/earwigs, two on
    // /us/fungus-gnats -- because the control verified a hand-maintained list
    // that the draft then diverged from. All five happened to pass when audited
    // afterwards; the next one need not.
    //
    // M16 ASKS IT THE OTHER WAY ROUND: extract every quotation span FROM THE
    // PAGE and require each to match. A quotation the drafter forgot to list
    // cannot escape, because the page is the input, not the list.
    //
    // A SPAN PRESENT ON THE PAGE AND ABSENT FROM EVERY SOURCE IS A FAILURE,
    // never a silent pass.
    test: (pageText, ctx = {}) => {
      const corpus = ctx.corpus ?? QUOTE_SOURCE_FIXTURE;
      const hay = corpus.replace(/\s+/g, ' ');
      const held = new Set(ctx.ownVoice ?? []);
      return quoteSpans(pageText).filter((q) => !held.has(q) && !hay.includes(q));
    },
    // POSITIVE LIMB: a page carrying a quotation that is in NO source. This is
    // the exact case that escaped five times and that M15 cannot see.
    probePos: PAGE_WITH_UNVERIFIED_QUOTE,
    probeNeg: [
      // every span on the page is in the corpus
      PAGE_WITH_VERIFIED_QUOTES,
      // a scare-quoted phrase in our own voice, held out by the caller
      { text: PAGE_WITH_SCARE_QUOTE, ctx: { ownVoice: ['top picks'] } },
    ],
  },
  // =========================================================================
  // S63 R3 — THE MACHINERY ROUND. Seven matchers codified: the four that
  // S63 R1 Task 0 ran as ad-hoc shell, and the three named false positives.
  // Every one is built from the RULE that defines what it detects, never from
  // a list of instances (Law 170), and every one carries its OWN probes.
  // =========================================================================
  {
    id: 'M17',
    kind: 'inventory',
    scope: 'source',
    surface: 'route-dirs',
    name: 'S54-H base 2: source-literal route derivation from app/us',
    // THE RULE: /us/<dir> is a route IF AND ONLY IF app/us/<dir>/page.tsx
    // exists. The ad-hoc shell form listed directories and subtracted
    // `components` BY NAME, which is an exclusion list — Law 170 forbids it and
    // it would silently admit any future non-route directory. Presence of the
    // page file is the whole rule; `components` fails it without being named.
    // Declared INVENTORY: it derives a set, it cannot fail (Law 167).
    test: (entries) => (entries ?? []).filter((e) => e.hasPageTsx).map((e) => e.name).sort(),
    probePos: [{ text: DIRENTS_WITH_ROUTES }],
    probeNeg: [{ text: DIRENTS_NON_ROUTES }],
  },
  {
    id: 'M18',
    kind: 'inventory',
    scope: 'source',
    surface: 'asin-decls',
    // Uses the SAME expression as M14 and check.mjs. Assertion C in selfTest()
    // already asserts those two have not drifted; this one shares the constant
    // rather than retyping it, so there is nothing new to drift.
    name: 'Estate ASIN declarations, occurrences and distinct (shares M14 expression)',
    test: (t) => all(new RegExp(ASIN_RX_SOURCE, 'g'), t ?? '').map((m) => m[1] ?? m[2]),
    probePos: ASIN_DECL_PRESENT,
    probeNeg: ASIN_DECL_ABSENT,
  },
  {
    id: 'M19',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'Affiliate cross-contamination: neither estate carries the other marketplace',
    // THE RULE: each side has ONE marketplace host and ONE tag. A defect is the
    // OTHER side's host or the OTHER side's tag appearing here. Written as a
    // rule over a side->(host,tag) map, so a third marketplace is covered by
    // adding a row rather than by editing the matcher (Law 170).
    //
    // ITS RUNNER READS FILES THROUGH fs, NEVER THROUGH A SHELL. The ad-hoc form
    // passed an unquoted file list to grep and the UK routes live under
    // `.next/server/app/(uk)/`; the parentheses broke the word and the sweep
    // returned a FALSE ZERO for the entire UK estate.
    test: (t, ctx = {}) => {
      const side = ctx.side ?? 'us';
      const SIDES = {
        us: { host: 'amazon.com', tag: 'pestproindex2-20' },
        uk: { host: 'amazon.co.uk', tag: 'pestproindex2-21' },
      };
      const mine = SIDES[side];
      if (!mine) return [`unknown estate side: ${side}`];
      const out = [];
      for (const [name, other] of Object.entries(SIDES)) {
        if (name === side) continue;
        // amazon.com is a substring of amazon.com.au etc; anchor on the /dp/ path
        const hostRe = new RegExp(`${other.host.replace(/\./g, '\\.')}/dp/`, 'g');
        if (side === 'us' ? /amazon\.co\.uk\/dp\//.test(t) : hostRe.test(t)) {
          out.push(`${side} page carries ${other.host} card link`);
        }
        if (t.includes(other.tag)) out.push(`${side} page carries ${name} tag ${other.tag}`);
      }
      return out;
    },
    probePos: [
      { text: US_SIDE_DIRTY, ctx: { side: 'us' } },
      { text: UK_SIDE_DIRTY, ctx: { side: 'uk' } },
    ],
    probeNeg: [
      { text: US_SIDE_CLEAN, ctx: { side: 'us' } },
      { text: UK_SIDE_CLEAN, ctx: { side: 'uk' } },
    ],
  },
  {
    id: 'M20',
    kind: 'inventory',
    scope: 'source',
    surface: 'claude-md',
    name: 'Law enumeration in CLAUDE.md, all four heading forms',
    // THE RULE, ESTABLISHED BY READING CLAUDE.md AT S63 R3 RATHER THAN ASSUMED.
    // A law is DECLARED in one of four forms, all four of which are present in
    // the file today:
    //   1  numbered-list        "157. A SEARCH-ENGINE SNIPPET..."
    //   2  bare at line start   "LAW 172 — CLUSTER MEMBERSHIP IS A SET."
    //   3  heading-prefixed     "### LAW 174 — G7 IS AN INVENTORY..."
    //   4  inside a section h2  "## S62 R2 — LAW 171: THE UK ESTATE IS BRITISH"
    // A `LAW n` token MID-SENTENCE is a REFERENCE and is not a declaration.
    // The S63 R1 scan anchored on form 2 alone and reported Law 174 ABSENT.
    //
    // TWO FALSE POSITIVES CLOSED AT S64 R1, BOTH FOUND BY THIS MATCHER'S OWN
    // OUTPUT RATHER THAN BY REVIEW.
    //
    // FP-4, A DIGIT-DOT-SPACE AT LINE START IS NOT A LIST ITEM. A paragraph in
    // which the figure 783 wrapped to the start of a line, followed by a full
    // stop, made M20 report 183 laws with a HIGHEST OF 783 and six hundred gaps.
    // Markdown renders such a line as part of the running paragraph unless it
    // follows a blank line, another item, or an item's indented continuation.
    // THAT IS THE DISCRIMINATOR AND IT IS MARKDOWN'S OWN SEMANTICS, not an
    // arbitrary narrowing. Measured over all 157 form-1 matches in CLAUDE.md at
    // the time it was written: 156 kept, exactly the one false positive rejected.
    //
    // FP-5, A PROPOSAL IS NOT A DECLARATION. "PROPOSED LAW 182 — NOT RATIFIED"
    // announces a law the PM has not made. Counting it inflates the enumeration
    // and silently closes a number that is still open.
    test: (t) => {
      const found = new Set();
      const lines = (t ?? '').split('\n');
      const isItem = (l) => /^\s{0,4}\d{1,3}\.\s+\S/.test(l);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // FP-5, WIDENED AT S67 R6 FROM THE CONCEPT RATHER THAN THE INSTANCE
        // (Law 170). The guard tested two literal phrasings, and a third slipped
        // straight past it: S67 R6 appended a section headed "LAW 189 AND LAW 190
        // COULD NOT BE RATIFIED", recording that no text for either exists. Form 4
        // read that heading as a DECLARATION of both, and M20 printed "192 declared,
        // highest 192, no gaps" over an enumeration with two real holes in it — a
        // false clean produced by the rule set, which is the exact failure this
        // matcher exists to catch. What is being excluded is a line ANNOUNCING THAT
        // A LAW IS NOT IN FORCE, in any of its wordings.
        if (/\bPROPOSED\b|\bNOT\b[^.]{0,12}\bRATIF/i.test(line)) continue;
        if (/\bLAW\s+\d+\b[^.]{0,60}\b(ABSENT|WITHDRAWN|SUPERSEDED|DOES NOT EXIST)\b/i.test(line)) continue;
        let m;
        // forms 2 and 3: LAW n at line start, optionally behind # markers
        if ((m = /^#{0,6}\s*LAW\s+(\d+)\b/.exec(line))) found.add(Number(m[1]));
        // form 4: announced inside a markdown section heading
        else if (/^#{1,6}\s/.test(line)) {
          for (const h of line.matchAll(/\bLAW\s+(\d+)\b/g)) found.add(Number(h[1]));
        }
        // form 1: numbered-list declaration, only where markdown would render one
        else if ((m = /^\s{0,4}(\d{1,3})\.\s+\S/.exec(line))) {
          const prev = i ? lines[i - 1] : '';
          const rendersAsItem = !prev.trim() || isItem(prev) || /^\s+\S/.test(prev);
          if (rendersAsItem) found.add(Number(m[1]));
        }
      }
      return [...found].sort((x, y) => x - y);
    },
    probePos: LAW_HEADINGS_ALL_FORMS,
    probeNeg: LAW_REFERENCES_ONLY,
  },
  {
    id: 'M21',
    kind: 'inventory',
    scope: 'source',
    surface: 'quotation-delimiters',
    name: 'FP-1: genuine quotation delimiters only; an ASCII quote is a JS delimiter',
    // THE RULE: a quotation is delimited by a QUOTATION MARK — the HTML
    // entities &ldquo;/&rdquo; or the curly characters themselves. In a .tsx
    // file the ASCII straight double quote delimits a JS STRING and is never a
    // quotation mark. Treating it as one was FP-1, recorded under Law 169 at
    // S61 R9 and uncodified until now.
    test: (t) => {
      const out = [];
      for (const m of (t ?? '').matchAll(/&ldquo;([\s\S]*?)&rdquo;|\u201c([\s\S]*?)\u201d/g)) {
        out.push((m[1] ?? m[2]).replace(/\s+/g, ' ').trim());
      }
      return out.filter(Boolean);
    },
    probePos: QUOTE_SPAN_GENUINE,
    probeNeg: QUOTE_SPAN_JS_DELIMITERS,
  },
  {
    id: 'M22',
    kind: 'gate',
    scope: 'source',
    surface: 'route-sets',
    name: 'FP-2: two route sets compared by exact membership, never by prefix',
    // THE RULE: symmetric difference over exact membership. A prefix or
    // startsWith comparison treats `rats` and `rats-and-mice` as related, which
    // was FP-2. The codified parity path never had this bug; the ad-hoc
    // both-bases comparison did. A hit is a defect: the two bases must agree.
    test: (pair) => {
      const A = new Set(pair?.a ?? []);
      const B = new Set(pair?.b ?? []);
      return [
        ...[...A].filter((x) => !B.has(x)).map((x) => `only in A: ${x}`),
        ...[...B].filter((x) => !A.has(x)).map((x) => `only in B: ${x}`),
      ].sort();
    },
    probePos: [
      { text: SET_PAIR_DIFFERENT },
      // THE FP-2 CASE: a prefix test calls this a match. Membership must not.
      { text: SET_PAIR_PREFIX_TRAP },
    ],
    probeNeg: [{ text: SET_PAIR_EQUAL }],
  },
  {
    id: 'M23',
    kind: 'gate',
    scope: 'external',
    surface: 'fetched-body',
    name: 'FP-3 / Law 177: a bot-block body is a block whatever the status code',
    // THE RULE, and Law 177 rests on it: a response is BLOCKED when its body
    // carries a block vendor's own signature or an explicit block phrase AND is
    // far too small to be a content page. A block-related WORD inside a large,
    // complete page is not a block — that was FP-3, which flagged a 53,939-byte
    // University of Arkansas fact sheet because its contact form said "captcha".
    //
    // THE SIZE CONDITION IS PART OF THE RULE, not a tuning knob: every real
    // block body measured on this estate has been under 8 KB (959, 961, 1,486,
    // 3,781, 5,853, 7,086) and every real fact sheet over 30 KB.
    // S66 R3 — A SECOND CLASS, BECAUSE THE FIRST ONE MISSED A LIVE BLOCK.
    //
    // ANNOUNCED covers the block that says so in prose. CHALLENGE covers the block
    // that says nothing and instead SHIPS A BOT-CHALLENGE RUNTIME IN PLACE OF THE
    // CONTENT. S66 R2's Cloudflare managed challenge on historicengland.org.uk
    // carried NOT ONE of the ANNOUNCED words; only its 403 caught it, and a
    // challenge served with HTTP 200 -- the ordinary case -- would have been
    // accepted as a source.
    //
    // THE CHALLENGE SIGNATURE IS STRUCTURAL, NOT LEXICAL (Law 170). It is the
    // vendor's own challenge endpoint and the challenge options object that drives
    // it. The visible string "Just a moment..." is NOT used: it is localised and it
    // changes between releases, so keying on it would rebuild the enumerated-
    // instance defect one release later.
    //
    // THE SIZE CONDITION GOVERNS BOTH CLASSES and is part of the rule, not a tuning
    // knob: every real block body measured on this estate has been under 8 KB (959,
    // 961, 1,486, 3,781, 5,853, 6,094, 7,086) and every real fact sheet over 30 KB.
    // S67 R6 — TWO PROVEN FAULTS FIXED, BOTH MEASURED BEFORE THEY WERE CHANGED.
    //
    // FAULT 1: AN EMPTY BODY SERVED 2xx READ AS ACCEPTED. ~/pp-s66r8/sources/
    // walthamforest-moth.pdf and its retry are both 0 bytes at HTTP 202, and this
    // matcher returned [] on each — silence that a reader cannot tell from a pass.
    // A body with nothing in it is not a block page, which is why the block classes
    // never fired, but it is certainly not a usable source. UNUSABLE is now its own
    // finding, independent of status and of both block classes.
    //
    // FAULT 2: THE SIZE LIMB WAS FALSIFIED. Its stated ground was that "every real
    // block body measured on this estate has been under 8 KB". S67 R2 fetched a
    // Cloudflare challenge of 151,140 bytes, and S67 R3's permitted retry fetched
    // the same thing again — so at HTTP 200 that body would have been accepted as a
    // source. THE SIZE LIMB IS REMOVED FROM THE CHALLENGE CLASS ENTIRELY: a vendor's
    // own challenge endpoint is a challenge at any size, and the signature is
    // structural rather than lexical, so it carries no false-positive risk that a
    // size bound was needed to contain.
    //
    // THE ANNOUNCED CLASS KEEPS A SIZE BOUND, RE-DERIVED FROM THE FILES ON DISK
    // rather than inherited. It exists to contain FP-3 — a complete 53,939-byte
    // fact sheet whose contact form said "captcha" — so it is guarding against a
    // real, observed false positive and cannot simply be dropped.
    //   announced block bodies on disk:  199, 5,507      -> max 5,507
    //   real source bodies on disk:      34,052 … 607,416 -> min 34,052
    // Any bound in (5,507, 34,052] separates them. 16,000 is used: 2.9x above the
    // largest observed block and 2.1x below the smallest observed real page, so it
    // has margin in both directions instead of sitting on the edge of the evidence.
    // A future body between those figures re-opens this derivation (Law 186 — a
    // limit is derived from a rule and its evidence, and is re-derived, not nudged).
    test: (body, ctx = {}) => {
      const b = body ?? '';
      // ANNOUNCED, by the THREE REASONS a body states a refusal rather than by the
      // wordings anyone happened to have in front of them:
      //   (i)   a named vendor incident,
      //   (ii)  a refusal in plain words,
      //   (iii) a statement that the request was treated as automated.
      const VENDOR_INCIDENT = /incapsula|cf-error/i;
      const PLAIN_REFUSAL = /access denied|request unsuccessful|attention required|forbidden/i;
      const TREATED_AS_BOT = /automated access|unusual traffic|not a robot|are you a human/i;
      const ANNOUNCED = new RegExp(
        [VENDOR_INCIDENT.source, PLAIN_REFUSAL.source, TREATED_AS_BOT.source].join('|'),
        'i',
      );
      const CHALLENGE = /\/cdn-cgi\/challenge-platform|_cf_chl_opt|id="challenge-error-text"/i;
      const ANNOUNCED_MAX = 16000;
      // Below this there is no document, whatever the status line says. 512 bytes is
      // far under the smallest real body on disk (34,052) and under every announced
      // block too (199 is caught by ANNOUNCED as well), so it can only catch a body
      // that carries nothing.
      const EMPTY_MAX = 512;
      const out = [];
      const substantive = b.replace(/\s+/g, '').length;
      if (substantive < EMPTY_MAX) {
        out.push(`empty or near-empty body (${b.length} bytes) — unusable whatever the status`);
      }
      if (b.length < ANNOUNCED_MAX && ANNOUNCED.test(b)) {
        out.push(`block signature in a ${b.length}-byte body`);
      }
      if (CHALLENGE.test(b)) {
        out.push(`interactive challenge runtime in a ${b.length}-byte body`);
      }
      if (ctx.status && ctx.status >= 400) out.push(`http ${ctx.status}`);
      return out;
    },
    // BOTH LIMBS, BOTH CLASSES, ON EVERY INVOCATION (S49-L). Each positive is served
    // at HTTP 200 deliberately: the status must contribute nothing, or the probe
    // would pass on the status alone and prove nothing about the body.
    // BOTH LIMBS, EVERY CLASS, ON EVERY INVOCATION (S49-L). Each positive is served
    // at HTTP 200 deliberately: the status must contribute nothing, or the probe
    // would pass on the status alone and prove nothing about the body. The last two
    // are the S67 R6 faults, kept here so neither can come back quietly.
    probePos: [
      { text: BLOCK_BODY_HTTP_200, ctx: { status: 200 } },
      { text: CHALLENGE_BODY_HTTP_200, ctx: { status: 200 } },
      { text: AMAZON_BOT_WALL_BODY, ctx: { status: 200 } },
      { text: EMPTY_BODY_HTTP_202, ctx: { status: 202 } },
      { text: EMPTY_BODY_HTTP_202, ctx: { status: 200 } },
      { text: LARGE_CHALLENGE_BODY, ctx: { status: 200 } },
    ],
    // FP-3's original negative, plus the two S66 R3 adds: a page that TALKS ABOUT
    // challenges without being one, and a body S66 R2 actually accepted and quoted.
    probeNeg: [
      { text: REAL_PAGE_WITH_TRIGGER_WORD, ctx: { status: 200 } },
      { text: REAL_PAGE_ABOUT_CHALLENGES, ctx: { status: 200 } },
      { text: ACCEPTED_SOURCE_BODY_S66R2, ctx: { status: 200 } },
    ],
  },
  // =========================================================================
  // S63 R5 — the four measurement steps S63 R4's conversion diagnostic ran as
  // ad-hoc code. The fifth, the card link, is US_CARD_RE and is REUSED rather
  // than re-implemented (this file's own rule 4: no second copy).
  // =========================================================================
  {
    id: 'M25',
    kind: 'inventory',
    scope: 'document',
    // SURFACE REPAIRED S63 R8. It declared `card-offset`, which runDocument()
    // never builds, so `views[m.surface]` was `undefined` on every call and this
    // matcher printed INV(0) on every route from the day it was codified --
    // measured at 62 of 62 invocations receiving `undefined`. It reads RAW HTML
    // because the card pattern matches an href attribute, which does not survive
    // into the prose surface; the visible-character conversion is done inside
    // test() by visibleBody(). On the live estate it now fires on 41 routes and
    // is silent on 20.
    surface: 'full',
    name: 'First-card offset, measured in VISIBLE characters (the Law 66 measure)',
    // THE RULE: the position of the first card link within the VISIBLE text,
    // never within raw bytes. The positive fixture places a 5,000-byte script
    // block ahead of the card so the two cannot agree; a raw-byte
    // implementation moves the asserted value and the probe says so.
    // BOTH ESTATES — S64 R5. It read the US pattern only, which is the amazon.com
    // form, so it was silent on every UK document: a matcher whose NAME is
    // general and whose BODY is one estate's (Law 170). The measure itself —
    // visible characters before the first card, corrected for the unterminated
    // tag — is estate-agnostic, and S64 R5 needs it on the UK side to derive the
    // placement threshold from the population it was originally taken from.
    // EITHER_CARD_RE is the two forms as one alternation; whichever appears
    // FIRST in the document is the first card, which is the question being asked.
    test: (t) => {
      const m = EITHER_CARD_RE.exec(t ?? '');
      EITHER_CARD_RE.lastIndex = 0;
      if (!m) return [];
      // R8-3 CLOSED AT S64 R4. The slice ends INSIDE the anchor's own
      // `<a href="`, which is an UNTERMINATED tag, so the tag-strip regex left
      // those characters in the visible text and every offset carried a constant
      // overcount. Dropping a trailing unterminated tag before measuring is the
      // whole fix; `whole` needs no such treatment because a complete document
      // has no unterminated tag at its end.
      const before = visibleBody((t ?? '').slice(0, m.index).replace(/<[^>]*$/, ''));
      const whole = visibleBody(t);
      return [{ offset: before.length, pct: Math.round((100 * before.length) / Math.max(whole.length, 1)) }];
    },
    // THE ARTEFACT IS CORRECTED AT S64 R4, AND THE CARRIED FIGURE WAS WRONG.
    // S63 R8 named it "+9" and said it "does not move a percentage point". BOTH
    // CLAIMS WERE ASSERTIONS AND BOTH WERE RE-MEASURED BEFORE ACTING (Law 102):
    //   the overcount is a CONSTANT 10, not 9, uniform across all 41 carding
    //   routes — `<a href="` is nine characters plus the space that a correct
    //   strip then trims;
    //   and it DOES move a rounded percentage on THREE routes — chiggers 22->21,
    //   fruit-flies 60->59, opossums 25->24.
    // What it does NOT do is cross the S63 R5 28% placement threshold on any
    // route: zero routes change side. Blast radius measured before the edit
    // (Law 44): visibleBody has exactly ONE consumer, this matcher, and the 28%
    // figure exists nowhere in code but a comment, so nothing computes against
    // it. Assertion H asserts the correction is load-bearing on every run.
    //
    // STILL OPEN AND NOT CLOSED BY THIS: the 28% threshold was itself derived at
    // S63 R5, and if that derivation used the uncorrected measure it carries the
    // same overcount. Comparing a corrected offset against an uncorrected
    // threshold is Law 50 — prove the two count the same population before
    // ruling on either. Referred; nothing in the estate consumes it today.
    report: (hits) => `first card at visible character ${hits[0].offset}, ${hits[0].pct}% through the visible body`,
    probePos: [
      HTML_CARD_AFTER_PROSE,
      // THE UK LIMB, PROVEN RATHER THAN ASSUMED. Without EITHER_CARD_RE this
      // fixture returns nothing and the matcher reports a silent zero on all 76
      // carding UK documents.
      '<p>Some prose about moths.</p><a href="https://www.amazon.co.uk/dp/B00NFRTVY6">buy</a>',
    ],
    probeNeg: HTML_NO_CARD,
  },
  {
    id: 'M26',
    kind: 'inventory',
    scope: 'document',
    surface: 'full',
    name: 'Internal links to a route that carries at least one card',
    // THE RULE: the TARGET ROUTE'S MEASURED CARD COUNT decides, not its slug. No
    // `best-` prefix is consulted, so a topic route that gains a card is counted
    // without any matcher edit, and a `best-` route that carries none is not.
    test: (t, ctx = {}) => {
      const counts = ctx.cardCounts ?? CARD_COUNT_MAP;
      const self = ctx.slug ?? null;
      const out = new Set();
      for (const m of all(INTERNAL_LINK_RE, t ?? '')) {
        const tgt = m[1] ?? m[2];
        if (tgt === self) continue;
        if ((counts[tgt] ?? 0) > 0) out.add(tgt);
      }
      return [...out].sort();
    },
    probePos: LINKS_TO_CARDING,
    probeNeg: LINKS_TO_BARE,
  },
  {
    id: 'M27',
    kind: 'inventory',
    scope: 'document',
    surface: 'prose',
    name: 'Call to action in body prose: an imperative commercial instruction',
    // THE RULE: an imperative commercial instruction ADDRESSED TO THE READER.
    // Declared INVENTORY, not a gate: a call to action is not a defect, and
    // after S63 R5 every carding route is expected to carry one (Law 167).
    //
    // ITS NEGATIVE PROBE IS A RECORDED FAILURE. A looser first form flagged
    // EIGHTEEN routes at S63 R4 and every one was a false positive -- "dealing
    // with", "deals with", "a great deal", "shop against", "can buy one". All
    // five forms are in probeNeg, so that failure cannot recur in silence
    // (Law 170 corollary: sweep a class matcher against real prose first).
    classes: [
      { id: 'buy',    source: String.raw`(?:^|[.;!?]\s+)(?:Buy|Purchase|Order)\s+(?:it|one|yours|now|today)\b`, name: 'imperative purchase instruction',
        pos: ['Buy it now on Amazon.'], neg: ['would rather buy one than assemble a pan'] },
      { id: 'shop',   source: String.raw`\bshop\s+(?:for|now|our|the)\b`, name: 'imperative retail instruction',
        pos: ['shop for the best price'], neg: ['specific enough to shop against'] },
      { id: 'price',  source: String.raw`\b(?:check|see|compare)\s+(?:the\s+)?(?:current\s+|latest\s+|best\s+)?price`, name: 'go-and-check-the-price instruction',
        pos: ['Check the current price'], neg: ['the price a source publishes'] },
      { id: 'deal',   source: String.raw`\b(?:great\s+deal\s+on|deal\s+on\s+the|best\s+price\s+on|discount\s+code|save\s+\d+%)`, name: 'bargain or discount framing',
        pos: ['the best price on the trap'], neg: ['varies a great deal', 'it deals with egg sacs'] },
      { id: 'click',  source: String.raw`\b(?:click|tap)\s+(?:here|through|the\s+link|below)\b`, name: 'click/tap-through instruction',
        pos: ['Click here to see more'], neg: ['the link below is not paid'] },
      { id: 'pick',   source: String.raw`\bour\s+top\s+picks?\b`, name: '"our top picks" framing',
        pos: ['see our top picks'], neg: ['our picks are described mechanically'] },
      { id: 'yours',  source: String.raw`\bget\s+yours?\s+(?:here|now|today)\b`, name: '"get yours" framing',
        pos: ['get yours today'], neg: ['get your soil tested'] },
    ],
    test: (t) => {
      const out = [];
      for (const c of MATCHERS.find((m) => m.id === 'M27').classes) {
        for (const m of (t ?? '').matchAll(new RegExp(c.source, 'gim'))) out.push(`${c.id}: ${m[0].trim()}`);
      }
      return out;
    },
    probePos: CTA_PRESENT,
    probeNeg: CTA_FALSE_POSITIVES,
  },
  // =========================================================================
  // S63 R6 — THE PRECEDENCE RULE, in two parts with two different kinds.
  // =========================================================================
  {
    id: 'M28',
    kind: 'gate',
    scope: 'estate',
    surface: 'card-precedence',
    name: 'Card ordering has not moved since the route was last adjudicated',
    // PM RULING, S64 R7. M28's SUBJECT IS THE ADJUDICATION, NOT THE MEANING.
    //
    // Each route carries a recorded adjudication of its card ordering: the
    // judgement, the date it was made, and a FINGERPRINT of the ordering as it
    // stood when judged. M28 FAILS when the route's current ordering does not
    // match the fingerprint it was last adjudicated against.
    //
    // THE MACHINE DETECTS THAT THE ORDERING MOVED. IT NEVER JUDGES MEANING.
    // That is the whole point of the S63 split that made M29 the inventory and
    // M28 the gate: a string matcher cannot decide precedence (Law 115), so it
    // is not asked to. What it CAN do honestly is notice that the arrangement a
    // human ruled on is no longer the arrangement being served, and say so.
    //
    // WHY IT WAS NOT BUILT ON THE OLD ROW. Its previous form compared a card
    // offset against "the offset of the earliest precedence-bearing content" —
    // a figure no runner could produce without a machine deciding what counts as
    // precedence-bearing. That is why NO RUNNER EVER CONSTRUCTED IT and M28 sat
    // at 0 invocations from S63 R5 to S64 R6, referral R8-1.
    //
    // TWO REAL FAILING STATES, both exercised on real routes at S64 R7:
    //   the ordering moved since it was adjudicated
    //   a carding route has NO recorded adjudication at all
    test: (row) => {
      if (!row) return [];
      if (!row.adjudication) {
        return [`${row.slug}: carries cards but has NO recorded adjudication`];
      }
      return row.fingerprint !== row.adjudication.fingerprint
        ? [
            `${row.slug}: card ordering has moved since it was adjudicated on ` +
              `${row.adjudication.date} as "${row.adjudication.judgement}" — re-adjudicate`,
          ]
        : [];
    },
    probePos: [{ text: ORDERING_MOVED }, { text: ORDERING_UNADJUDICATED }],
    probeNeg: [{ text: ORDERING_UNCHANGED }],
  },
  {
    id: 'M29',
    kind: 'inventory',
    scope: 'source',
    surface: 'headings',
    name: 'Precedence-bearing section CANDIDATES, by category (CANDIDATES, never findings)',
    // DECLARED INVENTORY UNDER LAW 167, AND THE REASON IS LAW 115: a class
    // defined by MEANING cannot be settled by a string matcher. The
    // distinguishing signal is what a sentence is ABOUT. "House Flies Cannot
    // Bite" and "What Consumer Products Cannot Do" are the same construction in
    // different categories, and no lexical rule separates them.
    //
    // MEASURED AGAINST THE REAL ESTATE BEFORE THIS KIND WAS CHOSEN (the Law 170
    // corollary): identification 26 headings, harm 18, efficacy 38, legal 6 --
    // and the efficacy class alone carries at least five demonstrable false
    // positives, four of which are in its negative probes below. Adjudication is
    // by reading; this surfaces what to read.
    classes: [
      { id: 'identification', name: 'which pest is this',
        source: String.raw`\b(which|is it a|tell(?:ing)? .*apart|not a |identif\w*|what it is|species|lookalike)\b`,
        pos: ['Which Widow, and the Hourglass', 'Is It a Brown Recluse?'],
        neg: ['Where They Nest and How They Enter'] },
      { id: 'harm', name: 'bite, sting, venom or medical',
        source: String.raw`\b(bit(?:e|es|ing|ten)|stings?|stung|venom\w*|medical|rabies|allerg\w*|envenom\w*|first aid)\b`,
        pos: ['If You Think You Have Been Bitten', 'The Sting'],
        neg: ['Where They Nest and How They Enter'] },
      { id: 'efficacy', name: 'a product class is limited, or a professional is required',
        source: String.raw`\b(consumer products?|no product|nothing is named|call a professional|licensed applicator)\b`,
        pos: ['What Consumer Products Cannot Do', 'Insecticides, and Why Nothing Is Named Here'],
        // THE MEASURED FALSE POSITIVES. A broader "cannot|do not" form caught
        // every one of these and is deliberately not used.
        neg: ['They Do Not Dig', 'It Lives Indoors and Cannot Live Outside',
              'House Flies Cannot Bite. Some Other Flies Can',
              'How Long They Live: the Figures Do Not Agree'] },
      { id: 'legal', name: 'statute, permit or trapping law',
        source: String.raw`\b(legal|\blaw\b|permits?|statutes?|regulations?|protected species|quarantine|relocat\w*)\b`,
        pos: ['The Law Changes at the State Line', 'The Legal Position: Three States'],
        neg: ['Where They Nest and How They Enter'] },
    ],
    test: (t) => {
      const out = [];
      for (const c of MATCHERS.find((m) => m.id === 'M29').classes) {
        if (new RegExp(c.source, 'i').test(t ?? '')) out.push(c.id);
      }
      return out;
    },
    probePos: [HEADING_IDENTIFICATION, HEADING_HARM, HEADING_EFFICACY, HEADING_LEGAL],
    probeNeg: [HEADING_NOT_PRECEDENCE, HEADING_PLAIN],
  },

  // -------------------------------------------------------------------------
  // THE THREE COUNTING MATCHERS — S64 R1.
  //
  // These three figures were REPORTED EVERY ROUND AND CODIFIED NOWHERE. They
  // lived as inline expressions inside runEstate() AND, separately, inside
  // runMachinery(), which is two retyped copies of the same matcher in the file
  // written to stop matchers being retyped (Law 166). Both copies read the RAW
  // file, so every one of them was doubled.
  //
  // THEY ARE INVENTORIES, NOT GATES (Law 167). "How many card links does the
  // estate render" has no failing value. M10 and M19 own the verdicts about
  // those links; these own the counts.
  //
  // EACH RETURNS ASINs RATHER THAN URLs so an occurrence count and a distinct
  // count are both derivable from one matcher and cannot drift apart (Law 62 —
  // two populations, one source).
  //
  // EVERY NEGATIVE PROBE INCLUDES THE STRING INSIDE A <script> BLOCK. That probe
  // is the whole point: it fires under the old raw-file behaviour and is silent
  // under the declared `rendered` surface, so the defect this round fixed cannot
  // be reintroduced without the self-test saying so on the next invocation.
  // -------------------------------------------------------------------------
  {
    id: 'M30',
    kind: 'inventory',
    scope: 'document',
    surface: 'rendered',
    name: 'US card links a reader can click (tagged amazon.com /dp/ anchors)',
    test: (t) => all(US_CARD_RE, t).map((m) => m[1]),
    report: (hits) => `${hits.length} occurrence(s), ${new Set(hits).size} distinct ASIN(s)`,
    probePos: `<a href="${CARD_LINK}">buy</a>`,
    probeNeg: [
      '<a href="https://www.amazon.co.uk/dp/B00NFRTVY6?tag=pestproindex2-21">buy</a>',
      `<script>self.__next_f.push([1,"${CARD_LINK}"])</script>`,
    ],
  },
  {
    id: 'M31',
    kind: 'inventory',
    scope: 'document',
    surface: 'rendered',
    name: 'Current Associates disclosure, counted as a reader meets it',
    test: (t) => hitStrings(new RegExp(escapeLiteral(DISCLOSURE_CURRENT), 'g'), t),
    probePos: `<p>${DISCLOSURE_CURRENT}</p>`,
    probeNeg: [
      `<p>${DISCLOSURE_SUPERSEDED}</p>`,
      `<script>self.__next_f.push([1,"${DISCLOSURE_CURRENT}"])</script>`,
    ],
  },
  {
    id: 'M32',
    kind: 'inventory',
    scope: 'document',
    surface: 'rendered',
    name: 'UK card links a reader can click (amazon.co.uk /dp/ anchors)',
    test: (t) => all(UK_CARD_RE, t).map((m) => m[1]),
    report: (hits) => `${hits.length} occurrence(s), ${new Set(hits).size} distinct ASIN(s)`,
    probePos: '<a href="https://www.amazon.co.uk/dp/B00NFRTVY6?tag=pestproindex2-21">buy</a>',
    probeNeg: [
      `<a href="${CARD_LINK}">buy</a>`,
      '<script>self.__next_f.push([1,"https://www.amazon.co.uk/dp/B00NFRTVY6"])</script>',
    ],
  },

  // -------------------------------------------------------------------------
  // M33 — THE FOOTER STATEMENT MUST AGREE WITH WHAT THE ROUTE ACTUALLY RENDERS.
  //
  // S64 R2 RULED that the /us footer's earnings statement is DERIVED AT BUILD
  // TIME from whether the route renders an affiliate card. It is derived from
  // `cardCarryingSlugs()` in app/us/lib/cardIndex.ts — which reads the ROUTE
  // SOURCES, because a build cannot read the HTML it has not yet produced.
  //
  // SOURCE DECLARATION AND RENDERED OUTPUT ARE TWO POPULATIONS (Law 62/63), AND
  // THIS GATE IS WHERE THEY ARE RECONCILED. THAT THEY CAN DIVERGE WAS MEASURED,
  // NOT SUPPOSED: a control that wrapped /us/groundhogs' only card in a
  // `{false && ...}` guard took the RENDERED card count to zero while the
  // extractor still read the declaration, and the footer went on claiming the
  // affiliate relationship on a page with no affiliate link. The derivation
  // could not see it. This gate can, because it reads the built document.
  //
  // THE FAILING DIRECTION THAT MATTERS IS ALREADY GUARDED ELSEWHERE, and saying
  // so is part of the honesty of this gate: a card the extractor CANNOT read
  // halts the build in cardIndex rather than dropping its route out of the set,
  // so "renders cards, footer denies" — the S59-C breach itself — cannot arise
  // from an extractor miss. What this gate adds is the OTHER direction, the
  // Law 130 over-claim, plus the self-contradiction case.
  //
  // IT IS ANCHORED ON THE FOOTER PARAGRAPH, NOT ON THE SENTENCE. The card-level
  // disclosure is the SAME SENTENCE in a different element, and counting it as
  // the footer's is exactly what made the S64 R1 breach invisible: every one of
  // the ten breaching routes DID carry that sentence, once per card, while the
  // footer denied it. US_CARD_DISCLOSURE_ONLY is a negative probe for that.
  // -------------------------------------------------------------------------
  {
    id: 'M33',
    kind: 'gate',
    scope: 'document',
    surface: 'rendered',
    name: 'S59-C: the footer earnings statement agrees with the rendered card count, both estates',
    // BOTH ESTATES — S64 R3. The hazard this gate exists for is estate-agnostic:
    // a build-time derivation reads SOURCE DECLARATIONS and cannot see a card
    // that render suppresses, on either side. S64 R3 extended the derived-set fix
    // to the UK footer, so the UK needs the same post-build proof the US has.
    //
    // THE TWO ESTATES HAVE DIFFERENT CORRECT STATES FOR A NON-CARDING PAGE, and
    // conflating them would make the gate wrong on one of them:
    //   US   no cards  ->  the earns-nothing sentence.  Silence would be a defect.
    //   UK   no cards  ->  SILENCE. The UK estate carries no earns-nothing
    //                      sentence anywhere (measured S64 R3: zero occurrences),
    //                      so there is nothing for it to say.
    // Each limb therefore tests its own estate's rule and is silent on the other.
    test: (t) => {
      const out = [];

      // ---- US limb -------------------------------------------------------
      const usAffirm = t.includes(US_FOOTER_AFFIRM);
      const usDeny = t.includes(US_FOOTER_DENY);
      if (usAffirm || usDeny) {
        const cards = all(US_CARD_RE, t).length;
        if (usAffirm && usDeny) out.push('US: two contradictory footer statements on one page');
        if (cards > 0 && !usAffirm) out.push(`US: ${cards} rendered card link(s) and no affiliate footer`);
        if (cards === 0 && usAffirm) out.push('US: affiliate footer on a page rendering no card link');
      }

      // ---- UK limb -------------------------------------------------------
      // Scoped by the presence of EITHER a UK card or the UK footer statement,
      // so a document that legitimately has neither is out of scope and silent.
      // It is anchored on the FOOTER paragraph, never on a page-level authored
      // disclosure: those carry four different wordings, are not derived, and
      // must not stand in for the statement this gate governs.
      const ukAffirm = t.includes(UK_FOOTER_AFFIRM);
      const ukCards = all(UK_CARD_RE, t).length;
      if (ukAffirm || ukCards) {
        if (ukCards > 0 && !ukAffirm) out.push(`UK: ${ukCards} rendered card link(s) and no affiliate footer`);
        if (ukCards === 0 && ukAffirm) out.push('UK: affiliate footer on a page rendering no card link');
      }
      return out;
    },
    probePos: [
      // renders a card, footer denies — the S64 R1 breach itself
      US_CARD_ANCHOR + US_FOOTER_DENY,
      // THE EXACT S64 R1 SHAPE, AND THE MOST IMPORTANT PROBE HERE. The route
      // carries the card-level disclosure — the same sentence, one per card —
      // and the footer still denies. That combination is what let ten live
      // routes read as "disclosed" while contradicting themselves, so the gate
      // must fire on it and must not be rescued by the card's sentence.
      US_CARD_ANCHOR + US_CARD_DISCLOSURE_ONLY + US_FOOTER_DENY,
      // renders no card, footer affirms — the Law 130 over-claim, and the exact
      // state the groundhogs control produced
      US_FOOTER_AFFIRM,
      // both statements on one page
      US_CARD_ANCHOR + US_FOOTER_AFFIRM + US_FOOTER_DENY,
      // --- UK positives ---
      // the UK over-claim: the statement on a page rendering no card. This is
      // the exact state 100 UK documents were in before S64 R3.
      UK_FOOTER_AFFIRM,
      // a UK card with no footer statement — the direction that would drop a
      // required disclosure, and the one a suppressed-render card produces
      UK_CARD_ANCHOR,
      // AND IT MUST NOT BE RESCUED BY A PAGE-LEVEL AUTHORED DISCLOSURE, which is
      // a different, hand-written surface with four wordings on the estate.
      UK_CARD_ANCHOR + UK_PAGE_DISCLOSURE,
    ],
    probeNeg: [
      US_CARD_ANCHOR + US_FOOTER_AFFIRM,
      US_FOOTER_DENY,
      // Anchored on the FOOTER element: a document carrying only the card-level
      // sentence, with no footer statement at all, is out of this gate's scope
      // and must be silent rather than counted either way.
      US_CARD_ANCHOR + US_CARD_DISCLOSURE_ONLY,
      // --- UK negatives ---
      UK_CARD_ANCHOR + UK_FOOTER_AFFIRM,
      // A UK document with neither a card nor the statement. This is the CORRECT
      // state for a non-carding UK page — silence, not a denial — and it is what
      // 100 documents moved to at S64 R3.
      '<p>The UK&rsquo;s neutral pest control directory</p>',
    ],
  },
  {
    id: 'M34',
    kind: 'gate',
    scope: 'document',
    surface: 'full',
    name: 'Every Amazon link is a direct product URL: no search, category or bare-host link',
    // S69 R4. CLAUDE.md's content-honesty section has always said "Amazon affiliate
    // links must be direct /dp/<ASIN>. A /s?k= search link is never permitted." NOTHING
    // IN THIS FILE CHECKED IT until now, and the reason is a blind spot worth naming.
    //
    // EVERY OTHER AMAZON MATCHER IS ANCHORED ON "/dp/". US_CARD_RE, UK_CARD_RE and
    // EITHER_CARD_RE all require that segment, so a search-shaped Amazon link matches
    // NONE of them: it is invisible to M10 (tag), M19 (cross-contamination), M30 and
    // M32 (counts) and M33 (disclosure agreement). A page could ship a bare
    // /s?k=mouse+trap link carrying a perfectly valid affiliate tag and every existing
    // check would report clean, because to all of them the link does not exist.
    //
    // THIS IS LAW 187 ONE LEVEL UP. That law says detection of a thing must never
    // depend on an optional attribute of that thing, because a defect consisting of a
    // missing attribute erases the thing from any detector built on it. Here the
    // "attribute" is the product path itself. M34 therefore DETECTS BY HOST and
    // classifies afterwards, which is the only ordering that can see the defect.
    //
    // CLASSIFICATION ORDER IS LOAD-BEARING, NOT INCIDENTAL. Product is decided FIRST:
    // a URL carrying a /dp/ or /gp/product/ segment with a well-formed ASIN is a
    // product link whatever query parameters follow it. Testing the search shapes
    // first would flag any product URL that happened to carry a k= parameter, which is
    // the false-positive class Law 170's corollary warns about.
    //
    // MEASURED BEFORE IT WAS WRITTEN (Law 44), over all 242 built documents on both
    // estates: 738 amazon-host hrefs, 738 PRODUCT, 0 SEARCH, 0 OTHER, across exactly
    // two hosts. The gate ships green and its failing state is proved by probe rather
    // than by leaving a real route broken.
    //
    // WHY A GATE AND NOT AN INVENTORY (Law 167). A search link is a stated breach of a
    // standing repo rule, so a real failing state exists and the check can fail. It is
    // not a distribution to describe.
    test: (t) => {
      const out = [];
      for (const m of all(AMAZON_ANY_LINK_RE, t)) {
        const url = m[0];
        if (AMAZON_PRODUCT_PATH_RE.test(url)) continue;
        const kind = AMAZON_SEARCH_SHAPE_RE.test(url) ? 'SEARCH' : 'OTHER';
        out.push(`${kind} Amazon link, not a product URL: ${url.slice(0, 120)}`);
      }
      return out;
    },
    probePos: [
      // the defect named in CLAUDE.md, tagged so it would pass every tag check
      '<a href="https://www.amazon.com/s?k=mouse+trap&tag=pestproindex2-20">buy</a>',
      // the older search shape, and the UK host
      '<a href="https://www.amazon.co.uk/s/ref=nb_sb_noss?field-keywords=rat+bait">buy</a>',
      // a category or landing page rather than a product
      '<a href="https://www.amazon.com/b/?node=3760901&tag=pestproindex2-20">shop</a>',
      // bare host
      '<a href="https://www.amazon.com/?tag=pestproindex2-20">Amazon</a>',
      // A /dp/ SEGMENT WITH A MALFORMED ASIN IS NOT A PRODUCT LINK. This is the case
      // a naive "contains /dp/" test would wave through.
      '<a href="https://www.amazon.com/dp/NOTANASIN?tag=pestproindex2-20">buy</a>',
    ],
    probeNeg: [
      // both estates' correct card links
      '<a href="https://www.amazon.com/dp/B0BMNPPN65?tag=pestproindex2-20">buy</a>',
      '<a href="https://www.amazon.co.uk/dp/B001CJ11ZQ?tag=pestproindex2-21">buy</a>',
      // A PRODUCT URL CARRYING A k= PARAMETER IS STILL A PRODUCT URL. Without the
      // product-first ordering this probe fires and the gate reports a false positive
      // on a perfectly good link.
      '<a href="https://www.amazon.com/dp/B0BMNPPN65?tag=pestproindex2-20&k=coyote">buy</a>',
      // the long product form Amazon also serves
      '<a href="https://www.amazon.com/Some-Product-Name/dp/B0BMNPPN65?tag=pestproindex2-20">buy</a>',
      // a page with no Amazon link at all must be silent, not counted either way
      '<p>The UK&rsquo;s neutral pest control directory</p>',
    ],
  },
];

// ---------------------------------------------------------------------------
// SELF-TEST
// ---------------------------------------------------------------------------

const asProbeList = (p) =>
  (Array.isArray(p) ? p : [p]).map((x) => (typeof x === 'string' ? { text: x, ctx: undefined } : x));

// RETURNS A DERIVED BREAKDOWN, NOT A SINGLE NUMBER — S64 R1, Law 178.
//
// The passing branch of the printed line used to end "0 unusable" as a STRING
// LITERAL. S63 R8 found it, proved it branch-guaranteed correct, and left it,
// which is the right call for a round whose remit was elsewhere. It is closed
// here. Branch-guaranteed is not derived: a reader cannot tell a typed figure
// from a measured one, and that is the whole of Law 178.
//
// AND THE FIGURE BESIDE IT WAS ACTUALLY WRONG, WHICH THE LITERAL HID. `usable`
// was computed as `registered - bad`, but `bad` also counts CLASS-probe failures
// and ASSERTION failures, neither of which makes a matcher unusable — one broken
// class inside G4 would have been reported as one fewer usable matcher. Probe
// failures, class failures and assertion failures are now counted separately and
// each is derived from what it counts.
async function selfTest() {
  let bad = 0;
  const unusableIds = [];
  let classFailures = 0;
  let assertionFailures = 0;
  console.log('MATCHER PROBES — a matcher is not usable until both limbs behave.\n');
  console.log(
    `  ${'ID'.padEnd(5)}${'KIND'.padEnd(11)}${'POSITIVE'.padEnd(10)}${'NEGATIVE'.padEnd(13)}${'SURFACE'.padEnd(14)}NAME`,
  );
  for (const m of MATCHERS) {
    const posList = asProbeList(m.probePos);
    const negList = asProbeList(m.probeNeg);
    // S64 R1: THROUGH surfaceOf(), the same lookup runDocument() performs. A
    // probe handed its fixture directly bypasses the surface and proves nothing
    // about the production call — the S63 R8 lesson, closed here for every
    // matcher at once rather than for the one being worked on.
    const pos = posList.every((p) => m.test(surfaceOf(m, p.text), p.ctx ?? m.probeCtx).length > 0);
    const negHits = negList.filter(
      (p) => m.test(surfaceOf(m, p.text), p.ctx ?? m.probeCtx).length > 0,
    );
    const ok = pos && negHits.length === 0;
    if (!ok) {
      bad++;
      unusableIds.push(m.id);
    }
    console.log(
      `  ${m.id.padEnd(5)}${m.kind.padEnd(11)}${(pos ? 'fires' : 'DEAD').padEnd(10)}` +
        `${(negHits.length ? `FIRES(${negHits.length})` : `silent/${negList.length}`).padEnd(13)}` +
        `${m.surface.padEnd(14)}${ok ? '' : 'UNUSABLE — '}${m.name}`,
    );
  }

  // --- per-class probes, for any matcher that declares classes (Law 166) -----
  //
  // A matcher built from morphological classes is only as good as its weakest
  // class, and an aggregate probe hides a dead one: G4's old single probePos
  // passed on every run while the gate could not see "harbour". Each class is
  // therefore probed on its own, positively and negatively, on every run.
  for (const m of MATCHERS.filter((x) => Array.isArray(x.classes))) {
    console.log(`\n  ${m.id} CLASS PROBES — ${m.classes.length} classes, each fired both ways:`);
    for (const c of m.classes) {
      const re = new RegExp(c.source, 'gi');
      const pos = c.pos.every((p) => new RegExp(c.source, 'gi').test(p));
      const firing = c.neg.filter((n) => new RegExp(c.source, 'gi').test(n));
      const ok = pos && firing.length === 0;
      if (!ok) {
        bad++;
        classFailures++;
      }
      console.log(
        `    ${c.id.padEnd(8)}${(pos ? 'fires' : 'DEAD').padEnd(8)}` +
          `${(firing.length ? `FIRES(${firing.length})` : `silent/${c.neg.length}`).padEnd(12)}` +
          `${ok ? '' : 'UNUSABLE — '}${c.name}`,
      );
      if (firing.length) for (const f of firing) console.log(`        false positive on: ${JSON.stringify(f)}`);
      void re;
    }
  }

  // --- extra assertions, each guarding a defect that actually happened -------

  // A. The removal of the exact-word banned matcher is asserted, not commented.
  const sample = 'independently verifiable, and tru' + 'stworthy';
  const stemHits = (sample.match(new RegExp(bannedRe.source, 'gi')) || []).length;
  const wordHits = /\b(verified|tru[s]ted|vetted)\b/i.test(sample) ? 1 : 0;
  console.log(`\n  A. STEM-vs-EXACT-WORD, on ${JSON.stringify(sample)}:`);
  console.log(`     stem matcher (the gate):      ${stemHits} hit(s)  -> ${stemHits ? 'catches it' : 'MISSES'}`);
  console.log(
    `     exact-word matcher (removed): ${wordHits} hit(s)  -> ${wordHits ? 'catches it' : 'MISSES — this is why it is gone'}`,
  );
  if (stemHits < 2 || wordHits !== 0) {
    console.log('     ASSERTION FAILED.');
    bad++;
    assertionFailures++;
  }

  // B. The S60 R9 false zero cannot be reintroduced: the wrong matcher must be
  //    DEAD on the same string the right one fires on.
  const WRONG_HASPART =
    /"@type":"ListItem"[^}]*"url":"https:\/\/(?:www\.)?pestproindex\.com(\/us\/[a-z0-9-]+)"/g;
  const m8 = MATCHERS.find((x) => x.id === 'M8');
  const known = '"@type":"WebPage","name":"Ants","url":"https://pestproindex.com/us/ants"';
  const rightN = m8.test(known).length;
  const wrongN = all(WRONG_HASPART, known).length;
  console.log('\n  B. hasPart matcher, on a known positive:');
  console.log(`     WebPage-typed (the matcher):  ${rightN} hit(s)  -> ${rightN ? 'catches it' : 'MISSES'}`);
  console.log(
    `     ListItem-typed (S60 R9 bug):  ${wrongN} hit(s)  -> ${wrongN ? 'catches it' : 'MISSES — the false zero, reproduced'}`,
  );
  if (rightN !== 1 || wrongN !== 0) {
    console.log('     ASSERTION FAILED.');
    bad++;
    assertionFailures++;
  }

  // C. No second copy: check.mjs must still carry this exact ASIN expression.
  let cm = '';
  try {
    cm = await readFile(join(ROOT, 'scripts/amazon-availability/check.mjs'), 'utf8');
  } catch {
    /* unreadable is reported below */
  }
  const drifted = cm ? !cm.includes(ASIN_RX_SOURCE) : false;
  console.log(
    `\n  C. check.mjs ASIN_RX divergence: ${cm ? (drifted ? 'DRIFTED' : 'identical') : 'check.mjs unreadable'}`,
  );
  if (drifted || !cm) {
    console.log('     ASSERTION FAILED: two copies of one matcher have diverged, or cannot be compared (Law 41).');
    bad++;
    assertionFailures++;
  }

  // D. G1's expect() is probed directly, not only its regex (S61 R8 flag 5).
  const g1 = MATCHERS.find((x) => x.id === 'G1');
  let g1bad = 0;
  for (const p of g1.expectProbes) {
    const got = g1.expect(g1.test(p.doc), { url: p.url }) !== null;
    if (got !== p.wantProblem) g1bad++;
  }
  console.log(`  D. G1 expect() probes: ${g1.expectProbes.length - g1bad}/${g1.expectProbes.length} behaved`);
  if (g1bad) {
    console.log('     ASSERTION FAILED.');
    bad++;
    assertionFailures++;
  }

  // E. M25 MEASURES VISIBLE CHARACTERS, NOT RAW BYTES — asserted, not commented.
  //
  // The M25 fixture places a 5,000-byte script block AHEAD of the card precisely
  // so a raw-byte measure and a visible-character measure cannot agree, and
  // until S63 R8 NOTHING ASSERTED IT. The probe loop above only checks that a
  // matcher fires; M25 returns one object either way, so a raw-byte
  // reimplementation would fire exactly as the correct one does and the probe
  // would pass. A fixture built to discriminate proves nothing until something
  // reads the value it discriminates on. Every figure below is derived at
  // runtime from the fixture and the matcher (Law 178).
  const m25 = MATCHERS.find((x) => x.id === 'M25');
  const rawIdx = new RegExp(US_CARD_RE.source, 'g').exec(HTML_CARD_AFTER_PROSE).index;
  const visIdx = m25.test(HTML_CARD_AFTER_PROSE)[0].offset;
  const skipped = (HTML_CARD_AFTER_PROSE.match(/<script>([\s\S]*?)<\/script>/) ?? [, ''])[1].length;
  const visibleMeasure = visIdx <= rawIdx - skipped;
  console.log('\n  E. M25 offset measure, against a fixture carrying a script block before the card:');
  console.log(`     raw byte offset of the card:  ${rawIdx}`);
  console.log(`     M25 reported offset:          ${visIdx}`);
  console.log(
    `     script bytes to be skipped:   ${skipped}  -> ${visibleMeasure ? 'VISIBLE measure confirmed' : 'RAW-BYTE measure — the Law 66 measure has been lost'}`,
  );
  if (!visibleMeasure) {
    console.log('     ASSERTION FAILED.');
    bad++;
    assertionFailures++;
  }

  // F. THE PROBE PATH IS THE PRODUCTION PATH — S64 R1, asserted at runtime.
  //
  // Every probe above now goes through surfaceOf(), the same lookup
  // runDocument() performs. That claim is worth nothing unless it can be shown
  // to MATTER, so this asserts the difference directly: the three counting
  // matchers each carry a negative probe consisting of the string they count
  // placed inside a <script> block, and this checks that each one FIRES when the
  // fixture is handed to test() raw and is SILENT when it travels the surface.
  //
  // If someone reverts surfaceOf() out of the probe loop, this assertion fails
  // AND those three negative probes start firing — the defect announces itself
  // twice rather than quietly restoring a doubled count. A probe that cannot be
  // shown to depend on the path it claims to travel is not evidence (S49-L, and
  // the S63 R8 lesson).
  const surfaceSensitive = ['M30', 'M31', 'M32'];
  let fDiscriminated = 0;
  console.log('\n  F. PROBE PATH = PRODUCTION PATH, on the script-block negatives:');
  for (const id of surfaceSensitive) {
    const m = MATCHERS.find((x) => x.id === id);
    const scriptNeg = asProbeList(m.probeNeg).find((x) => /<script\b/i.test(x.text));
    if (!scriptNeg) {
      console.log(`     ${id}  NO SCRIPT-BLOCK NEGATIVE PROBE — assertion cannot be made`);
      bad++;
      assertionFailures++;
      continue;
    }
    const direct = m.test(scriptNeg.text, m.probeCtx).length;
    const viaSurface = m.test(surfaceOf(m, scriptNeg.text), m.probeCtx).length;
    const ok = direct > 0 && viaSurface === 0;
    if (ok) fDiscriminated++;
    else { bad++; assertionFailures++; }
    console.log(
      `     ${id}  direct=${direct}  via ${m.surface}=${viaSurface}  -> ` +
        `${ok ? 'the surface is load-bearing' : 'ASSERTION FAILED — the surface changes nothing'}`,
    );
  }
  console.log(`     ${fDiscriminated}/${surfaceSensitive.length} discriminated`);

  // G. G3'S OWN TRANSFORM IS ON THE PROBE PATH — S64 R1.
  //
  // WHY F IS NOT ENOUGH FOR G3, SAID PLAINLY: G3 declares surface `full`, and
  // SURFACES.full is the identity function. surfaceOf() therefore changes
  // nothing for G3, and citing F as proof for G3 would be citing a no-op. The
  // transform that matters for G3 is INTERNAL — g3Tokens() strips the markup
  // that sits between a negator and the stem in real served HTML.
  //
  // So this asserts the internal transform the same way F asserts the external
  // one: the production-shaped negative probe must be classified as ASSERTED
  // with the strip off and as NEGATED with it on. If someone removes the strip,
  // this fails AND that probe starts firing.
  const g3Probe = asProbeList(MATCHERS.find((x) => x.id === 'G3').probeNeg).find((x) =>
    /<a\b/i.test(x.text),
  );
  console.log('\n  G. G3 tag strip, on a production-shaped negative probe:');
  if (!g3Probe) {
    console.log('     NO HTML-SHAPED NEGATIVE PROBE — assertion cannot be made');
    bad++;
    assertionFailures++;
  } else {
    const off = g3Classify(g3Probe.text, { strip: false }).asserted.length;
    const on = g3Classify(g3Probe.text).asserted.length;
    const ok = off > 0 && on === 0;
    if (!ok) { bad++; assertionFailures++; }
    console.log(
      `     strip OFF asserted=${off}  strip ON asserted=${on}  -> ` +
        `${ok ? 'the tag strip is load-bearing' : 'ASSERTION FAILED — the strip changes nothing'}`,
    );
  }

  // H. THE M25 UNTERMINATED-TAG CORRECTION IS LOAD-BEARING — S64 R4, R8-3.
  //
  // The fixture ends its pre-card text with a real anchor opening, so the
  // uncorrected slice keeps `<a href="` in the visible text and the corrected one
  // does not. Asserting the DIFFERENCE rather than the value, because the value
  // is fixture-specific and the difference is the bug.
  const m25h = MATCHERS.find((x) => x.id === 'M25');
  const hFix = m25h.test(HTML_CARD_AFTER_PROSE)[0]?.offset ?? -1;
  const hRaw = visibleBody(
    HTML_CARD_AFTER_PROSE.slice(0, US_CARD_RE.exec(HTML_CARD_AFTER_PROSE)?.index ?? 0),
  ).length;
  US_CARD_RE.lastIndex = 0;
  const hOk = hFix >= 0 && hRaw > hFix;
  if (!hOk) {
    bad++;
    assertionFailures++;
  }
  console.log('\n  H. M25 unterminated-tag correction (R8-3):');
  console.log(
    `     uncorrected offset ${hRaw}  corrected ${hFix}  delta ${hRaw - hFix}  -> ` +
      `${hOk ? 'the correction is load-bearing' : 'ASSERTION FAILED — the correction changes nothing'}`,
  );

  // I. DETECTION IS TAG-INDEPENDENT AND VERIFICATION IS SEPARATE — S64 R7.
  //
  // Asserted rather than commented, because the whole defect was that a card
  // missing its tag disappeared from its own detector. Three things must hold
  // together on one untagged fixture: the US pattern DETECTS it, the
  // either-estate pattern DETECTS it, and M10 FAILS on it. If a future round
  // reinstates a tag-requiring pattern, all three drop at once and say so.
  const untagged = '<a href="https://www.amazon.com/dp/B00NFRTVY6">buy</a>';
  const iDetectUs = all(US_CARD_RE, untagged).length;
  const iDetectEither = all(EITHER_CARD_RE, untagged).length;
  const iVerify = MATCHERS.find((x) => x.id === 'M10').test(untagged).length;
  const iOk = iDetectUs === 1 && iDetectEither === 1 && iVerify === 1;
  if (!iOk) {
    bad++;
    assertionFailures++;
  }
  console.log('\n  I. untagged card — detection vs verification (S64 R7):');
  console.log(
    `     detected by US_CARD_RE ${iDetectUs}  by EITHER_CARD_RE ${iDetectEither}  ` +
      `M10 failures ${iVerify}  -> ${iOk ? 'detected AND failed, not vanished' : 'ASSERTION FAILED'}`,
  );

  return { bad, registered: MATCHERS.length, unusableIds, classFailures, assertionFailures };
}

// ---------------------------------------------------------------------------
// RUNNERS
// ---------------------------------------------------------------------------

const slugOf = (p) => p.split('/').pop().replace(/\.html$/, '');

function runDocument(raw, { slug = null, url = null, label = '' } = {}) {
  const views = Object.fromEntries(Object.entries(SURFACES).map(([k, f]) => [k, f(raw)]));
  const rows = [];
  let failed = 0;
  for (const m of MATCHERS.filter((x) => x.scope === 'document')) {
    const hits = m.test(views[m.surface], { slug, url });
    // A GATE KEEPS ITS `full` SURFACE AND ITS VERDICT — a banned string inside
    // the flight payload is still served and must still fail. What was wrong was
    // never the verdict, it was the COUNT printed beside it. So for every
    // full-surface matcher the rendered count is derived alongside and reported
    // as its own population, and neither is reconciled into the other (Law 62).
    const renderedHits =
      m.surface === 'full' ? m.test(views.rendered, { slug, url }).length : null;
    let problem = null;
    if (m.kind === 'expect') problem = m.expect(hits, { url });
    else if (m.kind === 'gate' && hits.length)
      problem = `${hits.length} hit(s): ${[...new Set(hits)].slice(0, 6).join(', ')}`;
    if (problem) failed++;
    rows.push({ id: m.id, kind: m.kind, surface: m.surface, name: m.name, hits, renderedHits, problem });
  }
  return { label, rows, failed, bytes: raw.length, prose: views.prose.length };
}

// THE ORPHAN MEASUREMENT — S62 R5, and it is an INVENTORY, not a gate.
//
// The S62 R5 ruling said what G7 exists to catch is "orphans: a page nothing
// links to, or a page linking nowhere". That is a property of the LINK GRAPH,
// not of one rendered document, so it lives here rather than in MATCHERS.
//
// IT IS DECLARED INVENTORY BECAUSE THE THRESHOLD HAS NOT BEEN RULED, AND
// BECAUSE THE TWO READINGS GIVE OPPOSITE ANSWERS. Measured at S62 R5 over 54
// content routes:
//
//   "nothing links to it", COUNTING the hub          0 routes
//   "nothing links to it", EXCLUDING the hub        10 routes
//   "links nowhere" (no outbound /us route link)    11 routes
//   "no /us href of any kind on the page"            0 routes
//
// The two readings that return 0 CANNOT FAIL: S54-H already gates every route
// into the hub, and the header nav always emits at least one /us href. Under
// Law 75 and Law 167 a check that can only pass is theatre. The two readings
// that CAN fail, fail on ten and eleven live routes RIGHT NOW -- so declaring
// either as a gate would have marked a fifth of the estate defective on a
// definition nobody has ruled.
//
// SO IT MEASURES AND NAMES, AND MAKES NO JUDGEMENT. Referred to the PM.
async function runLinkGraph() {
  const dir = join(ROOT, '.next/server/app/us');
  const files = [
    join(ROOT, '.next/server/app/us.html'),
    ...(await readdir(dir)).filter((f) => f.endsWith('.html')).sort().map((f) => join(dir, f)),
  ];
  const slugs = new Set(files.map(slugOf));
  const out = new Map();
  const inb = new Map();
  for (const f of files) {
    const me = slugOf(f);
    const raw = await readFile(f, 'utf8');
    // BOTH URL FORMS. S62 R6: the estate carries 8 internal links written as
    // ABSOLUTE urls (href="https://pestproindex.com/us/...") rather than as
    // site-relative paths. A matcher anchored on the relative form alone is
    // BLIND to them, and the S62 R5 run of this function reported 10 routes
    // with no inbound link and 11 with no outbound when the true figures were
    // 8 and 8 -- five route classifications wrong, every one a FALSE POSITIVE
    // that would have had a later round manufacture links the estate already
    // had. Law 82 in a new place: a matcher anchored on one surface form is
    // blind to the same fact expressed another way.
    for (const m of all(INTERNAL_LINK_RE, raw)) {
      const tgt = m[1] ?? m[2];
      if (!slugs.has(tgt) || tgt === me) continue;
      if (!out.has(me)) out.set(me, new Set());
      if (!inb.has(tgt)) inb.set(tgt, new Set());
      out.get(me).add(tgt);
      inb.get(tgt).add(me);
    }
  }
  const content = [...slugs].filter((x) => x !== 'us').sort();
  const noInboundWithHub = content.filter((r) => !(inb.get(r)?.size));
  const noInboundNoHub = content.filter(
    (r) => ![...(inb.get(r) ?? [])].some((x) => x !== 'us'),
  );
  const noOutbound = content.filter((r) => !(out.get(r)?.size));
  const rows = content.map((slug) => ({
    slug,
    inbound: [...(inb.get(slug) ?? [])].filter((x) => x !== 'us'),
    outbound: [...(out.get(slug) ?? [])],
  }));
  // Informational only: after the S62 R5 directionality ruling every link case
  // is legitimate, so this number can never indicate a defect.
  let crossCluster = 0;
  for (const r of rows) {
    for (const t of r.outbound) {
      if (clustersOf(r.slug).length && clustersOf(t).length && !shareCluster(r.slug, t)) crossCluster++;
    }
  }
  return { total: content.length, noInboundWithHub, noInboundNoHub, noOutbound, rows, crossCluster };
}

// THE ESTATE QUOTATION AUDIT — S62 R6. Runs M16 over every /us route file.
//
// IT CAN ONLY ADJUDICATE A ROUTE WHOSE FETCHED SOURCE BODIES ARE STILL ON DISK.
// The corpora live in ~/pp-s*/ and are per-round working directories, not a
// retained archive; most of the estate's were never kept. A route whose sources
// are gone produces unmatched spans that are NOT defects, and reporting them as
// such would manufacture a defect class out of a retention gap (Law 94).
//
// So this reports a PARTITION, not a verdict: routes fully matched, routes with
// no corpus at all, and routes in between. Only the first group is adjudicated.
async function runQuotationAudit() {
  const home = process.env.HOME ?? '';
  const dirs = [];
  try {
    for (const d of await readdir(home)) if (/^pp-s\d+r/.test(d)) dirs.push(join(home, d));
  } catch { /* no corpora reachable */ }
  const texts = [];
  for (const d of dirs) {
    let entries = [];
    try { entries = await readdir(d); } catch { continue; }
    for (const f of entries) {
      if (!f.endsWith('.txt')) continue;
      try { texts.push(await readFile(join(d, f), 'utf8')); } catch { /* skip */ }
    }
  }
  // Earlier sessions kept their fetched bodies in a single pack-and-fetch file
  // in $HOME rather than in a per-round directory. Those are corpora too, and
  // omitting them moved five routes from PARTIAL to NOT ADJUDICABLE on the
  // first run of this audit -- a false negative in the corpus loader, not in
  // the estate (Law 151).
  try {
    for (const f of await readdir(home)) {
      if (/^pestpro-.*fetch.*\.md$/.test(f)) {
        try { texts.push(await readFile(join(home, f), 'utf8')); } catch { /* skip */ }
      }
    }
  } catch { /* unreachable */ }
  const corpus = texts.join('\n\n');
  const M16 = MATCHERS.find((m) => m.id === 'M16');
  const dir = join(ROOT, 'app/us');
  const slugs = (await readdir(dir, { withFileTypes: true }))
    .filter((e) => e.isDirectory() && e.name !== 'components')
    .map((e) => e.name)
    .sort();
  const rows = [];
  for (const slug of slugs) {
    let text;
    try { text = await readFile(join(dir, slug, 'page.tsx'), 'utf8'); } catch { continue; }
    const spans = quoteSpans(text);
    const bad = M16.test(text, { corpus });
    rows.push({ slug, total: spans.length, unmatched: bad.length, bad });
  }
  return { corpusFiles: texts.length, corpusChars: corpus.length, rows };
}

async function runParity() {
  const man = JSON.parse(await readFile(join(ROOT, '.next/app-path-routes-manifest.json'), 'utf8'));
  const routes = new Set(
    Object.entries(man)
      .filter(([k, v]) => k.endsWith('/page') && v.startsWith('/us/'))
      .map(([, v]) => v),
  );
  const hub = await readFile(join(ROOT, '.next/server/app/us.html'), 'utf8');
  const M8 = MATCHERS.find((m) => m.id === 'M8');
  const M9 = MATCHERS.find((m) => m.id === 'M9');
  const hasPart = new Set(M8.test(hub));
  const anchors = new Set(M9.test(hub));
  const d = (a, b) => [...a].filter((x) => !b.has(x)).sort();
  return {
    routes: routes.size,
    anchors: anchors.size,
    hasPart: hasPart.size,
    unlinkedAnchors: d(routes, anchors),
    unlinkedHasPart: d(routes, hasPart),
    orphanAnchors: d(anchors, routes),
    orphanHasPart: d(hasPart, routes),
  };
}

async function runQuotationReport() {
  const a = await runQuotationAudit();
  const withQ = a.rows.filter((r) => r.total);
  const full = withQ.filter((r) => !r.unmatched);
  const zero = withQ.filter((r) => r.unmatched === r.total);
  const part = withQ.filter((r) => r.unmatched && r.unmatched < r.total);
  const noQ = a.rows.filter((r) => !r.total);
  const spans = withQ.reduce((n, r) => n + r.total, 0);
  const bad = withQ.reduce((n, r) => n + r.unmatched, 0);
  console.log(`\nESTATE QUOTATION AUDIT (M16) — ${a.rows.length} route files`);
  console.log(`  corpora reachable        ${a.corpusFiles} files, ${a.corpusChars.toLocaleString()} chars`);
  console.log(`  quotation spans          ${spans}`);
  console.log(`  spans matching a source  ${spans - bad}`);
  console.log(`  spans matching nothing   ${bad}   <-- NOT all defects; see partition`);
  console.log(`\n  ADJUDICATED CLEAN (every span matched): ${full.length}`);
  for (const r of full) console.log(`     ${r.slug.padEnd(34)}${r.total}/${r.total}`);
  console.log(`\n  NOT ADJUDICABLE — no span matched, corpus absent: ${zero.length}`);
  console.log(`     ${zero.map((r) => r.slug).join(', ') || 'none'}`);
  console.log(`\n  PARTIAL — some corpora present, some absent: ${part.length}`);
  for (const r of part) console.log(`     ${r.slug.padEnd(34)}${r.total - r.unmatched}/${r.total}`);
  console.log(`\n  NO QUOTATIONS AT ALL: ${noQ.length}`);
  console.log(`     ${noQ.map((r) => r.slug).join(', ') || 'none'}`);
  return 0;
}

// THE MACHINERY RE-MEASUREMENT — S63 R3.
//
// Runs the seven matchers codified this round against the real estate, so that
// every figure S63 R1 Task 0 produced by ad-hoc shell is reproducible from the
// registry. IT READS FILES THROUGH fs THROUGHOUT AND NEVER THROUGH A SHELL:
// the UK routes live under `.next/server/app/(uk)/` and passing that path
// unquoted to a shell word was the mechanism of the false zero.
async function runMachinery() {
  const M = (id) => MATCHERS.find((m) => m.id === id);

  // --- M17, source-literal route derivation --------------------------------
  const usDir = join(ROOT, 'app/us');
  const dirents = (await readdir(usDir, { withFileTypes: true })).filter((e) => e.isDirectory());
  const entries = [];
  for (const e of dirents) {
    let hasPageTsx = false;
    try {
      await readFile(join(usDir, e.name, 'page.tsx'), 'utf8');
      hasPageTsx = true;
    } catch { hasPageTsx = false; }
    entries.push({ name: e.name, hasPageTsx });
  }
  const base2 = M('M17').test(entries);

  // --- base 1, from the manifest (the S54-H authoritative matcher) ----------
  const man = JSON.parse(await readFile(join(ROOT, '.next/app-path-routes-manifest.json'), 'utf8'));
  const base1 = Object.entries(man)
    .filter(([k, v]) => k.endsWith('/page') && v.startsWith('/us/'))
    .map(([, v]) => v.replace('/us/', ''))
    .sort();

  // --- M22, compare the two bases by MEMBERSHIP ----------------------------
  const baseDiff = M('M22').test({ a: base1, b: base2 });

  // --- collect every rendered html, split by estate side -------------------
  const walk = async (dir) => {
    let out = [];
    let ents = [];
    try { ents = await readdir(dir, { withFileTypes: true }); } catch { return out; }
    for (const e of ents) {
      const full = join(dir, e.name);
      if (e.isDirectory()) out = out.concat(await walk(full));
      else if (e.name.endsWith('.html')) out.push(full);
    }
    return out;
  };
  const appDir = join(ROOT, '.next/server/app');
  const html = await walk(appDir);
  const usPrefix = join(appDir, 'us');
  const usHub = join(appDir, 'us.html');
  const isUs = (f) => f === usHub || f.startsWith(usPrefix + '/');

  // --- M19 cross-contamination, and the three counting matchers -------------
  //
  // S64 R1: the card and disclosure counts were THREE INLINE EXPRESSIONS HERE,
  // duplicating three more inside runEstate(), all six reading the raw file. They
  // are now M30/M31/M32, applied through surfaceOf() exactly as runDocument()
  // applies them, so this runner and the estate runner cannot disagree and
  // neither can drift from the probed definition.
  //
  // M19 KEEPS THE RAW FILE DELIBERATELY. It is a gate asking whether the other
  // marketplace's host or tag is SERVED AT ALL, and a tag restated in the flight
  // payload is served. Narrowing a gate to the rendered surface would weaken it;
  // only counts move.
  const M19 = M('M19');
  const M30 = M('M30'), M31 = M('M31'), M32 = M('M32');
  const contamination = [];
  let usCardLinks = 0, usDisclosures = 0, ukCardLinks = 0;
  const usAsins = new Set();
  const ukAsins = new Set();
  for (const f of html) {
    const raw = await readFile(f, 'utf8');
    const side = isUs(f) ? 'us' : 'uk';
    for (const hit of M19.test(raw, { side })) contamination.push(`${f.replace(ROOT + '/', '')}: ${hit}`);
    if (side === 'us') {
      const cards = M30.test(surfaceOf(M30, raw));
      usCardLinks += cards.length;
      for (const a of cards) usAsins.add(a);
      usDisclosures += M31.test(surfaceOf(M31, raw)).length;
    } else {
      const uk = M32.test(surfaceOf(M32, raw));
      ukCardLinks += uk.length;
      for (const a of uk) ukAsins.add(a);
    }
  }

  // --- M18, ASIN declarations across app/us source -------------------------
  const M18 = M('M18');
  const asins = [];
  for (const e of entries.filter((x) => x.hasPageTsx)) {
    asins.push(...M18.test(await readFile(join(usDir, e.name, 'page.tsx'), 'utf8')));
  }
  for (const f of (await readdir(join(usDir, 'components'))).filter((x) => /\.tsx?$/.test(x))) {
    asins.push(...M18.test(await readFile(join(usDir, 'components', f), 'utf8')));
  }

  // --- M33 ACROSS BOTH ESTATES — S64 R3 -----------------------------------
  //
  // runEstate() walks /us only, so until this round M33 had no runner that could
  // reach a UK document at all. Its UK limb would have been a matcher nothing
  // ever fired on the estate — codified and untested, which is the Law 167/178
  // failure in a new place. This runner walks all 240 built documents.
  const M33 = M('M33');
  const disclosure = [];
  for (const f of html) {
    const raw = await readFile(f, 'utf8');
    for (const hit of M33.test(surfaceOf(M33, raw))) {
      disclosure.push(`${f.replace(ROOT + '/', '')}: ${hit}`);
    }
  }

  // --- M21, genuine quotation delimiters — GIVEN A RUNNER AT S64 R4 --------
  //
  // Referral R8-2: M21 was registered at S61 R9 and NO RUNNER EVER CALLED IT.
  // A matcher nothing fires on real content is codified but untested, which is
  // Law 167/178 in a new place — and it is exactly how the M8b false zero
  // survived. It now runs over every /us route source.
  //
  // WHAT IT MEASURES, AND WHY IT IS NOT A DUPLICATE OF quoteSpans(). quoteSpans
  // pairs each &ldquo; with the LAST &rdquo; before the next &ldquo;, because a
  // source's own inches mark inside a quotation would otherwise split the span.
  // M21 answers a narrower question — FP-1 — which is that the ASCII straight
  // double quote is a JS STRING DELIMITER in a .tsx file and is never a quotation
  // mark. It accepts the entities and the curly characters and nothing else.
  const M21 = M('M21');
  let quoteSpansM21 = 0;
  const m21Routes = [];
  for (const e of entries.filter((x) => x.hasPageTsx)) {
    const n = M21.test(await readFile(join(usDir, e.name, 'page.tsx'), 'utf8')).length;
    quoteSpansM21 += n;
    if (n) m21Routes.push(e.name);
  }

  // --- M20, law enumeration ------------------------------------------------
  const laws = M('M20').test(await readFile(join(ROOT, 'CLAUDE.md'), 'utf8'));

  return {
    base1: base1.length, base2: base2.length, baseDiff,
    asinOccurrences: asins.length, asinDistinct: new Set(asins).size,
    usCardLinks, usDisclosures, ukCardLinks,
    usAsinsDistinct: usAsins.size, ukAsinsDistinct: ukAsins.size,
    contamination, disclosure, laws,
    quoteSpansM21, m21Routes: m21Routes.length,
    htmlTotal: html.length, htmlUs: html.filter(isUs).length,
  };
}

// THE G3 FALSE-POSITIVE SWEEP — S64 R1, and it is required, not optional.
//
// Law 170's corollary: a class-based matcher is not automatically a correct one.
// The mirror matcher built at S62 R2 passed its own calibration probes and then
// returned 141 hits of which ALL 141 were false positives; only the sweep against
// real content exposed it. A negation-aware G3 has the mirror risk — it can now
// SUPPRESS a real claim — so the exclusions must be read against the whole estate,
// BOTH SIDES, not only the /us routes runEstate() walks.
//
// It prints asserted hits and every exclusion with its route, so a suppression
// that should not have happened is visible rather than absorbed into a zero.
async function runG3Sweep() {
  const walk = async (dir) => {
    let out = [];
    let ents = [];
    try { ents = await readdir(dir, { withFileTypes: true }); } catch { return out; }
    for (const e of ents) {
      const full = join(dir, e.name);
      if (e.isDirectory()) out = out.concat(await walk(full));
      else if (e.name.endsWith('.html')) out.push(full);
    }
    return out;
  };
  const appDir = join(ROOT, '.next/server/app');
  const files = (await walk(appDir)).sort();
  const usPrefix = join(appDir, 'us');
  const isUs = (f) => f === join(appDir, 'us.html') || f.startsWith(usPrefix + '/');
  const rows = [];
  let asserted = 0, excluded = 0;
  // THROUGH THE REGISTRY ENTRY AND ITS DECLARED SURFACE, not through g3Classify
  // directly. G3's surface is `full` and SURFACES.full is the identity, so this
  // changes no number today — it is written this way so the sweep cannot drift
  // from the production call if G3's surface ever changes (Law 166).
  const G3 = MATCHERS.find((m) => m.id === 'G3');
  for (const f of files) {
    const raw = await readFile(f, 'utf8');
    const view = surfaceOf(G3, raw);
    const c = g3Classify(view);
    // The asserted limb is taken from the registry entry itself, and the two are
    // asserted equal rather than assumed: a divergence means the sweep and the
    // gate have stopped answering the same question.
    const viaGate = G3.test(view).length;
    if (viaGate !== c.asserted.length) {
      throw new Error(`G3 sweep diverges from the gate on ${f}: ${viaGate} vs ${c.asserted.length}`);
    }
    if (!c.asserted.length && !c.excluded.length) continue;
    asserted += c.asserted.length;
    excluded += c.excluded.length;
    rows.push({
      route: f.replace(appDir + '/', '').replace(/\.html$/, ''),
      side: isUs(f) ? 'us' : 'uk',
      asserted: c.asserted,
      excluded: c.excluded,
    });
  }
  console.log(`\nG3 SWEEP — both estates, ${files.length} built documents, SERVED surface\n`);
  console.log(`  ${'ROUTE'.padEnd(46)}${'SIDE'.padEnd(6)}${'ASSERTED'.padEnd(10)}EXCLUDED`);
  for (const r of rows) {
    console.log(
      `  ${r.route.slice(0, 45).padEnd(46)}${r.side.padEnd(6)}${String(r.asserted.length).padEnd(10)}` +
        `${r.excluded.length}`,
    );
    if (r.asserted.length) console.log(`      ASSERTED: ${[...new Set(r.asserted)].join(', ')}`);
    if (r.excluded.length) {
      const by = new Map();
      for (const e of r.excluded) by.set(`${e.why}:${e.tok}`, (by.get(`${e.why}:${e.tok}`) || 0) + 1);
      console.log(`      excluded: ${[...by].map(([k, n]) => `${k} x${n}`).join('; ')}`);
    }
  }
  console.log(`\n  TOTAL asserted ${asserted}, excluded ${excluded}, over ${rows.length} documents carrying a stem`);
  console.log(`  EVERY EXCLUSION IS PRINTED ABOVE. A zero here is only readable beside them (Law 138).`);
  return 0;
}

// THE SNIPPET BASELINE VERIFIER — S64 R8.
//
// scripts/snippet-baseline.json records every document's rendered <title>,
// meta description, og:title and og:description with a fingerprint, dated and
// stamped with the commit and BUILD_ID it was taken from.
//
// A RECORD OF THE PAST IS AN ASSERTION UNTIL IT CAN BE REPRODUCED. This
// recomputes every fingerprint from the CURRENT build and reports drift, so a
// later round can check out the recorded commit, rebuild, and prove the record
// is what that commit actually served. That is what makes the baseline honest
// rather than merely written down (Law 178 in the record layer).
//
// EXPECTED DRIFT IS NOT A FAULT: run against a LATER commit it will report every
// route the rewrite round changed, which is the experiment's own result. Run
// against the RECORDED commit it must report zero, and a non-zero there means the
// record is corrupt.
function snippetOf(raw) {
  const t = /<title>([\s\S]*?)<\/title>/i.exec(raw);
  const meta = (attr, val) => {
    const a = new RegExp(`<meta[^>]*\\b${attr}="${val}"[^>]*content="([^"]*)"`, 'i').exec(raw);
    const b = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*\\b${attr}="${val}"`, 'i').exec(raw);
    const m = a || b;
    return m ? decode(m[1]) : null;
  };
  const title = t ? decode(t[1].replace(/\s+/g, ' ').trim()) : null;
  const description = meta('name', 'description');
  const ogTitle = meta('property', 'og:title');
  const ogDescription = meta('property', 'og:description');
  const joined = [title ?? '', description ?? '', ogTitle ?? '', ogDescription ?? ''].join(' ');
  return {
    title,
    description,
    ogTitle,
    ogDescription,
    fingerprint: createHash('sha256').update(joined).digest('hex').slice(0, 16),
  };
}

async function runSnippetBaseline() {
  const walk = async (dir) => {
    let out = [];
    let ents = [];
    try { ents = await readdir(dir, { withFileTypes: true }); } catch { return out; }
    for (const e of ents) {
      const full = join(dir, e.name);
      if (e.isDirectory()) out = out.concat(await walk(full));
      else if (e.name.endsWith('.html')) out.push(full);
    }
    return out;
  };
  const appDir = join(ROOT, '.next/server/app');
  const record = JSON.parse(await readFile(join(ROOT, 'scripts/snippet-baseline.json'), 'utf8'));
  const files = (await walk(appDir)).sort();
  const drift = [];
  const missing = [];
  const added = [];
  const seen = new Set();
  for (const f of files) {
    const r = '/' + f.replace(appDir + '/', '').replace(/\.html$/, '');
    seen.add(r);
    const rec = record.routes[r];
    if (!rec) { added.push(r); continue; }
    const now = snippetOf(await readFile(f, 'utf8'));
    if (now.fingerprint !== rec.fingerprint) drift.push({ route: r, was: rec, now });
  }
  for (const r of Object.keys(record.routes)) if (!seen.has(r)) missing.push(r);
  return { record, total: files.length, drift, missing, added };
}

// THE CARD-ORDERING FINGERPRINT — S64 R7, and it is ONE definition.
//
// It is the sequence, in document order, of every <h2> heading text with a CARD
// marker at each Amazon product link. That is "the ordering": which sections a
// reader passes before, between and after the cards.
//
// WHY NOT THE OFFSET. A percentage moves whenever ANY prose on the page is
// edited, so a fingerprint built on it would fail on every innocent typo fix and
// train its readers to ignore it. The heading/card sequence moves only when a
// card moves relative to a section, or a section is added, removed or renamed —
// which are exactly the changes that alter what a reader meets before a product.
//
// A HEADING RENAME COUNTS, AND THAT IS DELIBERATE. Renaming a section changes
// what precedes the card, so the arrangement a human ruled on is no longer the
// arrangement being served. M28 asks for re-adjudication; it does not accuse.
//
// KNOWN CONSEQUENCE, STATED RATHER THAN DISCOVERED LATER: the layout's own h2s
// are part of the sequence, so a change to UsPageLayout or GuideLayout moves
// EVERY fingerprint on that estate at once and calls for a re-seed. That is
// honest — the arrangement really did change on every route — but it is a
// one-round job, not a per-route defect.
function orderingFingerprint(rendered) {
  const seq = [];
  const re = /<h2[^>]*>([\s\S]*?)<\/h2>|https:\/\/www\.amazon\.(?:com|co\.uk)\/dp\/[A-Z0-9]{10}/gi;
  for (const m of rendered.matchAll(re)) {
    if (m[1] === undefined) seq.push('CARD');
    else seq.push('H2:' + decode(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim());
  }
  return { seq, hash: createHash('sha256').update(seq.join('\u0000')).digest('hex').slice(0, 12) };
}

const ADJUDICATIONS = join(ROOT, 'scripts/adjudications.json');

// THE ADJUDICATION RUNNER — S64 R7, and it is what closes referral R8-1.
//
// It builds one row per carding document and feeds M28. It also invokes M29 over
// the same headings, which is how M29 finally reaches real content (R8-2): M29
// reports CANDIDATE precedence classes, never findings, and they are printed as
// CONTEXT for whoever re-adjudicates — never as a verdict.
async function runAdjudication() {
  const walk = async (dir) => {
    let out = [];
    let ents = [];
    try { ents = await readdir(dir, { withFileTypes: true }); } catch { return out; }
    for (const e of ents) {
      const full = join(dir, e.name);
      if (e.isDirectory()) out = out.concat(await walk(full));
      else if (e.name.endsWith('.html')) out.push(full);
    }
    return out;
  };
  const appDir = join(ROOT, '.next/server/app');
  const files = (await walk(appDir)).sort();
  let record = { routes: {} };
  try { record = JSON.parse(await readFile(ADJUDICATIONS, 'utf8')); } catch { /* unseeded */ }
  const M28 = MATCHERS.find((m) => m.id === 'M28');
  const M29 = MATCHERS.find((m) => m.id === 'M29');
  const rows = [];
  for (const f of files) {
    const raw = await readFile(f, 'utf8');
    const rendered = SURFACES.rendered(raw);
    if (!all(EITHER_CARD_RE, rendered).length) continue;
    const slug = f.replace(appDir + '/', '').replace(/\.html$/, '');
    const { seq, hash } = orderingFingerprint(rendered);
    // M29 over this route's own headings — candidates, never findings.
    const cand = new Set();
    for (const h of seq) if (h.startsWith('H2:')) for (const c of M29.test(h.slice(3))) cand.add(c);
    const row = { slug, fingerprint: hash, adjudication: record.routes[slug] ?? null };
    rows.push({ ...row, seqLen: seq.length, candidates: [...cand].sort(), problems: M28.test(row) });
  }
  return { record, rows };
}

// FIRST-CARD PLACEMENT ACROSS BOTH ESTATES — S64 R5.
//
// M25 measures one document. This walks every built document, applies M25 through
// its declared surface, and partitions by estate and by route family, so the
// placement threshold can be DERIVED from a named population rather than carried
// as a numeral (Law 53).
//
// IT IS AN INVENTORY AND IT PRINTS NO VERDICT — S64 R6, PM ruling.
//
// IT USED TO COMPUTE A "PLACEMENT THRESHOLD" AS THE MAXIMUM OF THE UK /best/*
// POPULATION AND LIST THE DOCUMENTS "OVER" IT. That check could not fail on the
// population it was taken from, and it was WORSE THAN MERELY UNFALSIFIABLE.
//
// PROVEN BY EXERCISING IT ON A REAL DOCUMENT (S64 R6), not argued: suppressing
// the first four cards on /best/wasp-nest-foam pushed its first card from ~21%
// to 47% — a genuinely worse page. The threshold FOLLOWED IT, 28% -> 47%. The
// degraded page was still not "over", because it WAS the maximum. And the list
// of documents over the threshold FELL FROM 25 TO 20: degrading one page
// silently exonerated five others —
//   guides/moving-house-pest-checklist   guides/natural-wasp-deterrents
//   guides/spring-pest-prevention        guides/student-house-pest-guide
//   guides/wasp-season-preparation
// The document was then reverted BYTE-IDENTICAL and the figures returned to 25.
//
// A CHECK THAT BECOMES MORE PERMISSIVE AS THE ESTATE GETS WORSE IS NOT A GATE.
// It is an anti-gate: it launders a regression into a pass.
//
// WHY IT WAS NOT RE-FOUNDED ON A DIFFERENT NUMBER. Every structural proxy for
// "where a card belongs" was measured at S64 R6 and each collapses the same way,
// because the LAYOUT wraps the content and fixes the card's position relative to
// every landmark a page does not own:
//   "card must follow the page's <h1>"  — UsPageLayout and GuideLayout both emit
//      the h1 before {children}. 0 of 60 US pages and 1 of 44 UK guides declare
//      their own h1. UNFAILABLE.
//   "card must follow some <h2>"        — UsPageLayout emits TWO h2s before
//      {children}, the Contents and Related Pages headings. UNFAILABLE on all 61
//      US documents, though failable on UK guides. HALF-DEAD, which is worse
//      than dead because it reads as live.
// And no ratified law in CLAUDE.md says a card can be TOO LATE. Law 180 governs
// too EARLY. A percentage-through-a-document is a summary statistic, not a rule
// about where a card belongs, and choosing a different constant would repeat the
// defect rather than fix it.
//
// THE GENUINE RULE ALREADY EXISTS AND IS ALREADY CODIFIED: Law 180, as M28,
// comparing the first-card offset against the offset of adjudicated
// precedence-bearing content. It has a real failing state in both directions.
// What it lacks is a runner, which is referral R8-1 and is the PM's to rule on.
//
// SO THIS PRINTS A DISTRIBUTION AND MAKES NO JUDGEMENT (Law 167).
async function runPlacement() {
  const walk = async (dir) => {
    let out = [];
    let ents = [];
    try { ents = await readdir(dir, { withFileTypes: true }); } catch { return out; }
    for (const e of ents) {
      const full = join(dir, e.name);
      if (e.isDirectory()) out = out.concat(await walk(full));
      else if (e.name.endsWith('.html')) out.push(full);
    }
    return out;
  };
  const appDir = join(ROOT, '.next/server/app');
  const files = (await walk(appDir)).sort();
  const usPrefix = join(appDir, 'us');
  const isUs = (f) => f === join(appDir, 'us.html') || f.startsWith(usPrefix + '/');
  const M25 = MATCHERS.find((m) => m.id === 'M25');
  const M27 = MATCHERS.find((m) => m.id === 'M27');
  const rows = [];
  for (const f of files) {
    const raw = await readFile(f, 'utf8');
    const hit = M25.test(surfaceOf(M25, raw))[0];
    if (!hit) continue;
    const route = f.replace(appDir + '/', '').replace(/\.html$/, '');
    rows.push({
      route,
      side: isUs(f) ? 'us' : 'uk',
      family: isUs(f) ? 'us' : route.split('/')[0],
      offset: hit.offset,
      pct: hit.pct,
      cta: M27.test(surfaceOf(M27, raw)).length,
    });
  }
  return rows;
}

async function runEstate() {
  const dir = join(ROOT, '.next/server/app/us');
  const files = [
    join(ROOT, '.next/server/app/us.html'),
    ...(await readdir(dir))
      .filter((f) => f.endsWith('.html'))
      .sort()
      .map((f) => join(dir, f)),
  ];
  console.log(`\nESTATE RUN — ${files.length} rendered routes\n`);
  const perMatcher = {};
  const perMatcherRendered = {};
  const failing = {};
  const nonAscii = new Map();
  const usAsins = [];
  const g3Excluded = new Map();
  const g3ExcludedRoutes = new Map();
  // S64 R1: the card and disclosure totals are NO LONGER COMPUTED HERE. They were
  // inline expressions over the raw file, duplicated verbatim in runMachinery(),
  // and both were doubled by the flight payload. They now come from M30 and M31,
  // which declare the `rendered` surface and are probed on every invocation.
  for (const f of files) {
    const raw = await readFile(f, 'utf8');
    const slug = slugOf(f);
    const r = runDocument(raw, { slug, label: slug });
    for (const row of r.rows) {
      perMatcher[row.id] = (perMatcher[row.id] || 0) + row.hits.length;
      if (row.renderedHits !== null && row.renderedHits !== undefined) {
        perMatcherRendered[row.id] = (perMatcherRendered[row.id] || 0) + row.renderedHits;
      }
      if (row.problem) (failing[row.id] ||= []).push(slug);
      if (row.id === 'M13') for (const c of row.hits) nonAscii.set(c, (nonAscii.get(c) || 0) + 1);
      if (row.id === 'M30') usAsins.push(...row.hits);
    }
    // LAW 138: A GATE THAT PASSES BY SUBTRACTING AN EXCEPTION MUST NAME THE
    // EXCEPTION. G3 now excludes three classes, so its zero on seven routes is
    // only readable beside what it stopped counting. Tallied here, printed below,
    // never silently dropped.
    for (const e of g3Classify(raw).excluded) {
      const k = `${e.why}:${e.tok}`;
      g3Excluded.set(k, (g3Excluded.get(k) || 0) + 1);
      if (!g3ExcludedRoutes.has(k)) g3ExcludedRoutes.set(k, new Set());
      g3ExcludedRoutes.get(k).add(slug);
    }
  }
  const totalCards = perMatcher.M30 ?? 0;
  const disclosures = perMatcher.M31 ?? 0;
  // TWO COUNTS PER FULL-SURFACE MATCHER, BOTH CORRECT, NEITHER RECONCILED.
  // SERVED is the whole file including the RSC flight payload — the population a
  // gate rules on. RENDERED is the same matcher with <script> stripped — the
  // population a reader meets. Where they differ, the difference IS the flight
  // payload restating the page, and printing only one of them is what let a
  // doubled figure be reported as a measurement for several rounds (Law 62).
  // EVERY COUNT NAMES ITS SURFACE IN THE ROW THAT PRINTS IT (Law 62). HITS is the
  // matcher's own declared surface; ALSO-REND is the SAME matcher re-run with
  // <script> stripped, and is printed only for the full-surface matchers, where
  // it is the only place the flight payload's restatement becomes visible.
  // ---- G3 ON THE UK SURFACE — S67 R6 ------------------------------------------
  //
  // THE HOLE THIS CLOSES. runEstate() walks /us only, so G3's PASS/FAIL verdict was
  // a verdict about /us and nothing else. At S67 R1 eight asserted trust claims sat
  // live on /best/mouse-poison while this run printed "G3 PASS 0" — a clean gate
  // over a population that did not include them. The `--g3` sweep already walked
  // both estates, but a sweep nobody gates on is an inventory (Law 167).
  //
  // ONLY G3 IS EXTENDED, DELIBERATELY. Walking every matcher over the UK surface
  // would move M30, M31, M13, M25 and the rest onto a different population in the
  // same change, and every one of those figures is reported and compared round to
  // round (Law 62). G3's ban — no verification or trust claim in this site's own
  // voice — is estate-wide by its own terms, so it is the one that was under-scoped.
  //
  // The UK failures join G3's failing list, so the gate fails on them exactly as it
  // does on a /us route. The two counts are kept apart in the print because they
  // are two populations and reconciling them into one number is what Law 62 forbids.
  const g3UkFailing = [];
  let g3UkAsserted = 0;
  {
    const G3 = MATCHERS.find((m) => m.id === 'G3');
    const walkAll = async (dir) => {
      let out = [];
      let ents = [];
      try { ents = await readdir(dir, { withFileTypes: true }); } catch { return out; }
      for (const e of ents) {
        const full = join(dir, e.name);
        if (e.isDirectory()) out = out.concat(await walkAll(full));
        else if (e.name.endsWith('.html')) out.push(full);
      }
      return out;
    };
    const appDir = join(ROOT, '.next/server/app');
    const usPrefix = join(appDir, 'us');
    const ukFiles = (await walkAll(appDir))
      .filter((f) => f !== join(appDir, 'us.html') && !f.startsWith(usPrefix + '/'))
      .sort();
    for (const f of ukFiles) {
      const raw = await readFile(f, 'utf8');
      const hits = G3.test(surfaceOf(G3, raw));
      if (!hits.length) continue;
      g3UkAsserted += hits.length;
      const slug = f.replace(appDir + '/', '').replace(/\.html$/, '');
      g3UkFailing.push({ slug, n: hits.length, hits: [...new Set(hits)] });
    }
    // A ZERO FROM A WALK THAT FOUND NO FILES IS VACUOUS (Law 109). Assert the
    // population is non-empty before any conclusion rests on its count.
    if (!ukFiles.length) throw new Error('G3 UK pass walked zero documents — the zero would be vacuous');
    if (g3UkFailing.length) (failing.G3 ||= []).push(...g3UkFailing.map((r) => r.slug));
    console.log(`\n  G3 ON THE UK SURFACE — ${ukFiles.length} documents (served bytes, Law 182)`);
    console.log(`    asserted hits: ${g3UkAsserted} on ${g3UkFailing.length} document(s)`);
    if (!g3UkFailing.length) console.log('    none');
    for (const r of g3UkFailing) console.log(`    ${r.slug.padEnd(46)}${String(r.n).padStart(3)}  ${r.hits.join(', ')}`);
  }

  console.log(
    `  ${'ID'.padEnd(5)}${'KIND'.padEnd(11)}${'SURFACE'.padEnd(11)}${'HITS'.padEnd(8)}` +
      `${'ALSO-REND'.padEnd(11)}${'FAILING'.padEnd(10)}NAME`,
  );
  for (const m of MATCHERS.filter((x) => x.scope === 'document')) {
    const fr = failing[m.id] || [];
    const hits = perMatcher[m.id] ?? 0;
    const rend = m.surface === 'full' ? String(perMatcherRendered[m.id] ?? 0) : '—';
    console.log(
      `  ${m.id.padEnd(5)}${m.kind.padEnd(11)}${m.surface.padEnd(11)}${String(hits).padEnd(8)}` +
        `${rend.padEnd(11)}${String(m.kind === 'inventory' ? 'n/a' : fr.length).padEnd(10)}${m.name}`,
    );
    if (fr.length) console.log(`        ${fr.join(', ')}`);
  }
  console.log(
    `\n  INVENTORY (rendered surface, one count per rendered occurrence):` +
      `\n    M30 US card links        ${totalCards} occurrences, ${new Set(usAsins).size} distinct ASINs` +
      `\n    M31 current disclosures  ${disclosures}` +
      `\n    M13 non-ASCII codepoints ${nonAscii.size} distinct (served surface; M13 is a gate-side scan)`,
  );
  console.log(
    `\n  G3 EXCLUSIONS — named, not subtracted in silence (Law 138). Served surface.`,
  );
  if (!g3Excluded.size) console.log('    none');
  for (const [k, n] of [...g3Excluded].sort()) {
    console.log(`    ${k.padEnd(26)}${String(n).padStart(4)}  on ${[...g3ExcludedRoutes.get(k)].sort().join(', ')}`);
  }
  const p = await runParity();
  console.log(`\n  S54-H PARITY — routes ${p.routes} | hub anchors ${p.anchors} | hasPart ${p.hasPart}`);
  console.log(`    UNLINKED (not in anchors):       ${p.unlinkedAnchors.length ? p.unlinkedAnchors.join(', ') : 'none'}`);
  console.log(`    UNLINKED (not in hasPart):       ${p.unlinkedHasPart.length ? p.unlinkedHasPart.join(', ') : 'none'}`);
  console.log(`    ORPHAN   (anchor, not a route):  ${p.orphanAnchors.length ? p.orphanAnchors.join(', ') : 'none'}`);
  console.log(`    ORPHAN   (hasPart, not a route): ${p.orphanHasPart.length ? p.orphanHasPart.join(', ') : 'none'}`);
  const lg = await runLinkGraph();
  const G7 = MATCHERS.find((m) => m.id === 'G7');
  const orphanHits = lg.rows.flatMap((r) => G7.test(r));
  console.log(`\n  G7 — ORPHAN GATE (armed S62 R6) over ${lg.total} content routes`);
  console.log(`    no inbound, EXCLUDING the hub  : ${lg.noInboundNoHub.length}${lg.noInboundNoHub.length ? ' — ' + lg.noInboundNoHub.join(', ') : ''}`);
  console.log(`    no outbound /us route link     : ${lg.noOutbound.length}${lg.noOutbound.length ? ' — ' + lg.noOutbound.join(', ') : ''}`);
  console.log(`    G7 ${orphanHits.length ? `FAIL — ${orphanHits.length} finding(s)` : 'PASS'}`);
  // RETIRED AT S62 R6, and named rather than silently dropped: "nothing links to
  // it" counting the hub, and "no /us href of any kind". Both are structurally
  // zero -- S54-H gates every route into the hub and the header nav always emits
  // a /us href -- so neither can fail (Law 75, Law 167).
  console.log(`    retired readings (structurally unfailable): hub-inclusive inbound ${lg.noInboundWithHub.length}, any-href 0`);
  // The old cross-cluster count, kept as information only. Every link case is
  // legitimate after the S62 R5 directionality ruling, so this can never fail
  // and is never reported as a gate.
  console.log(`    cross-cluster links (informational, cannot fail): ${lg.crossCluster}`);
  const parityOk =
    !p.unlinkedAnchors.length && !p.unlinkedHasPart.length && !p.orphanAnchors.length && !p.orphanHasPart.length;
  const gateFails = Object.entries(failing).filter(
    ([id]) => MATCHERS.find((m) => m.id === id).kind !== 'inventory',
  );
  if (orphanHits.length) gateFails.push(['G7', lg.noInboundNoHub.concat(lg.noOutbound)]);
  console.log(
    `\n  ${gateFails.length ? `${gateFails.length} MATCHER(S) FAILING` : 'ALL DOCUMENT MATCHERS CLEAN'}; parity ${parityOk ? 'PASS' : 'FAIL'}`,
  );
  return gateFails.length || !parityOk ? 1 : 0;
}

// ---------------------------------------------------------------------------

async function main() {
  const arg = process.argv[2];
  const st = await selfTest();
  const bad = st.bad;
  // LAW 178: every figure on this line is DERIVED FROM THE REGISTRY AT RUNTIME.
  //
  // The old line ended "0 uncodified" as a STRING LITERAL. Nothing computed it,
  // so it printed zero however many matchers were being retyped in prose that
  // round -- Law 166's exact failure mode announcing its own absence as a pass.
  // IT IS GONE RATHER THAN RECOMPUTED, because nothing inside this file can
  // measure what lives outside it, and a number that cannot be measured must
  // not be printed at all. What IS derivable is printed instead: how many
  // matchers are registered, how many are usable, and the kind breakdown --
  // and `unusable` CAN be non-zero, which is what makes it a result.
  //
  // S64 R1, LAW 178 — EVERY FIGURE ON THE LINES BELOW IS DERIVED FROM WHAT IT
  // COUNTS, INCLUDING THE ZEROES. The passing branch used to end "0 unusable" as
  // a string literal. It was branch-guaranteed correct and it was still a figure
  // nothing computed, printed beside three that were, in a line a reader cannot
  // disambiguate. `unusable` is now the length of the list selfTest() builds from
  // the probe loop, and it prints in BOTH branches with the same expression, so
  // the passing branch is not a special case that could drift from the failing
  // one. It CAN be non-zero, which is what makes it a result.
  //
  // AND THE FIGURE BESIDE IT WAS WRONG. `usable` was `registered - bad`, but
  // `bad` also counts class-probe and assertion failures, neither of which makes
  // a matcher unusable. Under the old expression one broken morphological class
  // inside G4 would have printed one fewer USABLE MATCHER, which is a false
  // statement about the registry. The three failure kinds are now counted apart
  // and each is reported as itself.
  const registered = st.registered;
  const unusable = st.unusableIds.length;
  const usable = registered - unusable;
  const kinds = MATCHERS.reduce((acc, m) => ({ ...acc, [m.kind]: (acc[m.kind] ?? 0) + 1 }), {});
  const kindLine = Object.keys(kinds)
    .sort()
    .map((k) => `${kinds[k]} ${k}`)
    .join(', ');
  const stem = `${registered} matchers registered, ${usable} usable, ${unusable} unusable (${kindLine})`;
  console.log(
    bad
      ? `\nSELF-TEST FAILED. ${stem}.` +
          `\n  probe failures     ${unusable}${unusable ? ` — ${st.unusableIds.join(', ')}` : ''}` +
          `\n  class failures     ${st.classFailures}` +
          `\n  assertion failures ${st.assertionFailures}`
      : `\nSELF-TEST PASSED. ${stem}; ` +
          `${st.classFailures} class failures, ${st.assertionFailures} assertion failures.`,
  );
  if (!arg || arg === '--self-test') process.exit(bad ? 1 : 0);
  if (bad) {
    console.log('\nRefusing to report: a matcher failed its probe.');
    process.exit(1);
  }

  if (arg === '--estate') process.exit(await runEstate());
  if (arg === '--machinery') {
    const r = await runMachinery();
    console.log('\nMACHINERY RE-MEASUREMENT (S63 R3) — every figure from a codified matcher\n');
    console.log(`  html files                     ${r.htmlTotal} total, ${r.htmlUs} on /us, ${r.htmlTotal - r.htmlUs} elsewhere`);
    console.log(`  M17 base 2 (source-literal)    ${r.base2} content routes`);
    console.log(`      base 1 (manifest)          ${r.base1} content routes`);
    console.log(`  M22 both-bases set difference  ${r.baseDiff.length ? r.baseDiff.join('; ') : 'EMPTY — sets identical'}`);
    console.log(`  M18 ASIN declarations          ${r.asinOccurrences} occurrences, ${r.asinDistinct} distinct`);
    console.log(`  M30 US card links  RENDERED    ${r.usCardLinks} occurrences, ${r.usAsinsDistinct} distinct ASINs`);
    console.log(`  M31 US disclosures RENDERED    ${r.usDisclosures}`);
    console.log(`  M32 UK card links  RENDERED    ${r.ukCardLinks} occurrences, ${r.ukAsinsDistinct} distinct ASINs`);
    console.log(`  M19 cross-contamination        ${r.contamination.length ? r.contamination.join('; ') : '0 in all four directions'}`);
    console.log(`  M33 disclosure agreement       ${r.disclosure.length ? `FAIL — ${r.disclosure.length}` : 'PASS — 0'} over ${r.htmlTotal} documents, BOTH estates`);
    for (const d of r.disclosure.slice(0, 40)) console.log(`      ${d}`);
    console.log(`  M21 genuine quotation spans    ${r.quoteSpansM21} across ${r.m21Routes} /us route sources`);
    // S64 R4, REFERRAL R8-2. An `external`-scope matcher consumes a FETCHED
    // SOURCE BODY, which no runner can manufacture — it exists only in a round
    // that actually fetched one. Their absence from every runner is structural,
    // not a defect, and it is PRINTED so a future round measuring invocation
    // coverage finds the reason beside the fact instead of rediscovering it as a
    // finding for a third time. It is derived from the registry, not typed.
    const ext = MATCHERS.filter((m) => m.scope === 'external').map((m) => m.id);
    console.log(`  externally-scoped matchers     ${ext.join(', ')} — no standing runner by construction; each needs a fetched source body`);
    console.log(`  M20 laws declared              ${r.laws.length} (highest ${r.laws[r.laws.length - 1]})`);
    const missing = [];
    for (let i = 1; i <= r.laws[r.laws.length - 1]; i++) if (!r.laws.includes(i)) missing.push(i);
    console.log(`      gaps in 1..highest         ${missing.length ? missing.join(', ') : 'none'}`);
    process.exit(0);
  }
  if (arg === '--snippet-baseline') {
    const b = await runSnippetBaseline();
    console.log(`\nSNIPPET BASELINE VERIFY\n`);
    console.log(`  record captured on   ${b.record.capturedOn}`);
    console.log(`  recorded commit      ${b.record.commit}`);
    console.log(`  recorded buildId     ${b.record.buildId}`);
    console.log(`  documents recorded   ${Object.keys(b.record.routes).length}`);
    console.log(`  documents built now  ${b.total}`);
    console.log(`  DRIFTED              ${b.drift.length}`);
    for (const d of b.drift.slice(0, 40)) {
      console.log(`    ${d.route}`);
      if (d.was.title !== d.now.title) {
        console.log(`      title  WAS ${JSON.stringify(d.was.title)}`);
        console.log(`             NOW ${JSON.stringify(d.now.title)}`);
      }
      if (d.was.description !== d.now.description) {
        console.log(`      desc   WAS ${JSON.stringify(d.was.description)}`);
        console.log(`             NOW ${JSON.stringify(d.now.description)}`);
      }
    }
    console.log(`  in record, not built ${b.missing.length}${b.missing.length ? ' — ' + b.missing.join(', ') : ''}`);
    console.log(`  built, not in record ${b.added.length}${b.added.length ? ' — ' + b.added.join(', ') : ''}`);
    console.log(`\n  ${b.record.verification}`);
    process.exit(0);
  }
  if (arg === '--adjudicate' || arg === '--seed-adjudications') {
    const { record, rows } = await runAdjudication();
    if (arg === '--seed-adjudications') {
      // SEEDING IS A SEPARATE, EXPLICIT COMMAND so it can never happen as a side
      // effect of running the gate. A seed writes the CURRENT ordering as the
      // adjudicated one, which is only honest when a human has just ruled on it.
      const today = new Date().toISOString().slice(0, 10);

      // ---- SINGLE-ROUTE RE-ADJUDICATION — S65 R7 -------------------------------
      //
      // WHY THIS EXISTS. Until S65 R7 the only seed was a BLANKET one: it rewrote
      // every route's fingerprint AND every route's date, and replaced the whole
      // `ground` text. When a PM re-adjudicates ONE route — because one heading's
      // wording changed for a true reason — the blanket seed is the wrong tool
      // twice over. It would stamp today's date onto 116 routes nobody looked at,
      // recording a human judgement that was never made. That is the same false
      // record as writing a guessed `pushed:` date into the GSC queue, and Law 159
      // and its S62 R1 extension exist because that class of lie is corrosive.
      //
      // So a named route updates ONLY its own entry. Every other entry is carried
      // through untouched — same fingerprint, same date, same note — and the
      // top-level `seededOn` and `ground` are preserved, because the ground of the
      // original seeding is still the ground for the 116 routes it covered.
      //
      // The per-route `note` records WHY this one was re-adjudicated, so a later
      // reader can tell a considered re-ruling from a seed run to make a gate go
      // green. A seed with no reason is exactly what S64 R7 warned about.
      if (process.argv[3]) {
        const slug = process.argv[3];
        const note = process.argv[4] ?? '';
        const row = rows.find((r) => r.slug === slug);
        if (!row) {
          console.log(`\nNO SUCH CARDING ROUTE: ${slug}`);
          console.log('  Nothing was written. Run --adjudicate to list the routes that exist.');
          process.exit(1);
        }
        const prior = JSON.parse(await readFile(ADJUDICATIONS, 'utf8'));
        const before = prior.routes[slug] ?? null;
        const countBefore = Object.keys(prior.routes).length;
        prior.routes[slug] = {
          judgement: 'correct-as-built',
          date: today,
          fingerprint: row.fingerprint,
          ...(note ? { note } : {}),
        };
        const countAfter = Object.keys(prior.routes).length;
        await writeFile(ADJUDICATIONS, JSON.stringify(prior, null, 2) + '\n', 'utf8');
        console.log(`\nRE-ADJUDICATED ONE ROUTE: ${slug}`);
        console.log(`  fingerprint  ${before ? before.fingerprint : '(none)'} -> ${row.fingerprint}`);
        console.log(`  date         ${before ? before.date : '(none)'} -> ${today}`);
        if (note) console.log(`  note         ${note}`);
        console.log(`  routes in record  ${countBefore} -> ${countAfter}`);
        console.log('  every other route carried through untouched.');
        process.exit(0);
      }
      // ---- blanket seed, unchanged ------------------------------------------
      const out = {
        seededOn: today,
        ground:
          'S64 R5 and S64 R6 measured the card ordering across both estates and the PM ruled ' +
          'the arrangement correct-as-built: the placement threshold does not govern /guides/*, ' +
          'Law 180 does not yield, and the 25 referred documents are closed as correct-as-built ' +
          'rather than as exceptions. This file records that ruling per route.',
        routes: Object.fromEntries(
          rows.map((r) => [
            r.slug,
            { judgement: 'correct-as-built', date: today, fingerprint: r.fingerprint },
          ]),
        ),
      };
      await writeFile(ADJUDICATIONS, JSON.stringify(out, null, 2) + '\n', 'utf8');
      console.log(`\nSEEDED ${rows.length} adjudications into scripts/adjudications.json on ${today}.`);
      console.log(`  ground: ${out.ground}`);
      process.exit(0);
    }
    const bad = rows.filter((r) => r.problems.length);
    console.log(`\nCARD-ORDERING ADJUDICATION — M28, both estates\n`);
    console.log(`  record seeded on   ${record.seededOn ?? 'NEVER — run --seed-adjudications'}`);
    console.log(`  carding documents  ${rows.length}`);
    console.log(`  adjudicated        ${rows.filter((r) => r.adjudication).length}`);
    console.log(`  M28                ${bad.length ? `FAIL — ${bad.length}` : 'PASS — 0'}`);
    for (const r of bad) console.log(`    ${r.problems.join('; ')}`);
    const withCand = rows.filter((r) => r.candidates.length);
    console.log(
      `\n  M29 CANDIDATES, NEVER FINDINGS (Law 115): ${withCand.length} of ${rows.length} documents ` +
        `carry a heading in a precedence class. They are CONTEXT for a human re-adjudicating,\n` +
        `  not a verdict, and M28 does not read them.`,
    );
    const tally = {};
    for (const r of withCand) for (const c of r.candidates) tally[c] = (tally[c] ?? 0) + 1;
    for (const k of Object.keys(tally).sort()) console.log(`    ${k.padEnd(18)}${tally[k]} documents`);
    process.exit(bad.length ? 1 : 0);
  }
  if (arg === '--placement') {
    const rows = await runPlacement();
    const uk = rows.filter((r) => r.side === 'uk');
    const us = rows.filter((r) => r.side === 'us');
    const q = (a, f) => {
      if (!a.length) return '-';
      const v = a.map((r) => r.pct).sort((x, y) => x - y);
      return String(v[Math.min(v.length - 1, Math.floor(f * v.length))]);
    };
    console.log(`\nFIRST-CARD PLACEMENT — INVENTORY, NOT A GATE (Law 167)\n`);
    console.log(`  M25, corrected measure, both estates. NO THRESHOLD, NO VERDICT, NO`);
    console.log(`  "over" list. The former threshold was the MAXIMUM of the population it`);
    console.log(`  judged, so no member could exceed it, and degrading one page RAISED it`);
    console.log(`  and exonerated others. Retired at S64 R6; see runPlacement() for the`);
    console.log(`  measured proof. The real placement rule is Law 180, gated by M28.\n`);
    console.log(
      `  ${'POPULATION'.padEnd(30)}${'DOCS'.padEnd(7)}${'MIN'.padEnd(6)}${'P25'.padEnd(6)}${'MEDIAN'.padEnd(8)}${'P75'.padEnd(6)}MAX`,
    );
    const line = (n, a) =>
      console.log(
        `  ${n.padEnd(30)}${String(a.length).padEnd(7)}${q(a, 0).padEnd(6)}${q(a, 0.25).padEnd(6)}` +
          `${q(a, 0.5).padEnd(8)}${q(a, 0.75).padEnd(6)}${q(a, 1)}`,
      );
    line('UK /best/*', uk.filter((r) => r.family === 'best'));
    line('UK /guides/*', uk.filter((r) => r.family === 'guides'));
    line('UK, all carding documents', uk);
    line('US, all carding routes', us);
    console.log(`\n  All figures are percentages through the visible body. A distribution`);
    console.log(`  describes the estate; it does not rule on it.`);
    process.exit(0);
  }
  if (arg === '--g3') process.exit(await runG3Sweep());
  if (arg === '--quotations') process.exit(await runQuotationReport());
  if (arg === '--parity') {
    console.log(JSON.stringify(await runParity(), null, 2));
    process.exit(0);
  }

  let raw;
  let url = null;
  if (/^https?:/.test(arg)) {
    url = arg;
    const r = await fetch(arg);
    if (!r.ok) {
      console.error(`fetch ${arg}: HTTP ${r.status}`);
      process.exit(1);
    }
    raw = await r.text();
  } else {
    raw = await readFile(arg, 'utf8');
  }
  const res = runDocument(raw, { slug: slugOf(arg), url, label: arg });
  console.log(`\nMATCHERS — ${arg}`);
  console.log(`  bytes served=${res.bytes}  visible prose=${res.prose}\n`);
  for (const row of res.rows) {
    const verdict = row.kind === 'inventory' ? `INV(${row.hits.length})` : row.problem ? 'FAIL' : 'PASS';
    console.log(`  ${row.id.padEnd(5)}${verdict.padEnd(10)}${row.surface.padEnd(13)}${row.name}`);
    if (row.problem) console.log(`        ${row.problem}`);
    // AN INVENTORY WHOSE RESULT IS A MEASUREMENT MUST PRINT THE MEASUREMENT.
    // S63 R8: M25 returns one object carrying the offset and the percentage, so
    // its count is 0 or 1 and INV(1) alone says nothing. A matcher may declare
    // report() to render its hits; without this the M25 repair would have been
    // invisible in the very report it exists to feed.
    const m = MATCHERS.find((x) => x.id === row.id);
    if (m?.report && row.hits.length) console.log(`        ${m.report(row.hits)}`);
  }
  console.log(`\n${res.failed ? `${res.failed} MATCHER(S) FAILED` : 'ALL MATCHERS PASSED'}`);
  process.exit(res.failed ? 1 : 0);
}

main();
