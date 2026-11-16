# Arpit Ramesan - Portfolio Web Application (V4)
**Production Flask Application Architecture & System Documentation**

---

## 1. System Overview

This repository contains the production portfolio web application for **Arpit Ramesan** (AI Developer, Multidisciplinary Engineer & Creative Technologist). The application is built using **Python Flask**, with responsive frontends styled using **Tailwind CSS**, subtle cyber-aesthetic glassmorphism, Three.js 3D dynamic visualizers, an autonomous **ARMINX Agentic AI Cognitive Engine**, and secure administrative/telemetry interfaces.

- **Production Domain:** `https://arpitramesansportfolio.pythonanywhere.com/`
- **Framework:** Flask 3.x (with `Flask-Caching`)
- **Hosting Environment:** PythonAnywhere / Linux WSGI / Local Waitress
- **Architecture:** Neuro-Symbolic & Cyberpunk theme, unified single-page immersive portfolio flow with progressive disclosure hubs, autonomous textual agentic AI with multi-phase thinking orbs, and modular data separation.

---

## 2. Directory Structure

```plaintext
portV4/
├── app.py                      # Main Flask application, routes, security headers, rate-limiting & Agentic AI API
├── arminx_agent.py             # Autonomous Agentic AI Core (NVIDIA NIM Llama-3.2, OpenRouter, SQLite memory & reflection)
├── DOCUMENTATION.md            # Comprehensive system & architectural documentation
├── requirements.txt            # Python package dependencies
├── robots.txt                  # Search engine crawling rules, admin disallow directives & sitemap pointer
├── sitemap.xml                 # XML sitemap with XML Schema & ISO-8601 lastmod tags for SEO discovery
├── .env                        # Environment configurations (NVIDIA NIM, Sarvam, Hashes, JWT, OpenRouter)
├── thakol.json                 # Firebase Admin SDK credential store (if present)
├── data/                       # Local SQLite persistent storage for ARMINX Agentic AI
│   └── arminx_agent.db         # Sandboxed memory, session conversations, learned insights & telemetry
├── templates/                  # Jinja2 HTML templates
│   ├── base.html               # Master layout, navbar, SEO meta, JSON-LD schema, Three.js canvas setup, footer
│   ├── index.html              # Unified immersive landing page (Hero, 3D Core, Experience, Projects, Narratives, Books)
│   ├── technical.html          # Engineering hub: Timeline, Certifications, Apps, Research, Arsenal, Services
│   ├── creative.html           # Creative hub: Books, Blogs, World-Building, Photography, Lore
│   ├── privacy.html            # Privacy Policy (Data Sovereignty, ARMINX Agentic AI Reflection, AI/ML & CS Tutoring)
│   ├── terms.html              # Terms of Service (Service Scope, ARMINX System Rules, Technical Tutoring & Mentorship)
│   ├── 404.html                # Custom Cybernetic 404 Error Matrix page (Search engine noindex/nofollow)
│   ├── 500.html                # Custom Cybernetic 500 Server Anomaly recovery page
│   ├── arminx_login.html       # Operator admin portal login ('tron' / '246850') with dynamic Thinking Orbs
│   └── arminx_dashboard.html   # Arminx Hybrid Terminal v2.0 with Agentic AI Core HUD, Thinking Orbs & File Ops
├── static/                     # Static assets
│   ├── js/                     # Frontend interactivity & Three.js canvas rendering scripts
│   ├── certificates/           # Verified PDF credentials
│   │   └── previews/           # High-resolution preview thumbnails
│   ├── cyber_neural_core.jpg   # Photonic neural core visual
│   ├── neural_mesh_banner.jpg  # Photonic silk background banner
│   └── logo*.png               # SVG & PNG brand monograms
└── uploads/                    # Protected upload directory for admin asset storage (4MB max per file)
```

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Backend Framework** | Python 3.10+, Flask 3.0.0 |
| **Agentic AI Engine** | Autonomous Textual System ([arminx_agent.py](file:///c:/Users/ar646/Desktop/portV4/arminx_agent.py)) powered by **NVIDIA NIM** (`meta/llama-3.2-11b-vision-instruct`) with fallback to **OpenRouter** (`meta-llama/llama-3.2-3b-instruct`) |
| **Agentic Thinking UX** | Real-time 4-phase Thinking Orbs (`RECEIVING` → `ANALYZING` → `SYNTHESIZING` → `RESPONDING`) with pulsating photonic glow and typewriter text stream |
| **Agentic Memory & Learning** | SQLite WAL store (`data/arminx_agent.db`) tracking multi-turn history, background self-improving reflection loops, and persistent insight extraction |
| **Caching Layer** | Flask-Caching (`SimpleCache`, 86400s / 24h default TTL) |
| **Styling & UI** | Tailwind CSS (CDN), Material Symbols, Custom Glassmorphism CSS, Scanline CRT overlays |
| **3D & Visuals** | Three.js (Procedural floating cyber-neural core, interactive particle fields, dynamic scroll reactive canvas) |
| **Authentication & Auth** | Flask session-based auth, PBKDF2 password hashing, rate-limiting (`LOGIN_ATTEMPTS`), IP tracking |
| **Telemetry & Security** | In-memory asynchronous visitor tracking (`_track` daemon thread), `BLOCKED_IPS` enforcement, strict CSP, CORS, and CSRF protection |
| **SEO & Discoverability** | Dynamic + static XML sitemaps, robots.txt disallow rules, Open Graph, Twitter Summary Cards, Schema.org JSON-LD Person/WebSite entities |

---

## 4. Application Routes & Endpoints

### 4.1 Public Endpoints
- **`GET /`**: Unified long-form immersive portfolio page combining Hero, interactive dot-matrix benchmark logo, career timeline, deployed web apps, research repos, original creative narratives, published books, and visual reels.
- **`GET /technical`**: Dedicated Engineering Hub with sorted certificates carousel, arsenal breakdown, and architecture deep-dives.
- **`GET /creative`**: Dedicated Creative Universe Hub with lore, published sci-fi universes, thought blogs, and photography.
- **`GET /privacy`**: Comprehensive Privacy Policy detailing Data Sovereignty, client confidentiality, textual Agentic AI sandboxing, and Technical Tutoring privacy.
- **`GET /terms`**: Terms of Service outlining service scopes, licensing, ARMINX usage guidelines, and AI/ML & Computer Science tutoring terms.
- **`GET /robots.txt`**: Dynamic search engine crawling policies, disallowing private admin routes (`/arminx/dashboard`, `/arminx/delete/`, `/arminx/download/`, `/arminx/export/`) and declaring sitemap path.
- **`GET /sitemap.xml`**: Dynamic XML sitemap generator with automated date timestamps and priority hierarchies.

### 4.2 ARMINX Agentic AI Endpoints
- **`POST /arminx/api/chat`**: Autonomous textual conversational endpoint. Accepts `{ "message": "...", "session_id": "..." }`, runs neural inference via NVIDIA NIM / OpenRouter with relevant learned insights injected into system context, and asynchronously triggers self-improving reflection. Protected by a 10 req/min rate limit per IP.
- **`GET /arminx/api/agent/status`**: Returns telemetry, active models, orchestrator state, learned insights count, and recent extracted memory heuristics.
- **`POST /arminx/api/learning/insight`**: Allows manual or administrative injection of high-value business/engineering heuristics into persistent memory. Authenticated to logged-in operators.

### 4.3 Protected Operator Endpoints (`/arminx/*`)
- **`GET / POST /arminx`**: Operator login portal (`tron` / `246850`) protected by rate-limiting and IP lockout shields, featuring an interactive command line with fallback agent query routing.
- **`GET /arminx/dashboard`**: Control console featuring:
  - **ARMINX Agentic AI Core HUD**: Live status, model, orchestrator, real-time learned insights counter, and interactive thinking orbs.
  - **Hybrid Terminal Console v2.0**: Interactive command-line emulator supporting `agent <query>`, `ask <query>`, `agent status`, `audiences`, `files ls/rm`, `ping`, `stats`, `whoami`, `matrix`, `links`, and `sudo`.
  - **Graphical Telemetry Matrix**: Traffic over time, top countries, devices, operating systems, browsers, and bot detection charts via Chart.js.
  - **File Operations Hub**: In-browser document management and uploading (up to 4MB).
- **`POST /arminx/upload`**: Secure upload endpoint with file type whitelisting.
- **`GET /arminx/download/<filename>`**: Protected asset download.
- **`POST /arminx/delete/<filename>`**: File removal from `uploads/` with CSRF validation.
- **`GET /arminx/export/csv`**: Export visitor analytics and log data to CSV.
- **`GET /arminx/logout`**: Terminate operator session.

### 4.4 Custom Error Handling Routes
- **`404 Not Found`**: Returns [404.html](file:///c:/Users/ar646/Desktop/portV4/templates/404.html) with cybernetic styling, diagnostic coordinates, and search crawler `noindex, nofollow` headers.
- **`500 Internal Anomaly`**: Returns [500.html](file:///c:/Users/ar646/Desktop/portV4/templates/500.html) with graceful failover advice without exposing internal stack traces or server paths.

---

## 5. Key Features & Implementation Details

### 5.1 ARMINX Agentic AI System & Thinking Orbs
- **Textual Only (Zero Voice/Audio):** Conforms strictly to a pure textual intelligence agent without TTS/STT dependencies, providing low latency, zero overhead, and high security.
- **Multi-State Thinking Orbs:** When querying Arminx via the login terminal or dashboard console, the interface displays an animated orb strip transitioning through 4 distinct stages:
  1. `RECEIVING`: Parsing user input and checking system tokens.
  2. `ANALYZING`: Vector retrieval and continuous SQLite memory search.
  3. `SYNTHESIZING`: Neural token generation via NVIDIA NIM / OpenRouter.
  4. `RESPONDING`: Formatting response and initiating typewriter effect.
- **Cognitive Self-Improvement Loop:** After generating each response, a background worker thread (`_async_reflect_and_learn`) evaluates the dialogue turn, extracts new technical facts, user domain requirements, or corrections, and writes them into `learned_insights` in SQLite.
- **Continuous Memory Injection:** Future interactions dynamically pull the most relevant stored insights into the system prompt, allowing the agent to continuously adapt and improve upon usage.
- **Dual Inference Engine:** Primary inference runs on NVIDIA NIM (`meta/llama-3.2-11b-vision-instruct`), seamlessly falling back to OpenRouter in case of upstream rate-limiting or latency spikes.

### 5.2 Technical Tutoring & Mentorship Integration
Arpit Ramesan provides 1-on-1 and cohort technical tutoring across:
- **Artificial Intelligence & Machine Learning:** Neural Networks, Deep Learning (CNNs, RNNs, Transformers), PyTorch, TensorFlow, and RAG architectures.
- **Computer Science Engineering Fundamentals:** Data Structures & Algorithms, Distributed Systems, Operating Systems, Computer Networks, and Low-Level / Backend Systems Design.
- **Mentorship Policies:** Documented explicitly in the [Privacy Policy](file:///c:/Users/ar646/Desktop/portV4/templates/privacy.html) (Section 5) and [Terms of Service](file:///c:/Users/ar646/Desktop/portV4/templates/terms.html) (Section 6) guaranteeing coursework confidentiality, code repository privacy, and ethical academic standards.

### 5.3 Unified Visual Design & Three.js Integration
- **Starting Benchmark Logo:** Minimalist dot-matrix canvas depicting the benchmark matrix without distracting promotional banners.
- **Three.js Cybernetic Visualizers:** Lightweight procedural wireframe meshes and particle cores operating across desktop and Brave/Chromium mobile viewports without frame drops.
- **Browser-Style Application Cards:** Deployed web applications are framed within sleek browser-like viewport UI mockups.
- **Bookish UI & Universe Cards:** Published books and original lore utilize stylized cover presentation and interactive previews.

### 5.4 Production Security Architecture & Defensive Matrix
The system adheres to production cybersecurity guidelines:
- **HTTP Security Headers:**
  - `Content-Security-Policy (CSP)`: Restricted default-src, script-src (trusted CDNs only), style-src, font-src, and object-src `'none'`.
  - `X-Frame-Options`: `SAMEORIGIN` to eliminate clickjacking.
  - `X-Content-Type-Options`: `nosniff` against MIME-type attacks.
  - `Referrer-Policy`: `strict-origin-when-cross-origin`.
  - `Permissions-Policy`: `geolocation=(), microphone=(), camera=()`.
  - `X-XSS-Protection`: `1; mode=block`.
  - `Strict-Transport-Security (HSTS)`: `max-age=31536000; includeSubDomains`.
- **CSRF Protection:** Cryptographic HMAC tokens (`csrf_token()`) enforced across state-changing POST/DELETE operations (`/arminx/upload`, `/arminx/delete/*`, and admin auth), while cleanly exempting public agentic chat queries.
- **Rate-Limiting & Anti-Brute Force:** In-memory client tracking via `LOGIN_ATTEMPTS` blocks offending IPs after 3 consecutive invalid credentials. Chat API enforces a 10 requests/minute sliding window per IP.
- **Session Cookie Hardening:** `SESSION_COOKIE_HTTPONLY=True`, `SESSION_COOKIE_SAMESITE='Lax'`, and a 1-hour session lifetime configured in [app.py](file:///c:/Users/ar646/Desktop/portV4/app.py).
- **Anti-RCE File Validation:** Strictly enforces `secure_filename()` alongside an extension whitelist (`ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'webp', 'txt', 'csv'}`).
- **Secret & Key Isolation:** Service account keys, `.env` API keys (NVIDIA, Sarvam, OpenRouter), and visitor logs are omitted from source control via `.gitignore`.
- **Server Identity Masking:** Masks underlying server banners in HTTP response headers.

### 5.5 SEO & Indexing Infrastructure
- **XML Sitemaps:** Both static [sitemap.xml](file:///c:/Users/ar646/Desktop/portV4/sitemap.xml) and dynamic route `/sitemap.xml` providing XML schema definition, explicit `<lastmod>` timestamps, change frequencies, and crawl priorities.
- **Crawl Directives ([robots.txt](file:///c:/Users/ar646/Desktop/portV4/robots.txt)):** Explicit `Disallow` rules protecting private operator endpoints while allowing search indexing of public routes.
- **Metadata & Canonicalization:** Every route defines unique meta titles, descriptions, Open Graph payloads, Twitter Cards, and canonical URL references.
- **Structured Data (Schema.org):** JSON-LD metadata for Google Knowledge Graph defining the author as an AI Developer & Systems Engineer with linked verified profiles.
- **Accessible ALT Text:** Descriptive `alt` attributes on all image elements.

---

## 6. Local Development & Deployment

### 6.1 Running Locally
```powershell
# 1. Activate virtual environment (if applicable)
# 2. Install dependencies
pip install -r requirements.txt

# 3. Verify .env file is present with valid NVIDIA_API_KEY and OPENROUTER_API_KEY
# 4. Launch Flask server
python app.py
```
Default local access: `http://127.0.0.1:5000/`
Terminal operator login: `http://127.0.0.1:5000/arminx` (`tron` / `246850`)

### 6.2 PythonAnywhere Deployment
1. Pull the latest commits to `/home/<username>/portV4` on PythonAnywhere.
2. Ensure the WSGI configuration file points to the Flask instance (`from app import app as application`).
3. Set your environment variables in the PythonAnywhere WSGI file or project `.env`.
4. Reload the web app from the PythonAnywhere Web Dashboard.
