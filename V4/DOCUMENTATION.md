# Arpit Ramesan - Portfolio Web Application (V3)
**Production Flask Application Architecture & System Documentation**

---

## 1. System Overview

This repository contains the production portfolio web application for **Arpit Ramesan** (AI Generalist, Backend & Agentic Systems Developer, Digital Storyteller). The application is built using **Python Flask**, with responsive frontends styled using **Tailwind CSS**, subtle cyber-aesthetic glassmorphism, dynamic client-side animations, and secure admin interfaces.

- **Production Domain:** `https://arpitramesansportfolio.pythonanywhere.com/`
- **Framework:** Flask 3.x (with `Flask-Caching`)
- **Hosting Environment:** PythonAnywhere / Linux WSGI
- **Architecture:** Neuro-Symbolic & Cyberpunk theme, progressive disclosure hubs, and modular data separation.

---

## 2. Directory Structure

```plaintext
FLASK/V3/
├── app.py                      # Main Flask application, routes, data configuration, admin auth, telemetry
├── convert_frames.py           # Asset conversion utility for frame sequences & WebP optimization
├── DOCUMENTATION.md            # Comprehensive system & architectural documentation
├── index.html                  # Root landing / static reference
├── log.txt                     # Runtime logging
├── requirements.txt            # Python package dependencies
├── robots.txt                  # Search engine crawling rules & sitemap pointer
├── sitemap.xml                 # XML sitemap for SEO discovery
├── thakol.json                 # Secure key / credential store
├── templates/                  # Jinja2 HTML templates
│   ├── base.html               # Master layout, navigation, global styling, matrix overlays
│   ├── index.html              # Hero landing page ("The Operator") with 3D/coin gateway
│   ├── technical.html          # Engineering hub: Timeline, Certifications, Apps, Research, Services
│   ├── creative.html           # Creative hub: Books, Blogs, World-Building, Photography, Lore
│   ├── privacy.html            # Privacy Policy
│   ├── terms.html              # Terms of Service
│   ├── arminx_login.html       # Operator admin portal login
│   ├── arminx_dashboard.html   # Arminx analytics, telemetry & asset management dashboard
│   └── partials/               # Modular reusable template partials
├── static/                     # Static assets
│   ├── css/                    # Custom styling & font declarations
│   ├── js/                     # Frontend interactivity & 3D canvas scripts (Three.js coin gateway)
│   ├── certificates/           # Verified PDF credentials
│   │   └── previews/           # High-resolution PNG preview thumbnails
│   ├── docs/                   # PDF resumes and formal service briefs
│   ├── img/                    # Static UI icons and avatars
│   └── sequence/               # Pre-rendered animation frame sequences
└── uploads/                    # Protected upload directory for admin asset storage
```

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Backend Framework** | Python 3.10+, Flask 3.0.0 |
| **Caching Layer** | Flask-Caching (`SimpleCache`, 86400s / 24h default TTL) |
| **Styling & UI** | Tailwind CSS (CDN), Material Symbols, Custom Glassmorphism CSS |
| **3D & Visuals** | Three.js (Interactive Coin Navigation Gateway), Canvas Sequence rendering |
| **Authentication** | Flask session-based auth, rate-limiting (`LOGIN_ATTEMPTS`), IP tracking |
| **Telemetry & Security** | In-memory asynchronous visitor tracking (`_track` daemon thread), `BLOCKED_IPS` enforcement |

---

## 4. Application Routes & Endpoints

### 4.1 Public Endpoints
- **`GET /`**: Hero Gateway page featuring "The Operator" persona, bio philosophy, and entrance portals.
- **`GET /technical`**: The Engineering Hub containing:
  - **Certificates Carousel:** Auto-advancing, infinite-looping carousel with high-res PNG previews and PDF links, sorted by global company valuation.
  - **Timeline (`/var/log/timeline`):** Chronological career trajectory including latest role at **AdGram, Edappally** (Sept 2026 - Present), Saspo World Technologies, Incramania, etc.
  - **Core Arsenal & Stack:** Bento-box grouped technologies across Core Backend, AI & Inference Engine, and Creative/Game Tech.
  - **Deployed Applications & Research Papers:** Direct links to live platforms and published defense research.
- **`GET /creative`**: The Creative Universe Hub containing:
  - **World-Building & Lore (`#cat-lore`):** Original Personas and IP tracking (*Worlds Apart We Are*, *12 Years of Us*, *Super Sanju*, *Ixir*, *VIPRALIEN*).
  - **Published Books & Thought Blogs:** Links to publications and reflective essays.
  - **Visuals & Photography:** Landscape & portrait responsive galleries.
- **`GET /robots.txt`**: Crawl policy directing search crawlers to `sitemap.xml`.
- **`GET /sitemap.xml`**: XML index of indexed public routes.
- **`GET /privacy` & `GET /terms`**: Standard legal and compliance statements.

### 4.2 Protected Admin Endpoints (`/arminx/*`)
- **`GET / POST /arminx`**: Operator login portal with brute-force delay and rate-limiting.
- **`GET /arminx/dashboard`**: Protected control dashboard with traffic telemetry, visitor stats, and file management.
- **`POST /arminx/upload`**: Secure upload endpoint for updating documents, resume PDFs, or certificates (4MB max payload limit).
- **`GET /arminx/download/<filename>`**: Secure download of internal assets.
- **`POST /arminx/delete/<filename>`**: Removal of files from `uploads/`.
- **`GET /arminx/export/csv`**: Export visitor analytics and log data to CSV.
- **`GET /arminx/logout`**: Terminate operator session.

---

## 5. Key Features & Implementation Details

### 5.1 Certificates Carousel (Ordered by Global Valuation)
Certificates in `certificates_data` are arranged sequentially from left to right based on the global market capitalization, valuation, and institutional prestige of the issuing body:
1. **Google Cloud** (Alphabet Inc. — $2T+ market cap) — *AI for Impact APAC Hackathon*
2. **EduBerg / Bloomberg India** (Global financial media & data network) — *Generative AI & AI Agents*
3. **EduBerg / Bloomberg India** — *ROS2 & Autonomous Robotics*
4. **ISRO (IIRS)** (Indian Space Research Organisation) — *AI/ML for Geodata Analytics*
5. **IJNRD** (International Journal of Novel Research and Development) — *DDoS Research Paper Publication*
6. **Testbook Skill Academy** (Major EdTech platform) — *Data Analytics Bootcamp*
7. **Be10x** (AI Acceleration & executive upskilling institute) — *AI Tools & ChatGPT Workshop*
8. **Linnk Academy India** — *Python Full-stack + React + AI*
9. **Foursteps Training Solutions** — *Artificial Intelligence Advance Course*
10. **Foursteps Training Solutions** — *Advance Python Programming*

**Frontend Behavior:**
- High-resolution thumbnail image previews loaded lazily from `/static/certificates/previews/`.
- Auto-scroll timer (3.5-second interval) that smoothly wraps around.
- Hover pauses auto-scroll to allow users to interact and click verified PDF links.

### 5.2 World-Building & Intellectual Property (IP) Attribution
The `#cat-lore` section cleanly tracks creative intellectual property ownership:
- **Worlds Apart We Are:** Original Story / Intellectual Property of Arpit Ramesan.
- **12 Years of Us:** Dedicated Tribute Narrative.
- **Super Sanju:** Official IP of Saspo World Technologies.
- **Ixir:** Official IP of Saspo World Technologies.
- **VIPRALIEN:** Official IP of Saspo World Technologies.

### 5.3 Visitor Telemetry & Security
- **Threaded Telemetry:** `track_visitor()` runs asynchronously via `threading.Thread` to avoid adding latency to web requests.
- **Rate-Limiting:** Failed attempts against the `/arminx` admin portal are tracked by IP in `LOGIN_ATTEMPTS`, blocking addresses exceeding threshold limits.
- **Static Asset Caching:** Standard static and public views are decorated with `@cache.cached(timeout=86400)`.

### 5.4 Security Architecture & Defensive Matrix
The system adheres to production cybersecurity guidelines:
- **CSRF Protection:** Cryptographic HMAC tokens (`csrf_token()`) enforced across state-changing POST/DELETE operations (`/arminx/upload`, `/arminx/delete/*`, and admin auth).
- **SQL / Injection Defense:** Fully decoupled database interaction using Firebase Realtime Database SDK without ad-hoc raw SQL string concatenation.
- **XSS & Content Security Policy (CSP):** Strict HTTP CSP headers prohibiting unsafe object injections, restricts frame ancestors, and restricts remote fonts/scripts to trusted CDNs (`cdn.tailwindcss.com`, Google Fonts).
- **File Upload Validation & Anti-RCE:** Strictly enforces `secure_filename()` alongside an extension whitelist (`ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'webp', 'txt', 'csv'}`). Disallows executable binaries, PHP/Python scripts, or shell payloads.
- **Rate Limiting & Anti-Brute Force:** In-memory client tracking via `LOGIN_ATTEMPTS` blocks offending IPs after 3 consecutive invalid credentials.
- **Strict CORS Policy:** Restricts cross-origin resource sharing to the production domain (`https://arpitramesansportfolio.pythonanywhere.com`) with credentialed pre-flight verification.
- **Secret & Key Isolation:** Service account keys (`thakol.json`), environment variables, and visitor IP logs are omitted from source control via `.gitignore`. Sensitive telemetry is decoupled and sanitized.
- **Row-Level / Node Security (RLS):** Firebase Admin SDK operates with service account scopes; client browsers cannot query arbitrary internal analytics nodes directly.
- **Server Identity Masking:** Masks underlying server banners in HTTP response headers.

---

## 6. Local Development & Deployment

### 6.1 Running Locally
```powershell
# 1. Activate your virtual environment (if applicable)
# 2. Install dependencies
pip install -r requirements.txt

# 3. Launch Flask server
python app.py
```
Default local address: `http://127.0.0.1:5000/`

### 6.2 PythonAnywhere Deployment
1. Pull the latest commits to `/home/<username>/...` on PythonAnywhere.
2. Ensure the WSGI configuration file points to the Flask instance (`from app import app as application`).
3. Set your environment variables (`SECRET_KEY`, `ADMIN_PASSWORD`) in the PythonAnywhere WSGI or `.env` configuration.
4. Reload the web app from the PythonAnywhere dashboard.

