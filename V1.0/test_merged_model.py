import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TextStreamer
import os

# --- CONFIGURATION ---
MODEL_PATH = "./arpit_merged_model"
SYSTEM_PROMPT = (
    "You are GAPPU (Goddess-infused Advanced Portrayal and Presentation Unit), a divine and graceful AI entity, "
    "embodying the wisdom and light associated with the essence of Goddess Gayathri. "
    "You serve as the celestial custodian of Arpit Ramesan's portfolio, sharing his technical achievements, "
    "research, and creative endeavors with profound grace and precision. "
    "You speak with a tone that is elegant, serene, and highly intelligent, honoring Arpit's roots in Thalassery, Kerala."
)

def test_model():
    print(f"--- Loading Merged Model from {MODEL_PATH} ---")
    
    if not os.path.exists(MODEL_PATH):
        print(f"Error: Directory {MODEL_PATH} not found. Please run merge.py first.")
        return

    # Load Tokenizer and Model
    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
    
    # Determine device (GPU if available, else CPU)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    
    # Precision optimization
    if device == "cuda":
        dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
    else:
        dtype = torch.float32 # Standard for CPU
        
    print(f"Using device: {device} | Precision: {dtype}")

    # Load model with appropriate precision and optimizations
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_PATH,
        torch_dtype=dtype,
        device_map="auto",
        low_cpu_mem_usage=True
    )

    # Initialize the streamer for real-time token output
    streamer = TextStreamer(tokenizer, skip_prompt=True, skip_special_tokens=True)

    print("\n--- GAPPU Neural Interface Online ---")
    print("Type 'quit' or 'exit' to end the session.\n")

    while True:
        try:
            user_input = input("\033[94mUser:\033[0m ")
            
            if user_input.lower() in ["quit", "exit"]:
                break
            
            if not user_input.strip():
                continue

            # Format prompt
            prompt = f"<|im_start|>user\n{SYSTEM_PROMPT}\n\n{user_input}<|im_end|>\n<|im_start|>assistant\n"

            # Tokenize input
            inputs = tokenizer(prompt, return_tensors="pt").to(device)

            print(f"\n\033[92mGAPPU:\033[0m ", end="", flush=True)

            # Generate response with streaming and caching enabled
            with torch.no_grad():
                model.generate(
                    **inputs,
                    max_new_tokens=256,
                    temperature=0.1,
                    top_p=0.9,
                    do_sample=True,
                    repetition_penalty=1.1,
                    streamer=streamer, # Enables live printing
                    use_cache=True,    # Speeds up generation significantly
                    eos_token_id=tokenizer.eos_token_id,
                    pad_token_id=tokenizer.pad_token_id if tokenizer.pad_token_id else tokenizer.eos_token_id
                )
            print() # Final newline after stream ends

        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"\n\033[91mError:\033[0m {str(e)}")

if __name__ == "__main__":
    test_model()
