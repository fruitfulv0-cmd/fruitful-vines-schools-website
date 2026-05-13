# Paystack Admissions Flow

This document describes how parents/guardians pay for and download Fruitful
Vines Schools application forms. The website does **not** handle full
enrolment, document upload, or student data collection — it only takes
payment for a blank application form and unlocks the download after
verification.

## Corrected admissions process

1. Parent/guardian inquires via email, phone, or WhatsApp.
2. Parent/guardian pays for the application form online.
3. Backend verifies the payment and unlocks the matching form download.
4. Parent/guardian completes the form offline.
5. Parent/guardian submits the completed form by email or WhatsApp.

## Products and prices

| productType    | Label                                       | Price    | amountKobo |
| -------------- | ------------------------------------------- | -------- | ---------- |
| `primary_dorm` | Primary School / Dorm Application Form      | ₦10,000  | 1,000,000  |
| `secondary`    | Secondary School Application Form           | ₦15,000  | 1,500,000  |

Source of truth: `src/lib/payments/products.ts`. The frontend may only send a
`productType` — the backend looks up the amount in this map. The frontend
cannot influence the amount charged.

## Payment flow

```
[Admissions page]
   -> [Parent picks form + enters name/email/phone]
   -> POST /api/paystack/initialize
        - validates productType
        - decides amount server-side
        - generates reference (FVS-APP-YYYYMMDD-XXXXXXXXXX)
        - calls Paystack /transaction/initialize
        - returns authorization_url
   -> Browser redirects to Paystack checkout
   -> Paystack redirects back to /admissions/payment/callback?reference=...
   -> Callback page calls GET /api/paystack/verify
        - calls Paystack /transaction/verify
        - confirms status=success, amount, currency, metadata.productType
        - returns downloadUrl on success
   -> Parent clicks Download Form (GET /api/admissions/download)
        - re-verifies with Paystack
        - redirects to the matching PDF
```

In parallel, Paystack pushes `charge.success` to `POST /api/paystack/webhook`,
which verifies the `x-paystack-signature` header (HMAC SHA512 of the raw body
with `PAYSTACK_SECRET_KEY`) and marks the payment success idempotently. This
is the recovery path when the browser callback fails.

## Environment variables

```
PAYSTACK_MODE=test                   # or "live"
PAYSTACK_TEST_PUBLIC_KEY=pk_test_...
PAYSTACK_TEST_SECRET_KEY=sk_test_...
PAYSTACK_LIVE_PUBLIC_KEY=pk_live_...
PAYSTACK_LIVE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_SITE_URL=https://fruitfulvineschools.org
```

A single `PAYSTACK_SECRET_KEY` is also honoured if you prefer the simpler
scheme. The secret key is only used in server routes — never bundled to the
browser.

## Routes

| Route                                | Method | Purpose                                   |
| ------------------------------------ | ------ | ----------------------------------------- |
| `/api/paystack/initialize`           | POST   | Create a Paystack transaction             |
| `/api/paystack/verify`               | GET    | Server-side verification of a reference   |
| `/api/paystack/webhook`              | POST   | Receive `charge.success` from Paystack    |
| `/api/admissions/download`           | GET    | Re-verifies, redirects to the form PDF    |
| `/admissions`                        | GET    | The new admissions page (UI)              |
| `/admissions/payment/callback`       | GET    | Verifies and shows the download/retry UI  |

## Incomplete transaction handling

The verify and download routes always call Paystack directly, so a parent who
loses their browser tab can return with their reference and still unlock the
form. The webhook is the server-to-server backup for cases where Paystack
fails to redirect the browser.

If a parent says they were debited but cannot download:

1. Ask them for the reference (it is shown on the callback page and emailed
   by Paystack).
2. Visit `/admissions/payment/callback?reference=FVS-APP-...` to re-verify.
3. If verification still says pending or failed, log into the Paystack
   dashboard, find the transaction, and confirm its status. If it actually
   succeeded, contact Paystack support; if it was abandoned/failed, the
   parent must try again.

## Persistence

This v1 does not require a database. `src/lib/payments/paymentStore.ts` is an
in-memory map used only to deduplicate webhook side-effects within a single
Node process; it is lost on redeploy. Downloads remain safe across restarts
because every verify call hits Paystack directly.

Before production, replace `paymentStore.ts` with a real persistence layer
(Postgres + Prisma is a natural fit given the repo's portal). Suggested
schema:

```
payments (
  id, reference UNIQUE, productType, productLabel,
  amountKobo, currency, payerName, payerEmail, payerPhone,
  status, paystackTransactionId, paystackStatus, paidAt,
  createdAt, updatedAt, downloadCount, lastDownloadAt,
  rawWebhookEvent JSONB, verificationError TEXT
)
```

## Switching from test to live

1. Activate the Paystack business account and confirm the school payout bank
   account.
2. Add `PAYSTACK_LIVE_*` keys to the production environment.
3. Set `PAYSTACK_MODE=live`.
4. Configure the live webhook URL in the Paystack dashboard to
   `https://fruitfulvineschools.org/api/paystack/webhook`.
5. Run one small real transaction (₦100 test product on a side route, or a
   ₦10,000 primary form) end-to-end: pay, verify, download.
6. Only after the real transaction succeeds, announce the flow to parents.

## Manual QA checklist

Use Paystack test mode and the test cards from the Paystack docs.

1. Open `/admissions`. Confirm: no Send Message form, no required-documents
   list, no contact/enquiry inputs, no enrolment fields, no document upload
   instructions.
2. Confirm the new four-step process is visible.
3. Click **Pay & Download Primary Form**. Enter name/email/phone. Confirm
   Paystack checkout shows ₦10,000.
4. Complete a successful test payment. Confirm only the Primary form
   download is shown.
5. Repeat with **Pay & Download Secondary Form**. Confirm ₦15,000 and only
   the Secondary form download.
6. Close the Paystack checkout before paying. Confirm no form unlocks.
7. Trigger a failed payment (use a failure test card). Confirm no form
   unlocks and the failure UI shows.
8. From a successful payment URL, click **Verify Again** — should remain
   successful.
9. Try `?reference=FVS-APP-bogus` on the callback page. Confirm failed UI.
10. Try `/api/admissions/download?reference=<primary_ref>&productType=secondary`.
    Confirm 403.
11. Replay a `charge.success` webhook twice. Confirm the second call returns
    a 200 with `idempotent: true` and creates no duplicate record.
12. Send a webhook with a tampered signature. Confirm 401.
13. Confirm the support copy tells the parent to contact the school with
    their payment reference if anything goes wrong.

## How staff should help a debited parent

1. Ask for the reference (format: `FVS-APP-YYYYMMDD-XXXXXXXXXX`).
2. Open the Paystack dashboard, search for that reference.
3. If it is `success`, send them
   `https://fruitfulvineschools.org/admissions/payment/callback?reference=<ref>`
   — they can re-verify and download.
4. If it is `failed` or `abandoned`, ask them to try again from
   `/admissions`. No form will be unlocked until a successful payment.
5. If Paystack shows a debit on the customer's bank but no successful
   transaction on the dashboard, escalate to Paystack support; do not
   manually unlock the form.
