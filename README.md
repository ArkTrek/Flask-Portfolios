# Flask Portfolios Evolution (V0.1 — V6.0)

A comprehensive archive and chronological retrospective of Arpit Ramesan's portfolio web applications developed using Flask, Jinja2 dynamic templating, Tailwind CSS, AI assistants, and backend CMS architectures.

This repository specifically documents the **Flask ecosystem** progression. Other implementations across different technology stacks (such as Next.js, Gappus, and standalone Llama.cpp inference suites) are maintained in their respective project repositories.

---

## Table of Contents
1. [Overview](#overview)
2. [Ecosystem Context & Other Stacks](#ecosystem-context--other-stacks)
3. [Agentic Web Applications & Programmatic SEO Ecosystem](#agentic-web-applications--programmatic-seo-ecosystem)
4. [Freelance & Production Web Implementations](#freelance--production-web-implementations)
5. [Flask Portfolio Versions Detailed](#flask-portfolio-versions-detailed)
   - [Version 0.1 — Genesis Prototype](#version-01--genesis-prototype)
   - [Version 1.0 — LLM Integration & GAPPU AI](#version-10--llm-integration--gappu-ai)
   - [Version 2.0 to 2.3 — Caching, CMS, Dynamic Uploads & Tailwind](#version-20-to-23--caching-cms-dynamic-uploads--tailwind)
   - [Version 3.0 — UI Redesign & Vendor Optimizations](#version-30--ui-redesign--vendor-optimizations)
   - [Version 4.0 — Modular Partials, Interactive Timeline & Dynamic Content](#version-40--modular-partials-interactive-timeline--dynamic-content)
   - [Version 5.0 — Unified Glassmorphic Architecture & Production CMS](#version-50--unified-glassmorphic-architecture--production-cms)
   - [Version 6.0 (Current / Latest) — Full-Stack AI Ecosystem, Telemetry & Multi-Model Orchestration](#version-60-current--latest--full-stack-ai-ecosystem-telemetry--multi-model-orchestration)
6. [Machine Learning Model Reference](#machine-learning-model-reference)
7. [Running Any Version Locally](#running-any-version-locally)

---

## Overview

This repository captures the complete journey of personal portfolio engineering from a lightweight static Flask showcase to a production-grade, multi-agent AI orchestrated platform featuring real-time telemetry, automated backups, and WhatsApp bridge integrations.

| Version | Milestone Focus | AI / Model Integration | UI Stack |
| :--- | :--- | :--- | :--- |
| **V0.1** | Static Prototype & Grid Showcase | None | Custom CSS & Vanilla JS |
| **V1.0** | Conversational Portfolio Agent | SmolLM2-360M-Instruct (GAPPU AI) | Custom CSS & HF Inference |
| **V2.0** | Performance & Server Caching | Server-side Caching (Flask-Caching) | Dynamic Templates |
| **V2.1 - V2.3** | Admin Dashboard & Asset Management | Dynamic uploads & Secure Auth | Tailwind CSS v4 & Lucide Icons |
| **V3.0** | Component Refactoring | Modular Scripts & Vendor Bundling | Responsive Grid / Tailwind |
| **V4.0** | Dynamic Certificates & Experience Timelines | Extensible JSON Data Structure | Modular Jinja Partials |
| **V5.0** | Unified Glassmorphic Architecture & Production CMS | Hardened CSP Security & Firebase Integration | Tailwind CSS v4 CLI, Bento Grid |
| **V6.0** | Enterprise AI Orchestrator & Telemetry (Latest) | Multi-LLM Orchestration, Sarvam & NVIDIA API | Advanced Tailwind, Live Metrics |

---

## Ecosystem Context & Other Stacks

While this repository is dedicated solely to the **Flask** iteration lineage, the broader portfolio ecosystem encompasses multiple technology stacks developed in parallel:

- **Flask Stack (This Repository):** Serves as the primary Python-based full-stack evolution (V0.1 through V6.0), blending server-side rendering, CMS management, custom AI agents, and telemetry.
- **Next.js Stack:** Modern React/TypeScript implementations optimized for edge routing, static generation, and SSR.
- **Gappus & Local Inference Engines:** Dedicated micro-frameworks and local AI deployments leveraging quantization engines (including llama.cpp/GGUF) for on-device and edge conversational agents.

---

## Agentic Web Applications & Programmatic SEO Ecosystem

A suite of intelligent agentic web applications and programmatic growth platforms built under the **AdGram** ecosystem:

| Platform | Live Website | Focus & Core Architecture |
| :--- | :--- | :--- |
| **AdGram AI Agent Suite** | [ai.adgram.in](https://ai.adgram.in/) | Autonomous agentic web application orchestrating multi-agent reasoning, interactive dialogue pipelines, and AI-driven automated workflows. |
| **AdGram Intelligent CMS** | [cms.adgram.in](https://cms.adgram.in/) | AI-augmented Content Management System providing automated metadata generation, dynamic schema management, and asset administration. |
| **AdGram Programmatic Engine** | [adgram.in](https://adgram.in/) | High-scale Programmatic SEO platform leveraging data-driven template generation, indexing automation, dynamic routing, and search discovery optimization. |

---

## Freelance & Production Web Implementations

In addition to personal portfolio iterations, production websites and digital platforms engineered for clients, businesses, and freelance partnerships include:

| Platform | Live Website | Focus Area & Domain |
| :--- | :--- | :--- |
| **Saspo World Technologies** | [saspotech.com](https://saspotech.com/) | EdTech, interactive digital learning, game development studio, and immersive skill-building platforms. |
| **Sankers Goldsmith** | [sankers.com](https://www.sankers.com/) | Heritage fine jewelry, master handcrafted gold, consecrated healing gemstones, and luxury e-commerce showcase. |
| **Anudra Health** | [anudrahealth.com](https://www.anudrahealth.com/) | Integrative healthcare, phytopharmaceutical research, clinical wellness formulations, and health sciences. |
| **AJZ Solutions** | [ajzsolutions.in](https://www.ajzsolutions.in/) | Custom business software, enterprise IT solutions, web development, and digital consulting services. |

---

## Flask Portfolio Versions Detailed

### Version 0.1 — Genesis Prototype
- **Path:** `./V0.1/`
- **Core Theme:** Clean minimal portfolio presentation.
- **Key Features:**
  - Fast response times with direct Python dictionary data bindings.
  - Interactive project and experience showcase.
  - Resume viewing and direct download capabilities.

![Version 0.1 Preview](./V0.1.png)

---

### Version 1.0 — LLM Integration & GAPPU AI
- **Path:** `./V1.0/`
- **Core Theme:** Integrating fine-tuned conversational intelligence into the user experience.
- **Key Features:**
  - Introduction of **GAPPU AI** (Goddess-infused Advanced Portrayal and Presentation Unit), a fine-tuned LLM persona answering questions about skills, publications, and projects.
  - Integration with Hugging Face Inference API for real-time streaming dialogue.
  - Dedicated automated deployment pipeline (`hfpusher.py`) to manage remote model syncs.
- **Hugging Face Model:** [mrplexar/PortfolioLLM-RAG](https://huggingface.co/mrplexar/PortfolioLLM-RAG)

![Version 1.0 Preview](./V1.0.png)

---

### Version 2.0 to 2.3 — Caching, CMS, Dynamic Uploads & Tailwind
- **Paths:** `./V2.0/`, `./V2.1/`, `./V2.2/`, `./V2.3/`
- **Core Theme:** Performance optimization, backend CMS features, and modern design systems.
- **Key Features:**
  - **V2.0:** Integrated `Flask-Caching` for sub-millisecond static page loads and asset caching.
  - **V2.1:** Implemented protected Admin CMS portal with password-authenticated file uploads.
  - **V2.2:** Added dynamic asset routing and live PDF/document viewer.
  - **V2.3:** Upgraded styling framework to modern Tailwind CSS with automated build scripts.

![Version 2.0 Preview](./V2.0.png)

---

### Version 3.0 — UI Redesign & Vendor Optimizations
- **Path:** `./V3/`
- **Core Theme:** Polished glassmorphism, responsive components, and cleaned vendor assets.
- **Key Features:**
  - Modernized typography, interactive project cards, and sticky navigation.
  - High-performance asset bundling without external CDN render-blocking dependencies.
  - Responsive mobile drawer and layout adaptation.

![Version 3.0 Preview](./V3.png)

---

### Version 4.0 — Modular Partials, Interactive Timeline & Dynamic Content
- **Path:** `./V4/`
- **Core Theme:** Clean architecture and Jinja component modularization.
- **Key Features:**
  - Refactored monolith templates into maintainable Jinja partials (`partials/`).
  - Added dedicated dynamic certificate verification and achievement modules.
  - Interactive research publications viewer with external paper links.

![Version 4.0 Preview](./V4.png)

---

### Version 5.0 — Unified Glassmorphic Architecture & Production CMS
- **Path:** `./V5.0/`
- **Core Theme:** Refined production-ready architecture combining compiled Tailwind CSS v4 design tokens, hardened Content Security Policy (CSP), and secure administrative CMS endpoints.
- **Key Features:**
  - **Tailwind CSS v4 Engine:** Native compilation pipeline via `@tailwindcss/cli` producing streamlined CSS output without redundant runtime overhead.
  - **ARMINX Terminal CMS:** Integrated administrative console for dynamic file uploads, activity logging, and live stats.
  - **Hardened Security & CSP:** Strict Content Security Policy avoiding `unsafe-eval` with localized asset serving.
  - **Bento Grid Architecture:** Clean separation into modular technical and creative showcases (`technical_bento.html`, `creative_bento.html`).

![Version 5.0 Preview](./V5.png)

---

### Version 6.0 (Current / Latest) — Full-Stack AI Ecosystem, Telemetry & Multi-Model Orchestration
- **Path:** `./V6.0/`
- **Core Theme:** Enterprise portfolio engineering with multi-model AI synthesis, live metrics, and real-time alerts.
- **Key Features:**
  - **Multi-Model Orchestrator:** Seamless switching between NVIDIA NeMo/Llama vision models, Sarvam AI, and OpenRouter backends.
  - **AdGram IRIS & WhatsApp Web Bridge:** Automated contact notifications and interactive bot bridge.
  - **Real-Time Telemetry & Health Checks:** System performance monitor, response latency tracking, and request auditing.
  - **Automated Backup & Resiliency:** Automated state saves and snapshot management in `.local-backups/`.
  - **Component-Driven UI:** Clean modular partials, dark mode toggles, and accessible responsive layouts.

![Version 6.0 Preview](./V6.png)

---

## Machine Learning Model Reference

The conversational agent used in Version 1.0 is hosted on Hugging Face:

| Attribute | Details |
| :--- | :--- |
| **Model Repository** | [`mrplexar/PortfolioLLM-RAG`](https://huggingface.co/mrplexar/PortfolioLLM-RAG) |
| **Base Model** | `HuggingFaceTB/SmolLM2-360M-Instruct` |
| **Parameters** | 360 Million |
| **Fine-Tuning Method** | QLoRA (4-bit quantization) |
| **License** | Apache 2.0 |
| **Sync Script** | [`V1.0/hfpusher.py`](./V1.0/hfpusher.py) |

*Note: Large model weights (`model.safetensors`, ~1.38 GB) and training checkpoints are excluded from this Git repository to stay within GitHub file size limits and are referenced directly from Hugging Face.*

---

## Running Any Version Locally

Each version is self-contained. To run any version:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ArkTrek/Flask-Portfolios.git
   cd Flask-Portfolios
   ```

2. **Navigate to the desired version directory:**
   ```bash
   # Example: Launching V6.0 (latest)
   cd V6.0
   ```

3. **Install dependencies:**
   ```bash
   pip install flask
   # For advanced features, install requirements:
   pip install -r requirements.txt
   ```

4. **Run the Flask application:**
   ```bash
   python app.py
   ```

5. **Open in browser:**
   ```
   http://127.0.0.1:5000
   ```

---

## Author

**Arpit Ramesan**
- GitHub: [@ArkTrek](https://github.com/ArkTrek)
- Hugging Face: [@mrplexar](https://huggingface.co/mrplexar)
