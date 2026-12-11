"""Combine six animated WebPs into one synchronized MP4 per example.

Usage: python tools/build-reading-order-demo.py /path/to/ordering/visual
Requires Pillow and ffmpeg. Source animations are left untouched.
"""
import csv
from pathlib import Path
import subprocess
import sys
from PIL import Image

source = Path(sys.argv[1])
destination = Path(__file__).resolve().parents[1] / 'images' / 'reading-order'
destination.mkdir(parents=True, exist_ok=True)
methods = ('gt', 'deep_ar', 'simple', 'adaptive', 'adacc', 'ours')
with (source / 'selected_pages.csv').open(encoding='utf-8-sig') as stream:
    pages = [row['page_id'] for row in csv.DictReader(stream)]
for number, page in enumerate(pages, 1):
    images = [Image.open(source / method / (page + '.webp')) for method in methods]
    width = 384
    height = round(images[0].height * width / images[0].width / 2) * 2
    gap = 96  # Space for the second row of HTML method labels.
    process = subprocess.Popen([
        'ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
        '-s', f'{width * 3}x{height * 2 + gap}', '-r', '25', '-i', '-', '-an',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', str(destination / f'{number}.mp4')
    ], stdin=subprocess.PIPE)
    timeline = 0
    emitted = 0
    assert len({image.n_frames for image in images}) == 1
    for frame in range(images[0].n_frames):
        canvas = Image.new('RGB', (width * 3, height * 2 + gap), 'white')
        durations = []
        for column, image in enumerate(images):
            image.seek(frame)
            image.load()
            durations.append(image.info['duration'])
            canvas.paste(image.convert('RGB').resize((width, height), Image.Resampling.LANCZOS), ((column % 3) * width, (column // 3) * (height + gap)))
        assert len(set(durations)) == 1, 'Source timelines differ'
        timeline += durations[0]
        end = round(timeline / 40)
        data = canvas.tobytes()
        for _ in range(end - emitted):
            process.stdin.write(data)
        emitted = end
    process.stdin.close()
    if process.wait():
        raise RuntimeError(f'ffmpeg failed for {page}')
    for image in images:
        image.close()
    print(f'Example {number}: {page}, {emitted} frames', flush=True)
