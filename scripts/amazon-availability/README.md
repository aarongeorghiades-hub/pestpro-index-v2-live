# Amazon availability check

An internal job. It displays nothing, ships no rendered surface, and is not
imported by any page, component or route.

## What it does

Asks the Amazon Creators API whether each ASIN we reference still exists and can
still be bought, and classifies each one as `ALIVE`, `DEAD`, `UNAVAILABLE` or
`UNDETERMINED`.

UK and US are different populations and are checked on their own stores. An
ASIN is never sent to the other store. The same ASIN in both populations is
checked twice and reported once per market.

- **P1 UK database** — every ASIN in `amazon_products`. The table has no
  country, market or marketplace column (read from `information_schema` on
  2026-12-12), so the whole table is the UK population. The job selects
  `id`, `asin` and `is_active` only.
- **P2 UK repo** — ASINs under `app/(uk)/`, `data/`, `lib/` and `components/`,
  from an `asin="..."` / `asin: "..."` literal or from a literal
  `https://www.amazon.co.uk/dp/<ASIN>` URL. `app/us/lib` is not part of this
  walk; it sits under `app/us/`.
- **P2 US repo** — ASINs under `app/us/`, from the same literal forms or from
  a literal `https://www.amazon.com/dp/<ASIN>` URL.

Checked against:

| Population | Token endpoint | Marketplace | Partner tag | Credentials |
| --- | --- | --- | --- | --- |
| UK | `https://api.amazon.co.uk/auth/o2/token` | `www.amazon.co.uk` | `pestproindex2-21` | `AMAZON_CREATORS_CLIENT_ID`, `AMAZON_CREATORS_CLIENT_SECRET` |
| US | `https://api.amazon.com/auth/o2/token` | `www.amazon.com` | `pestproindex2-20` | `AMAZON_CREATORS_US_CLIENT_ID`, `AMAZON_CREATORS_US_CLIENT_SECRET` |

If either US credential is absent, the job does not check US ASINs on
`amazon.co.uk`. It prints one line:

```text
US skipped: AMAZON_CREATORS_US_CLIENT_ID / AMAZON_CREATORS_US_CLIENT_SECRET not set
```

and sets `usSkipped: true` on the summary. That is not a failure. A later run
with the US credentials set starts checking `amazon.com`.

## What it stores

The ASIN, the classification, the reason, a timestamp, and where it appears in
our own repository or database. **Nothing else.** No title, no description, no
image, no image URL, and no price.

Amazon's licence lets us keep ASINs indefinitely, caps other product
advertising content at 24 hours, and forbids caching images at all. Staying at
ASIN-plus-classification keeps this job clear of that rule rather than trying to
comply with it. The price sub-resource is never requested, so a price never
enters the process. Credentials and the webhook secret are never printed.

## Logs

The weekly run prints a tally per population and then one line per ASIN that is
not `ALIVE`. It does not pretty-print the full report. A full JSON dump of
every ASIN overflowed Railway's 500 logs/sec limit and dropped the failure
lines. `ALIVE` rows stay off the log. The tally line is the count; the failure
line carries the ASIN, the classification, the market, the database id or `-`,
the repo paths or `-`, and the reason.

## Webhook

Optional. Read from `AVAILABILITY_ALERT_WEBHOOK_URL` and
`AVAILABILITY_ALERT_WEBHOOK_SECRET`.

A run with no `DEAD`, no `UNAVAILABLE`, no `UNDETERMINED` and no token or
runtime error does **not** call the webhook, even when the URL is set. US
skipped because the credentials are unset is not a failure.

When at least one of those failures exists, the job `POST`s
`Content-Type: application/json` with
`Authorization: Bearer <AVAILABILITY_ALERT_WEBHOOK_SECRET>`:

```json
{
  "service": "amazon-availability",
  "checkedAt": "2026-12-12T00:00:00.000Z",
  "status": "alert",
  "summary": { "ukDb": {}, "ukRepo": {}, "usRepo": {}, "usSkipped": false },
  "failures": [
    {
      "market": "uk",
      "asin": "B00EXAMPLE",
      "classification": "DEAD",
      "reason": "ResourceNotFoundException",
      "inDatabase": true,
      "repoFiles": []
    }
  ]
}
```

`status` is `alert` when a classification failed, `error` when the run itself
failed before a classification (missing UK credentials, token rejected,
database read failed, or an unexpected throw), and `error` is also set as a
string field when a configured market could not be checked. A webhook
delivery failure is logged as an HTTP status or `timed out`. It does not
change the run's exit code, and the secret is not printed.

`--test-alert` sends the same shape with `status: "test"` and an `error`
string that starts `TEST ALERT`. It does not call Amazon. Exit `0` when the
endpoint returns a 2xx, exit `1` when the URL is unset, exit `5` when delivery
fails.

## Running it

Credentials live in Railway and nowhere else. They are deliberately absent from
`.env.local`.

```bash
node scripts/amazon-availability/check.mjs --self-test
node scripts/amazon-availability/check.mjs --dry-run
railway run node scripts/amazon-availability/check.mjs
railway run node scripts/amazon-availability/check.mjs --probe
railway run node scripts/amazon-availability/check.mjs --limit 20
railway run node scripts/amazon-availability/check.mjs --asins B0CSK61L94,B002Q0ZB9M
AVAILABILITY_ALERT_WEBHOOK_URL=... AVAILABILITY_ALERT_WEBHOOK_SECRET=... \
  node scripts/amazon-availability/check.mjs --test-alert
```

`--dry-run` and `--self-test` do not call Amazon and do not send the webhook.
`--dry-run` prints the population counts, including literal `/dp/` ASINs and
whether the US credentials are set. `--self-test` checks the extractors, the
UK/US queue rules, the alert rule, and the payload shape.

`--asins` takes a comma-separated list and checks exactly those ASINs, in the
order given. It wins over `--limit`. Anything that is not exactly ten
characters of `[A-Z0-9]` is rejected and the job exits non-zero — it never
constructs, infers or silently drops an ASIN. Each named ASIN is routed by the
population it belongs to. One that belongs to both is checked on both stores.
One that belongs to neither is checked on the UK store and named in the log.
A US-only ASIN is not checked on `amazon.co.uk` when US is skipped.

`--limit N` keeps the first N checks of a full run. UK checks come first, so a
small limit stays inside the UK population.

It writes nothing to disk. `node:fs` is imported read-only — `readFileSync`,
`readdirSync`, `statSync` — and the report goes to stdout. The only non-GET
requests it makes are the OAuth `POST`, the `getItems` `POST`, the optional
alert `POST`, and the interlock's `PATCH`, which is unreachable unless the
interlock is armed.

Run without the UK credentials and it exits non-zero, naming which one is
missing, having called nothing on Amazon and written nothing.

## Batch size is 1, deliberately

The documented maximum is 10 identifiers per `getItems` call. This job sends
one. A batch is also refused if it ever contains both markets.

Step A probed whether a bad ASIN spoils the result for good ASINs sharing its
call. An out-of-stock ASIN does not — all three came back correctly together.
But no genuinely non-existent ASIN was ever tested, because constructing an
ASIN to test with is banned in this project, so the not-found case is
**unproven**. Unproven means one ASIN per call. One call per ASIN per market,
once a week, is still small beside a misclassification.

## Pacing

Amazon publishes **no** requests-per-second figure. Do not cite one. What the
documentation publishes is the failure mode: `429 ThrottleException` with an
optional `retryAfterSeconds`. The 1,100 ms delay in this job is our own
conservative choice, not Amazon's number. No rate-limit headers appeared on any
observed response.

## The safety interlock

Selected by `AMAZON_AVAILABILITY_AUTODEACTIVATE`:

- absent, or anything other than the exact string `true` → **report only**. No
  database write of any kind.
- exactly `true` → **act**. Every ASIN classified `DEAD` on the **UK** store
  that exists in `amazon_products` with `is_active = true` is set to
  `is_active = false`, scoped by primary key, one column, one row at a time.
  Each row's `is_active` flag is read before the write and again after it. A
  `200` is never trusted on its own, because an RLS-blocked update returns
  `200` with `content-range: */0` while a landed one returns `0-0/1`.

Hard ceiling: if more than **10** UK database rows would be deactivated in one
run, the job does nothing, writes the report and exits loudly. A run proposing
mass deactivation is a bug until proven otherwise.

US classifications never write. Repo-population ASINs are **never** auto-acted
on. A code change is never automatic; they are reported for a human ruling.

This variable is set nowhere — not in Railway, not in any file, not as a
default. Arm it only after inspecting a clean report-only run.

## Scheduling — needs one dashboard action

Weekly is the agreed cadence. Railway's CLI exposes no cron command, and this
repo has no GitHub Actions workflows, so the schedule cannot be wired from here
without guessing at infrastructure. The job is fully invokable; the schedule is
one dashboard action:

1. Open the Railway dashboard, project **observant-celebration**.
2. **New** → **GitHub Repo** → this repository. This creates a second service
   alongside `pestpro-index-v2-live`; the website service is untouched.
3. Name it something like `availability-check`.
4. **Settings** → **Deploy** → **Custom Start Command**:
   `node scripts/amazon-availability/check.mjs`
5. **Settings** → **Deploy** → **Cron Schedule**: `0 4 * * 1`
   (04:00 UTC every Monday).
6. **Variables** → add `AMAZON_CREATORS_CLIENT_ID`,
   `AMAZON_CREATORS_CLIENT_SECRET`, `NEXT_PUBLIC_SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY`. Add `AMAZON_CREATORS_US_CLIENT_ID` and
   `AMAZON_CREATORS_US_CLIENT_SECRET` when the US Creators credentials exist.
   Until those two are set, Monday's run skips US and does not classify US
   ASINs against `amazon.co.uk`. Optionally add `AVAILABILITY_ALERT_WEBHOOK_URL`
   and `AVAILABILITY_ALERT_WEBHOOK_SECRET`. Reference the existing service's
   variables rather than pasting a secret again.
7. Do **not** add `AMAZON_AVAILABILITY_AUTODEACTIVATE`.

A cron service on Railway runs the command and exits; it does not serve traffic.

### Why not an API route

An HTTP trigger would have to live under `app/`, and an unauthenticated route
that hits a rate-limited vendor API is a defect. The alert webhook is outbound
only. If an inbound trigger is wanted later it must require a secret header —
name the env var, do not set it — and that is a separate decision rather than
something to slip in here.
