# Mohan Traders Website: Owner Maintenance Guide (Hinglish)

Yeh guide Mohan Traders ke owner ke liye hai, jinhe coding ka zyada anubhav nahi hai.
Yahan batya gaya hai ki website par kaun si jaankari kahan badalni hai, kya
nahi badalna, aur badalne ke baad kaise check karna hai.

---

## 0. Sabse zaroori baat (pehle padh lein)

**Yeh admin panel nahi hai.** Abhi website par kuch bhi badalne ke liye
code ki files (jaise `shared/business.ts`) edit karni padti hain. Yeh
"click karo aur badal jao" wala system nahi hai.

Iska matlab:

- Chhote text ya phone number ke liye aap khud file edit kar sakte hain, agar
  aap dhyan se kaam karein. Har change ke baad **website ko dobara build aur
  deploy karna zaroori hai**, warna naya content live nahi hoga.
- Layout, naye page, naye form field, design ya koi naya feature add karna
  **developer ka kaam hai**.
- Galat change se website toot sakti hai (build fail, contact form band, ya
  page blank). Isliye har change se pehle backup lein (section 3 dekhein).

**Ek naazuk baat:** Kuch jaankari (jaise address) abhi kuch pages ke andar
seedhe likhi hui hai, sirf ek jagah nahi. Neeche har item ke saath yeh likha
hai. Agar koi shak ho, developer se poochein.

---

## 1. Files ko samajhne ke liye ek chhota naksha

| File / folder | Kya hai | Kab badlein |
|---|---|---|
| `shared/business.ts` | Company ka naam, phone, WhatsApp, email, address, map, experience | Business ki basic jaankari badalni ho |
| `src/config/siteContent.ts` | Menu (navigation), FAQ, services, "kyun hum", process steps, photos ka alt text | Content aur FAQ badalni ho |
| `src/config/seo.ts` | Har page ka title aur description (Google par dikhta hai) | SEO title/description badalna ho |
| `src/index.css` | Rang (colours) | Brand colour badalna ho (risky) |
| `public/images/` | Website ki photos | Photo badalni ho |
| `public/` (baaki files) | Logo, favicon, social sharing image | Icon ya share image badalni ho |
| `.env` (server par) | Secret keys aur server settings | Email ya Turnstile setup (developer se karwayein) |

---

## 2. Har change ka tareeka

Har item ke liye: **file**, **property**, **example**, **kya badlein**, **kya na badlein**,
**kaise check karein**, **rebuild/redeploy**, aur **risk** (Low / Medium / High).

Example mein sab kuch **fictional** (kaalpanik) hai. Asli numbers ya address
is example se mat badlein.

### A. Website ki jaankari

#### A1. Company ka naam
- **File:** `shared/business.ts`
- **Property:** `BUSINESS.name` (aur `legalDescriptor`, `tagline`)
- **Example:** `name: 'Sample Traders'`
- **Kya badlein:** Naam ke saath yeh bhi dekhein ki page titles (A17/A18) mein "Mohan Traders" likha hai. Woh `src/config/seo.ts` mein alag se likha hai, isliye wahan bhi badlein.
- **Kya na badlein:** Naam badalne se pehle developer se poochein. Yeh SEO, emails aur structured data ko asar karta hai.
- **Verify:** `npm run dev` chala kar header, footer aur browser tab title dekhein.
- **Rebuild/redeploy:** Haan.
- **Risk:** High

#### A2. Primary phone number
- **File:** `shared/business.ts`
- **Property:** `PRIMARY_PHONE_E164` (file ke upar, "Editable values" section mein)
- **Example:** `const PRIMARY_PHONE_E164 = '+919000000001';`
- **Format:** `+91` ke baad seedha 10 digit number. Space ya dash nahi.
- **Kya badlein:** Sirf is ek line ko badlein. Display format (`+91 9000000001`), call link (`tel:`) aur WhatsApp number apne aap update ho jaate hain.
- **Kya na badlein:** Dhyan rakhein ki **WhatsApp number abhi isi number se jud hua hai**. Agar WhatsApp alag number par chahiye, toh developer ko kehna padega.
- **Verify:** Header ka phone link, footer, `/contact-us` aur WhatsApp button par click karke sahi number khulta hai ya nahi dekhein. Yeh test sirf test device par karein, real call na karein jab tak zaroori na ho.
- **Rebuild/redeploy:** Haan.
- **Risk:** High (customer ka call yahin se aata hai)

#### A3. Doosra (alternative) phone number
- **File:** `shared/business.ts`
- **Property:** `ALT_PHONE_E164`
- **Example:** `const ALT_PHONE_E164 = '+919000000002';`
- **Kya na badlein:** Format `+91` se shuru hona chahiye. Agar number Bharat ke bahar ka hai, toh display format waisa hi dikhega jaisa aap likhte hain.
- **Verify:** FAQ page (homepage) aur `/contact-us` par naya number dikhe.
- **Rebuild/redeploy:** Haan.
- **Risk:** High

#### A4. WhatsApp number
- **File:** `shared/business.ts`
- **Property:** `contact.whatsappNumber` (apne aap `PRIMARY_PHONE_E164` se banta hai)
- **Kya badlein:** Seedha yahan se nahi badal sakte. Abhi yeh primary phone se judaa hai. Alag number chahiye toh developer se kahein.
- **Kya na badlein:** `wa.me` ke baad sirf digits hone chahiye (country code ke saath, jaise `919000000001`).
- **Verify:** Desktop par WhatsApp button aur mobile bottom bar ke WhatsApp button par click karke sahi chat khulta hai ya nahi.
- **Rebuild/redeploy:** Haan.
- **Risk:** High

#### A5. Public email address
- **File:** `shared/business.ts`
- **Property:** `contact.email` **aur** `contact.emailHref` (dono badalna zaroori hai)
- **Example:** `email: 'sample@example.com'` aur `emailHref: 'mailto:sample@example.com'`
- **Kya na badlein:** Yeh public email hai. Enquiry emails kahan jayen, yeh alag setting hai (`ENQUIRY_RECIPIENT_EMAIL`, server `.env` file mein). Woh developer se badlwayein.
- **Verify:** Footer aur `/contact-us` par email link par click karke mail app mein sahi address dikhe. Test email koi real customer ko na bhejein.
- **Rebuild/redeploy:** Haan.
- **Risk:** High

#### A6. Business address
- **File:** `shared/business.ts`
- **Property:** `FULL_ADDRESS` (puri address), `ADDRESS` (line1, city, state, country)
- **Example:** `const FULL_ADDRESS = 'Sample Market, Sample City, Sample State, India';`
- **Kya badlein:** Dono jagah (`FULL_ADDRESS` aur `ADDRESS`) ek saath badlein.
- **Address kahan dikhta hai:** Header aur top bar par address **nahi** hai (sirf phone aur WhatsApp). Hero (homepage ka upar wala hissa) mein bhi address nahi hai, sirf "Karnal, Haryana". Puri address sirf **Footer** aur **Contact Us** page par dikhti hai.
- **Kya na badlein:** Address ka kuch hissa pages ke text mein seedha likha hai, isliye yeh jagah bhi badlein:
  - `src/components/Footer.tsx` (line ~21 aur ~93, map ka title)
  - `src/pages/ContactUsPage.tsx` (line ~131 aur ~139)
  - `src/config/seo.ts` (Contact page ka description, aur "Gur Mandi Road, Chaura Bazar" wale kuch jagah)

  Yeh kaam developer se karwana behtar hai. Agar aap khud karein, toh `Ctrl+F` se "Gur Mandi Road, Chaura Bazar" search karke sab jagah badlein.
- **Verify:** Map (contact page) naye address par dikhe. Footer aur contact page par address match karein.

#### A6a. Hero video aur poster (homepage ka upar wala video)
- **Video file:** `public/videos/hero-sugar-loop.mp4` (chhoti, muted loop video, ~10–15 sec, H.264 mp4). Is naam se upload karein, code badalne ki zarurat nahi.
- **Poster (video load hone se pehle dikhne wali photo):** `public/images/hero-poster.jpg`.
- **Video nahi hai to:** Poster photo hi dikhti hai, layout nahi hilta. Video ki file missing hone par website kharab nahi hoti.
- **Verify:** Homepage khol kar 2–3 second mein video chalni chahiye. Mobile par bhi check karein.
- **Rebuild/redeploy:** Haan.
- **Risk:** High

#### A7. Google Maps location
- **File:** `shared/business.ts`
- **Property:** `contact.mapsEmbedUrl` aur `contact.mapsDirectionsUrl`
- **Kya badlein:** Yeh dono address se apne aap bante hain. Address badalne se map bhi badal jaata hai (A6 dekhein).
- **Verify:** `/contact-us` par map sahi jagah dikhaye. "Get directions" link Google Maps mein sahi location khole.
- **Note:** Google Maps aur fonts bahar ki websites se aate hain. Agar internet block ho ya cookies ki wajah se map na dikhe, toh yeh website ki galti nahi hai.
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

#### A8. Business description
- **File:** `shared/business.ts`
- **Property:** `organizationDescription` aur `localBusinessDescription` (Google ke structured data ke liye)
- **Example:** `localBusinessDescription: 'Sample sugar trading house in Karnal.'`
- **Kya badlein:** Simple aur sach likhein. Kuch claims (jaise experience) Google par dikh sakte hain.
- **Kya na badlein:** Naye claims (jaise "No. 1", "Best price") mat likhein jo aap sach mein saabit nahi kar sakte.
- **Verify:** Page source mein `application/ld+json` block dekhein, ya developer se check karwayein.
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

#### A9. Experience claim (kitne saal)
- **File:** `shared/business.ts`
- **Property:** `experienceYears`, `experienceBadge`, `tagline`
- **Example:** `tagline: 'Building Trust Through Trade for Over 30 Years.'`
- **Kya na badlein:** Saal ka number sach hona chahiye. Yeh SEO description (`src/config/seo.ts`) aur kuch pages ke text mein bhi "40+" ya "40 years" likha hai. Woh bhi badlein, warna website par alag-alag saal dikhenge.
- **Verify:** Homepage, About Us aur header badge par same number dikhe.
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

#### A10. Experience aur tagline ke text ke jagah (pages ke andar)
- Kuch text seedha pages mein likha hai, jaise `src/pages/HomePage.tsx`, `src/pages/AboutUsPage.tsx`.
- Yeh sirf developer ya guide ke saath karein.
- **Risk:** Medium

### B. FAQ (sawal-jawab)

#### B1. FAQ badalna ya naya sawal jodna
- **File:** `src/config/siteContent.ts`
- **Property:** `FAQ_ITEMS` (har item mein `question` aur `answer`)
- **Example:**
  ```ts
  {
    question: 'Sample: kya aap chhoti quantity bhejte hain?',
    answer: 'Sample: haan, quantity ke baare mein call karke poochein.',
  },
  ```
- **Kya badlein:** Sawal aur jawab. Ek hi file mein badlne se homepage ka FAQ aur Google ke FAQ structured data dono badal jaate hain. Dono alag nahi hote.
- **Kya na badlein:** Jawab mein phone ya email `${BUSINESS.contact...}` wali form mein rakhein, taaki woh shared jaankari se aaye. Seedha number likhne se woh purana reh sakta hai.
- **Kya na badlein:** Trailing comma aur quotes (`'`) ka dhyan rakhein. Ek bhi galti se build fail ho sakta hai.
- **Verify:** Homepage par FAQ khol kar sawal aur jawab dekhein. Keyboard se bhi check karein (Tab aur Enter).
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

### C. Services aur homepage content

#### C1. Homepage services
- **File:** `src/config/siteContent.ts`
- **Property:** `HOME_SERVICES`
- **Kya badlein:** Service ka title aur description.
- **Kya na badlein:** Service ka link (`href`) jab tak page exist na kare.
- **Verify:** Homepage par service cards dekhein.
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

#### C2. "Kyun hum" (Why choose us) points
- **File:** `src/config/siteContent.ts`
- **Property:** `WHY_CHOOSE_BENEFITS`
- **Risk:** Medium

#### C3. Industries aur process steps
- **File:** `src/config/siteContent.ts`
- **Property:** `INDUSTRIES_SERVED`, `BUSINESS_PROCESS_STEPS`
- **Risk:** Medium

#### C4. Sugar Supply page ki services
- **File:** `src/pages/SugarTradingSupplyPage.tsx`
- **Note:** Yeh page ka content seedha file mein likha hai (`siteContent.ts` mein nahi). Badalne ke liye developer se karwayein.
- **Risk:** Medium

### D. Navigation (menu)

#### D1. Menu ke label aur link
- **File:** `src/config/siteContent.ts`
- **Property:** `NAV_LINKS` (har item mein `label` aur `href`)
- **Example:** `{ label: 'Sample Page', href: '/sample-page' }`
- **Kya na badlein:** `href` ka page exist karna chahiye. Naya route add karne ke liye developer chahiye.
- **Verify:** Header menu, mobile drawer aur footer mein link sahi khule.
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

### E. Photos (images)

#### E1. Photo badalna (same naam se)
- **File:** `public/images/`
- **Kya karein:** Nayi photo ko **same file name** se save karein aur purani file ki jagah rakh dein.
- **Kya na badlein:** File ka naam aur extension (`.jpg`) same rakhein. Photos ko zyada bada (MB) mat rakhein, warna site slow hogi.
- **Verify:** Har page par photo dikhe. Browser mein `/images/file-name.jpg` kholkar dekhein.
- **Rebuild/redeploy:** Haan.
- **Risk:** Low

#### E2. Photo ka naam badalna
- **File:** `src/config/siteContent.ts`
- **Property:** `MEDIA_ASSETS` mein `src` (jaise `/images/hero_sugar_....jpg`)
- **Kya na badlein:** Naam badlein toh `src` bhi badlein, warna photo nahi dikhegi. Developer se karwana behtar hai.
- **Risk:** Medium

#### E3. Photo ka alt text (screen reader aur SEO ke liye)
- **File:** `src/config/siteContent.ts`
- **Property:** `MEDIA_ASSETS.<photo name>.alt`
- **Example:** `alt: 'Sample sugar sacks stacked in a Karnal warehouse'`
- **Kya na badlein:** Alt text chhota aur sach hona chahiye.
- **Risk:** Low

### F. Brand colours

#### F1. Brand colour badalna
- **File:** `src/index.css`
- **Property:** `@theme` block mein `--color-forest`, `--color-gold`, `--color-gold-text` etc.
- **Kya na badlein:** Gold text ka rang kam contrast wala na ho, warna text padhna mushkil hoga. Hamesha check karein.
- **Verify:** Pura site mobile aur desktop par dekhein.
- **Rebuild/redeploy:** Haan.
- **Risk:** High (design aur accessibility dono)

### G. Social sharing image (WhatsApp / Facebook preview)

#### G1. Share image badalna
- **File:** `public/og-mohan-traders.jpg`
- **Size:** 1200 x 630 pixel ke aas-paas.
- **Agar size badle:** `shared/business.ts` mein `SOCIAL_IMAGE` (`width`, `height`, `alt`) bhi badlein.
- **Verify:** Link ko WhatsApp mein paste karke preview dekhein (apne hi chat mein).
- **Rebuild/redeploy:** Haan. Preview badalne mein kuch der lag sakti hai.
- **Risk:** Low

### H. Logo aur favicon

#### H1. Favicon (browser tab ka icon)
- **Files:** `public/favicon.ico`, `public/favicon.svg`, `public/favicon-16x16.png`, `public/favicon-32x32.png`, `public/apple-touch-icon.png`
- **Kya karein:** Same naam se replace karein.
- **Verify:** Browser tab mein naya icon dikhe (purana cache ho sakta hai, section 6.12 dekhein).
- **Rebuild/redeploy:** Haan.
- **Risk:** Low

#### H2. Logo
- **File:** `src/components/BrandLogo.tsx`
- **Kya na badlein:** Logo ka design badalna developer ka kaam hai.
- **Risk:** Medium

### I. SEO titles aur descriptions

#### I1. Page ka title aur description
- **File:** `src/config/seo.ts`
- **Property:** `PAGE_SEO['/about-us'].title` aur `.description` (har page ke liye)
- **Example:** `title: 'About Sample Traders | Sugar Traders in Karnal'`
- **Kya badlein:** Title ~60 characters tak rakhein. Description ~160 characters tak.
- **Kya na badlein:** `/thank-you` aur `/404` par `robots` noindex hi rahna chahiye.
- **Note:** Homepage ka title aur description `index.html` mein bhi likha hai (Google aur fallback ke liye). Dono same rakhein. Ek test isko check karta hai.
- **Verify:** Browser tab title, aur `npm test` (developer se chalwayein).
- **Rebuild/redeploy:** Haan.
- **Risk:** Medium

---

## 3. Routine maintenance (regular kaam)

| Kab | Kya karna hai | Kaun |
|---|---|---|
| **Roz** | Email inbox check karein (enquiry emails aate hain) aur WhatsApp messages dekhein. | Owner |
| **Hafte mein ek baar** | Website khol kar check karein: homepage, contact form (sirf dekhna, real enquiry nahi bhejni), phone aur WhatsApp buttons. Mobile par bhi dekhein. | Owner |
| **Mahine mein ek baar** | Test email aur WhatsApp kaam kar rahe hain ya nahi dekhein. Analytics (agar on hai) dekhein. Backup le lein (section 4). | Owner + developer |
| **Saal mein ek baar** | Domain renewal, hosting renewal, Cloudflare Turnstile aur email provider (Resend/SMTP) ke account check karein. | Owner + developer |
| **Jab zarurat ho** | Software dependencies update (npm packages). Yeh developer ka kaam hai. | Developer |

### Email monitoring
- Enquiry emails us email par aate hain jo server ki setting mein `ENQUIRY_RECIPIENT_EMAIL` ya `shared/business.ts` ke `contact.email` mein hai.
- Spam folder bhi check karein.
- Agar emails aana band ho jaayein, toh developer ko turant batayein (`docs/EMAIL_SETUP.md` dekhein).

### Domain aur hosting
- Domain expire hone se website band ho jaati hai. Renewal reminder set karein.
- Hosting ka bill time par bharein.
- SSL certificate (https) aam taur par apne aap renew hota hai, lekin hosting dashboard mein check karein.

### Analytics
- Analytics sirf tab chalta hai jab visitor "Accept Analytics" par click kare. Yeh privacy ke liye hai.
- Analytics ki settings server ke `.env` mein `GA4_MEASUREMENT_ID` se hoti hain (developer se karwayein).

---

## 4. Safe change process (surakshit tareeka)

1. **Backup lein.** Poora project folder ka copy kisi alag jagah rakhein (jaise Google Drive ka ek folder). Developer se poochein ki Git repository ka kya status hai.
2. **Ek hi cheez ek baar badlein.** Ek file mein ek change, phir check, phir agla change.
3. **Git diff dekhein.** Agar developer ne Git setup kiya hai, toh `git diff` se dekhein ki kya badla. Kisi aur ka text ya number galti se to nahi badla.
4. **Local preview chalayein.** Developer ke saath `npm run dev` chala kar browser mein `http://localhost:3000` par check karein.
5. **Tests chalayein.** `npm test` chalayein (developer se karwayein). Sab tests pass hone chahiye.
6. **Production build.** `npm run build` chalayein. Error aaye toh deploy na karein.
7. **Undo karna.** Agar kuch toot jaye, toh backup se wapas rakhein ya Git mein `git checkout -- <file>` (developer se poochkar).
8. **Credentials ko upload na karein.** `.env` file, API keys, passwords kabhi bhi GitHub, WhatsApp, email ya kisi public jagah par share na karein. `.env` file ko sirf hosting dashboard mein daalein.
9. **AI tools se chhote changes.** Agar aap ChatGPT ya Claude jaise tools se code change karwate hain, toh pehle diff dekh kar hi accept karein. Secret keys unhe mat dikhayein.

---

## 5. Kab developer ki zarurat padegi

### Owner guidance ke saath khud kar sakte hain (Low / Medium risk)
- FAQ ka sawal ya jawab badalna (B1)
- Homepage services ka text badalna (C1)
- Photo same naam se badalna (E1)
- Favicon aur share image badalna (G1, H1)
- Page title aur description badalna (I1)

### Frontend developer ki zarurat (React / TypeScript)
- Naya page ya naya route add karna
- Layout, design ya button style badalna
- Menu ka naya structure
- Photo ka naam ya alt text code mein badalna (E2)
- Logo badalna (H2)
- Address ka text pages mein badalna (A6)
- Brand colour ka asar dekhna (F1)

### Backend developer ki zarurat (Node / Express / server)
- Enquiry form ke fields badalna (naya field add karna)
- Email delivery (Resend ya SMTP) ki setting
- Turnstile (spam protection) ki keys aur setup
- Rate limit ya duplicate protection badalna
- Naya WhatsApp number jo primary phone se alag ho (A4)

### Hosting ya DNS expertise ki zarurat
- Domain ko hosting se jodna (DNS records: A, CNAME, TXT)
- SSL certificate install ya renew karna, agar auto renew na ho
- Server ka restart, PORT aur `SITE_URL` setting
- Google Search Console mein sitemap submit karna
- Email DNS (SPF, DKIM, DMARC) jisse emails spam mein na jaayein

**Imaandari se:** Yeh project ek simple website hai, lekin isme code hai. Config file
edit karna "no-code" admin panel nahi hai. Koi bhi change karne se pehle developer
se ek baar baat zaroor karein, khaaskar jo "High" risk mein hain.

---

## 6. Common problems (aam samasyayein)

### 6.1 Website nahi khul rahi
- Pehle apne phone se aur dusre network par check karein.
- Domain expire toh nahi hua? (section 3)
- Hosting dashboard mein "down" ya "error" dikh raha hai?
- Developer ko server ka log dikhayein.

### 6.2 Contact form kaam nahi kar raha
- Form par "temporarily unavailable" ya "503" type message aata hai: matlab email ya Turnstile ki setting incomplete hai. Developer ko bolein (`docs/EMAIL_SETUP.md` dekhein).
- Visitor ko "could not confirm" message dikhe: pehle email inbox aur spam check karein, phir visitor ko dobara bhejne ko kahein. Duplicate enquiry aa sakti hai.

### 6.3 Email nahi aa rahi
- Spam folder dekhein.
- Email provider (Resend/SMTP) dashboard mein error check karein.
- Server ka `ENQUIRY_RECIPIENT_EMAIL` sahi hai ya nahi, developer se check karwayein.
- Bina developer ke test email na bhejein jo real customer tak pahunch sakti hai.

### 6.4 WhatsApp number galat khul raha hai
- `shared/business.ts` mein `PRIMARY_PHONE_E164` check karein (A4).
- Naya number save karke `npm run build` aur deploy karein.
- Browser ka purana cache clear karein.

### 6.5 Photos nahi dikh rahi
- File name aur `src` (E2) match karein. Chhoti spelling galti bhi photo tod deti hai.
- `public/images/` ke andar file exist karti hai ya nahi, check karein.
- Extension `.jpg` vs `.JPG` ka bhi dhyan rakhein.

### 6.6 Phone number update nahi ho raha
- `shared/business.ts` mein change kiya? Woh sahi file hai?
- Naya build aur deploy kiya? Bina deploy ke purana number hi dikhega.
- Pages ke andar seedha likha number (jaise FAQ ka purana text) toh nahi?

### 6.7 Build fail ho raha hai
- Error message ka pehla line copy karke developer ko bhejein.
- Aam kaaran: JavaScript mein comma, quote (`'`) ya bracket (`}`) missing.
- Last change undo karke dekhein, build chalta hai ya nahi.

### 6.8 npm install fail ho raha hai
- `npm ci` use karein (developer ki setup ke hisaab se). `--legacy-peer-deps` ya `--force` ka use na karein jab tak developer na kahe.
- Node.js ka version check karein (developer se poochein).
- Internet connection aur proxy settings check karein.

### 6.9 Domain expire ho gaya
- Website band ho sakti hai. Domain registrar ke dashboard mein turant renew karein.
- Renewal ke baad DNS propagate hone mein kuch ghante lag sakte hain.

### 6.10 Hosting mein problem
- Hosting provider ka status page dekhein.
- Developer ko log dikhayein.
- Hosting badalne ka faisla developer ke saath lein.

### 6.11 SSL certificate (https) ki problem
- Browser mein "Not secure" ya certificate error dikhe toh domain ka https link check karein.
- Hosting dashboard mein SSL "Active" hona chahiye.
- Renewal ki date dekhein.

### 6.12 Purana content dikh raha hai (cache)
- Browser mein **Ctrl+Shift+R** (Windows) ya **Cmd+Shift+R** (Mac) se hard refresh karein.
- Mobile par browser ka cache clear karein.
- Agar Google par purana title dikh raha hai, toh Google ko update hone mein kuch din lag sakte hain.
- CDN (agar hai) ka cache clear karna developer ka kaam hai.

---

## 7. Yaad rakhne wali baatein

- Ek galat number ya email, ek customer ko kho sakta hai. Har contact change ke baad dono buttons test karein.
- Koi bhi claim (jaise "40 saal") sach hona chahiye.
- Real enquiry ya real WhatsApp message test ke liye na bhejein. Test ke liye developer se test mode karwayein.
- Secret keys (`.env`) kabhi share na karein.
