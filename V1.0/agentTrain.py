import os
import sys
import logging
import torch
import transformers
from getpass import getpass
from datasets import load_dataset
from huggingface_hub import login
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
)
from peft import LoraConfig, prepare_model_for_kbit_training 
from trl import SFTTrainer, SFTConfig

# --- 1. TERMINAL LOGGING SETUP ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

transformers.logging.set_verbosity_info()
transformers.logging.enable_default_handler()
transformers.logging.enable_explicit_format()

# --- 2. CONFIGURATION ---
MODEL_ID = "HuggingFaceTB/SmolLM2-360M-Instruct"
DATASET_PATH = "gemma_augmented_dataset.jsonl"
OUTPUT_DIR = "./arpit_portfolio_agent"

def format_chat_template(example, tokenizer):
    messages = example["messages"]
    system_content = ""
    filtered_messages = []
    
    for msg in messages:
        if msg["role"] == "system":
            system_content = msg["content"]
        else:
            filtered_messages.append(msg)
            
    if system_content and len(filtered_messages) > 0 and filtered_messages[0]["role"] == "user":
        original_user_msg = filtered_messages[0]["content"]
        filtered_messages[0]["content"] = f"{system_content}\n\n{original_user_msg}"

    prompt = tokenizer.apply_chat_template(filtered_messages, tokenize=False, add_generation_prompt=False)
    return {"text": prompt}

def authenticate_huggingface():
    logger.info("Checking Hugging Face authentication credentials...")
    hf_token = os.environ.get("HF_TOKEN")
    
    if not hf_token:
        logger.warning("No HF_TOKEN environment variable found.")
        print("\n--- Hugging Face Authentication ---")
        print("To download the model, you need a Hugging Face Access Token.")
        hf_token = getpass("Enter your HF Access Token (input will be hidden): ")
        print("-----------------------------------\n")
        
    try:
        login(token=hf_token)
        logger.info("Successfully authenticated with Hugging Face.")
    except Exception as e:
        logger.error(f"Authentication failed: {e}")
        sys.exit(1)

def main():
    logger.info("🚀 Booting up the Highly Verbose Agent Training Pipeline...")

    # --- 3. HARDWARE CHECK ---
    logger.info("--- HARDWARE DIAGNOSTICS ---")
    logger.info(f"PyTorch Version: {torch.__version__}")
    logger.info(f"CUDA Available to PyTorch: {torch.cuda.is_available()}")
    if torch.cuda.is_available():
        logger.info(f"GPU Detected: {torch.cuda.get_device_name(0)}")
        logger.info(f"Available VRAM: {torch.cuda.get_device_properties(0).total_memory / 1e9:.2f} GB")
    else:
        logger.warning("CRITICAL: PyTorch cannot see your GPU. Training will run on CPU and be extremely slow.")
    logger.info("----------------------------")

    authenticate_huggingface()

    logger.info(f"Reading dataset from {DATASET_PATH}...")
    dataset = load_dataset("json", data_files=DATASET_PATH, split="train")
    
    logger.info(f"Downloading/Loading Tokenizer for {MODEL_ID}...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    tokenizer.padding_side = 'right'
    
    logger.info("Mapping chat templates to dataset...")
    formatted_dataset = dataset.map(
        lambda x: format_chat_template(x, tokenizer),
        remove_columns=dataset.column_names,
        desc="Formatting dataset"
    )

    logger.info("Configuring 4-bit quantization (QLoRA)...")
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_use_double_quant=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.float16
    )

    # --- 8. LOAD BASE MODEL ---
    logger.info(f"Loading base model {MODEL_ID}...")
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        quantization_config=bnb_config,
        device_map={"": 0},
        torch_dtype=torch.float16 # Keeps the base weights safe from bfloat16
    )
    model.config.use_cache = False
    
    model.config.torch_dtype = torch.float16
    # Stabilize the layers for 4-bit training (Upcasts necessary layers to FP32)
    model = prepare_model_for_kbit_training(model)

    logger.info("Defining LoRA configuration...")
    peft_config = LoraConfig(
        r=16, 
        lora_alpha=32, 
        target_modules=["q_proj", "o_proj", "k_proj", "v_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )

    logger.info("Setting up SFT Trainer arguments...")
    training_args = SFTConfig(
        output_dir=OUTPUT_DIR,
        per_device_train_batch_size=1,
        gradient_accumulation_steps=8,
        optim="paged_adamw_32bit",
        save_steps=50,
        logging_steps=1,
        learning_rate=2e-4,
        max_grad_norm=0.3,
        max_steps=200, 
        warmup_steps=10,
        lr_scheduler_type="cosine",
        fp16=False,  
        bf16=False, 
        report_to="none",
        dataset_text_field="text",
        max_length=512, # Increased for GAPPU's divine flowery responses
        log_level="info" 
    )

    trainer = SFTTrainer(
        model=model,
        train_dataset=formatted_dataset,
        peft_config=peft_config,
        processing_class=tokenizer, 
        args=training_args,
    )
    
    logger.info(f"PRE-FLIGHT CHECK: Model is physically loaded on: {model.device}")

    logger.info("🔥 Initialization complete. Starting training loop...")
    trainer.train()

    logger.info(f"💾 Training complete. Saving model adapters to {OUTPUT_DIR}...")
    trainer.model.save_pretrained(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)
    logger.info("✅ Pipeline finished successfully.")

if __name__ == "__main__":
    main()