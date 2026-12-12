#!/usr/bin/env node
/**
 * Amazon Creators API availability check.
 *
 * WHAT THIS STORES: the ASIN, a classification, a reason, a timestamp, and
 * where the ASIN appears in our own repo or database. Nothing else. No title,
 * no description, no image, no image URL, and no price — ever. Amazon's
 * licence permits ASINs to be retained indefinitely but caps non-image product
 * advertising content at 24 hours and forbids caching images at all.
 *
 * TWO MARKETS, NEVER MIXED. UK ASINs are checked on www.amazon.co.uk. US ASINs
 * are checked on www.amazon.com. An ASIN that appears in both is checked
 * twice and reported once per market. A US ASIN is never sent to amazon.co.uk
 * (Law 141). If the US credentials are absent, US checks are skipped.
 *
 * PRICE POSTURE: the price sub-resource is never requested, so a price never
 * enters this process. If a price appears in a response anyway it is neither
 * read, stored nor logged.
 *
 * CREDENTIALS: read from the environment only. Never printed, never logged,
 * never written. Bearer tokens live in local variables for the duration of a
 * run and go nowhere else. The webhook secret is never printed.
 *
 * Usage:
 *   node scripts/amazon-availability/check.mjs              full run, report only
 *   node scripts/amazon-availability/check.mjs --dry-run    populations only
 *   node scripts/amazon-availability/check.mjs --self-test  local assertions
 *   node scripts/amazon-availability/check.mjs --test-alert webhook wiring
 *   node scripts/amazon-availability/check.mjs --probe      Step A batch probe
 *   node scripts/amazon-availability/check.mjs --limit 20   first N checks
 *   node scripts/amazon-availability/check.mjs --asins B0CSK61L94,B002Q0ZB9M
 *
 * Run it with Railway's variables injected:
 *   railway run node scripts/amazon-availability/check.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// ---------------------------------------------------------------------------
// Constants established from Amazon's current Creators API documentation.
// Read 2026-08-12. PA-API was retired in May 2026 and nothing here comes
// from it.
//   https://affiliate-program.amazon.com/creatorsapi/docs/en-us/get-started/using-curl
//   https://affiliate-program.amazon.com/creatorsapi/docs/en-us/api-reference/operations/get-items
//   https://affiliate-program.amazon.com/creatorsapi/docs/en-us/troubleshooting/error-codes-and-messages
//
// The catalog host is shared. The store is selected by the regional token
// endpoint, the marketplace field, and the x-marketplace header.
// ---------------------------------------------------------------------------
const TOKEN_SCOPE = 'creatorsapi::default';
const GET_ITEMS_ENDPOINT = 'https://creatorsapi.amazon/catalog/v1/getItems';

const MARKETS = {
  uk: {
    id: 'uk',
    tokenEndpoint: 'https://api.amazon.co.uk/auth/o2/token',
    marketplace: 'www.amazon.co.uk',
    partnerTag: 'pestproindex2-21',
    clientIdEnv: 'AMAZON_CREATORS_CLIENT_ID',
    clientSecretEnv: 'AMAZON_CREATORS_CLIENT_SECRET',
  },
  us: {
    id: 'us',
    tokenEndpoint: 'https://api.amazon.com/auth/o2/token',
    marketplace: 'www.amazon.com',
    partnerTag: 'pestproindex2-20',
    clientIdEnv: 'AMAZON_CREATORS_US_CLIENT_ID',
    clientSecretEnv: 'AMAZON_CREATORS_US_CLIENT_SECRET',
  },
};

const US_SKIP_LINE =
  'US skipped: AMAZON_CREATORS_US_CLIENT_ID / AMAZON_CREATORS_US_CLIENT_SECRET not set';

// Repo roots. app/us/lib and app/us/components belong to the US walk because
// they sit under app/us. The repo-root lib/ and components/ directories do not.
const UK_REPO_ROOTS = ['app/(uk)', 'data', 'lib', 'components'];
const US_REPO_ROOTS = ['app/us'];

// Documented maximum is 10 identifiers per getItems call. We deliberately use 1.
// Step A could not prove that a bad ASIN leaves its batch-mates unharmed, and a
// wrong classification is far more expensive than the extra HTTP requests once
// a week. Safety over speed.
const BATCH_SIZE = 1;

// Amazon publishes NO requests-per-second figure. Do not cite one. What the
// documentation does publish is the failure mode: 429 ThrottleException, with
// an optional retryAfterSeconds. This delay is our own conservative choice.
const DELAY_MS = 1100;
const MAX_RETRIES = 2;

// Only what is needed to answer "does it exist" and "can it be bought".
// itemInfo.title is deliberately NOT requested: we would not be allowed to
// store it, so there is no reason to fetch it. No price resource is requested.
const RESOURCES = ['offersV2.listings.availability', 'offersV2.listings.isBuyBoxWinner'];

const CLASSIFICATIONS = ['ALIVE', 'DEAD', 'UNAVAILABLE', 'UNDETERMINED'];
const FAILURE_CLASSES = new Set(['DEAD', 'UNAVAILABLE', 'UNDETERMINED']);
const SERVICE = 'amazon-availability';

// MUST stay character-identical to scripts/gates.mjs ASIN_RX_SOURCE.
// Assertion C in that file fails if this expression disappears. URL extraction
// is a second expression below; it does not replace this one.
const ASIN_RX = /asin=["']([A-Z0-9]{10})["']|asin:\s*["']([A-Z0-9]{10})["']/g;
const UK_DP_RX = /https:\/\/www\.amazon\.co\.uk\/dp\/([A-Z0-9]{10})/g;
const US_DP_RX = /https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})/g;
const ASIN_SHAPE = /^[A-Z0-9]{10}$/;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Credentials. Absent UK credentials means exit non-zero, naming which.
// Absent US credentials means skip the US population. There is deliberately
// no fallback, no default and no hardcoded value anywhere in this file.
// ---------------------------------------------------------------------------
function credentialPair(market) {
  const clientId = process.env[market.clientIdEnv];
  const clientSecret = process.env[market.clientSecretEnv];
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

function missingUkCredentialNames() {
  const missing = [];
  if (!process.env.AMAZON_CREATORS_CLIENT_ID) missing.push('AMAZON_CREATORS_CLIENT_ID');
  if (!process.env.AMAZON_CREATORS_CLIENT_SECRET) missing.push('AMAZON_CREATORS_CLIENT_SECRET');
  return missing;
}

function usCredentialsConfigured() {
  return credentialPair(MARKETS.us) !== null;
}

// ---------------------------------------------------------------------------
// OAuth 2.0 client credentials grant. The token is held in one local variable
// for the run and is never written, logged or returned to any caller outside
// this module.
// ---------------------------------------------------------------------------
async function getToken(market, { clientId, clientSecret }) {
  const res = await fetch(market.tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      scope: TOKEN_SCOPE,
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    // The body of a token error can echo the client_id but never the secret.
    // We still redact anything that looks like a credential before printing.
    console.error(`[availability] ${market.id.toUpperCase()} TOKEN REQUEST FAILED: HTTP ${res.status}`);
    console.error(`[availability] body: ${redact(text)}`);
    return { ok: false, status: res.status, body: redact(text) };
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: res.status, body: 'unparseable token response' };
  }
  return {
    ok: true,
    status: res.status,
    token: parsed.access_token,
    tokenType: parsed.token_type,
    expiresIn: parsed.expires_in,
    tokenLength: typeof parsed.access_token === 'string' ? parsed.access_token.length : 0,
  };
}

// Belt and braces: strip anything credential-shaped out of any string we print.
function redact(s) {
  if (typeof s !== 'string') return s;
  let out = s
    .replace(/amzn1\.oa2-cs\.v1\.[A-Za-z0-9]+/g, '[REDACTED-SECRET]')
    .replace(/amzn1\.application-oa2-client\.[A-Za-z0-9]+/g, '[REDACTED-CLIENT-ID]')
    .replace(/"access_token"\s*:\s*"[^"]*"/g, '"access_token":"[REDACTED]"')
    .replace(/Bearer\s+[A-Za-z0-9._\-|]+/g, 'Bearer [REDACTED]');
  const sensitive = [
    process.env.AMAZON_CREATORS_CLIENT_ID,
    process.env.AMAZON_CREATORS_CLIENT_SECRET,
    process.env.AMAZON_CREATORS_US_CLIENT_ID,
    process.env.AMAZON_CREATORS_US_CLIENT_SECRET,
    process.env.AVAILABILITY_ALERT_WEBHOOK_SECRET,
    process.env.AVAILABILITY_ALERT_WEBHOOK_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  ];
  for (const value of sensitive) {
    if (typeof value === 'string' && value.length >= 8) out = out.split(value).join('[REDACTED]');
  }
  return out;
}

function clip(s, n = 500) {
  const text = redact(String(s ?? ''));
  return text.length > n ? text.slice(0, n) : text;
}

// ---------------------------------------------------------------------------
// One getItems call. Returns the raw body so a caller can record it verbatim.
// Honours 429 by waiting retryAfterSeconds when the API supplies it.
// ---------------------------------------------------------------------------
async function getItems(token, itemIds, market) {
  const body = {
    itemIds,
    itemIdType: 'ASIN',
    marketplace: market.marketplace,
    partnerTag: market.partnerTag,
    resources: RESOURCES,
  };
  const res = await fetch(GET_ITEMS_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-marketplace': market.marketplace,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const headers = {};
  for (const [k, v] of res.headers.entries()) headers[k] = v;
  return { status: res.status, headers, body: text, requestBody: body };
}

async function getItemsWithRetry(token, itemIds, market) {
  let attempt = 0;
  let last = null;
  while (attempt <= MAX_RETRIES) {
    const r = await getItems(token, itemIds, market);
    last = r;
    if (r.status === 429) {
      let wait = 5;
      try {
        const parsed = JSON.parse(r.body);
        if (typeof parsed.retryAfterSeconds === 'number') wait = parsed.retryAfterSeconds;
      } catch { /* fall through to the default wait */ }
      console.error(`[availability] 429 throttled, waiting ${wait}s (attempt ${attempt + 1})`);
      await sleep(wait * 1000);
      attempt += 1;
      continue;
    }
    if (r.status >= 500) {
      const backoff = 2000 * Math.pow(2, attempt);
      console.error(`[availability] HTTP ${r.status}, backing off ${backoff}ms (attempt ${attempt + 1})`);
      await sleep(backoff);
      attempt += 1;
      continue;
    }
    return r;
  }
  return last; // exhausted retries — the caller records UNDETERMINED
}

// ---------------------------------------------------------------------------
// Classification. Every ASIN lands in exactly one bucket.
//
// The field paths below were checked against real responses, not taken from the
// documentation alone. If a response shape appears that this function does not
// recognise, it returns UNDETERMINED rather than guessing — an unrecognised
// shape must never be read as DEAD, because DEAD is the only class the
// interlock can act on.
// ---------------------------------------------------------------------------
function classify(asin, result) {
  if (!result || result.status === undefined) return { klass: 'UNDETERMINED', why: 'no response' };
  if (result.status === 401 || result.status === 403) {
    return { klass: 'UNDETERMINED', why: `auth/eligibility HTTP ${result.status}` };
  }
  let parsed;
  try {
    parsed = JSON.parse(result.body);
  } catch {
    return { klass: 'UNDETERMINED', why: `unparseable body, HTTP ${result.status}` };
  }

  // Absence. The documented signal is ResourceNotFoundException carrying
  // resourceType "Item" and resourceId set to the ASIN.
  const errs = Array.isArray(parsed.errors) ? parsed.errors : [];
  const notFound = errs.find(
    (e) =>
      (e && (e.code === 'ResourceNotFoundException' || e.type === 'ResourceNotFoundException')) &&
      (!e.resourceId || e.resourceId === asin)
  );
  if (notFound) return { klass: 'DEAD', why: 'ResourceNotFoundException' };
  if (result.status === 404) return { klass: 'DEAD', why: 'HTTP 404 ResourceNotFoundException' };

  // THE DOCUMENTED ROOT KEY IS WRONG. The get-items reference documents the
  // response as { errors, itemResults: { items } }. The live API returns
  // itemsResult (singular "Result", plural "items" inside). Verified against
  // three real Step A responses on 2026-08-12. Both spellings are accepted
  // here so a future correction on Amazon's side does not silently break this.
  const container = parsed?.itemsResult ?? parsed?.itemResults;
  const items = container?.items;
  if (!Array.isArray(items)) {
    return { klass: 'UNDETERMINED', why: `no itemsResult.items, HTTP ${result.status}` };
  }
  const item = items.find((i) => i && i.asin === asin);
  if (!item) {
    // Asked for it, got a well-formed answer, and it is not in it.
    return { klass: 'DEAD', why: 'absent from itemsResult.items' };
  }

  const listings = item?.offersV2?.listings;
  if (!Array.isArray(listings) || listings.length === 0) {
    return { klass: 'UNAVAILABLE', why: 'item exists, no offersV2 listings' };
  }
  // Observed availability.type values: IN_STOCK, IN_STOCK_SCARCE, OUT_OF_STOCK.
  // A listing counts as buyable only on an affirmative in-stock signal. An
  // unrecognised type is treated as NOT buyable, which lands the ASIN in
  // UNAVAILABLE rather than DEAD — the conservative direction, since DEAD is
  // the only class the interlock can ever act on.
  const buyable = listings.some((l) => {
    const a = l && l.availability;
    if (!a || typeof a !== 'object') return false;
    if (typeof a.type === 'string') return /^IN_STOCK/i.test(a.type);
    if (typeof a.maxOrderQuantity === 'number') return a.maxOrderQuantity > 0;
    return false;
  });
  return buyable
    ? { klass: 'ALIVE', why: 'offersV2 listing with availability.type IN_STOCK' }
    : { klass: 'UNAVAILABLE', why: 'listings present, none in stock' };
}

// ---------------------------------------------------------------------------
// Populations. UK database, UK repo and US repo are never merged into one
// figure. amazon_products has no country, market or marketplace column
// (information_schema, PestPro Index, 2026-12-12), so the whole table is UK.
// The select list is id, asin, is_active only. product_name, price_range,
// rating, review_count and the generated amazon_url are never requested.
// ---------------------------------------------------------------------------
function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = join(dir, e);
    let st;
    try {
      st = statSync(p);
    } catch {
      continue;
    }
    if (st.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}

function matches(rx, src) {
  const out = [];
  rx.lastIndex = 0;
  let m;
  while ((m = rx.exec(src)) !== null) out.push(m[1] || m[2]);
  return out;
}

function addAsin(map, asin, rel) {
  if (!map.has(asin)) map.set(asin, new Set());
  map.get(asin).add(rel);
}

function scanRepo(roots, ownUrlRx, otherUrlRx) {
  const files = roots.flatMap((rel) => walk(join(REPO_ROOT, rel)));
  const map = new Map();
  const urlAsins = new Set();
  const otherHost = new Map();
  for (const f of files) {
    let src;
    try {
      src = readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    const rel = f.slice(REPO_ROOT.length + 1);
    for (const asin of matches(ASIN_RX, src)) addAsin(map, asin, rel);
    for (const asin of matches(ownUrlRx, src)) {
      addAsin(map, asin, rel);
      urlAsins.add(asin);
    }
    for (const asin of matches(otherUrlRx, src)) addAsin(otherHost, asin, rel);
  }
  return { map, fileCount: files.length, urlAsins, otherHost, roots };
}

function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}

async function dbPopulation() {
  const sb = supabaseEnv();
  if (!sb) return { rows: [], available: false, configured: false };
  const rows = [];
  const pageSize = 1000;
  let offset = 0;
  try {
    while (offset <= 100000) {
      const res = await fetch(
        `${sb.url}/rest/v1/amazon_products?select=id,asin,is_active&order=asin.asc&limit=${pageSize}&offset=${offset}`,
        { headers: { apikey: sb.key, Authorization: `Bearer ${sb.key}`, Prefer: 'count=exact' } }
      );
      if (!res.ok) return { rows: [], available: false, configured: true, status: res.status };
      const page = await res.json();
      if (!Array.isArray(page)) return { rows: [], available: false, configured: true, status: res.status };
      rows.push(...page);
      const range = res.headers.get('content-range') || '';
      const totalMatch = /\/(\d+)\s*$/.exec(range);
      const total = totalMatch ? Number(totalMatch[1]) : null;
      if (page.length < pageSize) break;
      if (total !== null && rows.length >= total) break;
      offset += pageSize;
    }
  } catch (err) {
    return { rows: [], available: false, configured: true, status: 'fetch-error', error: clip(err && err.message ? err.message : err) };
  }
  return { rows, available: true, configured: true };
}

function emptyTally() {
  const out = { checked: 0 };
  for (const name of CLASSIFICATIONS) out[name] = 0;
  return out;
}

function tally(rows) {
  const out = emptyTally();
  out.checked = rows.length;
  for (const row of rows) {
    if (Object.prototype.hasOwnProperty.call(out, row.classification)) out[row.classification] += 1;
    else out.UNDETERMINED += 1;
  }
  return out;
}

function formatTally(label, t) {
  return `[availability] ${label}: checked=${t.checked} ALIVE=${t.ALIVE} DEAD=${t.DEAD} UNAVAILABLE=${t.UNAVAILABLE} UNDETERMINED=${t.UNDETERMINED}`;
}

function asinsUnder(map, prefix) {
  let n = 0;
  for (const files of map.values()) {
    if ([...files].some((f) => f.startsWith(prefix))) n += 1;
  }
  return n;
}

// Named ASINs keep the caller's order. A full run checks every UK ASIN first,
// then every US ASIN, so --limit N stays inside the UK population until the
// UK list is exhausted. US ASINs are omitted entirely when US is skipped —
// they are not moved onto the UK queue.
function buildQueue({ ukAsins, usAsins, namedAsins, usSkipped, limit }) {
  const uk = new Set(ukAsins);
  const us = new Set(usAsins);
  const pairs = [];
  const skippedUs = [];
  const unknown = [];
  if (!namedAsins) {
    for (const asin of ukAsins) pairs.push({ market: 'uk', asin });
    if (usSkipped) skippedUs.push(...usAsins);
    else for (const asin of usAsins) pairs.push({ market: 'us', asin });
  } else {
    for (const asin of namedAsins) {
      const inUk = uk.has(asin);
      const inUs = us.has(asin);
      const markets = [];
      // Unknown named ASINs stay on the UK queue, which is the historical
      // "checked anyway" behaviour. A US-only ASIN does not take that path.
      if (inUk || !inUs) markets.push('uk');
      if (inUs) markets.push('us');
      if (!inUk && !inUs) unknown.push(asin);
      for (const market of markets) {
        if (market === 'us' && usSkipped) {
          skippedUs.push(asin);
          continue;
        }
        pairs.push({ market, asin });
      }
    }
  }
  // --asins wins over --limit. Limit applies only to a full-population run.
  const limited = namedAsins != null || limit == null ? pairs : pairs.slice(0, limit);
  return { pairs: limited, skippedUs, unknown };
}

function shouldAlert(failureRows, errors) {
  return failureRows.some((r) => FAILURE_CLASSES.has(r.classification)) || (Array.isArray(errors) && errors.length > 0);
}

function buildPayload({ status, checkedAt, summary, failures, error }) {
  const payload = {
    service: SERVICE,
    checkedAt,
    status,
    summary,
    failures,
  };
  if (error) payload.error = error;
  return payload;
}

function failureView(row) {
  return {
    market: row.market,
    asin: row.asin,
    classification: row.classification,
    reason: row.reason,
    inDatabase: row.inDatabase === true,
    repoFiles: row.repoFiles || [],
  };
}

// ---------------------------------------------------------------------------
// Webhook. Fires only for a real failure, or for an explicit --test-alert.
// A delivery problem is logged and never becomes the process exit code of a
// check run. The secret is sent as a bearer token and is never printed.
// ---------------------------------------------------------------------------
async function postAlert(payload) {
  const url = process.env.AVAILABILITY_ALERT_WEBHOOK_URL;
  if (!url) return { sent: false, reason: 'unset' };
  const secret = process.env.AVAILABILITY_ALERT_WEBHOOK_SECRET || '';
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.error(`[availability] webhook delivery failed: HTTP ${res.status}`);
      return { sent: false, status: res.status };
    }
    console.log(`[availability] webhook alert sent: HTTP ${res.status}`);
    return { sent: true, status: res.status };
  } catch (err) {
    const timedOut = err && (err.name === 'TimeoutError' || err.name === 'AbortError');
    console.error(`[availability] webhook delivery failed: ${timedOut ? 'timed out' : clip(err && err.message ? err.message : err)}`);
    return { sent: false, error: true };
  }
}

async function sendTestAlert() {
  const payload = buildPayload({
    status: 'test',
    checkedAt: new Date().toISOString(),
    summary: {
      ukDb: emptyTally(),
      ukRepo: emptyTally(),
      usRepo: emptyTally(),
      usSkipped: false,
    },
    failures: [],
    error: 'TEST ALERT — Amazon was not called. This payload verifies webhook wiring.',
  });
  if (!process.env.AVAILABILITY_ALERT_WEBHOOK_URL) {
    console.error('[availability] --test-alert: AVAILABILITY_ALERT_WEBHOOK_URL is not set. Amazon was not called.');
    return 1;
  }
  console.log(`[availability] --test-alert payload: ${JSON.stringify(payload)}`);
  const result = await postAlert(payload);
  return result.sent ? 0 : 5;
}

async function alertAndExit(code, message, summary) {
  console.error(`[availability] ${message}`);
  await postAlert(buildPayload({
    status: 'error',
    checkedAt: new Date().toISOString(),
    summary: summary ?? {
      ukDb: emptyTally(),
      ukRepo: emptyTally(),
      usRepo: emptyTally(),
      usSkipped: !usCredentialsConfigured(),
    },
    failures: [],
    error: clip(message),
  }));
  process.exit(code);
}

// ---------------------------------------------------------------------------
// The safety interlock.
//
// Armed only by AMAZON_AVAILABILITY_AUTODEACTIVATE === 'true', exactly that
// string. This file READS that variable and never sets it. Anything else,
// including absent, is report-only and writes nothing at all.
//
// It can only deactivate a UK database row whose UK-market classification is
// DEAD. US results never write. Repo files are never edited.
// ---------------------------------------------------------------------------
const AUTODEACTIVATE_CEILING = 10;

function autodeactivateArmed() {
  return process.env.AMAZON_AVAILABILITY_AUTODEACTIVATE === 'true';
}

async function deactivate(rowsToDeactivate) {
  const sb = supabaseEnv();
  if (!sb) {
    console.error('[availability] ACT MODE: Supabase credentials absent. Doing nothing.');
    return { attempted: 0, landed: 0 };
  }
  let landed = 0;
  for (const row of rowsToDeactivate) {
    // Read the activation flag back before and after the write. A landed
    // write shows 0-0/1. An RLS-blocked one shows */0 with the same HTTP 200.
    const before = await fetch(`${sb.url}/rest/v1/amazon_products?id=eq.${row.id}&select=id,asin,is_active`, {
      headers: { apikey: sb.key, Authorization: `Bearer ${sb.key}` },
    });
    const beforeRow = before.ok ? (await before.json())[0] : null;

    const res = await fetch(`${sb.url}/rest/v1/amazon_products?id=eq.${row.id}`, {
      method: 'PATCH',
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal,count=exact',
      },
      body: JSON.stringify({ is_active: false }),
    });
    const contentRange = res.headers.get('content-range');
    const claimed = contentRange === '0-0/1';

    const after = await fetch(`${sb.url}/rest/v1/amazon_products?id=eq.${row.id}&select=id,asin,is_active`, {
      headers: { apikey: sb.key, Authorization: `Bearer ${sb.key}` },
    });
    const afterRow = after.ok ? (await after.json())[0] : null;
    const confirmed = afterRow ? afterRow.is_active === false : false;
    if (claimed && confirmed) landed += 1;
    console.log(
      `[availability] deactivate asin=${row.asin} id=${row.id} http=${res.status} range=${contentRange} before=${beforeRow ? beforeRow.is_active : 'unread'} confirmed=${confirmed}`
    );
  }
  return { attempted: rowsToDeactivate.length, landed };
}

// ---------------------------------------------------------------------------
// Step A — the batch-poisoning probe. UK marketplace only. It prints raw
// bodies because it is a diagnostic, not the weekly cron.
// ---------------------------------------------------------------------------
async function probe(token) {
  const GOOD = 'B07GWNN623'; // rank 1 on /best/rodent-proofing
  const SUSPECT = 'B00KRCJB8I'; // the Flymatic, is_active=false in our database
  const GOOD2 = 'B000BQT5IG'; // Combat Ant Killing Gel
  const market = MARKETS.uk;

  const out = {};
  console.log('=== STEP A1: one known-good ASIN alone ===');
  out.a1 = await getItemsWithRetry(token, [GOOD], market);
  console.log(`  itemIds: ["${GOOD}"]`);
  console.log(`  HTTP ${out.a1.status}`);
  console.log('  RAW BODY:');
  console.log(redact(out.a1.body));
  console.log('  RESPONSE HEADERS:');
  console.log(JSON.stringify(out.a1.headers, null, 2));
  await sleep(DELAY_MS);

  console.log('\n=== STEP A2: one suspected-dead ASIN alone ===');
  out.a2 = await getItemsWithRetry(token, [SUSPECT], market);
  console.log(`  itemIds: ["${SUSPECT}"]`);
  console.log(`  HTTP ${out.a2.status}`);
  console.log('  RAW BODY:');
  console.log(redact(out.a2.body));
  console.log('  RESPONSE HEADERS:');
  console.log(JSON.stringify(out.a2.headers, null, 2));
  await sleep(DELAY_MS);

  console.log('\n=== STEP A3: both together plus a third known-good ===');
  out.a3 = await getItemsWithRetry(token, [GOOD, SUSPECT, GOOD2], market);
  console.log(`  itemIds: ["${GOOD}","${SUSPECT}","${GOOD2}"]`);
  console.log(`  HTTP ${out.a3.status}`);
  console.log('  RAW BODY:');
  console.log(redact(out.a3.body));
  console.log('  RESPONSE HEADERS:');
  console.log(JSON.stringify(out.a3.headers, null, 2));

  console.log('\n=== STEP A VERDICT, from the responses and not the docs ===');
  const c1 = classify(GOOD, out.a1);
  const c3good = classify(GOOD, out.a3);
  const c3good2 = classify(GOOD2, out.a3);
  console.log(`  ${GOOD} alone         : ${c1.klass} (${c1.why})`);
  console.log(`  ${GOOD} in mixed batch: ${c3good.klass} (${c3good.why})`);
  console.log(`  ${GOOD2} in mixed batch: ${c3good2.klass} (${c3good2.why})`);
  const poisoned = c1.klass !== c3good.klass;
  console.log(`  Does a bad ASIN change the result for a good one? ${poisoned ? 'YES' : 'NO'}`);
  console.log(`  BATCH SIZE ADOPTED BY THIS JOB: ${BATCH_SIZE}`);
  return out;
}

function selfTest() {
  const failures = [];
  const expect = (cond, msg) => {
    if (!cond) failures.push(msg);
  };
  const gate = String.raw`asin=["']([A-Z0-9]{10})["']|asin:\s*["']([A-Z0-9]{10})["']`;
  expect(ASIN_RX.source === gate, 'ASIN_RX drifted from the gates.mjs prop expression');

  const shed = 'href={`https://www.amazon.co.uk/dp/B006GQQVDW?tag=${UK_AMAZON_TAG}`}';
  expect(matches(UK_DP_RX, shed).join(',') === 'B006GQQVDW', 'shed template URL was not extracted');
  expect(matches(UK_DP_RX, 'https://www.amazon.co.uk/dp/${asin}?tag=x').length === 0, 'a ${asin} template was treated as an ASIN');
  expect(matches(US_DP_RX, 'https://www.amazon.com/dp/B0BCP3VT97?tag=pestproindex2-20').join(',') === 'B0BCP3VT97', 'US dp URL was not extracted');
  expect(matches(UK_DP_RX, 'https://www.amazon.com/dp/B0BCP3VT97').length === 0, 'a .com URL matched the UK extractor');
  expect(matches(ASIN_RX, `asin="B07KWYM922" and asin: 'B0BM51MQF3'`).join(',') === 'B07KWYM922,B0BM51MQF3', 'prop extractor missed a literal');
  expect(matches(ASIN_RX, 'asin="b07kwym922" asin="B07KWY"').length === 0, 'lowercase or short token was accepted');

  const ukAsins = ['B0DBONLY01', 'B0UKONLY01', 'B0BCP3VT97'];
  const usAsins = ['B0USONLY01', 'B0BCP3VT97'];
  const both = buildQueue({ ukAsins, usAsins, namedAsins: null, usSkipped: false, limit: null });
  const bothKeys = both.pairs.map((p) => `${p.market}:${p.asin}`);
  expect(bothKeys.includes('uk:B0BCP3VT97') && bothKeys.includes('us:B0BCP3VT97'), 'overlap ASIN was not queued on both markets');
  expect(!bothKeys.includes('uk:B0USONLY01'), 'a US-only ASIN was queued on UK');
  expect(both.pairs.filter((p) => p.market === 'us').every((p) => usAsins.includes(p.asin)), 'US queue contains a non-US ASIN');

  const skipped = buildQueue({ ukAsins, usAsins, namedAsins: null, usSkipped: true, limit: null });
  expect(skipped.pairs.every((p) => p.market === 'uk'), 'US skip still queued a US check');
  expect(skipped.pairs.some((p) => p.asin === 'B0BCP3VT97'), 'US skip dropped the UK copy of an overlap ASIN');
  expect(skipped.skippedUs.includes('B0USONLY01') && skipped.skippedUs.includes('B0BCP3VT97'), 'US skip did not record the US ASINs');

  const namedUs = buildQueue({ ukAsins, usAsins, namedAsins: ['B0USONLY01'], usSkipped: true, limit: null });
  expect(namedUs.pairs.length === 0, 'a named US-only ASIN was checked on UK while US was skipped');

  const namedUnknown = buildQueue({ ukAsins, usAsins, namedAsins: ['B0UNKNOWN1'], usSkipped: false, limit: null });
  expect(namedUnknown.pairs.length === 1 && namedUnknown.pairs[0].market === 'uk', 'a named unknown ASIN was not checked on UK');
  expect(namedUnknown.unknown.join(',') === 'B0UNKNOWN1', 'unknown named ASIN was not flagged');

  const namedBoth = buildQueue({ ukAsins, usAsins, namedAsins: ['B0BCP3VT97'], usSkipped: false, limit: null });
  expect(namedBoth.pairs.map((p) => p.market).join(',') === 'uk,us', 'named overlap ASIN was not checked on both markets');

  const limited = buildQueue({ ukAsins, usAsins, namedAsins: null, usSkipped: false, limit: 1 });
  expect(limited.pairs.length === 1 && limited.pairs[0].market === 'uk', '--limit did not stay on the UK queue');
  const namedLimited = buildQueue({
    ukAsins,
    usAsins,
    namedAsins: ['B0UKONLY01', 'B0DBONLY01'],
    usSkipped: false,
    limit: 1,
  });
  expect(namedLimited.pairs.length === 2, '--asins did not win over --limit');

  const fake = (status, body) => ({ status, body: JSON.stringify(body) });
  const stock = (type, key = 'itemsResult') => fake(200, {
    [key]: { items: [{ asin: 'B0DBONLY01', offersV2: { listings: [{ availability: { type } }] } }] },
  });
  expect(classify('B0DBONLY01', fake(404, {})).klass === 'DEAD', 'HTTP 404 was not DEAD');
  expect(classify('B0DBONLY01', fake(401, {})).klass === 'UNDETERMINED', 'HTTP 401 was not UNDETERMINED');
  expect(classify('B0DBONLY01', fake(200, { errors: [{ code: 'ResourceNotFoundException', resourceId: 'B0DBONLY01' }] })).klass === 'DEAD', 'ResourceNotFoundException was not DEAD');
  expect(classify('B0DBONLY01', stock('IN_STOCK')).klass === 'ALIVE', 'IN_STOCK was not ALIVE');
  expect(classify('B0DBONLY01', stock('IN_STOCK_SCARCE')).klass === 'ALIVE', 'IN_STOCK_SCARCE was not ALIVE');
  expect(classify('B0DBONLY01', stock('OUT_OF_STOCK')).klass === 'UNAVAILABLE', 'OUT_OF_STOCK was not UNAVAILABLE');
  expect(classify('B0DBONLY01', fake(200, { itemsResult: { items: [{ asin: 'B0DBONLY01', offersV2: { listings: [] } }] } })).klass === 'UNAVAILABLE', 'empty listings were not UNAVAILABLE');
  expect(classify('B0DBONLY01', stock('IN_STOCK', 'itemResults')).klass === 'ALIVE', 'documented itemResults key was rejected');
  expect(classify('B0DBONLY01', fake(200, { itemsResult: { items: [] } })).klass === 'DEAD', 'absence from items was not DEAD');
  expect(classify('B0DBONLY01', fake(200, { offersV2: { listings: [] } })).klass === 'UNDETERMINED', 'a body with no items array was classified');

  expect(shouldAlert([{ classification: 'ALIVE' }], []) === false, 'ALIVE raised an alert');
  expect(shouldAlert([], []) === false, 'a clean run raised an alert');
  expect(shouldAlert([{ classification: 'DEAD' }], []) === true, 'DEAD did not alert');
  expect(shouldAlert([{ classification: 'UNAVAILABLE' }], []) === true, 'UNAVAILABLE did not alert');
  expect(shouldAlert([{ classification: 'UNDETERMINED' }], []) === true, 'UNDETERMINED did not alert');
  expect(shouldAlert([], ['UK token request failed']) === true, 'a token error did not alert');

  const payload = buildPayload({
    status: 'alert',
    checkedAt: '2026-12-12T00:00:00.000Z',
    summary: { ukDb: emptyTally(), ukRepo: emptyTally(), usRepo: emptyTally(), usSkipped: true },
    failures: [failureView({
      market: 'uk',
      asin: 'B0DBONLY01',
      classification: 'DEAD',
      reason: 'ResourceNotFoundException',
      inDatabase: true,
      repoFiles: ['app/(uk)/example/page.tsx'],
    })],
    error: 'US token request failed',
  });
  expect(Object.keys(payload).join(',') === 'service,checkedAt,status,summary,failures,error', 'payload keys drifted');
  expect(Object.keys(payload.summary).join(',') === 'ukDb,ukRepo,usRepo,usSkipped', 'summary keys drifted');
  expect(Object.keys(payload.failures[0]).join(',') === 'market,asin,classification,reason,inDatabase,repoFiles', 'failure keys drifted');
  expect(payload.service === SERVICE && payload.summary.usSkipped === true, 'payload identity drifted');
  const clean = buildPayload({
    status: 'ok',
    checkedAt: '2026-12-12T00:00:00.000Z',
    summary: payload.summary,
    failures: [],
  });
  expect(!Object.prototype.hasOwnProperty.call(clean, 'error'), 'clean payload included an error field');

  if (failures.length) {
    for (const msg of failures) console.error(`[availability] SELF-TEST FAIL: ${msg}`);
    console.error(`[availability] self-test: ${failures.length} failed`);
    return 1;
  }
  console.log('[availability] self-test: PASS');
  return 0;
}

function printPopulations(pops, { dryRun }) {
  const ukAsins = [...pops.uk.map.keys()];
  const usAsins = [...pops.us.map.keys()];
  const dbAsins = [...pops.dbByAsin.keys()];
  const overlap = ukAsins.filter((asin) => pops.us.map.has(asin)).sort();
  if (dryRun) console.log('[availability] DRY RUN — no Amazon call, no webhook, no writes');
  console.log(`[availability] P1 UK database distinct ASINs: ${dbAsins.length} (available=${pops.db.available})`);
  console.log(`[availability] P2 UK repo distinct ASINs: ${ukAsins.length} across ${pops.uk.fileCount} files (${pops.uk.urlAsins.size} from amazon.co.uk/dp URLs)`);
  console.log(`[availability] P2 UK repo ASINs from lib/: ${asinsUnder(pops.uk.map, 'lib/')} from data/: ${asinsUnder(pops.uk.map, 'data/')}`);
  console.log(`[availability] P2 US repo distinct ASINs: ${usAsins.length} across ${pops.us.fileCount} files (${pops.us.urlAsins.size} from amazon.com/dp URLs)`);
  console.log(`[availability] in both UK and US repo: ${overlap.length}${overlap.length ? ` (${overlap.join(', ')})` : ''}`);
  if (pops.uk.urlAsins.size) {
    console.log(`[availability] UK dp/ URL ASINs: ${[...pops.uk.urlAsins].sort().join(', ')}`);
  }
  if (pops.us.urlAsins.size) {
    console.log(`[availability] US dp/ URL ASINs: ${[...pops.us.urlAsins].sort().join(', ')}`);
  }
  logCrossHost('UK roots contain amazon.com/dp ASINs (not added to the US population)', pops.uk.otherHost);
  logCrossHost('US roots contain amazon.co.uk/dp ASINs (not added to the UK population)', pops.us.otherHost);
  if (usCredentialsConfigured()) console.log('[availability] US credentials: set');
  else console.log(`[availability] ${US_SKIP_LINE}`);
}

function logCrossHost(label, map) {
  if (!map || map.size === 0) return;
  const bits = [...map.entries()].map(([asin, files]) => `${asin} ${[...files].sort().join(',')}`);
  console.log(`[availability] NOTE: ${label}: ${bits.join(' | ')}`);
}

async function loadPopulations() {
  const db = await dbPopulation();
  const uk = scanRepo(UK_REPO_ROOTS, UK_DP_RX, US_DP_RX);
  const us = scanRepo(US_REPO_ROOTS, US_DP_RX, UK_DP_RX);
  const dbByAsin = new Map();
  const invalidDb = [];
  for (const row of db.rows) {
    if (!ASIN_SHAPE.test(row.asin || '')) {
      invalidDb.push(row);
      continue;
    }
    if (!dbByAsin.has(row.asin)) dbByAsin.set(row.asin, []);
    dbByAsin.get(row.asin).push(row);
  }
  return { db, uk, us, dbByAsin, invalidDb };
}

function rowFrom(pair, classification, pops, stamp) {
  const repoMap = pair.market === 'us' ? pops.us.map : pops.uk.map;
  const repoFiles = repoMap.has(pair.asin) ? [...repoMap.get(pair.asin)].sort() : [];
  const dbRows = pops.dbByAsin.get(pair.asin) || [];
  return {
    market: pair.market,
    asin: pair.asin,
    classification: classification.klass,
    reason: classification.why,
    checkedAt: stamp,
    inDatabase: dbRows.length > 0,
    repoFiles,
    dbIds: dbRows.map((r) => r.id).filter(Boolean),
  };
}

function logFailure(row) {
  const db = row.dbIds && row.dbIds.length ? row.dbIds.join(',') : '-';
  const files = row.repoFiles && row.repoFiles.length ? row.repoFiles.join(',') : '-';
  console.log(`[availability] ${row.classification} market=${row.market} asin=${row.asin} db=${db} files=${files} reason=${row.reason}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const args = argv.slice(2);
  const limitArg = args.indexOf('--limit');
  let limit = null;
  if (limitArg >= 0) {
    const n = parseInt(args[limitArg + 1], 10);
    if (!Number.isInteger(n) || n < 0) {
      console.error('[availability] --limit needs a non-negative integer.');
      process.exit(1);
    }
    limit = n;
  }
  const asinsArg = args.indexOf('--asins');
  let namedAsins = null;
  if (asinsArg >= 0) {
    const raw = (args[asinsArg + 1] || '').split(',').map((a) => a.trim()).filter(Boolean);
    const bad = raw.filter((a) => !ASIN_SHAPE.test(a));
    if (!raw.length || bad.length) {
      console.error('[availability] --asins needs a comma-separated list of 10-character ASINs.');
      if (bad.length) console.error(`[availability] rejected: ${bad.join(', ')}`);
      process.exit(1);
    }
    namedAsins = [...new Set(raw)];
  }
  return {
    probe: args.includes('--probe'),
    dryRun: args.includes('--dry-run'),
    selfTest: args.includes('--self-test'),
    testAlert: args.includes('--test-alert'),
    limit,
    namedAsins,
  };
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.selfTest) process.exit(selfTest());
  if (args.testAlert) process.exit(await sendTestAlert());

  if (args.dryRun) {
    printPopulations(await loadPopulations(), { dryRun: true });
    return;
  }

  const missingUk = missingUkCredentialNames();
  if (missingUk.length) {
    await alertAndExit(
      1,
      `MISSING CREDENTIALS: ${missingUk.join(', ')}. These are set in Railway. Run this via \`railway run\` or deploy it. Nothing was called and nothing was written.`
    );
  }

  const ukCreds = credentialPair(MARKETS.uk);
  const ukTok = await getToken(MARKETS.uk, ukCreds);
  if (!ukTok.ok) {
    await alertAndExit(2, `UK token request failed: HTTP ${ukTok.status}. Nothing was checked and nothing was written.`);
  }
  console.log(`[availability] UK token obtained: type=${ukTok.tokenType} expires_in=${ukTok.expiresIn}s length=${ukTok.tokenLength} chars`);

  if (args.probe) {
    await probe(ukTok.token);
    return;
  }

  const usSkipped = !usCredentialsConfigured();
  const pops = await loadPopulations();

  const errors = [];
  if (pops.db.configured && !pops.db.available) {
    errors.push(`UK database fetch failed: HTTP ${pops.db.status}${pops.db.error ? ` ${pops.db.error}` : ''}`);
  }

  let usToken = null;
  if (!usSkipped) {
    const usTok = await getToken(MARKETS.us, credentialPair(MARKETS.us));
    if (!usTok.ok) {
      errors.push(`US token request failed: HTTP ${usTok.status}. US ASINs were not checked.`);
      console.error(`[availability] US token request failed: HTTP ${usTok.status}. US ASINs were not checked.`);
    } else {
      usToken = usTok.token;
      console.log(`[availability] US token obtained: type=${usTok.tokenType} expires_in=${usTok.expiresIn}s length=${usTok.tokenLength} chars`);
    }
  }

  const ukAsins = [...new Set([...pops.dbByAsin.keys(), ...pops.uk.map.keys()])].sort();
  const usAsins = [...pops.us.map.keys()].sort();
  const usRunnable = !usSkipped && usToken;
  const queue = buildQueue({
    ukAsins,
    usAsins,
    namedAsins: args.namedAsins,
    usSkipped: !usRunnable,
    limit: args.limit,
  });

  printPopulations(pops, { dryRun: false });
  if (args.namedAsins) {
    console.log(`[availability] --asins: checking ${queue.pairs.length} market-ASIN pair(s): ${queue.pairs.map((p) => `${p.market}:${p.asin}`).join(', ') || '(none)'}`);
    if (queue.unknown.length) {
      console.log(`[availability] NOTE: not in any population, checked on UK anyway: ${queue.unknown.join(', ')}`);
    }
    if (queue.skippedUs.length) {
      console.log(`[availability] --asins not checked, because US was skipped or its token failed: ${[...new Set(queue.skippedUs)].join(', ')}`);
    }
  }
  console.log(`[availability] checking UK=${queue.pairs.filter((p) => p.market === 'uk').length} US=${queue.pairs.filter((p) => p.market === 'us').length}`);
  console.log(`[availability] batch size ${BATCH_SIZE}, delay ${DELAY_MS}ms between calls`);

  const stamp = new Date().toISOString();
  const results = [];
  for (let i = 0; i < queue.pairs.length; i += BATCH_SIZE) {
    const batch = queue.pairs.slice(i, i + BATCH_SIZE);
    const marketId = batch[0].market;
    if (batch.some((p) => p.market !== marketId)) {
      throw new Error('refusing a mixed-market batch');
    }
    const market = MARKETS[marketId];
    const token = marketId === 'uk' ? ukTok.token : usToken;
    const r = await getItemsWithRetry(token, batch.map((p) => p.asin), market);
    for (const pair of batch) results.push(rowFrom(pair, classify(pair.asin, r), pops, stamp));
    if (i + BATCH_SIZE < queue.pairs.length) await sleep(DELAY_MS);
  }

  for (const row of pops.invalidDb) {
    const raw = typeof row.asin === 'string' ? row.asin : '';
    results.push({
      market: 'uk',
      asin: raw ? raw.slice(0, 32) : '(missing)',
      classification: 'UNDETERMINED',
      reason: 'database asin is not 10 characters of [A-Z0-9]',
      checkedAt: stamp,
      inDatabase: true,
      repoFiles: [],
      dbIds: row.id ? [row.id] : [],
    });
  }

  const ukRows = results.filter((r) => r.market === 'uk');
  const summary = {
    ukDb: tally(ukRows.filter((r) => r.inDatabase)),
    ukRepo: tally(ukRows.filter((r) => pops.uk.map.has(r.asin))),
    usRepo: tally(results.filter((r) => r.market === 'us')),
    usSkipped,
  };

  console.log('[availability] === CLASSIFICATION BY POPULATION — reported separately, never merged ===');
  console.log(formatTally('UK DB', summary.ukDb));
  console.log(formatTally('UK Repo', summary.ukRepo));
  if (usSkipped) console.log('[availability] US Repo: skipped');
  else if (!usToken) console.log(`[availability] US Repo: not checked (${errors.filter((e) => e.startsWith('US token')).join(' ') || 'no US token'})`);
  else console.log(formatTally('US Repo', summary.usRepo));
  console.log(`[availability] summary ${JSON.stringify(summary)}`);

  const failureRows = results.filter((r) => FAILURE_CLASSES.has(r.classification));
  const classOrder = { DEAD: 0, UNAVAILABLE: 1, UNDETERMINED: 2 };
  failureRows.sort((a, b) => a.market.localeCompare(b.market) || classOrder[a.classification] - classOrder[b.classification] || a.asin.localeCompare(b.asin));
  console.log(`[availability] non-ALIVE items: ${failureRows.length}`);
  for (const row of failureRows) logFailure(row);

  const deadUkDb = [];
  for (const row of ukRows) {
    if (row.classification !== 'DEAD') continue;
    for (const dbRow of pops.dbByAsin.get(row.asin) || []) {
      if (dbRow.is_active === true) deadUkDb.push(dbRow);
    }
  }
  const deadRepo = failureRows.filter((r) => r.classification === 'DEAD' && r.repoFiles.length > 0);
  console.log(`[availability] DEAD and active in the UK database: ${deadUkDb.length}`);
  console.log(`[availability] DEAD appearing in repo source: ${deadRepo.length} — never auto-acted on.`);

  let exitCode = 0;
  if (!autodeactivateArmed()) {
    console.log('[availability] MODE: REPORT ONLY. AMAZON_AVAILABILITY_AUTODEACTIVATE is not exactly "true". No database row was touched.');
  } else {
    console.log('[availability] MODE: ACT. AMAZON_AVAILABILITY_AUTODEACTIVATE === "true".');
    if (deadUkDb.length > AUTODEACTIVATE_CEILING) {
      console.error(`[availability] REFUSING TO ACT: ${deadUkDb.length} active UK database rows would be deactivated; ceiling is ${AUTODEACTIVATE_CEILING}. Nothing was written.`);
      exitCode = 3;
    } else {
      const outcome = await deactivate(deadUkDb);
      console.log(`[availability] attempted ${outcome.attempted}, landed and confirmed ${outcome.landed}`);
    }
  }

  if (errors.length) exitCode = exitCode || 2;
  const errorText = errors.length ? errors.map(clip).join(' ') : '';
  if (shouldAlert(failureRows, errors)) {
    const status = failureRows.length ? 'alert' : 'error';
    await postAlert(buildPayload({
      status,
      checkedAt: stamp,
      summary,
      failures: failureRows.map(failureView),
      error: errorText || undefined,
    }));
  } else if (process.env.AVAILABILITY_ALERT_WEBHOOK_URL) {
    console.log('[availability] webhook not called: no failures');
  } else {
    console.log('[availability] webhook not set; no failures to send');
  }

  if (exitCode) process.exit(exitCode);
}

main().catch(async (err) => {
  const message = clip(err && err.message ? err.message : err);
  console.error('[availability] UNEXPECTED FAILURE:', message);
  console.error('[availability] Failure posture: nothing was written. No fallback, no zero,');
  console.error('[availability] no stale figure presented as live.');
  try {
    await postAlert(buildPayload({
      status: 'error',
      checkedAt: new Date().toISOString(),
      summary: {
        ukDb: emptyTally(),
        ukRepo: emptyTally(),
        usRepo: emptyTally(),
        usSkipped: !usCredentialsConfigured(),
      },
      failures: [],
      error: message,
    }));
  } catch { /* a webhook failure must not replace exit 4 */ }
  process.exit(4);
});
