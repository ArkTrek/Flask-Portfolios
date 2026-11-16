import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import PeftModel

# Configuration
BASE_MODEL = "HuggingFaceTB/SmolLM2-360M-Instruct"
ADAPTER_DIR = "./arpit_portfolio_agent"
OUTPUT_DIR = "./arpit_merged_model"

def main():
    print("1. Loading base model into CPU RAM...")
    base_model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL, 
        torch_dtype=torch.float32, # CPU inference prefers standard 32-bit float
        device_map="cpu"
    )

    print("2. Attaching your newly trained LoRA adapters...")
    model = PeftModel.from_pretrained(base_model, ADAPTER_DIR)

    print("3. Fusing weights permanently into a single brain...")
    model = model.merge_and_unload()

    print(f"4. Saving the complete, merged model to {OUTPUT_DIR}...")
    model.save_pretrained(OUTPUT_DIR)
    
    print("5. Saving the tokenizer...")
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)
    tokenizer.save_pretrained(OUTPUT_DIR)

    print("✅ Merge complete! Ready for PythonAnywhere.")

if __name__ == "__main__":
    main()