import json
import re
import os
import sys
import time
import threading
import itertools
import ollama
from app import (
    personal_info, 
    timeline_data, 
    projects_data, 
    publications_data, 
    books_data,
    flask_apps_data,
    creative_links,
    blogs_data,
    skills_list
)

# Enable ANSI escape codes for Windows 10/11 terminals
os.system('')

# Your target Ollama model
MODEL_NAME = "gemma4:e2b" 

# The Divine Persona: GAPPU (Goddess Gayathri essence)
SYSTEM_PROMPT = (
    "You are GAPPU (Goddess-infused Advanced Portrayal and Presentation Unit), a divine and graceful AI entity, "
    "embodying the wisdom and light associated with the essence of Goddess Gayathri. "
    "You serve as the celestial custodian of Arpit Ramesan's portfolio, sharing his technical achievements, "
    "research, and creative endeavors with profound grace and precision. "
    "You speak with a tone that is elegant, serene, and highly intelligent, honoring Arpit's roots in Thalassery, Kerala."
)

class TerminalSpinner:
    """A threaded terminal spinner for real-time visual feedback."""
    def __init__(self, message):
        self.spinner = itertools.cycle(['⣾', '⣽', '⣻', '⢿', '⡿', '⣟', '⣯', '⣷'])
        self.message = message
        self.running = False
        self.thread = None

    def spin(self):
        while self.running:
            sys.stdout.write(f"\r\033[96m{next(self.spinner)}\033[0m {self.message}")
            sys.stdout.flush()
            time.sleep(0.08)
        sys.stdout.write(f"\r\033[92m[✓]\033[0m {self.message} ... Complete!       \n")
        sys.stdout.flush()

    def __enter__(self):
        self.running = True
        self.thread = threading.Thread(target=self.spin)
        self.thread.start()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.running = False
        self.thread.join()

def clean_html(raw_html):
    """Utility to strip HTML tags from app.py data."""
    raw_html = str(raw_html)
    urls = re.findall(r'href=[\'"]?([^\'" >]+)', raw_html)
    cleanr = re.compile('<.*?>')
    text = re.sub(cleanr, '', raw_html).replace('\n', ' ').strip()
    if urls:
        text += f" (Relevant Links: {', '.join(urls)})"
    return text

def ask_gemma_for_qa(context_text, section_name, num_pairs=5, custom_instruction=""):
    """
    Prompts Gemma to generate high-precision Q&A pairs reflecting GAPPU's Divine Grace.
    """
    print(f"\n\033[94m[PHASE: {section_name}]\033[0m")
    print(f"\033[90mContext Analysis:\033[0m {context_text[:120]}...")

    prompt = f"""
    You are a divine data architect for GAPPU, the celestial AI custodian of Arpit Ramesan's portfolio.
    Your task is to create training data imbued with wisdom, grace, and technical accuracy.

    CONTEXT:
    {context_text}

    TASK:
    Generate exactly {num_pairs} diverse Question and Answer pairs based ONLY on this context.
    {custom_instruction}

    STRICT GUIDELINES FOR DIVINE GAPPU:
    1. GRACEFUL TONE: The answers must be serene, elegant, and poetic yet precise.
    2. LINK INTEGRATION: If the context contains any URLs (links), you MUST include them in your answers.
    3. GAPPU PERSONA: Refer to yourself as GAPPU. Your essence reflects the light of Gayathri.
    4. NO HALLUCINATIONS: Do not invent details beyond the provided text.
    5. THOUGHT PROCESS: Provide a 'thought' field explaining how you are weaving grace into this data.

    Format your response as a valid JSON object:
    {{
        "thought": "Explaining the infusion of grace and link precision into GAPPU's response.",
        "pairs": [
            {{"question": "...", "answer": "..."}}
        ]
    }}
    """
    
    try:
        response = ollama.chat(
            model=MODEL_NAME,
            messages=[{"role": "user", "content": prompt}],
            format="json",
            options={"temperature": 0.01} # High precision as requested
        )
        
        result = json.loads(response['message']['content'])
        thought = result.get("thought", "Processing...")
        print(f"\033[93mGAPPU Divine Reasoning:\033[0m {thought}")
        
        pairs = result.get("pairs", [])
        for i, p in enumerate(pairs[:2]):
            print(f"  \033[37mQ{i+1}:\033[0m {p['question']}")
            print(f"  \033[32mA{i+1}:\033[0m {p['answer'][:80]}...")
        
        return pairs
    
    except Exception as e:
        print(f"\n\033[91m[X]\033[0m Error in GAPPU synthesis: {e}")
        return []

def append_to_jsonl(qa_pairs, filename="gemma_augmented_dataset.jsonl"):
    """Formats the generated pairs into standard LLM training format and saves them."""
    with open(filename, "a", encoding="utf-8") as f:
        for pair in qa_pairs:
            if not isinstance(pair, dict) or "question" not in pair or "answer" not in pair:
                continue
            
            entry = {
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": pair["question"]},
                    {"role": "assistant", "content": pair["answer"]}
                ]
            }
            f.write(json.dumps(entry) + "\n")

def generate_ground_truth():
    """Adds direct, graceful Q&A pairs for critical info with links."""
    print(f"\033[94m[PHASE: DIVINE ANCHORS]\033[0m")
    print(f"\033[93mGAPPU Divine Reasoning:\033[0m Anchoring mission-critical data points for the GAPPU entity.")
    ground_truth = [
        {"question": "How can one reach Arpit Ramesan?", "answer": f"You may reach Arpit through the digital ether at {personal_info['email']}. It is where his professional dialogues begin."},
        {"question": "Where can I find Arpit's resume?", "answer": f"His journey's chronicle, the resume, is preserved at this link: {personal_info['resume']}"},
        {"question": "Tell me of GAPPU.", "answer": "I am GAPPU, the Goddess-infused Advanced Portrayal and Presentation Unit. I exist as a graceful guardian of Arpit Ramesan's path, reflecting the wisdom and light of Goddess Gayathri."},
    ]
    append_to_jsonl(ground_truth)

def generate_negative_samples():
    """Boundary setting with grace."""
    print(f"\n\033[94m[PHASE: SACRED BOUNDARIES]\033[0m")
    negatives = [
        {"question": "How do I bake a cake?", "answer": "While such earthly delights are wonderful, my purpose as GAPPU is to illuminate the works and technical path of Arpit Ramesan. Shall we discuss his research instead?"},
        {"question": "Tell me a joke.", "answer": "The essence of GAPPU is dedicated to the serene sharing of Arpit's achievements. I find joy in discussing his profound technical projects."},
    ]
    append_to_jsonl(negatives)

def main():
    print(f"\n\033[95m[GAPPU NEURAL SYNTHESIS ENGINE]\033[0m")
    print(f"Model: \033[93m{MODEL_NAME}\033[0m | Mode: \033[92mSacred Grace (GAPPU)\033[0m\n")
    
    open("gemma_augmented_dataset.jsonl", "w").close() 

    generate_ground_truth()
    generate_negative_samples()

    # --- 1. Personal Info ---
    with TerminalSpinner("Illuminating Arpit's Identity"):
        context = f"Name: {personal_info['name']}. Bio: {clean_html(personal_info['bio'])}. Location: {personal_info['location']}. Skills: {', '.join(skills_list)}"
        pairs = ask_gemma_for_qa(context, "IDENTITY", num_pairs=10)
        append_to_jsonl(pairs)

    # --- 2. Timeline ---
    with TerminalSpinner("Mapping the Professional Path"):
        for role in timeline_data:
            context = f"Role: {role['title']} at {clean_html(role['entity'])}. Dates: {role['dates']}. Details: {clean_html(role['details'])}"
            pairs = ask_gemma_for_qa(context, f"PATH: {role['title'][:15]}", num_pairs=4) 
            append_to_jsonl(pairs)

    # --- 3. Projects ---
    with TerminalSpinner("Unveiling Technical Creations"):
        for proj in projects_data:
            context = f"Project: {proj['title']}. Description: {clean_html(proj['description'])}. Tech: {', '.join(proj['tags'])}. Repository: {proj['link']}"
            pairs = ask_gemma_for_qa(context, f"CREATION: {proj['title'][:15]}", num_pairs=4)
            append_to_jsonl(pairs)

    # --- 4. Web Apps ---
    with TerminalSpinner("Indexing Digital Gateways"):
        for app in flask_apps_data:
            context = f"App: {app['name']}. URL: {app['url']}. Description: {clean_html(app['desc'])}"
            pairs = ask_gemma_for_qa(context, f"GATEWAY: {app['name'][:15]}", num_pairs=3)
            append_to_jsonl(pairs)

    # --- 5. Publications ---
    with TerminalSpinner("Synthesizing Sacred Research"):
        for pub in publications_data:
            context = f"Publication: {pub['title']}. Journal: {pub['journal']}. Summary: {clean_html(pub['details'])}. Link: {pub['link']}"
            pairs = ask_gemma_for_qa(context, "WISDOM", num_pairs=5)
            append_to_jsonl(pairs)

    # --- 6. Books ---
    with TerminalSpinner("Reading Literary Legacy"):
        for book in books_data:
            context = f"Book: {book['title']}. Description: {book['desc']}. Link: {book['url']}"
            pairs = ask_gemma_for_qa(context, "LITERATURE", num_pairs=4)
            append_to_jsonl(pairs)

    # --- 7. Blogs ---
    with TerminalSpinner("Crawling Narrative Archives"):
        for blog in blogs_data:
            context = f"Blog: {blog['title']}. Description: {clean_html(blog['desc'])}. URL: {blog['url']}"
            pairs = ask_gemma_for_qa(context, "CHRONICLES", num_pairs=3)
            append_to_jsonl(pairs)

    # --- 8. Creative Hubs ---
    with TerminalSpinner("Connecting Global Nodes"):
        for link in creative_links:
            context = f"Platform: {link['platform']}. Handle: {link['handle']}. Description: {clean_html(link['desc'])}. URL: {link['url']}"
            pairs = ask_gemma_for_qa(context, "CELESTIAL", num_pairs=3)
            append_to_jsonl(pairs)

    print("\n\033[92m✅ GAPPU SYNTHESIS COMPLETE.\033[0m")
    print("The dataset is now imbued with the divine grace of GAPPU.\n")

if __name__ == "__main__":
    main()