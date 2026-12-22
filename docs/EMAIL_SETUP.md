# Enquiry Email and Spam Protection Setup

This guide explains how to connect the website enquiry form to email, and how to protect it with Cloudflare Turnstile. Follow it in order. All values shown are placeholders such as `your-domain.example`. Never paste real API keys, passwords, or secret keys into chat, email, tickets, or source files.

Real inbox delivery is **UNVERIFIED** until you have completed section A on your real domain and sent a test enquiry to a test inbox (see A.7). The website can only confirm that the email provider accepted the message. It cannot confirm that the message reached the business inbox or avoided spam folders.

---

## How the enquiry flow works

1. The visitor fills in the form on the contact page or in the popup modal.
2. The browser checks the fields (required values, email format, phone format, privacy consent).
3. The browser sends the form to `POST /api/enquiry` on your server.
4. The server rate-limits the request, checks the hidden honeypot field, validates every field again, verifies the Turnstile token with Cloudflare, and checks for duplicate submissions.
5. The server sends one email through Resend (or SMTP as a fallback).
6. The server reports one of three outcomes:
   - **Accepted:** the provider accepted the email. The visitor sees success and the thank-you page.
   - **Not sent:** the provider or server rejected it. The visitor sees an error, keeps their details, and can retry at once.
   - **Unconfirmed:** the request timed out or the connection dropped, so the email may or may not have been sent. The server does not retry automatically. The visitor is asked to call or use WhatsApp before resubmitting.

---

## A. Resend (primary email provider)

Resend sends the enquiry email. Check Resend's current plans and limits on its own website before you rely on them. This guide does not state prices.

### A.1 Create an account
1. Go to Resend's website and sign up with a business or owner-controlled email address.
2. Confirm the email address when Resend asks you to.

### A.2 Verify your sending domain
A sender address must belong to a domain you have verified in Resend. Sending from an unverified domain fails, or the email may be treated as spam.

1. In the Resend dashboard, open **Domains** and choose **Add Domain**.
2. Enter the domain you own, for example `your-domain.example`. Use the domain that matches your website or business email.
3. Resend shows DNS records to add. They usually include SPF, DKIM, and sometimes a return-path (MX or CNAME) record. Copy the exact values from the Resend dashboard. Do not copy values from this guide.

### A.3 Add the DNS records
1. Open the DNS settings at the company where you registered the domain or manage its DNS (your domain registrar or DNS host).
2. Add each record exactly as Resend shows it. Use the type, name (host), and value shown. Some hosts add the domain name automatically, so do not repeat it.
3. Save the records. DNS changes can take a while to spread, sometimes hours.
4. Return to Resend and select **Verify**. Repeat until every record shows as verified.

If you do not manage the domain's DNS yourself, ask the person who does. Do not share your DNS provider password with anyone outside your business.

### A.4 Choose the sender and recipient addresses
- **Sender (`ENQUIRY_FROM_EMAIL`):** an address on your verified domain, for example `enquiries@your-domain.example`. You can include a display name: `Mohan Traders <enquiries@your-domain.example>`. The sender must be on a verified domain. The server rejects addresses ending in `.example`.
- **Recipient (`ENQUIRY_RECIPIENT_EMAIL`):** the inbox that receives enquiries, for example `enquiries-inbox@your-domain.example`. If you leave it empty, the server uses the business address built into the code.
- The visitor's email address is used only as the **Reply-To** address. It is never used as the sender.

### A.5 Create an API key
1. In the Resend dashboard, open **API Keys** and choose **Create API Key**.
2. Give it a name such as `website-enquiries-production`.
3. Choose the **Sending access** permission. Do not give full access unless you need it.
4. Copy the key once and store it in your hosting provider's secret or environment settings. Resend may not show it again.
5. Never add the key to a file you commit to Git, and never give the key the `VITE_` prefix. Keys with that prefix are sent to every visitor's browser.

### A.6 Configure the variables
Set these in your hosting provider's environment settings (see section D), not in a committed file:

```
RESEND_API_KEY=re_your_key_placeholder
ENQUIRY_FROM_EMAIL=enquiries@your-domain.example
ENQUIRY_RECIPIENT_EMAIL=enquiries-inbox@your-domain.example
```

Restart or redeploy the server after changing these values. The server checks them at startup and prints the problems it finds, without printing the key.

### A.7 Test the setup (safely)
1. Use a test recipient inbox that you control, not the live business inbox, for the first test.
2. Set `ENQUIRY_RECIPIENT_EMAIL` to the test inbox, deploy or run the server, and submit one enquiry through the website with clearly marked test details, for example `Test Person` and `Test Company`.
3. The form should show the success message. The server log should show `[Enquiry] Accepted by resend ref=MT-...`. That line means Resend accepted the email. It does not confirm inbox delivery.
4. Check the test inbox, including the spam or junk folder. Note whether the message arrived there, and whether it arrived in spam.
5. When the test passes, set `ENQUIRY_RECIPIENT_EMAIL` to the live business inbox. Do not send a test enquiry to the live inbox unless the business has agreed.

### A.8 Check delivery status
- **Resend dashboard, Emails or Logs section:** lists each email sent with its status (for example delivered, bounced, or failed). Find the email by the recipient or time of your test.
- **Server log:** every enquiry logs one line with its reference (`MT-YYYYMMDD-XXXXXX`) and outcome. Search the logs for the reference to match a visitor's report.
- **Visitor reports:** ask the visitor for the reference shown on the success or error message, if one was shown. The reference is only in the email and the server log. It is not stored in a database.

---

## B. Cloudflare Turnstile (spam protection)

Turnstile is a free-to-start bot check. Check Cloudflare's current plans on its website before you rely on them.

### B.1 Create an account
1. Go to Cloudflare's website and sign up.
2. Confirm your email address.

### B.2 Create a widget
1. In the Cloudflare dashboard, open **Turnstile** and choose **Add widget**.
2. Give the widget a name such as `Mohan Traders enquiry form`.
3. **Hostnames:** add each domain where the form runs, for example `your-domain.example` and `www.your-domain.example`. Do not add `localhost` to the production widget. Create a separate widget for local testing, or use Cloudflare's documented test keys (section B.5).
4. **Widget mode:** choose the mode Cloudflare recommends for a standard form. Keep the default unless you have a reason to change it.
5. Create the widget. Cloudflare shows a **site key** and a **secret key**.

### B.3 Configure the keys
```
TURNSTILE_SITE_KEY=0x4AAAAAAA_your_site_key_placeholder
TURNSTILE_SECRET_KEY=0x4AAAAAAA_your_secret_key_placeholder
```

- The **site key** is public. The browser needs it to show the widget.
- The **secret key** is private. The server uses it to check each token with Cloudflare. Keep it out of the browser and out of Git.
- Set both keys or neither. If only one is set, the server refuses enquiries and logs an error that names the missing key.

### B.4 Domain configuration
- The widget only works on the hostnames you added in B.2. If the form shows "Security verification could not load," check the hostnames first.
- If you change the domain, add the new hostname to the widget.

### B.5 Local testing
- For local development, you can leave both keys empty. The server then skips verification and prints a warning. This is allowed only outside production.
- To test the widget locally, copy Cloudflare's documented **test keys** from its Turnstile testing documentation into your local `.env` file. Test keys always pass or always fail verification, so they do not protect the form. Never use test keys in production. Never commit `.env`.

### B.6 Production verification
1. Open the live contact page in a private browser window.
2. Confirm the security widget appears above the submit button.
3. Submit a test enquiry to a test inbox (see A.7). The request should succeed.
4. Submit with the widget left unchecked or expired. The form should refuse it and ask you to complete the check again.
5. Check the server log. A rejected token shows a line such as `[Enquiry] Turnstile rejected.` Secret keys are never printed.

---

## C. SMTP fallback

Use SMTP only if you cannot use Resend. SMTP is used only when `RESEND_API_KEY` is empty.

### C.1 When it is needed
- Your business already has a mail provider that gives you SMTP details, and you do not want to add Resend.
- Resend is unavailable for your domain or account.

### C.2 How to configure it
Get the SMTP host, port, username, and password from your mail provider's documentation or admin panel. Then set:

```
SMTP_HOST=smtp.your-provider.example
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=enquiries@your-domain.example
SMTP_PASS=your_smtp_password_placeholder
ENQUIRY_FROM_EMAIL=enquiries@your-domain.example
ENQUIRY_RECIPIENT_EMAIL=enquiries-inbox@your-domain.example
```

- `SMTP_SECURE=true` uses an encrypted connection from the start (usually port 465). Use the settings your provider documents.
- `SMTP_USER` and `SMTP_PASS` must all be set. If only some are set, the server logs an error and refuses enquiries.
- If `ENQUIRY_FROM_EMAIL` is empty, `SMTP_USER` is used as the sender, and it must be an email address.

### C.3 How to disable it safely
1. Remove `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` from the hosting environment, or set them to empty values.
2. Restart the server.
3. Submit a test enquiry to confirm the expected behaviour. With no provider configured, the form shows the fallback contact message and the server log says that no email provider is configured.

If you set `RESEND_API_KEY` as well, Resend takes priority and the server logs a warning that SMTP is ignored.

---

## D. Hosting configuration

Set these in your hosting provider's environment or secrets settings. Do not put real values in files you commit.

| Variable | Required? | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Recommended | `production`. `npm start` sets this automatically. |
| `SITE_URL` | **Required** | Public address, for example `https://www.your-domain.example`. No path or trailing slash. |
| `PORT` | Usually set by the host | Port the server listens on. |
| `TRUST_PROXY` | **Required behind a proxy** | Set to `1` when one proxy or load balancer sits in front of the server. See D.1. |
| `RESEND_API_KEY` | **Required for Resend** | Resend API key. Secret. |
| `ENQUIRY_FROM_EMAIL` | **Required with Resend** | Sender address on a verified domain. |
| `ENQUIRY_RECIPIENT_EMAIL` | Optional | Enquiry inbox. Defaults to the business address in the code. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Only for SMTP | Fallback mail server settings. `SMTP_PASS` is secret. |
| `TURNSTILE_SITE_KEY` | **Required in production** | Public Turnstile site key. |
| `TURNSTILE_SECRET_KEY` | **Required in production** | Turnstile secret key. Secret. |
| `GA4_MEASUREMENT_ID` | Optional | Analytics ID. Loaded only after consent. |
| `GSC_VERIFICATION_TOKEN` | Optional | Search Console verification value (content only). |

### Mandatory for enquiries to work in production
- `SITE_URL`
- One email provider (`RESEND_API_KEY` with `ENQUIRY_FROM_EMAIL`, or the full `SMTP_*` set)
- Both Turnstile keys

Without these, the website still loads. Enquiry submissions return a message that directs visitors to phone and WhatsApp.

### D.1 TRUST_PROXY by hosting architecture
`TRUST_PROXY` tells the server to read the visitor's real IP address from the `X-Forwarded-For` header that a proxy adds. The rate limit depends on it.

- **Server receives connections directly (no proxy in front):** leave `TRUST_PROXY` empty.
- **One proxy or load balancer in front of the server:** set `TRUST_PROXY=1`. Most managed platforms (for example Render, Railway, Fly.io, Heroku, and similar) run the app behind one such proxy.
- **More than one proxy layer (for example a CDN in front of a load balancer):** the hop count is different. Check your provider's documentation for the number of trusted proxies, and set that number.
- **Never set `TRUST_PROXY=true`.** The server refuses to start with it, because clients could then fake their IP address and bypass the rate limit.

Check your hosting provider's documentation for its current proxy architecture. If you are unsure, set `TRUST_PROXY=1` on a managed platform and confirm the rate limit works: send six requests from one browser and check that the sixth is refused.

---

## E. Troubleshooting

### E.1 Enquiry not received
1. Find the reference in the success message or visitor report, or search the server log for the time and the enquiry type.
2. If the log shows `Accepted by resend`, check the Resend dashboard for that email. Check the recipient inbox and its spam folder.
3. If the log shows `Not sent`, the provider rejected the email. Read the reason in the log. Common causes: an unverified sender domain, or an invalid recipient.
4. If the log shows `Delivery unconfirmed`, the email may have been sent. Check the Resend dashboard and the recipient inbox before asking the visitor to resubmit. This avoids duplicate emails.

### E.2 Email going to spam
- Confirm every DNS record from A.3 shows as verified in Resend.
- Use a sender address on your own verified domain. Do not use a free webmail address as the sender.
- Make sure the visitor's email is set as Reply-To, which the server already does when the visitor provides one.
- Ask the recipient to mark the first message as "not spam" so later messages arrive in the inbox.
- Deliverability depends on the mail provider and the recipient's mail system. Test it, and do not assume the result without testing.

### E.3 Invalid configuration
- At startup the server prints `[Enquiry config]` lines. Each line names the variable that needs attention and never prints its value.
- `No email provider configured`: set one provider (see A.6 or C.2).
- `ENQUIRY_FROM_EMAIL must be a valid address on a verified sending domain`: use an address on a verified domain.
- `Turnstile is partly configured`: set both Turnstile keys, or neither.
- After fixing a value, restart the server and read the startup log again.

### E.4 Turnstile not loading
- Check that the domain in the browser address bar is listed in the widget's hostnames (B.2).
- Check that `TURNSTILE_SITE_KEY` is set and that the browser can reach Cloudflare's challenge service. Some corporate networks and content blockers block it.
- If the widget cannot load, the form shows "Security verification could not load." Visitors can still call or use WhatsApp.

### E.5 Submission failures
- **"Security verification failed or expired":** the check expired, usually after waiting several minutes. Complete the check again and resubmit.
- **"Security verification service could not be reached" (HTTP 503):** the server could not reach Cloudflare. Wait a moment and try again. If it keeps happening, check the server's outbound network access.
- **"Too many enquiry submissions" (HTTP 429):** the rate limit is 5 submissions per 10 minutes per IP address. If many visitors share one IP address, check `TRUST_PROXY` (D.1).
- **"This enquiry is already being sent" or "already submitted":** a duplicate was blocked on purpose. Wait before resubmitting.
- **"We could not confirm that your enquiry was delivered":** the send was unconfirmed. Check the Resend dashboard and the inbox before resubmitting.

### E.6 Provider quota exceeded
- If the provider returns an error about limits or quota, the server logs `Not sent` with the provider's error name. The visitor sees the fallback message.
- Check your plan's sending limits in the provider's dashboard, and upgrade or wait for the limit to reset as the provider describes.
- Until email is restored, visitors can still call or use WhatsApp.

---

## F. Limits of the current design
- Rate limits and duplicate detection are held in the server's memory. They reset when the server restarts, and each running instance keeps its own counts. Running several instances weakens these protections. Keep one instance unless the design is changed.
- Enquiries are not stored in a database. The only record is the email and the server log line.
- The server can only confirm provider acceptance. It cannot confirm inbox delivery or spam placement.
