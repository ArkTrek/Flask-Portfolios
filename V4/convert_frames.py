"""
Script to convert static/frames image sequence into a smooth MP4 video 
and a high-quality GIF with a ping-pong loop.
"""

import os
import sys
import argparse
import subprocess
import glob
import re

def natural_sort_key(s):
    return [int(text) if text.isdigit() else text.lower() for text in re.split(r'(\d+)', s)]

def build_video_and_gif(
    frames_dir="static/frames",
    output_mp4="static/creative_bg.mp4",
    output_gif="static/creative_bg.gif",
    fps=40,
    ping_pong=True,
    gif_scale=960,
    gif_fps=25
):
    frames = sorted(glob.glob(os.path.join(frames_dir, "*.jpg")), key=natural_sort_key)
    if not frames:
        frames = sorted(glob.glob(os.path.join(frames_dir, "*.png")), key=natural_sort_key)
        
    if not frames:
        print(f"Error: No images found in {frames_dir}")
        return False

    print(f"Found {len(frames)} frames in {frames_dir}.")

    # Build sequence list for ffmpeg concat demuxer
    concat_file = "frames_list.tmp.txt"
    with open(concat_file, "w", encoding="utf-8") as f:
        # Forward sequence
        for frame in frames:
            abs_path = os.path.abspath(frame).replace("\\", "/")
            f.write(f"file '{abs_path}'\n")
            f.write(f"duration {1.0 / fps:.6f}\n")
        
        # Ping-pong sequence (reverse without repeating endpoints)
        if ping_pong and len(frames) > 2:
            for frame in reversed(frames[1:-1]):
                abs_path = os.path.abspath(frame).replace("\\", "/")
                f.write(f"file '{abs_path}'\n")
                f.write(f"duration {1.0 / fps:.6f}\n")
        
        # Required trailing file entry for concat demuxer duration to take effect on last frame
        last_frame = frames[0] if ping_pong else frames[-1]
        last_path = os.path.abspath(last_frame).replace("\\", "/")
        f.write(f"file '{last_path}'\n")

    os.makedirs(os.path.dirname(os.path.abspath(output_mp4)), exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(output_gif)), exist_ok=True)

    print(f"\n[1/2] Generating MP4 video: {output_mp4} at {fps} FPS...")
    mp4_cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_file,
        "-c:v", "libx264",
        "-preset", "slow",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        output_mp4
    ]
    
    res = subprocess.run(mp4_cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("FFmpeg MP4 generation failed:")
        print(res.stderr)
        if os.path.exists(concat_file):
            os.remove(concat_file)
        return False
    
    mp4_size_mb = os.path.getsize(output_mp4) / (1024 * 1024)
    print(f"Successfully created MP4: {output_mp4} ({mp4_size_mb:.2f} MB)")

    print(f"\n[2/2] Generating High-Quality GIF: {output_gif}...")
    # Two-pass palettegen + paletteuse filter for optimal color precision and dithering
    # Scale width to gif_scale (e.g. 960) to keep GIF size reasonable for web backgrounds while razor sharp
    scale_filter = f"scale={gif_scale}:-1:flags=lanczos" if gif_scale > 0 else "null"
    filter_complex = (
        f"fps={gif_fps},{scale_filter},split[s0][s1];"
        f"[s0]palettegen=max_colors=256:stats_mode=diff[p];"
        f"[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle"
    )

    gif_cmd = [
        "ffmpeg", "-y",
        "-i", output_mp4,
        "-vf", filter_complex,
        output_gif
    ]

    res_gif = subprocess.run(gif_cmd, capture_output=True, text=True)
    if res_gif.returncode != 0:
        print("FFmpeg GIF generation failed:")
        print(res_gif.stderr)
    else:
        gif_size_mb = os.path.getsize(output_gif) / (1024 * 1024)
        print(f"Successfully created high-quality GIF: {output_gif} ({gif_size_mb:.2f} MB)")

    # Clean up temp file
    if os.path.exists(concat_file):
        os.remove(concat_file)

    print("\nProcessing complete!")
    return True

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert frames to MP4 and HQ GIF")
    parser.add_argument("--frames-dir", default="static/frames", help="Path to frames folder")
    parser.add_argument("--mp4-out", default="static/creative_bg.mp4", help="Output MP4 path")
    parser.add_argument("--gif-out", default="static/creative_bg.gif", help="Output GIF path")
    parser.add_argument("--fps", type=int, default=40, help="Video frame rate (default: 40)")
    parser.add_argument("--no-ping-pong", action="store_true", help="Disable ping-pong bounce loop")
    parser.add_argument("--gif-scale", type=int, default=960, help="GIF width scale in px (default: 960, or -1 for original)")
    parser.add_argument("--gif-fps", type=int, default=25, help="GIF frame rate (default: 25)")

    args = parser.parse_args()

    success = build_video_and_gif(
        frames_dir=args.frames_dir,
        output_mp4=args.mp4_out,
        output_gif=args.gif_out,
        fps=args.fps,
        ping_pong=not args.no_ping_pong,
        gif_scale=args.gif_scale,
        gif_fps=args.gif_fps
    )

    if not success:
        sys.exit(1)
