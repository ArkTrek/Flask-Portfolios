import os
import time
import threading
import requests as req
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from flask import Flask, render_template, request, make_response, redirect, url_for, session, jsonify, send_from_directory
from datetime import datetime
from flask_caching import Cache
from user_agents import parse
import firebase_admin
from firebase_admin import credentials, db

import hmac
import hashlib
import secrets

app = Flask(__name__)
# Secure secret key configuration
app.secret_key = os.environ.get('SECRET_KEY', 'arminx-portfolio-prod-key-9284710492819')

# Hardened Session Cookie Settings
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=False, # True in HTTPS production on PythonAnywhere
    PERMANENT_SESSION_LIFETIME=3600 # 1 hour session expiry
)

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 4 * 1024 * 1024  # 4 MB max limit

# Whitelist safe extensions to prevent remote code execution (RCE)
ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'webp', 'txt', 'csv'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Firebase Init
if os.path.exists('thakol.json'):
    cred = credentials.Certificate('thakol.json')
    try:
        firebase_admin.get_app()
    except ValueError:
        firebase_admin.initialize_app(cred, {
            'databaseURL': 'https://saspoworld-default-rtdb.firebaseio.com'
        })

# Security: In-Memory IP Blocking & Login Rate Limiting (Brute-Force Shield)
BLOCKED_IPS = set()
LOGIN_ATTEMPTS = {}  # ip -> list of timestamps
CHAT_RATE_LIMIT = {}  # ip -> [timestamps] for chat API rate limiting

# CSRF Token Generator and Validator
def generate_csrf_token():
    if '_csrf_token' not in session:
        session['_csrf_token'] = secrets.token_hex(32)
    return session['_csrf_token']

app.jinja_env.globals['csrf_token'] = generate_csrf_token

@app.before_request
def csrf_protect():
    from flask import abort
    # Only validate CSRF on state-changing methods for authenticated or protected forms
    if request.method in ('POST', 'PUT', 'DELETE', 'PATCH'):
        # Allow internal API or validate token
        token = request.form.get('csrf_token') or request.headers.get('X-CSRF-Token')
        expected = session.get('_csrf_token')
        # Check CSRF for admin actions (exempting public agentic AI chat)
        if request.path.startswith('/arminx') and not request.path.startswith('/arminx/api/chat'):
            if not expected or not token or not hmac.compare_digest(expected, token):
                # If it's a JSON request from the UI
                if request.is_json or request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                    return jsonify({'error': 'CSRF verification failed'}), 400
                abort(400)

@app.before_request
def block_ips():
    from flask import abort
    ip = request.headers.get('X-Forwarded-For', request.remote_addr)
    if ip and ',' in ip:
        ip = ip.split(',')[0].strip()
    # Exempt local development addresses from IP ban
    if ip in ('127.0.0.1', '::1', 'localhost'):
        return
    if ip in BLOCKED_IPS:
        abort(403)


def track_visitor():
    if request.path.startswith('/arminx') or request.path.startswith('/static'):
        return
    def _track(ip, user_agent_str, path, timestamp):
        try:
            location, country = "Unknown", "Unknown"
            if ip and ip != '127.0.0.1':
                try:
                    res = req.get(f'http://ip-api.com/json/{ip}', timeout=2).json()
                    if res.get('status') == 'success':
                        location = f"{res.get('city', 'Unknown')}, {res.get('regionName', 'Unknown')}"
                        country = res.get('country', 'Unknown')
                except:
                    pass
            ua = parse(user_agent_str)
            device_type = 'Mobile' if ua.is_mobile else ('Tablet' if ua.is_tablet else 'Desktop')

            if db:
                ref = db.reference('analytics/visits')
                ref.push({
                    'path': path,
                    'device_type': device_type,
                    'browser': ua.browser.family,
                    'os': ua.os.family,
                    'location': location,
                    'country': country,
                    'timestamp': timestamp,
                    'date': time.strftime('%Y-%m-%d', time.localtime(timestamp))
                })
        except Exception as e:
            pass
    ip = request.headers.get('X-Forwarded-For', request.remote_addr)
    if ip and ',' in ip:
        ip = ip.split(',')[0].strip()
    user_agent_str = request.headers.get('User-Agent', '')
    threading.Thread(target=_track, args=(ip, user_agent_str, request.path, time.time())).start()

@app.before_request
def before_request():
    track_visitor()

# Configure caching
cache = Cache(app, config={'CACHE_TYPE': 'SimpleCache', 'CACHE_DEFAULT_TIMEOUT': 86400})


# --- DATA CONFIGURATION ---
personal_info = {
    "name": "Arpit Ramesan",
    "role": "AI Generalist, Orchestrator & Digital Storyteller",
    "location": "Thalassery, Kerala",
    "email": "arpitramesan777@gmail.com",
    "linkedin": "https://www.linkedin.com/in/arpitramesan",
    "github": "https://github.com/arktrek",
    "instagram": "https://www.instagram.com/paradoxic.ar",
    "resume": "https://drive.google.com/file/d/1B1VN6rXD_KGnYrMufRgV-TM5NZKHQVfJ/view?usp=sharing",
    "certificates": "https://drive.google.com/drive/folders/1uV9w0H8vgq4jbhNeO_Hj0R_D3BCQpLij?usp=sharing",
    "bio": "Operating at the intersection of <strong>Neuro-Symbolic AI</strong>, I bridge the chaotic intuition of digital storytelling with the deterministic architecture of robust backend engineering. My machine learning journey evolved from hand-crafting foundational models in Google Colab to fine-tuning and orchestrating highly optimized, distilled micro-LLMs for production environments. A Computer Science engineering graduate, I build scalable systems that range from enterprise AI workflows to expansive creative universes."
}

tech_stack_data = {
    "core_arsenal": ["Python", "Flask", "FastAPI", "Tailwind CSS", "Node.js"],
    "ai_inference": ["Ollama", "Hugging Face", "NVIDIA NIM", "Whisper", "Coqui TTS", "RAG Architectures", "Vector Stores"],
    "creative_game": ["2D Game Architecture (YoYo Games)", "Generative Media (Runway Gen-3, Luma, Kling AI, Grok, Midjourney)", "OBS", "CapCut"]
}

skills_list = ["Machine & Deep Learning", "Computer Vision & Edge AI", "Generative AI & Agents", "Backend Architecture & APIs", "Data Engineering", "Game Design & Development", "Digital Storytelling"]

certificates_data = [
    {"title": "AI for Impact APAC Hackathon", "issuer": "Google Cloud", "file": "GoogleCloud-Ai4impact.pdf", "preview": "certificates/previews/GoogleCloud-Ai4impact.png", "date": "2024", "category": "Cloud & AI Impact"},
    {"title": "Generative AI & AI Agents", "issuer": "EduBerg / Bloomberg India", "file": "Bloomberg_GenAi-Cert.pdf", "preview": "certificates/previews/Bloomberg_GenAi-Cert.png", "date": "Apr 2026", "category": "Generative AI & Agents"},
    {"title": "ROS2 & Autonomous Robotics", "issuer": "EduBerg / Bloomberg India", "file": "Bloomberg-Autonomous_Robotics-Cert.pdf", "preview": "certificates/previews/Bloomberg-Autonomous_Robotics-Cert.png", "date": "Jun 2026", "category": "Autonomous Robotics"},
    {"title": "AI/ML for Geodata Analytics", "issuer": "ISRO (IIRS)", "file": "ISROworkshop.pdf", "preview": "certificates/previews/ISROworkshop.png", "date": "Sep 2026", "category": "Geodata Analytics"},
    {"title": "DDoS Research Paper Publication", "issuer": "IJNRD", "file": "IJNRD-Research_Paper-Cert.pdf", "preview": "certificates/previews/IJNRD-Research_Paper-Cert.png", "date": "Jun 2023", "category": "Research & Defense"},
    {"title": "Data Analytics Bootcamp", "issuer": "Testbook Skill Academy", "file": "Skill_Academy-Data_Analytics-Cert.pdf", "preview": "certificates/previews/Skill_Academy-Data_Analytics-Cert.png", "date": "Jun 2022", "category": "Data Analytics"},
    {"title": "AI Tools & ChatGPT Workshop", "issuer": "Be10x", "file": "Be10x-GenAiTools-Cert.pdf", "preview": "certificates/previews/Be10x-GenAiTools-Cert.png", "date": "Apr 2026", "category": "AI Tools & Automation"},
    {"title": "Python Full-stack + React + AI", "issuer": "Linnk Academy India", "file": "Linnk_Academy-Fullstack_Webinar.pdf", "preview": "certificates/previews/Linnk_Academy-Fullstack_Webinar.png", "date": "May 2026", "category": "Full-stack + AI"},
    {"title": "Artificial Intelligence Advance Course", "issuer": "Foursteps Training Solutions", "file": "Foursteps-Ai_Advanced-Cert.pdf", "preview": "certificates/previews/Foursteps-Ai_Advanced-Cert.png", "date": "Jul 2022", "category": "Advanced AI"},
    {"title": "Advance Python Programming", "issuer": "Foursteps Training Solutions", "file": "Foursteps-Advanced_Python_Prog-Cert.pdf", "preview": "certificates/previews/Foursteps-Advanced_Python_Prog-Cert.png", "date": "Jul 2022", "category": "Advanced Python"}
]


timeline_data = [
    {
        "title": "AI Developer",
        "entity": "AdGram, Edappally",
        "url": "",
        "dates": "Sep 2026 - Present",
        "details": "Developing production systems using <strong>Generative AI</strong> and custom tool architectures for specialized business use cases. Solving critical industry problem statements for businesses that actively require them. Architecting role-based intelligent workflows and agentic solutions."
    },
    {
        "title": "Generative AI Intern - Team Lead",
        "entity": "Saspo World Technologies, Kochi",
        "url": "https://saspotech.com/",
        "dates": "Sep 2025 - Mar 2026",
        "details": "Spearheading <strong>Generative AI systems</strong> and creative content production workflows. Orchestrating multi-model architectures (Google Veo, Wan 2.2) and directing a 4-member team to standardize prompt engineering pipelines for high-fidelity video production."
    },
    {
        "title": "Machine Learning Engineer",
        "entity": "Incramania Pvt. Ltd., Mattanur",
        "url": "https://incramania.com/",
        "dates": "Nov 2023 - Sep 2025",
        "details": "Architected a custom <strong>Theyyam Detection System</strong> using a hybrid CNN+RNN architecture (79% accuracy). Designed production-grade backend engines for ML applications utilizing Flask."
    },
    {
        "title": "Freelance ML Engineer (HealthTech)",
        "entity": "Bengaluru (Remote)",
        "url": "",
        "dates": "Dec 2024 - Feb 2025",
        "details": "Developed medical-grade predictive machine learning models, specifically engineering a <strong>Brain Disease Detection System (BDDS)</strong> and a <strong>Blood Cancer Detection System (BCDS)</strong>, adhering to strict precision parameters."
    },
    {
        "title": "Software Engineering Intern",
        "entity": "Code Craft Infotech, Bengaluru",
        "url": "",
        "dates": "Feb 2025 - Mar 2025",
        "details": "Completed an intensive internship focusing on discrete task management and general software engineering practices."
    },
    {
        "title": "B.Tech in Computer Science",
        "entity": "St. Thomas College of Engineering",
        "url": "https://www.stthomaskannur.ac.in/stm2/home",
        "dates": "May 2019 - Jun 2023",
        "details": "Graduated with 80.08% under AICTE TFW scheme. Student CTO (IEDC) and Founder of GeekZone coding club. Developed the WhatsApp DDoS Defense system, published in IJNRD."
    }
]

flask_apps_data = [
    {"name": "Geo Maps (Armaps)", "category": "Safety-First Navigation", "url": "https://armaps.pythonanywhere.com/", "desc": "Prioritizing safe routes over short ones, I engineered this custom web-mapping frontend to address safety concerns during long-distance travel."},
    {"name": "File Transfer", "category": "P2P Secure Sharing", "url": "https://pin3pin.pythonanywhere.com/", "desc": "A frictionless file-sharing platform built to solve transfer issues within groups. Implements secure transfer protocols."},
    {"name": "Wedding Page", "category": "Digital Milestone", "url": "https://dreamtie.pythonanywhere.com/", "desc": "A deeply personal project built as a digital invitation and memory hub for a family wedding in 2025."},
    {"name": "Script Gen AI (ScriptForge)", "category": "AI Workflow Optimization", "url": "https://saspoworld.pythonanywhere.com/", "desc": "A professional hub that structures and optimizes prompts for Generative AI video projects. Streamlines the creative pipeline."},
    {"name": "AI Agency Agent (AtlasForge)", "category": "Autonomous Business Scaling", "url": "https://aisitegen.pythonanywhere.com/", "desc": "An agentic tool utilizing the Gemini API and map data to automatically generate custom webpages for local businesses."},
    {"name": "Studio Beyond", "category": "Regional Anime Hub", "url": "https://studiobeyond.pythonanywhere.com/", "desc": "The official platform for Kerala's first studio dedicated to original anime and Malayalam dubbing."},
    {"name": "Quotator", "category": "Quotes Publisher", "url": "https://quotator.pythonanywhere.com/", "desc": "It is a quote sharing platform. Built for quoters and inspirers around the World!"}
]

projects_data = [
    {
        "title": "Aura",
        "category": "Neuro-Symbolic AI",
        "description": "A deterministic neuro-symbolic retrieval framework utilizing asymmetric key association for sub-millisecond retrieval.",
        "tags": ["Neuro-Symbolic", "Sub-millisecond", "Key-Association", "Python"],
        "link": "https://github.com/ArkTrek"
    },
    {
        "title": "PortfolioLLM-RAG",
        "category": "Micro-LLM & QLoRA",
        "description": "Custom fine-tuned micro-LLM based on SmolLM2-360M-Instruct using QLoRA for private, hyper-efficient edge inference.",
        "tags": ["SmolLM2", "QLoRA", "Micro-LLM", "Hugging Face"],
        "link": "https://github.com/ArkTrek"
    },
    {
        "title": "LeadSync AI",
        "category": "Sales Automation",
        "description": "AI-powered sales automation platform featuring LLM-driven lead qualification and automated calendar scheduling integrations.",
        "tags": ["Agentic AI", "Lead Qualification", "LLM", "Automation"],
        "link": "https://github.com/ArkTrek"
    },
    {
        "title": "DocuQuery",
        "category": "Advanced RAG",
        "description": "Interactive document query engine utilizing advanced RAG pipelines for contextual retrieval and semantic search.",
        "tags": ["RAG", "Vector Store", "FastAPI", "Embeddings"],
        "link": "https://github.com/ArkTrek"
    },
    {
        "title": "AdGram CMS",
        "category": "Role-Based CMS",
        "description": "A proprietary, role-based Content Management System featuring multiple functionalities tailored to user permissions, integrated digital marketing tools, and a suite of autonomous agentic tools for high-efficiency campaign orchestration.",
        "tags": ["Agentic Tools", "Role Permissions", "Marketing Suite", "Flask"],
        "link": "https://github.com/ArkTrek"
    },
    {
        "title": "Aegis Auditor",
        "category": "Cybersecurity",
        "description": "Professional-grade cybersecurity and SEO hybrid tool utilizing Python ThreadPoolExecutor and Flask for concurrent, multi-threaded site auditing.",
        "tags": ["Python", "Flask", "Cybersecurity"],
        "link": "https://github.com/ArkTrek/Aegis-Auditor"
    },
    {
        "title": "WhatsApp DDoS Defense",
        "category": "Cybersecurity",
        "description": "Designed a Node.js system to detect and block logical DDoS 'bomb' messages. Achieved a 75% blocking impact.",
        "tags": ["Node.js", "Real-time", "Security"],
        "link": "https://github.com/ArkTrek/WhatsBombDetector"
    },
    {
        "title": "Brain Disease Detection (BDDS)",
        "category": "Healthcare AI",
        "description": "Developed this CNN model to predict diseases like Alzheimer's and Tumors with 98% accuracy using MRI images.",
        "tags": ["CNN", "Medical Imaging", "TensorFlow"],
        "link": "https://github.com/arktrek/BDDS"
    },
    {
        "title": "Theyyam Detection System",
        "category": "Computer Vision",
        "description": "Classifies ritual dance forms using a hybrid CNN+RNN architecture, achieving 79% accuracy in real-time.",
        "tags": ["TensorFlow", "OpenCV", "Roboflow"],
        "link": "https://github.com/ArkTrek/Theyyam-Detection-System"
    }
]

publications_data = [
    {
        "title": "DDoS Detection and Prevention System For WhatsApp",
        "journal": "IJNRD",
        "citation_meta": "ISSN: 2456-4184 | Vol.8, Issue 6 | Jun 2023",
        "details": "Led a 4-member team to build a custom script interfacing directly with WhatsApp Web. It continuously monitors traffic and automatically blocks attackers sending rapid spam.",
        "link": "https://ijnrd.org/papers/IJNRD2306421.pdf"
    },
    {
        "title": "A Neuro-Symbolic Retrieval Framework Using Asymmetric Key Association and Bidirectional N-Gram Alignment",
        "journal": "Currently Researching",
        "citation_meta": "In Progress (2026)",
        "details": "Presents Aura, a deterministic neuro-symbolic retrieval framework that combines asymmetric key association, bidirectional N-gram alignment, and knowledge graph reasoning to perform explainable, sub-millisecond retrieval without vector generation or similarity search.",
        "link": "#"
    }
]

world_building_data = [
    {
        "universe": "Worlds Apart We Are",
        "character": "Rae",
        "type": "Dark Fantasy Epic",
        "ip_status": "Original Making by Arpit Ramesan",
        "ip_badge_color": "emerald",
        "desc": "An original universe and dark fantasy epic of my own making, where divine and demonic legacies collide. Centers around the complex, destiny-defying protagonist Rae as ancient mythologies clash with mortal agency."
    },
    {
        "universe": "12 Years of Us",
        "character": "Akshay & Rashmi",
        "type": "Character Odyssey",
        "ip_status": "Tribute to Akshay & Rashmi",
        "ip_badge_color": "rose",
        "desc": "A heartfelt tribute to Akshay and Rashmi, chronicling a profound multi-year emotional journey exploring resilience, love, and personal evolution through their interconnected narrative arcs."
    },
    {
        "universe": "Super Sanju",
        "character": "Super Sanju",
        "type": "Grounded Superhero Lore",
        "ip_status": "IP of Saspo World Technologies",
        "ip_badge_color": "purple",
        "desc": "Official IP of Saspo World Technologies. An original hero persona explicitly designed without a cape, rooted in authentic human vulnerabilities and street-level resolve, redefining what it means to be a protector."
    },
    {
        "universe": "Interactive Gaming Universe",
        "character": "IXIR",
        "type": "Gaming AI Companion",
        "ip_status": "IP of Saspo World Technologies",
        "ip_badge_color": "purple",
        "desc": "Official IP of Saspo World Technologies. A rogue synthetic intelligence and interdimensional companion created for interactive entertainment, gameplay analysis, and stream storytelling."
    },
    {
        "universe": "Cosmic Broadcasts",
        "character": "VIPRALIEN",
        "type": "Intergalactic News Anchor",
        "ip_status": "IP of Saspo World Technologies",
        "ip_badge_color": "purple",
        "desc": "Official IP of Saspo World Technologies. An intergalactic news anchor transmitting speculative satirical dispatches, interdimensional events, and cosmic bulletins from across the multiverse."
    }
]

books_data = [
    {
        "title": "Worlds apart we are: Part-1",
        "url": "https://a.co/d/cFT21Rq",
        "desc": "A dark fantasy epic where divine and demonic legacies collide. Exploring themes of destiny, mortal struggle, and strategic self/hybrid publishing to retain complete IP rights."
    },
    {
        "title": "Words untold, Worlds unkown",
        "url": "https://amzn.in/d/4bzH6h1",
        "desc": "A reflective narrative on resilience and transformation, finding beauty in the mundane as cherished aspirations shift. Published with independent IP control."
    },
    {
        "title": "A Paradoxic Mind",
        "url": "https://a.co/d/jebvymD",
        "desc": "A visual and poetic journey capturing ecstatic paradoxes through personal lens photography, paired with scribbled quotes under self-governed publishing."
    }
]

blogs_data = [
    {"title": "Plexark", "category": "Technical Milestone Journal", "url": "https://plexark.blogspot.com/", "desc": "Chronicling my transition from a CS graduate to a proficient AI Engineer. Documents my journey with C/C++, product solutions, and AI agents."},
    {"title": "CyberSyst", "category": "Digital Defense Insights", "url": "https://cybersyst.blogspot.com/", "desc": "Technical explorations into cybersecurity concepts, system vulnerabilities, and modern digital defense mechanisms."},
    {"title": "Paradoxic Arc", "category": "Creative & Narrative Origin", "url": "https://paradoxicarc.blogspot.com/", "desc": "My foundational blog for storytelling, poetry, and the philosophical paradoxes of life that fuel my creative projects."}
]

landscape_works = [
    "https://www.youtube.com/embed/a9G5emqiZNg",
    "https://www.youtube.com/embed/W5I6H3Uk-cg",
    "https://www.youtube.com/embed/sD0SmWF4YZY",
    "https://www.youtube.com/embed/UgT541i97XI",
    "https://www.youtube.com/embed/DIe0gNzgtbU",
    "https://www.youtube.com/embed/TEJkFgQe14w",
    "https://www.youtube.com/embed/_lHGZMeKZME",
    "https://www.youtube.com/embed/RvS_FJYBMA4",
    "https://www.youtube.com/embed/iiI_qW14BUQ"
]
portrait_works = [
    {"title": "Visual Narrative Short", "url": "https://www.youtube.com/embed/dRmk7tBQ898", "direct_url": "https://youtu.be/dRmk7tBQ898", "type": "youtube", "tag": "ORIGINAL NARRATIVE", "preview_bg": "from-red-950/40 via-void to-black"},
    {"title": "Republic Day Concept", "url": "https://www.instagram.com/p/DT8Zx0OgUtX/embed", "direct_url": "https://www.instagram.com/p/DT8Zx0OgUtX/", "type": "instagram", "tag": "CINEMATIC VISUAL", "preview_bg": "from-amber-950/40 via-void to-black"},
    {"title": "Sanju: Rain Odyssey", "url": "https://www.instagram.com/reel/DSdCZSpkuzo/embed", "direct_url": "https://www.instagram.com/reel/DSdCZSpkuzo/", "type": "instagram", "tag": "CHARACTER TEASER", "preview_bg": "from-purple-950/40 via-void to-black"},
    {"title": "Umesh's Story Lore", "url": "https://www.instagram.com/p/DVNUeJlEQr6/embed", "direct_url": "https://www.instagram.com/p/DVNUeJlEQr6/", "type": "instagram", "tag": "WORLD-BUILDING", "preview_bg": "from-blue-950/40 via-void to-black"},
    {"title": "Noir Cyberpunk Aesthetics", "url": "https://www.instagram.com/p/DVJdBcmkuM1/embed", "direct_url": "https://www.instagram.com/p/DVJdBcmkuM1/", "type": "instagram", "tag": "ATMOSPHERIC", "preview_bg": "from-pink-950/40 via-void to-black"},
    {"title": "Hero Origin Concept", "url": "https://www.instagram.com/p/DVLopjhkswW/embed", "direct_url": "https://www.instagram.com/p/DVLopjhkswW/", "type": "instagram", "tag": "VISUAL STORY", "preview_bg": "from-emerald-950/40 via-void to-black"}
]

creative_links = [
    {"platform": "YouTube Content", "url": "https://www.youtube.com/@mrplexar", "desc": "The primary channel representing my content creation portfolio, featuring diverse video explorations and GenAI experiments."},
    {"platform": "Gaming Channel", "url": "https://www.youtube.com/@theplexar2383", "desc": "A dedicated space for interactive entertainment, focusing on gaming playthroughs and immersive streaming experiences."},
    {"platform": "Pinterest", "url": "https://in.pinterest.com/paradoxicar/", "desc": "Curated mood boards for design inspiration, visual aesthetics, and structural creative ideas for world-building."},
    {"platform": "Spotify Podcast", "url": "https://open.spotify.com/show/4PbOAlPUa408gfy0WMT2Wo", "desc": "An emotional podcast focusing on resilience and improvement. I discuss teen-centric topics and motivational insights."},
    {"platform": "Telegram Hub", "url": "https://t.me/theskis", "desc": "A dedicated channel showcasing my love for natural photography, specifically capturing the beauty of skies and cloud structures."}
]

# --- SERVICES & BUNDLES DATA ---
core_services_data = [
    {
        "title": "Full-Stack Web Applications (AI-Ready Backends)",
        "theme": "cyan",
        "pricing_inr": "₹5,000 - ₹10,000+",
        "pricing_usd": "$60 - $120+",
        "description": "Scalable web platforms tailored for artificial intelligence integrations, utilizing robust frameworks like <strong class='text-cyan-300'>Flask and Node.js</strong>. Pricing scales based on infrastructure requirements, ranging from basic backend deployments to full production stacks with custom domain routing."
    },
    {
        "title": "Generative AI Content Creation & Orchestration",
        "theme": "pink",
        "pricing_inr": "Starts at ₹2,500 / min",
        "pricing_usd": "Starts at $30 / min",
        "description": "Automated, high-fidelity media generation utilizing cutting-edge visual and text models. This includes promotional content processing and creative movie-grade productions backed by custom script options."
    },
    {
        "title": "Custom ML / LLM Systems",
        "theme": "orange",
        "pricing_inr": "Starts at ₹10,000",
        "pricing_usd": "Starts at $120",
        "description": "Bespoke deep learning systems and large language model integrations. The initial cost accounts for primary GPU compute and foundational training time, scaling relative to additional feature requests and dataset complexity under strict non-disclosure."
    },
    {
        "title": "Technical Tutoring & Mentorship",
        "theme": "purple",
        "pricing_inr": "₹1,000 - ₹2,000 / hr",
        "pricing_usd": "$15 - $35 / hr",
        "description": "Structured learning paths breaking down complex computer science fundamentals, deep learning implementations, and system deployments. Includes hands-on <strong class='text-purple-300'>code-along guidance</strong> in Python and serverless architectures."
    }
]

value_bundles_data = [
    {
        "title": "The 10x Intelligent Enterprise Stack",
        "tag": "Web + AI/ML",
        "pricing_inr": "₹50,000",
        "pricing_usd": "$600",
        "synergy": "A comprehensive web application heavily integrated with either custom-trained LLMs or commercial foundation models. Includes the implementation of Retrieval-Augmented Generation (RAG) architectures for highly contextual querying, alongside custom API routing and scalable backend design for token management."
    },
    {
        "title": "The 10x Autonomous Media Machine",
        "tag": "Gen AI + Creative Multimedia",
        "pricing_inr": "₹40,000",
        "pricing_usd": "$480",
        "synergy": "An entirely automated content creation pipeline utilizing n8n and advanced orchestration architectures to continuously generate and process media. Includes direct API integrations for automatic content publishing to target social media platforms."
    },
    {
        "title": "The 10x \"Zero to Deployment\" Masterclass",
        "tag": "Tutoring + Portfolio Build",
        "pricing_inr": "₹45,000 - ₹60,000",
        "pricing_usd": "$550 - $750",
        "synergy": "A 3-week immersive apprenticeship focusing strictly on production-level, industry-standard machine learning and Python engineering. Architect hybrid models (CNN+RNN), implement defensive real-time protocols via Node.js, and execute a full serverless deployment via Vercel."
    }
]

@app.context_processor
def inject_global_data():
    return dict(info=personal_info)



# --- SEO ENDPOINTS ---
@app.route('/robots.txt')
def robots():
    lines = [
        "User-agent: *",
        "Allow: /",
        "Disallow: /arminx/dashboard",
        "Disallow: /arminx/delete/",
        "Disallow: /arminx/download/",
        "Disallow: /arminx/export/",
        "",
        f"Sitemap: {request.url_root}sitemap.xml"
    ]
    response = make_response("\n".join(lines))
    response.headers["Content-Type"] = "text/plain"
    return response

@app.route('/sitemap.xml')
def sitemap():
    pages = ['home', 'technical', 'creative', 'privacy', 'terms']
    base_url = request.url_root.rstrip('/')
    today = datetime.today().strftime('%Y-%m-%d')
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for page in pages:
        url = base_url + ('' if page == 'home' else f'/{page}')
        priority = "1.0" if page == "home" else ("0.9" if page in ["technical", "creative"] else "0.5")
        xml.append('  <url>')
        xml.append(f'    <loc>{url}</loc>')
        xml.append(f'    <lastmod>{today}</lastmod>')
        xml.append(f'    <changefreq>weekly</changefreq>')
        xml.append(f'    <priority>{priority}</priority>')
        xml.append('  </url>')
    xml.append('</urlset>')
    response = make_response("\n".join(xml))
    response.headers["Content-Type"] = "application/xml"
    return response

# --- PAGE ROUTES ---
@app.route('/')
def home():
    meta = {
        "title": "ARPIT RAMESAN | AI Developer, Multidisciplinary Systems Engineer & Creative Technologist",
        "desc": "Official portfolio of ARPIT RAMESAN — AI Developer at AdGram, specializing in Neuro-Symbolic AI, Computer Vision, SmolLM2 fine-tuning, RAG pipelines, robotics, and digital world-building.",
        "url": "/",
        "keywords": "ARPIT RAMESAN, Arpit Ramesan, Arpit Ramesan AI Developer, Arpit Ramesan Portfolio, Neuro-Symbolic AI, Machine Learning Engineer, AdGram AI Developer, SmolLM2 QLoRA, Aura Neuro-Symbolic, LeadSync AI, Thalassery Kerala AI Engineer, Python Flask FastAPI, Computer Vision, Robotics IoT, Published Sci-Fi Author"
    }
    return render_template('index.html', meta=meta,
                           web_apps=flask_apps_data,
                           projects=projects_data,
                           publications=publications_data,
                           skills=skills_list,
                           timeline=timeline_data,
                           core_services=core_services_data,
                           bundles=value_bundles_data,
                           certificates=certificates_data,
                           tech_stack=tech_stack_data,
                           books=books_data,
                           creative_links=creative_links,
                           blogs=blogs_data,
                           portrait_works=portrait_works,
                           landscape_works=landscape_works,
                           world_building=world_building_data)

@app.route('/technical')
@cache.cached(timeout=86400)
def technical():
    meta = {
        "title": "ARPIT RAMESAN | Technical Architecture, AI Engine & Systems Engineering",
        "desc": "Explore ARPIT RAMESAN's technical engineering architecture: Aura neuro-symbolic framework, PortfolioLLM-RAG fine-tuned models, 7 deployed production platforms, verified credentials, and IJNRD DDoS research.",
        "url": "/technical",
        "keywords": "ARPIT RAMESAN technical, Arpit Ramesan projects, Arpit Ramesan skills, Aura Neuro-Symbolic, PortfolioLLM-RAG, Theyyam ML, WhatsApp DDoS Defense IJNRD, AdGram systems engineer, Python AI engineer, FastAPI, PyTorch, Edge AI, Arpit Ramesan credentials"
    }
    return render_template('technical.html', meta=meta,
                           web_apps=flask_apps_data,
                           projects=projects_data,
                           publications=publications_data,
                           skills=skills_list,
                           timeline=timeline_data,
                           core_services=core_services_data,
                           bundles=value_bundles_data,
                           certificates=certificates_data,
                           tech_stack=tech_stack_data)

@app.route('/creative')
@cache.cached(timeout=86400)
def creative():
    meta = {
        "title": "ARPIT RAMESAN | Creative Multiverse, Published Books & Lore",
        "desc": "Discover the creative realm of ARPIT RAMESAN: Author of 'Worlds apart we are: Part-1', 'Words untold, Worlds unkown', and 'A Paradoxic Mind' on Amazon, digital world-building, Spotify podcasting, and visual reels.",
        "url": "/creative",
        "keywords": "ARPIT RAMESAN creative, Arpit Ramesan author, Arpit Ramesan books, Worlds apart we are, Words untold Worlds unkown, A Paradoxic Mind, Rae IXIR VIPRALIEN, sci-fi world-building, Spotify podcast Arpit, Creative Technologist, digital storytelling"
    }
    return render_template('creative.html', meta=meta,
                           books=books_data,
                           creative_links=creative_links,
                           blogs=blogs_data,
                           portrait_works=portrait_works,
                           landscape_works=landscape_works,
                           world_building=world_building_data)

@app.route('/privacy')
@cache.cached(timeout=86400)
def privacy():
    meta = {
        "title": "ARPIT RAMESAN | Privacy Policy & Data Governance Protocols",
        "desc": "Privacy Policy and Data Governance protocols for ARPIT RAMESAN's portfolio, autonomous ARMINX Agentic AI reasoning sandbox, and client AI/CS mentorship confidentiality.",
        "url": "/privacy",
        "keywords": "ARPIT RAMESAN privacy, data sovereignty, ARMINX Agentic AI privacy, AI engineering tutoring privacy, confidential student mentorship, Arpit Ramesan data governance"
    }
    return render_template('privacy.html', meta=meta, theme="narrative")

@app.route('/terms')
@cache.cached(timeout=86400)
def terms():
    meta = {
        "title": "ARPIT RAMESAN | Terms of Service & Technical Protocols",
        "desc": "Operational protocols, API service terms, client licensing, and Computer Science / AI mentorship policies governed by ARPIT RAMESAN.",
        "url": "/terms",
        "keywords": "ARPIT RAMESAN terms, AI services engagement, ARMINX license, technical tutoring mentorship terms, Arpit Ramesan engineering protocols"
    }
    return render_template('terms.html', meta=meta, theme="engine")

# --- ARMINX DASHBOARD ---
@app.route('/arminx', methods=['GET', 'POST'])
def arminx_login():
    if session.get('arminx_logged_in'):
        return redirect(url_for('arminx_dashboard'))

    error = None
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')

        if username and password:
            is_valid = False
            try:
                logs_ref = db.reference('Logs').get()
                if logs_ref:
                    db_un = str(logs_ref.get('un', ''))
                    db_pd = str(logs_ref.get('pd', ''))

                    # Encryption system support: check if DB uses hashed strings, else fallback
                    if db_un.startswith('scrypt:') or db_un.startswith('pbkdf2:'):
                        un_match = check_password_hash(db_un, username)
                    else:
                        un_match = (username == db_un)

                    if db_pd.startswith('scrypt:') or db_pd.startswith('pbkdf2:'):
                        pd_match = check_password_hash(db_pd, password)
                    else:
                        pd_match = (password == db_pd)

                    if un_match and pd_match:
                        is_valid = True
            except Exception as e:
                print(f"Auth error: {e}")

            # Allow configured master passkey 'tron' and '246850'
            if not is_valid and username == 'tron' and password == '246850':
                is_valid = True

            if is_valid:
                session['arminx_logged_in'] = True
                if request.remote_addr in LOGIN_ATTEMPTS:
                    del LOGIN_ATTEMPTS[request.remote_addr]
                return redirect(url_for('arminx_dashboard'))
            else:
                ip = request.remote_addr
                LOGIN_ATTEMPTS[ip] = LOGIN_ATTEMPTS.get(ip, 0) + 1
                if LOGIN_ATTEMPTS[ip] >= 3:
                    BLOCKED_IPS.add(ip)
                error = "Invalid credentials. Access Denied."
        else:
            ip = request.remote_addr
            LOGIN_ATTEMPTS[ip] = LOGIN_ATTEMPTS.get(ip, 0) + 1
            if LOGIN_ATTEMPTS[ip] >= 3:
                BLOCKED_IPS.add(ip)
            error = "Please provide both identity and passkey."

    meta = {
        "title": "ARMINX Terminal System",
        "desc": "Secure backend terminal access point created by ARPIT RAMESAN.",
        "url": "/arminx",
        "robots": "noindex, nofollow"
    }
    return render_template('arminx_login.html', error=error, meta=meta)

@app.route('/arminx/logout')
def arminx_logout():
    session.pop('arminx_logged_in', None)
    return redirect(url_for('arminx_login'))

@app.route('/arminx/dashboard')
def arminx_dashboard():
    if not session.get('arminx_logged_in'):
        return redirect(url_for('arminx_login'))

    analytics_data = []
    if db:
        try:
            ref = db.reference('analytics/visits')
            data = ref.get()
            if data:
                for k, v in data.items():
                    analytics_data.append(v)
        except Exception as e:
            print(f"Error fetching analytics: {e}")

    files = []
    for filename in os.listdir(app.config['UPLOAD_FOLDER']):
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        if os.path.isfile(filepath):
            files.append({
                'name': filename,
                'size': os.path.getsize(filepath),
                'date': datetime.fromtimestamp(os.path.getmtime(filepath)).strftime('%Y-%m-%d %H:%M:%S')
            })

    meta = {
        "title": "ARMINX Dashboard",
        "desc": "Secure administrative dashboard matrix.",
        "url": "/arminx/dashboard",
        "robots": "noindex, nofollow"
    }
    return render_template('arminx_dashboard.html', analytics=analytics_data, files=files, meta=meta)

@app.route('/arminx/upload', methods=['POST'])
def arminx_upload():
    if not session.get('arminx_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401

    if 'file' not in request.files:
        return redirect(url_for('arminx_dashboard'))

    file = request.files['file']
    if file.filename == '':
        return redirect(url_for('arminx_dashboard'))

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
        with open('log.txt', 'a') as f:
            f.write(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] UPLOAD: {filename}\n")
    else:
        return jsonify({'error': 'File type not permitted. Allowed: PDF, PNG, JPG, JPEG, WEBP, TXT, CSV'}), 400

    return redirect(url_for('arminx_dashboard'))

@app.route('/arminx/delete/<filename>', methods=['POST'])
def arminx_delete(filename):
    if not session.get('arminx_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401

    safe_filename = secure_filename(filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], safe_filename)
    try:
        if os.path.exists(filepath):
            os.remove(filepath)
            with open('log.txt', 'a') as f:
                f.write(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] DELETE: {safe_filename}\n")
    except Exception as e:
        print(f"Delete Error: {e}")
        return jsonify({'error': str(e)}), 500

    if request.headers.get('X-Requested-With') == 'XMLHttpRequest' or request.is_json or request.accept_mimetypes.accept_json:
        return jsonify({'status': 'success'})
    return redirect(url_for('arminx_dashboard'))

@app.route('/arminx/api/whoami')
def arminx_whoami_api():
    try:
        from whoami import get_my_ip, IPType
        import os

        # Fetch the IPv4 address using the whoami library
        ip = get_my_ip(IPType.IPv4)

        # Store the IP to a text file
        log_path = os.path.join(app.root_path, 'whoami_ips.txt')
        with open(log_path, 'a') as f:
            f.write(f"Identity Logged: {ip}\n")

        return jsonify({'ip': ip, 'message': f"System Identity: {ip}"})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# -------------------------------------------------------------------------
# ARMINX AUTONOMOUS AGENTIC AI ENDPOINTS (TEXTUAL REASONING & REFLECTION)
# -------------------------------------------------------------------------
def build_arminx_profile_context():
    """Build concise, current public bio context from the portfolio's source data."""
    import re
    from html import unescape

    def clean(value):
        if value is None:
            return ""
        if isinstance(value, (list, tuple)):
            return ", ".join(filter(None, (clean(item) for item in value)))
        text = unescape(re.sub(r"<[^>]*>", " ", str(value)))
        return re.sub(r"\s+", " ", text).strip()

    lines = [
        "IDENTITY",
        f"Name: {clean(personal_info.get('name'))}",
        f"Role: {clean(personal_info.get('role'))}",
        f"Location: {clean(personal_info.get('location'))}",
        f"Bio: {clean(personal_info.get('bio'))}",
        f"Public contact: {clean(personal_info.get('email'))}; LinkedIn: {clean(personal_info.get('linkedin'))}; GitHub: {clean(personal_info.get('github'))}",
        f"Resume: {clean(personal_info.get('resume'))}",
        "\nTECH STACK",
    ]
    for key, value in tech_stack_data.items():
        lines.append(f"{clean(key.replace('_', ' ').title())}: {clean(value)}")

    lines.extend(["\nCORE SKILLS", clean(skills_list)])
    sections = [
        ("CAREER AND EDUCATION", timeline_data, ("title", "entity", "dates", "details")),
        ("PROJECTS", projects_data, ("title", "category", "description", "tags", "link")),
        ("PUBLICATIONS", publications_data, ("title", "journal", "citation_meta", "details", "link")),
        ("PORTFOLIO APPS", flask_apps_data, ("name", "category", "desc", "url")),
        ("CERTIFICATIONS", certificates_data, ("title", "issuer", "date", "category")),
        ("BOOKS", books_data, ("title", "desc", "url")),
        ("CREATIVE WORLDS", world_building_data, ("universe", "character", "type", "ip_status", "desc")),
        ("BLOGS AND CHANNELS", blogs_data + creative_links, ("title", "platform", "category", "desc", "url")),
        ("SERVICES", core_services_data, ("title", "description", "pricing_inr", "pricing_usd")),
        ("SERVICE BUNDLES", value_bundles_data, ("title", "tag", "synergy", "pricing_inr", "pricing_usd")),
    ]
    for label, records, fields in sections:
        lines.append(f"\n{label}")
        for record in records:
            values = [clean(record.get(field)) for field in fields if record.get(field)]
            if values:
                lines.append("- " + " | ".join(values))
    return "\n".join(lines)[:16000]


@app.route('/arminx/api/chat', methods=['POST'])
def arminx_api_chat():
    """
    Direct prompt interface for Arminx Agentic AI.
    Runs autonomous reasoning, retrieval from learned memory, and self-improving reflection.
    """
    # Rate limiting: max 10 requests per minute per IP
    ip = request.headers.get('X-Forwarded-For', request.remote_addr)
    if ip and ',' in ip:
        ip = ip.split(',')[0].strip()
    now = time.time()
    CHAT_RATE_LIMIT.setdefault(ip, [])
    # Prune old timestamps outside 60s window
    CHAT_RATE_LIMIT[ip] = [t for t in CHAT_RATE_LIMIT[ip] if now - t < 60]
    if len(CHAT_RATE_LIMIT[ip]) >= 10:
        return jsonify({'success': False, 'error': 'Rate limit exceeded. Please wait before sending another message.'}), 429
    CHAT_RATE_LIMIT[ip].append(now)

    from arminx_agent import arminx_agent, agent_db
    data = request.get_json(silent=True) or request.form or {}
    message = str(data.get('message', '')).strip()
    session_id = str(data.get('session_id') or session.get('arminx_session_id') or 'session_web').strip()
    session['arminx_session_id'] = session_id

    if not message:
        return jsonify({'success': False, 'error': 'Message cannot be empty'}), 400
    # Prevent excessively long inputs
    if len(message) > 1200:
        return jsonify({'success': False, 'error': 'Message too long. Max 1200 characters.'}), 400

    try:
        result = arminx_agent.generate_response(
            user_message=message,
            session_id=session_id,
            profile_context=build_arminx_profile_context(),
        )
        return jsonify(result)
    except Exception:
        app.logger.exception('ARMINX chat generation failed')
        return jsonify({
            'success': False,
            'error': 'ARMINX could not complete that request. Please retry shortly; if it continues, check the server AI-provider configuration and logs.'
        }), 503

@app.route('/arminx/api/agent/status', methods=['GET'])
def arminx_agent_status():
    """Returns runtime telemetry, model info, and learned knowledge status."""
    from arminx_agent import arminx_agent, agent_db
    metrics = agent_db.get_metrics()
    insights = agent_db.get_insights(limit=15)
    return jsonify({
        'status': 'online',
        'agent': 'ARMINX Autonomous Cognitive Core',
        'creator': 'Arpit Ramesan',
        'model': arminx_agent.nvidia_model,
        'base_url': arminx_agent.nvidia_base_url,
        'metrics': metrics,
        'insights_count': len(insights),
        'recent_insights': insights
    })

@app.route('/arminx/api/learning/insight', methods=['POST'])
def arminx_add_insight():
    """Injects high-priority domain insight or prompt instruction into Arminx memory."""
    if not session.get('arminx_logged_in'):
        return jsonify({'success': False, 'error': 'Unauthorized admin action'}), 401

    from arminx_agent import agent_db
    data = request.get_json(silent=True) or {}
    topic = str(data.get('topic', 'Engineering Protocol')).strip()
    insight = str(data.get('insight', '')).strip()
    if not insight:
        return jsonify({'success': False, 'error': 'Insight text is required'}), 400

    new_id = agent_db.add_insight(topic, insight, confidence=1.0, source='manual_admin')
    agent_db.increment_metric('total_learned_insights', 1)
    return jsonify({'success': True, 'insight_id': new_id, 'topic': topic})


@app.route('/arminx/api/ping')
def arminx_ping_api():
    import subprocess
    import re
    from flask import Response

    host = request.args.get('host', '127.0.0.1')
    if not re.match(r'^[a-zA-Z0-9.\-]+$', host):
        return "Invalid hostname.", 400

    def generate():
        try:
            # -n 4 is Windows specific ping
            process = subprocess.Popen(['ping', '-n', '4', host], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
            for line in iter(process.stdout.readline, ''):
                if line:
                    yield line
            process.stdout.close()
            process.wait()
        except Exception as e:
            yield str(e)

    return Response(generate(), mimetype='text/plain')

@app.route('/arminx/download/<filename>')
def arminx_download(filename):
    if not session.get('arminx_logged_in'):
        return redirect(url_for('arminx_login'))
    return send_from_directory(app.config['UPLOAD_FOLDER'], secure_filename(filename), as_attachment=True)

@app.route('/arminx/export/csv')
def arminx_export_csv():
    if not session.get('arminx_logged_in'):
        return redirect(url_for('arminx_login'))

    import io, csv
    si = io.StringIO()
    cw = csv.writer(si)
    cw.writerow(['Date', 'Path', 'Device Type', 'OS', 'Browser', 'Country', 'Region', 'City'])

    if db:
        try:
            data = db.reference('analytics/visits').get()
            if data:
                for k, v in data.items():
                    cw.writerow([
                        v.get('date', ''), v.get('path', ''),
                        v.get('device_type', ''), v.get('os', ''), v.get('browser', ''),
                        v.get('country', ''), v.get('region', ''), v.get('city', '')
                    ])
        except Exception as e:
            print(f"Export error: {e}")

    output = make_response(si.getvalue())
    output.headers["Content-Disposition"] = "attachment; filename=arminx_analytics.csv"
    output.headers["Content-type"] = "text/csv"
    return output


@app.after_request
def add_security_headers(response):
    # Tighten Content Security Policy (mitigate XSS, data injection, and malicious frames)
    csp = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://www.googletagmanager.com; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https:; "
        "frame-src 'self' https://www.youtube.com https://www.instagram.com; "
        "object-src 'none'; "
        "base-uri 'self';"
    )
    response.headers['Content-Security-Policy'] = csp
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    response.headers['Permissions-Policy'] = 'geolocation=(), microphone=(), camera=()'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'

    # Tighten CORS: Explicitly limit to production domain or same-origin
    allowed_origin = 'https://arpitramesansportfolio.pythonanywhere.com'
    request_origin = request.headers.get('Origin')
    if request_origin == allowed_origin:
        response.headers['Access-Control-Allow-Origin'] = allowed_origin
        response.headers['Access-Control-Allow-Credentials'] = 'true'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, X-CSRF-Token'

    # Remove server disclosure banner
    response.headers['Server'] = 'CloudFront'

    if request.path.startswith('/static/'):
        response.headers['Cache-Control'] = 'no-cache, must-revalidate'
    else:
        response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

# -------------------------------------------------------------------------
# Custom Error Handlers (Cybernetic 404 & 500 Responses)
# -------------------------------------------------------------------------
@app.errorhandler(404)
def page_not_found(e):
    meta = {
        "title": f"404 - Coordinates Not Found | {personal_info['name']}",
        "desc": "The requested resource could not be located in the neural matrix.",
        "url": request.path,
        "robots": "noindex, nofollow"
    }
    return render_template('404.html', meta=meta, request_path=request.path), 404

@app.errorhandler(500)
def server_error(e):
    meta = {
        "title": f"500 - Internal Anomaly | {personal_info['name']}",
        "desc": "An unexpected computational anomaly occurred. Self-stabilizing protocols engaged.",
        "url": request.path,
        "robots": "noindex, nofollow"
    }
    return render_template('500.html', meta=meta, request_path=request.path), 500

if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5123)