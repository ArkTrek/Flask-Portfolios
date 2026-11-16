import os
import sys
import time
from huggingface_hub import HfApi, login, list_repo_files, CommitOperationDelete, logging
from rich.console import Console
from rich.panel import Panel
from rich.progress import (
    Progress,
    SpinnerColumn,
    TextColumn,
    BarColumn,
    DownloadColumn,
    TransferSpeedColumn,
    TimeRemainingColumn,
    FileSizeColumn,
)
from rich.table import Table
from rich.theme import Theme
from rich.live import Live
from rich import box

# Disable internal progress bars initially, we will handle them via Rich where possible
# Note: upload_folder uses its own tqdm which is hard to pipe into Rich, 
# so we will toggle it back on for the final transmission.
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"

# Custom theme for a premium feel
custom_theme = Theme({
    "info": "cyan",
    "warning": "bold yellow",
    "error": "bold red",
    "success": "bold green",
    "highlight": "bold magenta",
    "meta": "dim white",
})

# --- CONFIGURATION ---
REPO_ID = "mrplexar/PortfolioLLM-RAG"
SOURCE_FOLDER = "./arpit_merged_model"
# Reads HF_TOKEN from environment if set, else fallback placeholder
HF_TOKEN = os.environ.get("HF_TOKEN", "YOUR_HF_TOKEN_HERE")

console = Console(theme=custom_theme)

def get_folder_info(folder_path):
    if not os.path.exists(folder_path):
        return 0, 0, []
    total_size = 0
    file_count = 0
    files_list = []
    for dirpath, dirnames, filenames in os.walk(folder_path):
        for f in filenames:
            fp = os.path.join(dirpath, f)
            size = os.path.getsize(fp)
            total_size += size
            file_count += 1
            files_list.append((f, size))
    return total_size, file_count, files_list

def format_size(size):
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if size < 1024.0:
            return f"{size:3.1f} {unit}"
        size /= 1024.0

def generate_model_card():
    return f"""---
license: apache-2.0
base_model: HuggingFaceTB/SmolLM2-360M-Instruct
tags:
- text-generation-inference
- transformers
- smollm2
- portfolio-agent
- roleplay
- gappu
---

# 🌌 PortfolioLLM-RAG (GAPPU AI)

**GAPPU** (Goddess-infused Advanced Portrayal and Presentation Unit) is a specialized fine-tuned model based on **SmolLM2-360M-Instruct**. 
It is designed to serve as a divine and graceful AI assistant for Arpit Ramesan's portfolio.

## 🌟 Model Details
- **Architecture**: SmolLM2
- **Parameters**: 360M
- **Fine-tuning Technique**: QLoRA (4-bit quantization)
- **Primary Function**: Portfolio Assistant / Conversational Agent
- **Personality**: Elegant, Serene, Highly Intelligent
- **Regional Context**: Thalassery, Kerala, India

## 🚀 Usage
This model is intended to be used via the Hugging Face Inference API or integrated into the GAPPU Chat interface.

## 🛠️ Training
The model was fine-tuned on a curated dataset of Arpit Ramesan's professional achievements, research publications, and creative works, augmented with a "divine flowery" persona.
"""

def main():
    console.clear()
    console.print(Panel(
        "[bold highlight]🌌 NEURAL SYNC ENGINE v2.5[/bold highlight]\n"
        "[dim]High-Precision Model Deployment Pipeline[/dim]",
        border_style="highlight",
        padding=(1, 2),
        box=box.DOUBLE_EDGE
    ))

    # 0. Pre-sync Analysis
    with console.status("[info]Analyzing local intelligence data...", spinner="dots"):
        if not os.path.exists(SOURCE_FOLDER):
            console.print(f"[error]CRITICAL ERROR: Source folder '{SOURCE_FOLDER}' not found![/error]")
            console.print("[info]Please run 'merge.py' first to prepare the model files.[/info]")
            sys.exit(1)
            
        total_size, file_count, files_list = get_folder_info(SOURCE_FOLDER)
        time.sleep(1) 

    table = Table(
        title="[bold]Pre-Sync Intelligence Report[/bold]", 
        show_header=True, 
        header_style="bold magenta",
        box=box.ROUNDED
    )
    table.add_column("Module", style="cyan")
    table.add_column("Size", justify="right", style="green")
    
    # Show top 10 largest files
    for name, size in sorted(files_list, key=lambda x: x[1], reverse=True)[:10]:
        table.add_row(name, format_size(size))
    
    if len(files_list) > 10:
        table.add_row(f"[dim]... and {len(files_list)-10} more files[/dim]", "")
    
    table.add_section()
    table.add_row("[bold]TOTAL PAYLOAD[/bold]", f"[bold yellow]{format_size(total_size)}[/bold yellow]")
    console.print(table)
    console.print("")

    with Progress(
        SpinnerColumn(spinner_name="dots12"),
        TextColumn("[progress.description]{task.description}"),
        BarColumn(bar_width=None, pulse_style="magenta"),
        "[progress.percentage]{task.percentage:>3.0f}%",
        console=console,
        transient=False,
    ) as progress:
        
        # Step 1: Authentication
        auth_task = progress.add_task("[info]Establishing secure link...", total=1)
        try:
            login(token=HF_TOKEN)
            api = HfApi()
            progress.update(auth_task, completed=1, description="[success]Secure link established.")
        except Exception as e:
            progress.update(auth_task, description=f"[error]Link failed: {e}")
            sys.exit(1)

        # Step 2: Repo Check
        repo_task = progress.add_task("[info]Calibrating target repository...", total=1)
        try:
            api.create_repo(repo_id=REPO_ID, repo_type="model", exist_ok=True)
            progress.update(repo_task, completed=1, description=f"[success]Target Verified: {REPO_ID}")
        except Exception as e:
            progress.update(repo_task, description=f"[error]Repo calibration failed: {e}")
            sys.exit(1)

        # Step 3: README Generation
        readme_task = progress.add_task("[info]Encoding model card...", total=1)
        readme_content = generate_model_card()
        readme_path = os.path.join(SOURCE_FOLDER, "README.md")
        with open(readme_path, "w", encoding="utf-8") as f:
            f.write(readme_content)
        progress.update(readme_task, completed=1, description="[success]Model card encoded.")

        # Step 4: High-Efficiency Sync
        # We use upload_folder with delete_patterns to perform a clean sync in fewer operations
        sync_task = progress.add_task("[warning]Synchronizing neural sectors...", total=1)
        
    # We exit the Progress context here because upload_folder handles its own UI 
    # but we've prepared everything.
    
    console.print(f"[bold highlight]🚀 INITIATING DATA TRANSMISSION ({format_size(total_size)})[/bold highlight]")
    console.print("[dim italic]The engine will now perform a clean sync, removing redundant remote files...[/dim italic]\n")
    
    # Re-enable progress bars for HF Hub's internal tqdm
    os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "0"
    
    try:
        # Perform the actual upload. delete_patterns=["*"] ensures the remote repo matches the local folder.
        api.upload_folder(
            folder_path=SOURCE_FOLDER,
            repo_id=REPO_ID,
            repo_type="model",
            commit_message="Intelligence Sync: GAPPU Neural Update",
            delete_patterns=["*"]  # This is the "Purge" logic integrated into sync
        )
    except Exception as e:
        console.print(f"\n❌ [error]Transmission interrupted: {e}[/error]")
        sys.exit(1)

    console.print("")
    console.print(Panel(
        f"[bold success]✨ SYNCHRONIZATION COMPLETE ✨[/bold success]\n\n"
        f"[info]Your neural agent is now live and synchronized at:[/info]\n"
        f"[link=https://huggingface.co/{REPO_ID}]https://huggingface.co/{REPO_ID}[/link]\n\n"
        f"[meta]Payload: {format_size(total_size)} | Files: {file_count}[/meta]",
        title="[bold white]Deployment Success[/bold white]",
        border_style="success",
        expand=False,
        padding=(1, 2)
    ))

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        console.print("\n[error]⚠ Synchronization aborted by user.[/error]")
        sys.exit(0)