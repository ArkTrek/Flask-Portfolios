import os
import time
import traceback
from huggingface_hub import InferenceClient

# Your Repository and Token
REPO_ID = "mrplexar/PortfolioLLM-RAG"
HF_TOKEN = os.environ.get("HF_TOKEN", "YOUR_HF_TOKEN_HERE")

def wake_up_neo():
    print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Initiating handshake with Hugging Face Cloud...")
    client = InferenceClient(model=REPO_ID, token=HF_TOKEN)
    prompt = "<|im_start|>user\nWake up sequence.<|im_end|>\n<|im_start|>assistant\n"

    max_retries = 15 # 5 minutes of retrying
    
    for attempt in range(1, max_retries + 1):
        try:
            print(f"--> Ping {attempt}/{max_retries}...")
            # We send a tiny prompt to trigger the engine
            reply = client.text_generation(prompt, max_new_tokens=1)
            
            print(f"\n✅ SUCCESS: Neural Agent is fully loaded into VRAM and Online!")
            return # Exit the script, we are done!
            
        except Exception as e:
            error_msg = str(e).lower()
            
            # Hard failures that we should NOT retry on
            if "401" in error_msg or "unauthorized" in error_msg:
                print(f"\n❌ SECURITY ERROR: Your HF_TOKEN does not have read permissions.")
                break
            elif "404" in error_msg or "not found" in error_msg:
                print(f"\n❌ REPO ERROR: Could not find {REPO_ID}. Check if it is private/spelled correctly.")
                break
            else:
                # Treat ALL other errors (including invisible ones) as cold-start turbulence
                print(f"    ⏳ API Turbulence (Cold Start). Retrying in 20 seconds...")
                # Expose the ghost error just so we can see what Hugging Face is doing
                print(f"    [System Log: {repr(e)}]")
                time.sleep(20)
                
    print("\n⚠️ Boot sequence terminated.")

if __name__ == "__main__":
    wake_up_neo()