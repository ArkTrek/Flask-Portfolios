# Arpit Ramesan - Professional Portfolio (v2.3)

A high-performance, SEO-optimized portfolio and service offering platform built for Arpit Ramesan. The application features a dynamic, glassmorphic UI, fluid animations, and a secure backend terminal ("ARMINX") for administrative workflows.

## Tech Stack

- **Backend:** Python, Flask, Firebase Realtime Database
- **Frontend:** HTML5, Tailwind CSS v4 (CLI compiled), Vanilla JavaScript
- **Deployment Strategy:** WSGI configured for PythonAnywhere
- **Security:** CSP headers, route-based access control, analytics obfuscation, `unsafe-eval` restriction.

## Repository Architecture

- `/templates`: Contains all Flask Jinja2 HTML templates.
- `/static`: Contains the compiled `output.css`, logo assets, and downloadable resources (PDFs).
- `app.py`: The core Flask routing and backend logic, including the API for terminal functions.
- `input.css` & `tailwind.config.js`: Tailwind v4 configuration and global CSS source.
- `robots.txt` & `sitemap.xml`: SEO crawler directives dynamically served from root.

## Local Development Setup

### 1. Python Environment

Ensure you have Python 3.10+ installed. Set up a virtual environment and install the Flask dependencies:

```bash
# Create and activate virtual environment
python -m venv pluto
# Windows
.\pluto\Scripts\activate
# macOS/Linux
source pluto/bin/activate

# Install requirements
pip install -r requirements.txt
pip install whoami
```

### 2. Frontend Build (Tailwind CSS v4)

The project uses the latest Tailwind CSS v4 CLI to compile styles natively. Ensure you have Node.js installed.

```bash
# Install node dependencies
npm install

# Compile Tailwind CSS (Watch mode for development)
npx @tailwindcss/cli -i ./input.css -o ./static/output.css --watch
```

### 3. Run the Application

```bash
# Start the Flask server
python app.py
```
Access the application at `http://localhost:5000/`.

## 🌐 SEO & Security Configuration

The platform is heavily optimized for search engines:
- Each route injects dynamic `<meta>` tags via the `meta` dictionary in `app.py`.
- Includes Open Graph and Twitter Card optimizations for social sharing.
- `robots.txt` and `sitemap.xml` are natively routed via the root domain.
- Secure routes (like the ARMINX terminal) automatically deploy `noindex, nofollow` headers to block crawlers from indexing administrative matrices.
- Global HTTP headers enforce strict `Content-Security-Policy` to block XSS and malicious script execution.

## 🔒 ARMINX Terminal System

The portfolio includes a hidden interactive terminal interface at `/arminx`.
Features include:
- Real-time `ping` streaming via Web Streams API and Python Subprocess generators.
- `whoami` network identity logging using Python's `whoami` library.
- Secure Matrix-style logging screens.

## ☁️ Deployment (PythonAnywhere)

When deploying to PythonAnywhere:
1. Upload the entire project directory.
2. In the `Web` tab, configure the **WSGI configuration file** to point to `app.py`.
   ```python
   import sys
   path = '/home/arpitramesansportfolio/Portfolio_V2.3'
   if path not in sys.path:
       sys.path.append(path)
   
   from app import app as application
   ```
3. Ensure the virtual environment path points to your created env (e.g., `/home/arpitramesansportfolio/Portfolio_V2.3/pluto`).
4. Reload the web app.
