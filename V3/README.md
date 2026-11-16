# Arpit Ramesan - Professional Portfolio (V2.4)

A high-performance, SEO-optimized portfolio and service offering platform built for Arpit Ramesan. The application features a compiled Tailwind v4 design system, a glassmorphic cinematic UI, and a secure backend terminal ("ARMINX") for administrative workflows.

## 🚀 Tech Stack

- **Backend:** Python, Flask, Firebase Realtime Database
- **Frontend:** HTML5, Tailwind CSS v4 (CLI compiled — `input.css` → `static/output.css`), Vanilla JS
- **Charts:** Chart.js (vendored locally in `static/vendor/`)
- **Deployment Strategy:** WSGI configured for PythonAnywhere
- **Security:** CSP **without** `unsafe-eval`/`unsafe-inline` for scripts, route-based access control, analytics obfuscation

## 📁 Repository Architecture

- `/templates`: Flask Jinja2 HTML templates (`macros.html` holds shared card components)
- `/static`: Compiled `output.css`, design tokens live in `/input.css`
- `/static/js`: All site JavaScript — zero inline scripts (CSP `script-src 'self'`)
- `/static/vendor`: Locally hosted third-party libraries (Chart.js)
- `/static/docs`: Resume and research PDFs
- `app.py`: Core Flask routing, backend logic, ARMINX API, security headers, error pages
- `package.json` / `input.css`: Tailwind v4 build pipeline (CSS-first `@theme` tokens)

## 🛠️ Local Development Setup

### 1. Python Environment

```bash
python -m venv pluto
# Windows
.\pluto\Scripts\activate
# macOS/Linux
source pluto/bin/activate

pip install -r requirements.txt
```

### 2. Frontend Build (Tailwind CSS v4)

Requires Node.js. The compiled stylesheet is committed (`static/output.css`), so the deploy target never needs Node — rebuild only when styles change.

```bash
npm install

# One-off production build (minified)
npm run build

# Watch mode for development
npm run watch
```

### 3. Run the Application

```bash
python app.py
```

Access the application at `http://localhost:5000/`.

## 🎨 Design System

All design tokens (colors, fonts, animations) are defined in `input.css` via Tailwind v4's CSS-first `@theme`:

- `background #050505`, `tech-cyan`, `creative-magenta`, `research-amber`, `origin-blue`, `forge-orange`, `terminal-green`
- Shared components: `.glass-panel`, `.card`, `.btn-primary`, `.btn-ghost`, `.chip`, `.section-heading`, `.scrollbar-dark`
- Global `prefers-reduced-motion` support: loaders hide and decorative animations disable automatically

Shared card markup (app/project/publication/service/bundle cards, media facades) lives in `templates/macros.html` and is reused across pages.

## 🌐 SEO & Security Configuration

- Each route injects dynamic `<meta>` tags via the `meta` dictionary in `app.py`
- Open Graph and Twitter Card optimizations for social sharing
- `robots.txt` and `sitemap.xml` are generated dynamically from `app.py` (no stale static copies)
- Secure routes (`/arminx`) serve `noindex, nofollow`
- Strict `Content-Security-Policy`: all scripts are served from `/static` — no inline handlers, no CDN compiler, no `unsafe-eval`
- Themed 404/500 error pages

## ⚡ Performance Notes

- Page loaders hide on `DOMContentLoaded` (no artificial delays); page-transition wipes run ~300ms in parallel with navigation
- All YouTube embeds render as thumbnail facades; iframes mount only on click
- Instagram embeds mount lazily via `IntersectionObserver`
- The creative-page background frame cycler knows the real frame count (`/static/frames`), pauses on hidden tabs, and disables under reduced motion

## 🔒 ARMINX Terminal System

The portfolio includes a hidden interactive terminal interface at `/arminx`.
Features include:
- Real-time `ping` streaming via Web Streams API and Python subprocess generators
- `whoami` network identity logging using Python's `whoami` library
- Matrix-style logging screens and an analytics dashboard (vendored Chart.js)

## ☁️ Deployment (PythonAnywhere)

When deploying to PythonAnywhere:
1. Upload the entire project directory.
2. In the `Web` tab, configure the **WSGI configuration file** to point to `app.py`:
   ```python
   import sys
   path = '/home/arpitramesansportfolio/Portfolio_V2.4'
   if path not in sys.path:
       sys.path.append(path)

   from app import app as application
   ```
3. Ensure the virtual environment path points to your created env (e.g., `/home/arpitramesansportfolio/Portfolio_V2.4/pluto`).
4. Reload the web app.
