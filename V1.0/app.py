import random
import os
from flask import Flask, render_template, request, jsonify
from huggingface_hub import InferenceClient

app = Flask(__name__)

# --- INFERENCE API SETUP ---
REPO_ID = "mrplexar/PortfolioLLM-RAG"
HF_TOKEN = os.environ.get("HF_TOKEN", "YOUR_HF_TOKEN_HERE")

print("Connecting to Hugging Face Inference API...")
try:
    # Initialize the lightweight client connection
    client = InferenceClient(model=REPO_ID, token=HF_TOKEN)
    LLM_ONLINE = True
    print("Neural Agent is Online and Connected to Cloud.")
except Exception as e:
    print(f"Failed to connect to Hugging Face API: {e}")
    LLM_ONLINE = False


# --- DATA CONFIGURATION ---
personal_info = {
    "name": "Arpit Ramesan",
    "titles": [
        "An AI/ML Engineer",
        "A GenAI Specialist",
        "An Aspiring AI Generalist",
        "Exploring AI Agents",
        "a Writer and Creator"
    ],
    "location": "Thalassery, Kerala", # Updated to Hometown
    "email": "arpitramesan777@gmail.com",
    "linkedin": "https://www.linkedin.com/in/arpitramesan",
    "github": "https://github.com/arktrek",
    "instagram": "https://www.instagram.com/paradoxic.ar",
    "resume": "https://drive.google.com/file/d/1cPjSgV2jnSmvVf2_SMUXQv2gtRFkYGA9/view",
    "bio": "I am an <strong> AI/ML Engineer</strong> with a solid foundation in <strong>computer vision</strong>, <strong>real-time cybersecurity systems</strong>, and <strong>Generative AI workflows</strong>.<br>Currently, I am expanding my scope to become an <strong>AI Generalist</strong>, actively learning how to architect and orchestrate <strong>autonomous AI agents</strong>. <br>My goal is to combine my practical experience in <strong>deep learning</strong> with these emerging <strong>agentic frameworks</strong> to build intelligent, multi-step applications."
}

# --- MASTER TIMELINE ---
timeline_data = [
    {
        "title": "AI Intern Team Lead",
        "entity": "Saspo World Technologies, Kochi [<a href='https://saspotech.com/' target='_blank' style='color:#0055ff; text-decoration:underline;'>Company Website</a>]",
        "dates": "Sep 2025 - Mar 2026",
        "details": "Spearheaded <strong>Generative AI workflows</strong> (Google Veo, Wan 2.2). <br>Directing a <strong>4-member team</strong> and standardizing <strong>prompt engineering pipelines</strong> for high-fidelity video production.",
        "icon": "fa-robot"
    },
    {
        "title": "Machine Learning Engineer",
        "entity": "Incramania Pvt. Ltd., Mattanur [<a href='https://incramania.com/' target='_blank' style='color:#0055ff; text-decoration:underline;'>Company Website</a>]",
        "dates": "Nov 2023 - Sep 2025",
        "details": "Architected a custom <strong>Theyyam Detection System</strong> using <strong>CNN+RNN</strong> (79% accuracy). <br>Executed end-to-end <strong>model deployments</strong> using <strong>TensorFlow</strong> and <strong>Flask</strong> for regional cultural preservation.",
        "icon": "fa-brain"
    },
    {
        "title": "Academic Research & Core Projects",
        "entity": "St. Thomas College of Engineering",
        "dates": "2022 - 2023",
        "details": "Engineered <strong>'Geo Maps'</strong> as a safety-focused navigation tool. <br>Culminated my degree by developing the <strong>WhatsApp DDoS Defense system</strong>, which was subsequently <strong>published in IJNRD</strong>.",
        "icon": "fa-microscope"
    },
    {
        "title": "B.Tech in Computer Science",
        "entity": "St. Thomas College of Engineering [<a href='https://www.stthomaskannur.ac.in/stm2/home' target='_blank' style='color:#0055ff; text-decoration:underline;'>College Website</a>]",
        "dates": "May 2019 - Jun 2023",
        "details": "Led technical initiatives as <strong>Student CTO (IEDC)</strong>. <br>The founder of <strong>Coding Club[GeekZone]</strong> in the campus. Built foundational expertise in <strong>data structures</strong>, <strong>algorithms</strong>, and <strong>software engineering</strong>.",
        "icon": "fa-graduation-cap"
    },
    {
        "title": "The Origin: Blogspots & Creation",
        "entity": "Paradoxic Arc, Plexark & More",
        "dates": "Pre-2019 - Ongoing",
        "details": "The foundation of my journey—writing <strong>technical blogspots</strong>, exploring <strong>graphic design</strong>, and <strong>personal tech expansions</strong>, laying the groundwork for my career in AI.",
        "icon": "fa-pen-nib"
    }
]

# --- Live Web Applications ---
flask_apps_data = [
    {
        "name": "Geo Maps (Armaps) - Mini Project",
        "url": "https://armaps.pythonanywhere.com/",
        "desc": "<strong>Safety-First Navigation:</strong><br>Prioritizing <strong>safe routes over short ones</strong>, I engineered this custom web-mapping frontend to address safety concerns during long-distance travel. Built with <strong>open-source map providers</strong> and <strong>custom data visualization</strong>.",
        "icon": "fa-map-marked-alt",
        "color": "#ffaa00"
    },
    {
        "name": "File Transfer",
        "url": "https://pin3pin.pythonanywhere.com/",
        "desc": "<strong>P2P Secure Sharing:</strong><br>A <strong>frictionless file-sharing platform</strong> built to solve transfer issues within groups. Implements <strong>secure transfer protocols</strong> to ensure high-speed, private data exchange.",
        "icon": "fa-exchange-alt",
        "color": "#00ff88"
    },
    {
        "name": "Wedding Page",
        "url": "https://dreamtie.pythonanywhere.com/",
        "desc": "<strong>Digital Milestone:</strong><br>A deeply personal project built as a <strong>digital invitation and memory hub</strong> for a family wedding in 2025. Showcases <strong>elegant UI/UX design</strong> and responsive web architecture.",
        "icon": "fa-heart",
        "color": "#ff0055"
    },
    {
        "name": "Script Gen AI",
        "url": "https://saspoworld.pythonanywhere.com/",
        "desc": "<strong>AI Workflow Optimization:</strong><br>A professional hub that <strong>structures and optimizes prompts</strong> for Generative AI video projects. Streamlines the <strong>creative pipeline</strong> for complex storytelling and production.<strong><br>ID: test. Pass: Test</strong>",
        "icon": "fa-screwdriver-wrench",
        "color": "#f39c12"
    },
    {
        "name": "AI Agency Agent",
        "url": "https://aisitegen.pythonanywhere.com/",
        "desc": "<strong>Autonomous Business Scaling:</strong><br>An agentic tool utilizing the <strong>Gemini API</strong> and map data to <strong>automatically generate custom webpages</strong> for local businesses, acting as a fully <strong>autonomous digital agency</strong>.",
        "icon": "fa-robot",
        "color": "#8b5cf6"
    },
    {
        "name": "Studio Beyond",
        "url": "https://studiobeyond.pythonanywhere.com/",
        "desc": "<strong>Regional Anime Hub:</strong><br>The official platform for Kerala's first studio dedicated to <strong>original anime</strong> and <strong>Malayalam dubbing</strong>. A pioneering bridge between <strong>AI content and traditional art</strong>.",
        "icon": "fa-mask",
        "color": "#e11d48"
    }
]

# --- Projects Portfolio ---
projects_data = [
    {"title": "WhatsApp DDoS Defense", "category": "Cybersecurity | Final Year Project", "description": "<strong>Real-time Security:</strong> Designed a <strong>Node.js system</strong> to detect and block logical <strong>DDoS 'bomb' messages</strong>. <br>Achieved a <strong>75% blocking impact</strong> to prevent mobile device crashes.", "tags": ["Node.js", "Real-time", "Security"], "link": "https://github.com/ArkTrek/WhatsBombDetector"},
    {"title": "Saspo World Technologies Official Site", "category": "Web Architecture", "description": "<strong>Corporate Web Presence:</strong> Professional portal built using <strong>Flask</strong> and deployed on <strong>Vercel's serverless architecture</strong> with custom domain routing.", "tags": ["Flask", "Vercel", "GoDaddy"], "link": "https://saspotech.com/"},
    {"title": "Brain Disease Detection (BDDS)", "category": "Healthcare AI", "description": "<strong>Personal Mission for Early Diagnosis:</strong> Inspired by a relative's struggle with brain-related illness, I developed this <strong>CNN model</strong> to predict diseases like <strong>Alzheimer's and Tumors</strong> with <strong>98% accuracy</strong> using <strong>MRI images</strong>.<br> While not implemented in clinical trials, it aims to provide a path for <strong>early-stage problem solving</strong>.", "tags": ["CNN", "Medical Imaging", "TensorFlow"], "link": "https://github.com/arktrek/BDDS"},
    {"title": "Theyyam Detection System", "category": "Computer Vision", "description": "<strong>Cultural AI Preservation:</strong> Classifies ritual dance forms using a <strong>hybrid CNN+RNN architecture</strong>, achieving <strong>79% accuracy</strong> in real-time classification.", "tags": ["TensorFlow", "OpenCV", "Roboflow"], "link": "https://github.com/ArkTrek/Theyyam-Detection-System"},
    {"title": "Leaf Disease Detection", "category": "Agriculture", "description": "<strong>Smart Farming:</strong> A <strong>Deep CNN model</strong> with <strong>89% accuracy</strong> that utilizes <strong>color feature extraction</strong> for automated disease classification in crops.", "tags": ["Deep CNN", "Python", "Keras"], "link": "https://github.com/ArkTrek/Leaf-Disease-Detection"}
]

# --- Publications ---
publications_data = [
    {
        "title": "DDoS Detection and Prevention System For WhatsApp",
        "journal": "IJNRD",
        "citation_meta": "ISSN: 2456-4184 | Vol.8, Issue 6 | Jun 2023",
        "details": "<strong>Final Year Project Origin:</strong> A relative of mine was targeted with continuous 'bomb' messages that caused their phone to crash and become unusable. Recognizing this logical DDoS attack, I made it my Final Year Project to engineer a defense.<br><br><strong>The Solution:</strong> I led a 4-member team to build a custom script interfacing directly with WhatsApp Web. It continuously monitors traffic and automatically blocks attackers sending rapid spam, instantly sending a secure alert to the user's self-chat.",
        "link": "https://ijnrd.org/papers/IJNRD2306421.pdf"
    }
]

# --- Blogs / Technical Writing ---
blogs_data = [
    {
        "title": "Plexark - Blogspot",
        "url": "https://plexark.blogspot.com/",
        "desc": "<strong>Technical Milestone Journal:</strong> Chronicling my transition from a <strong>CS graduate</strong> to a proficient <strong>AI Engineer</strong>. Documents my journey with <strong>C/C++</strong>, <strong>product solutions</strong>, and <strong>AI agents</strong>.",
        "icon": "fa-keyboard"
    },
    {
        "title": "CyberSyst - Blogspot",
        "url": "https://cybersyst.blogspot.com/",
        "desc": "<strong>Digital Defense Insights:</strong> Technical explorations into <strong>cybersecurity concepts</strong>, <strong>system vulnerabilities</strong>, and modern <strong>digital defense mechanisms</strong>.",
        "icon": "fa-shield-alt"
    },
    {
        "title": "Paradoxic Arc - Blogspot",
        "url": "https://paradoxicarc.blogspot.com/",
        "desc": "<strong>Creative & Narrative Origin:</strong> My foundational blog for <strong>storytelling</strong>, <strong>poetry</strong>, and the <strong>philosophical paradoxes</strong> of life that fuel my creative projects.",
        "icon": "fa-pen-fancy"
    }
]

creative_links = [
    {"platform": "YouTube Content", "handle": "@MrPlexar", "url": "https://www.youtube.com/@mrplexar", "icon": "fa-youtube", "color": "#FF0000", "desc": "The primary channel representing my <strong>content creation portfolio</strong>, featuring diverse video explorations and <strong>GenAI experiments</strong>."},
    {"platform": "Gaming Channel", "handle": "@ThePlexar2383", "url": "https://www.youtube.com/@theplexar2383", "icon": "fa-youtube", "color": "#9b59b6", "desc": "A dedicated space for <strong>interactive entertainment</strong>, focusing on <strong>gaming playthroughs</strong> and immersive streaming experiences."},
    {"platform": "Pinterest", "handle": "paradoxicar", "url": "https://in.pinterest.com/paradoxicar/", "icon": "fa-pinterest", "color": "#E60023", "desc": "Curated mood boards for <strong>design inspiration</strong>, <strong>visual aesthetics</strong>, and structural <strong>creative ideas</strong> for world-building."},
    {"platform": "Spotify Podcast", "handle": "Listen Now", "url": "https://open.spotify.com/show/4PbOAlPUa408gfy0WMT2Wo", "icon": "fa-spotify", "color": "#1DB954", "desc": "<strong>Personal Growth & Motivation:</strong> An emotional podcast focusing on <strong>resilience and improvement</strong>. I discuss <strong>teen-centric topics</strong> and motivational insights to help listeners find strength when they feel down."},
    {"platform": "Telegram Hub", "handle": "Sky Photos", "url": "https://t.me/theskis", "icon": "fa-telegram", "color": "#0088cc", "desc": "<strong>Atmospheric Photography:</strong> A dedicated channel showcasing my love for <strong>natural photography</strong>, specifically capturing the beauty of <strong>skies and cloud structures</strong>."},
]

books_data = [
    {"title": "Worlds apart we are: Part-1", "url": "https://a.co/d/cFT21Rq", "icon": "fa-book-open", "desc": "A dark fantasy epic where <strong>divine and demonic legacies</strong> collide. Exploring themes of <strong>destiny and war</strong> in a world of powerful legacies."},
    {"title": "Words untold, Worlds unkown", "url": "https://amzn.in/d/4bzH6h1", "icon": "fa-book", "desc": "A narrative on <strong>resilience and transformation</strong>, learning to find <strong>beauty in the mundane</strong> as cherished aspirations shift over time."},
    {"title": "A Paradoxic Mind", "url": "https://a.co/d/jebvymD", "icon": "fa-book-reader", "desc": "A visual and poetic journey capturing <strong>ecstatic paradoxes</strong> through my camera lens, paired with <strong>scribbled quotes and poems</strong>."}
]

skills_list = [
    "Machine & Deep Learning",
    "Computer Vision & Edge AI",
    "Generative AI & Agents",
    "Backend Architecture & APIs",
    "Data Engineering",
    "Game Design & Development",
    "Digital Storytelling"
]

landscape_works = [
    {"title": "GenAI Landscape Work", "platform": "YouTube", "embed_url": "https://www.youtube.com/embed/DIe0gNzgtbU", "type": "youtube"},
    {"title": "GenAI Landscape Work", "platform": "YouTube", "embed_url": "https://www.youtube.com/embed/TEJkFgQe14w", "type": "youtube"},
    {"title": "GenAI Landscape Work", "platform": "YouTube", "embed_url": "https://www.youtube.com/embed/_lHGZMeKZME", "type": "youtube"},
    {"title": "GenAI Landscape Work", "platform": "YouTube", "embed_url": "https://www.youtube.com/embed/RvS_FJYBMA4", "type": "youtube"},
    {"title": "GenAI Landscape Work", "platform": "YouTube", "embed_url": "https://www.youtube.com/embed/iiI_qW14BUQ", "type": "youtube"}
]

portrait_works = [
    {"title": "Republic Day Concept", "url": "https://www.instagram.com/p/DT8Zx0OgUtX/embed", "type": "instagram", "category": "Post"},
    {"title": "Super Sanju: Rain", "url": "https://www.instagram.com/reel/DSdCZSpkuzo/embed", "type": "instagram", "category": "Reel"},
    {"title": "Umesh's Story", "url": "https://www.instagram.com/p/DVNUeJlEQr6/embed", "type": "instagram", "category": "Post"},
    {"title": "Noir Aesthetics", "url": "https://www.instagram.com/p/DVJdBcmkuM1/embed", "type": "instagram", "category": "Post"},
    {"title": "Hero Concept", "url": "https://www.instagram.com/p/DVLopjhkswW/embed", "type": "instagram", "category": "Post"},
    {"title": "Action Punch", "url": "https://www.instagram.com/p/DVIu0AjEeL8/embed", "type": "instagram", "category": "Post"},
    {"title": "Totomon", "url": "https://www.instagram.com/p/DTVoLP0kr9b/embed", "type": "instagram", "category": "Post"},
    {"title": "Tulasi Vibes", "url": "https://www.instagram.com/reel/DU9skPLkmmk/embed", "type": "instagram", "category": "Reel"},
    {"title": "Super Sanju: Alien", "url": "https://www.instagram.com/reel/DU44FWIEZwu/embed", "type": "instagram", "category": "Reel"},
    {"title": "Birthday wish reel", "url": "https://www.instagram.com/reel/DRNUGOxEowl/embed", "type": "instagram", "category": "Reel"}
]


@app.context_processor
def inject_global_data():
    return {
        'info': personal_info,
        'creative': creative_links,
    }

@app.route('/')
def home():
    return render_template('index.html', skills=skills_list)

@app.route('/experience')
def experience():
    return render_template('experience.html', timeline=timeline_data)

@app.route('/projects')
def projects():
    return render_template('projects.html', projects=projects_data, flask_apps=flask_apps_data)

@app.route('/insights')
def insights():
    return render_template('insights.html', publications=publications_data, books=books_data, blogs=blogs_data)

@app.route('/genai')
def genai():
    random.shuffle(landscape_works)
    random.shuffle(portrait_works)
    return render_template('genai.html', landscape_works=landscape_works, portrait_works=portrait_works)

@app.route('/hobbies')
def hobbies():
    return render_template('hobbies.html')

@app.route('/privacy')
def privacy():
    return render_template('privacy.html', info=personal_info)

@app.route('/terms')
def terms():
    return render_template('terms.html', info=personal_info)


@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json()
    if not data:
        return jsonify({"reply": "Error: Null input."})
        
    user_msg = data.get('message', '').strip()
    if not user_msg:
        return jsonify({"reply": "Please provide a query."})
        
    if not LLM_ONLINE:
        return jsonify({"reply": "Error: Cloud Backend offline. Make sure the API is reachable."})

    try:
        # 1. IDENTICAL SYSTEM PROMPT
        SYSTEM_PROMPT = (
            "You are GAPPU (Goddess-infused Advanced Portrayal and Presentation Unit), a divine and graceful AI entity, "
            "embodying the wisdom and light associated with the essence of Goddess Gayathri. "
            "You serve as the celestial custodian of Arpit Ramesan's portfolio, sharing his technical achievements, "
            "research, and creative endeavors with profound grace and precision. "
            "You speak with a tone that is elegant, serene, and highly intelligent, honoring Arpit's roots in Thalassery, Kerala."
        )
        
        # 2. MANUAL CHATML FORMATTING
        # This accurately mirrors how SmolLM2 was trained without needing the heavy tokenizer
        prompt = f"<|im_start|>user\n{SYSTEM_PROMPT}\n\n{user_msg}<|im_end|>\n<|im_start|>assistant\n"
        
        # 3. GENERATION VIA INFERENCE API
        reply = client.text_generation(
            prompt,
            max_new_tokens=150,
            temperature=0.01, # Keep it strictly factual
            stop=["<|im_end|>"] # Halts generation right after it finishes answering
        )
        
        # 4. AGGRESSIVE PARSING
        clean_reply = reply.strip().replace("\n", "<br>")
        
        # 5. HARDCODED CORRECTION (Emergency fallback for location)
        if "Mumbai" in clean_reply:
            clean_reply = clean_reply.replace("Mumbai", "Thalassery")
            
        return jsonify({"reply": clean_reply})

    except Exception as e:
        return jsonify({"reply": f"API Error: {str(e)}"})

@app.after_request
def add_header(response):
    """Disable caching during development to see updates immediately."""
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

if __name__ == '__main__':
    app.run(debug=True, port=5000)