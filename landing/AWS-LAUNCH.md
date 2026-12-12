# Launching GRAVITAS as a Business on Amazon AWS

This guide covers how to deploy the **`landing/`** marketing site and **`web/`** PWA on **Amazon AWS**, plus the exact backend steps needed to turn GRAVITAS into a paying **B2C Freemium + Pro** SaaS business.

---

## 1. Before You Deploy: Configure `landing/config.js`

Open [config.js](./config.js) and set your production URLs and pricing:

```js
window.GRAVITAS_LANDING_CONFIG = {
  brandName: "GRAVITAS",
  appUrl: "https://app.yourdomain.com", // where web/ is hosted
  waitlistEndpoint: "https://your-api-id.execute-api.ap-south-1.amazonaws.com/waitlist",
  contactEmail: "hello@yourdomain.com",
  pricing: {
    INR: { symbol: "₹", proMonthly: 299, proYearlyMonthlyEquivalent: 225, proYearlyTotal: 2699 },
    USD: { symbol: "$", proMonthly: 6, proYearlyMonthlyEquivalent: 4.5, proYearlyTotal: 54 }
  }
};
```

---

## 2. Phase 1: Host `landing/` + `web/` on AWS (Fastest Launch)

Because both `landing/` and `web/` are pure static HTML/CSS/JS (no build step required), hosting costs are close to **$0–$2/month** on AWS Free Tier.

### Option A — AWS Amplify Hosting (Easiest, ~10 mins)
1. Push this repository to GitHub (private or public).
2. Open **AWS Amplify Console** -> **Create new app** -> **Host web app**.
3. Create **two Amplify apps** from the same repo (cleanest URL structure):
   - **App 1 (Marketing Landing Page):**
     - Root folder / app root: `Gravitas-main/landing`
     - Custom domain: `yourdomain.com` and `www.yourdomain.com`
   - **App 2 (GRAVITAS PWA):**
     - Root folder / app root: `Gravitas-main/web`
     - Custom domain: `app.yourdomain.com`
4. Amplify automatically provisions **free HTTPS SSL certificates**, global CDN caching, and auto-redeploys whenever you push to `main`.

### Option B — Amazon S3 + CloudFront + Route 53 (Lowest Cost at Scale)
1. Create two private S3 buckets (Block Public Access **ON**):
   - `gravitas-landing-prod` -> upload contents of `Gravitas-main/landing/`
   - `gravitas-app-prod` -> upload contents of `Gravitas-main/web/`
2. Create an SSL certificate in **AWS Certificate Manager (ACM)** in region **`us-east-1`** covering `yourdomain.com`, `www.yourdomain.com`, and `app.yourdomain.com`.
3. Create **two CloudFront distributions** using **Origin Access Control (OAC)** pointing to each bucket, set default root object to `index.html`.
4. **Important for PWA (`web/`):** Set `Cache-Control: no-cache, no-store, must-revalidate` on `web/service-worker.js` and `web/index.html` inside S3 metadata so users always receive new PWA updates immediately instead of stale cached code.
5. Point DNS records (`A` Alias) in **Route 53** to the two CloudFront distributions.

---

## 3. Phase 2: Connect the Early-Access Waitlist Form to AWS

Right now the waitlist form in `landing/script.js` saves leads locally when `waitlistEndpoint` is empty. To store real customer leads in AWS:

1. Create a **DynamoDB** table named `gravitas-waitlist` with partition key `email` (String).
2. Create an **AWS Lambda** function (Node.js 20.x) with permission to `dynamodb:PutItem` on `gravitas-waitlist`:

```js
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "https://yourdomain.com",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.requestContext?.http?.method === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const body = JSON.parse(event.body || "{}");
  const email = String(body.email || "").trim().toLowerCase();
  const name = String(body.name || "").trim();

  if (!name || !email.includes("@")) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid name or email" }) };
  }

  await ddb.send(new PutCommand({
    TableName: "gravitas-waitlist",
    Item: {
      email,
      name,
      goal: String(body.goal || ""),
      currency: String(body.currency || "INR"),
      billingPreference: String(body.billingPreference || "monthly"),
      createdAt: new Date().toISOString()
    }
  }));

  return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
};
```

3. Attach an **Amazon API Gateway (HTTP API)** `POST /waitlist` route to this Lambda.
4. Paste the invoked URL into `landing/config.js` as `waitlistEndpoint`.

---

## 4. Phase 3: Turning `web/` Into a Paid Pro Business on AWS

Inspecting `Gravitas-main/web/app.js` and `Gravitas-main/web/firebase-sync.js`, there are **two critical upgrades** to make before charging Pro users:

### A. Move AI Coach & AI Form Check Behind an AWS Backend Proxy
Currently in `web/app.js`:
- `sendToGemini()` and `analyzeFormVideo()` read a user-entered `googleApiKey` from Profile settings and call Google's Gemini endpoint directly from the browser.
- **Why change this for business:** Paying Pro users should **never** have to create or paste their own Gemini API key, and you must **never** embed your own paid Gemini API key in client-side JS.

**Recommended AWS Architecture:**
- **API Gateway + AWS Lambda (`POST /ai/coach`, `POST /ai/form-check`)**
- Store your server-side Gemini API key (or call **Amazon Bedrock** directly via IAM) inside **AWS Secrets Manager**.
- Lambda checks:
  1. Valid user auth token (Firebase ID token or Amazon Cognito JWT)
  2. Active `pro` subscription flag in DynamoDB / Firestore
  3. Monthly usage quota (rate limiting so one user cannot burn your AI margin)
- For video Form Check clips: generate a short-lived **S3 pre-signed URL** (or send small compressed clips < 6 MB), analyze, and set an **S3 Lifecycle Rule** to auto-delete clips after **24 hours** for user privacy and zero long-term storage cost.

### B. Subscriptions & Payments (India + Global)
- **India (INR / UPI / Cards):** Use **Razorpay Subscriptions** -> Razorpay Webhook hits an AWS Lambda endpoint (`POST /billing/razorpay-webhook`) -> updates `plan: "pro"` + `expiresAt` in your database.
- **Global (USD / International Cards):** Use **Stripe Checkout & Billing Portal** -> Stripe Webhook (`checkout.session.completed`, `customer.subscription.deleted`) hits an AWS Lambda (`POST /billing/stripe-webhook`).

### C. Auth & Database Path (Pragmatic vs. Full AWS)
- **Fastest Launch (Recommended first):** Keep existing Firebase Auth + Cloud Firestore sync (`web/firebase-sync.js`) for Free workout logging while running `landing/`, `web/`, Waitlist, AI Proxy, and Payment Webhooks on **AWS**.
- **Full AWS Migration (Scale stage):** Replace Firebase with **Amazon Cognito** (Auth), **API Gateway + Lambda**, and **Amazon DynamoDB** (`users`, `workouts`, `plans`, `subscriptions`).

---

## 5. Day-1 AWS Safety & Business Checklist

- [ ] **Set AWS Budgets Alert:** In AWS Billing -> Budgets, create a **$5/month** (or Zero-Spend) email alert before launching.
- [ ] **Protect APIs with Throttling:** Enable API Gateway throttling (`Burst` / `Rate` limits) and WAF if traffic scales.
- [ ] **Add Legal Pages:** Publish a Privacy Policy (explicitly explaining workout & Form Check video handling), Terms of Service, and Refund Policy before accepting live payments.
- [ ] **Check `firebase-config.js` Restrictions:** If keeping Firebase Auth/Firestore initially, ensure HTTP referrer restrictions are applied in Google Cloud Console for your production domains (`app.yourdomain.com`).
