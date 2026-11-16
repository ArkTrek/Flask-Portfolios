from flask import Flask, render_template, request, make_response
from datetime import datetime
from flask_caching import Cache

app = Flask(__name__)

# Configure caching
cache = Cache(app, config={'CACHE_TYPE': 'SimpleCache', 'CACHE_DEFAULT_TIMEOUT': 86400})


# --- DATA CONFIGURATION ---
personal_info = {
    "name": "Arpit Ramesan",
    "role": "AI Generalist & Orchestrator",
    "location": "Thalassery, Kerala",
    "email": "arpitramesan777@gmail.com",
    "linkedin": "https://www.linkedin.com/in/arpitramesan",
    "github": "https://github.com/arktrek",
    "instagram": "https://www.instagram.com/paradoxic.ar",
    "resume": "https://drive.google.com/file/d/1QJWf5WUPrECffwI6ximhWk1xE2WSOhIH/view?usp=sharing",
    "certificates": "https://drive.google.com/drive/folders/1uV9w0H8vgq4jbhNeO_Hj0R_D3BCQpLij?usp=sharing",
    "services_pdf": "AR-Services.pdf", 
    "bio": "I am an <strong>AI Generalist & Orchestrator</strong> specializing in <strong>Generative AI workflows</strong>, <strong>advanced computer vision</strong>, and <strong>secure backend architectures</strong>. I engineer intelligent, end-to-end systems that bridge technical innovation with impactful digital storytelling."
}

skills_list = ["Machine & Deep Learning", "Computer Vision & Edge AI", "Generative AI & Agents", "Backend Architecture & APIs", "Data Engineering", "Game Design & Development", "Digital Storytelling"]

timeline_data = [
    {
        "title": "AI Intern Team Lead",
        "entity": "Saspo World Technologies, Kochi",
        "url": "https://saspotech.com/",
        "dates": "Sep 2025 - Mar 2026",
        "details": "Spearheaded <strong>Generative AI workflows</strong> (Google Veo, Wan 2.2). Directing a <strong>4-member team</strong> and standardizing prompt engineering pipelines for high-fidelity video production."
    },
    {
        "title": "Machine Learning Engineer",
        "entity": "Incramania Pvt. Ltd., Mattanur",
        "url": "https://incramania.com/",
        "dates": "Nov 2023 - Sep 2025",
        "details": "Architected a custom <strong>Theyyam Detection System</strong> using CNN+RNN (79% accuracy). Executed end-to-end model deployments using TensorFlow and Flask for regional cultural preservation."
    },
    {
        "title": "Academic Research & Core Projects",
        "entity": "St. Thomas College of Engineering",
        "url": "https://www.stthomaskannur.ac.in/stm2/home",
        "dates": "2022 - 2023",
        "details": "Engineered <strong>'Geo Maps'</strong> as a safety-focused navigation tool. Culminated my degree by developing the WhatsApp DDoS Defense system, published in IJNRD."
    },
    {
        "title": "B.Tech in Computer Science",
        "entity": "St. Thomas College of Engineering",
        "url": "https://www.stthomaskannur.ac.in/stm2/home",
        "dates": "May 2019 - Jun 2023",
        "details": "Led technical initiatives as Student CTO (IEDC). The founder of Coding Club [GeekZone]. Built foundational expertise in data structures, algorithms, and software engineering."
    },
    {
        "title": "The Origin: Blogspots & Creation",
        "entity": "Paradoxic Arc, Plexark & More",
        "url": "",
        "dates": "Pre-2019 - Ongoing",
        "details": "The foundation of my journey—writing technical blogspots, exploring graphic design, and personal tech expansions, laying the groundwork for my career in AI."
    }
]

flask_apps_data = [
    {"name": "Geo Maps (Armaps)", "category": "Safety-First Navigation", "url": "https://armaps.pythonanywhere.com/", "desc": "Prioritizing safe routes over short ones, I engineered this custom web-mapping frontend to address safety concerns during long-distance travel."},
    {"name": "File Transfer", "category": "P2P Secure Sharing", "url": "https://pin3pin.pythonanywhere.com/", "desc": "A frictionless file-sharing platform built to solve transfer issues within groups. Implements secure transfer protocols."},
    {"name": "Wedding Page", "category": "Digital Milestone", "url": "https://dreamtie.pythonanywhere.com/", "desc": "A deeply personal project built as a digital invitation and memory hub for a family wedding in 2025."},
    {"name": "Script Gen AI", "category": "AI Workflow Optimization", "url": "https://saspoworld.pythonanywhere.com/", "desc": "A professional hub that structures and optimizes prompts for Generative AI video projects. Streamlines the creative pipeline."},
    {"name": "AI Agency Agent", "category": "Autonomous Business Scaling", "url": "https://aisitegen.pythonanywhere.com/", "desc": "An agentic tool utilizing the Gemini API and map data to automatically generate custom webpages for local businesses."},
    {"name": "Studio Beyond", "category": "Regional Anime Hub", "url": "https://studiobeyond.pythonanywhere.com/", "desc": "The official platform for Kerala's first studio dedicated to original anime and Malayalam dubbing."},
    {"name": "Quotator", "category": "Quotes Publisher", "url": "https://quotator.pythonanywhere.com/", "desc": "It is a quote sharing platform. Built for quoters and inspirers around the World!"}
]

projects_data = [
    {"title": "WhatsApp DDoS Defense", "category": "Cybersecurity", "description": "Designed a Node.js system to detect and block logical DDoS 'bomb' messages. Achieved a 75% blocking impact.", "tags": ["Node.js", "Real-time", "Security"], "link": "https://github.com/ArkTrek/WhatsBombDetector"},
    {"title": "Saspo World Technologies", "category": "Web Architecture", "description": "Professional portal built using Flask and deployed on Vercel's serverless architecture.", "tags": ["Flask", "Vercel", "GoDaddy"], "link": "https://saspotech.com/"},
    {"title": "Brain Disease Detection (BDDS)", "category": "Healthcare AI", "description": "Developed this CNN model to predict diseases like Alzheimer's and Tumors with 98% accuracy using MRI images.", "tags": ["CNN", "Medical Imaging", "TensorFlow"], "link": "https://github.com/arktrek/BDDS"},
    {"title": "Theyyam Detection System", "category": "Computer Vision", "description": "Classifies ritual dance forms using a hybrid CNN+RNN architecture, achieving 79% accuracy in real-time.", "tags": ["TensorFlow", "OpenCV", "Roboflow"], "link": "https://github.com/ArkTrek/Theyyam-Detection-System"}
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
    "details": "Presents Tron, a deterministic neuro-symbolic retrieval framework that combines asymmetric key association, bidirectional N-gram alignment, and knowledge graph reasoning to perform explainable, sub-millisecond retrieval without vector generation or similarity search.", 
    "link": "#"
}
]

books_data = [
    {"title": "Worlds apart we are: Part-1", "url": "https://a.co/d/cFT21Rq", "desc": "A dark fantasy epic where divine and demonic legacies collide. Exploring themes of destiny and war."},
    {"title": "Words untold, Worlds unkown", "url": "https://amzn.in/d/4bzH6h1", "desc": "A narrative on resilience and transformation, learning to find beauty in the mundane as cherished aspirations shift."},
    {"title": "A Paradoxic Mind", "url": "https://a.co/d/jebvymD", "desc": "A visual and poetic journey capturing ecstatic paradoxes through my camera lens, paired with scribbled quotes."}
]

blogs_data = [
    {"title": "Plexark", "category": "Technical Milestone Journal", "url": "https://plexark.blogspot.com/", "desc": "Chronicling my transition from a CS graduate to a proficient AI Engineer. Documents my journey with C/C++, product solutions, and AI agents."},
    {"title": "CyberSyst", "category": "Digital Defense Insights", "url": "https://cybersyst.blogspot.com/", "desc": "Technical explorations into cybersecurity concepts, system vulnerabilities, and modern digital defense mechanisms."},
    {"title": "Paradoxic Arc", "category": "Creative & Narrative Origin", "url": "https://paradoxicarc.blogspot.com/", "desc": "My foundational blog for storytelling, poetry, and the philosophical paradoxes of life that fuel my creative projects."}
]

landscape_works = ["https://www.youtube.com/embed/DIe0gNzgtbU", "https://www.youtube.com/embed/TEJkFgQe14w", "https://www.youtube.com/embed/_lHGZMeKZME", "https://www.youtube.com/embed/RvS_FJYBMA4", "https://www.youtube.com/embed/iiI_qW14BUQ"]
portrait_works = [
    {"title": "Republic Day", "url": "https://www.instagram.com/p/DT8Zx0OgUtX/embed"}, {"title": "Sanju: Rain", "url": "https://www.instagram.com/reel/DSdCZSpkuzo/embed"},
    {"title": "Umesh's Story", "url": "https://www.instagram.com/p/DVNUeJlEQr6/embed"}, {"title": "Noir Aesthetics", "url": "https://www.instagram.com/p/DVJdBcmkuM1/embed"},
    {"title": "Hero Concept", "url": "https://www.instagram.com/p/DVLopjhkswW/embed"}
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

@app.after_request
def add_security_headers(response):
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    response.headers['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=()'
    
    # Enable aggressive caching for all pages (1 week)
    response.headers['Cache-Control'] = 'public, max-age=604800, immutable'
    
    csp = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' cdn.tailwindcss.com; "
        "style-src 'self' 'unsafe-inline' fonts.googleapis.com cdn.tailwindcss.com; "
        "font-src 'self' fonts.gstatic.com; "
        "img-src 'self' data: *; "
        "frame-src 'self' www.youtube.com www.instagram.com;"
    )
    response.headers['Content-Security-Policy'] = csp
    return response

# --- SEO ENDPOINTS ---
@app.route('/robots.txt')
def robots():
    lines = [
        "User-agent: *",
        "Allow: /",
        f"Sitemap: {request.url_root}sitemap.xml"
    ]
    response = make_response("\n".join(lines))
    response.headers["Content-Type"] = "text/plain"
    return response

@app.route('/sitemap.xml')
def sitemap():
    pages = ['home', 'engine', 'narrative', 'origin', 'forge', 'services', 'privacy', 'terms']
    base_url = request.url_root.rstrip('/')
    today = datetime.today().strftime('%Y-%m-%d')
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for page in pages:
        url = base_url + ('' if page == 'home' else f'/{page}')
        priority = "1.0" if page == "home" else ("0.8" if page == "services" else "0.5")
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
@cache.cached(timeout=86400)
def home():
    meta = {
        "title": f"Access Protocol | {personal_info['name']}",
        "desc": "Portfolio of Arpit Ramesan, an AI Generalist & Orchestrator specializing in Generative AI workflows, advanced computer vision, and secure scalable backend architectures.",
        "url": "/",
        "keywords": "AI Generalist, Generative AI, Computer Vision, Backend Architecture, Python, Machine Learning, Portfolio, Arpit Ramesan"
    }
    return render_template('index.html', meta=meta, theme="default")

@app.route('/engine')
@cache.cached(timeout=86400)
def engine():
    meta = {
        "title": f"The Engine | {personal_info['name']}", 
        "desc": "Technical & Web Architecture systems designed by Arpit Ramesan. Explore AI prototypes, open-source APIs, and scalable web apps.",
        "url": "/engine",
        "keywords": "Web Architecture, APIs, Technical Systems, Python, Flask, Open Source, Projects, Engine"
    }
    return render_template('engine.html', meta=meta, theme="engine", web_apps=flask_apps_data, projects=projects_data, publications=publications_data)

@app.route('/narrative')
@cache.cached(timeout=86400)
def narrative():
    meta = {
        "title": f"The Narrative | {personal_info['name']}", 
        "desc": "Creative & Media endeavors. View visual narratives, technical literature, and published blogspots by Arpit Ramesan.",
        "url": "/narrative",
        "keywords": "Visual Narratives, Storytelling, Blogs, Media Reels, Technical Writing, Literature, Creative Media"
    }
    return render_template('narrative.html', meta=meta, theme="narrative", books=books_data, creative_links=creative_links, blogs=blogs_data, portrait_works=portrait_works, landscape_works=landscape_works)

@app.route('/origin')
@cache.cached(timeout=86400)
def origin():
    meta = {
        "title": f"The Origin | {personal_info['name']}", 
        "desc": "Professional Journey & Skills of Arpit Ramesan. A chronological log of roles, internships, and technical competencies.",
        "url": "/origin",
        "keywords": "Resume, Professional Journey, Skills, Experience, AI Intern, Software Engineer, Portfolio, Background"
    }
    return render_template('origin.html', meta=meta, theme="origin", skills=skills_list, timeline=timeline_data)

@app.route('/forge')
@cache.cached(timeout=86400)
def forge():
    meta = {
        "title": f"The Forge | {personal_info['name']}", 
        "desc": "Services & 10x Bundles. Hire Arpit Ramesan for Custom ML Systems, Generative AI Content Orchestration, and Full-Stack AI Web Apps.",
        "url": "/forge",
        "keywords": "Freelance, Services, Hire AI Developer, Generative AI Automation, Full-Stack Development, ML Systems, Tech Consulting"
    }
    return render_template('forge.html', meta=meta, theme="forge", core_services=core_services_data, bundles=value_bundles_data)

@app.route('/services')
@cache.cached(timeout=86400)
def services():
    meta = {
        "title": f"Services & 10x Bundles | {personal_info['name']}",
        "desc": "Hire Arpit Ramesan for Custom ML Systems, Generative AI Content Orchestration, Full-Stack AI Web Apps, and 10x Value Automation Bundles.",
        "url": "/services",
        "keywords": "Services, Consultation, AI Bundles, Generative AI, Full-Stack, Custom ML"
    }
    return render_template('services.html', meta=meta, core_services=core_services_data, bundles=value_bundles_data)

@app.route('/privacy')
@cache.cached(timeout=86400)
def privacy(): 
    meta = {
        "title": f"Privacy Policy | {personal_info['name']}", 
        "desc": "Privacy Policy and Data Governance protocols for Arpit Ramesan's portfolio and AI services.",
        "url": "/privacy",
        "keywords": "Privacy Policy, Data Governance, Terms, Compliance"
    }
    return render_template('privacy.html', meta=meta, theme="narrative")

@app.route('/terms')
@cache.cached(timeout=86400)
def terms(): 
    meta = {
        "title": f"Terms of Use | {personal_info['name']}", 
        "desc": "Operational protocols, API billing terms, and terms of engagement for services rendered by Arpit Ramesan.",
        "url": "/terms",
        "keywords": "Terms of Service, Operational Protocols, Terms of Use, Agreement"
    }
    return render_template('terms.html', meta=meta, theme="engine")



@app.after_request
def add_security_headers(response):
    # Content Security Policy (allows external fonts, scripts like tailwind, styles, frames for youtube/instagram)
    csp = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https: http:; "
        "frame-src 'self' https://www.youtube.com https://www.instagram.com;"
    )
    response.headers['Content-Security-Policy'] = csp
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    response.headers['Permissions-Policy'] = 'geolocation=(), microphone=(), camera=()'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    return response

if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)