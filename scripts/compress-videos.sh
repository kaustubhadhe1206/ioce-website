#!/bin/bash
# Re-encodes the site videos into videos-web/ for upload. Usage: bash scripts/compress-videos.sh .
set -u
cd "$1"
SRC=videos-for-supabase-upload
OUT=videos-web
mkdir -p "$OUT"
COMMON=(-c:v libx264 -preset slow -pix_fmt yuv420p -movflags +faststart -map_metadata -1 -y -loglevel error)

bg() {      # silent 720p background loop
  ffmpeg -i "$1" -vf "scale=-2:720,fps=24" -crf 32 -an "${COMMON[@]}" "$OUT/$2"; echo "done $2"
}
land() {    # landscape with sound, 720p
  ffmpeg -i "$1" -vf "scale=-2:720" -crf 24 -c:a aac -b:a 112k "${COMMON[@]}" "$OUT/$2"; echo "done $2"
}
vert() {    # portrait with sound, 720 wide
  ffmpeg -i "$1" -vf "scale=720:-2" -crf 24 -c:a aac -b:a 112k "${COMMON[@]}" "$OUT/$2"; echo "done $2"
}

bg   "$SRC/hero-bg-loop.mp4"                 hero-bg-loop.mp4
bg   "$SRC/repeating-the-same-patterns.mp4"  repeating-the-same-patterns-bg.mp4
bg   "$SRC/what-is-hypnoreiki.mp4"           what-is-hypnoreiki-bg.mp4
bg   "$SRC/why-trust-ioce.mp4"               why-trust-ioce-bg.mp4

land "$SRC/repeating-the-same-patterns.mp4"  repeating-the-same-patterns.mp4
land "$SRC/what-is-hypnoreiki.mp4"           what-is-hypnoreiki.mp4
land "$SRC/why-trust-ioce.mp4"               why-trust-ioce.mp4
vert "$SRC/how-hypnotherapy-can-help-you.mp4" how-hypnotherapy-can-help-you.mp4
land "$SRC/testimonial-rahul.mp4"            testimonial-rahul.mp4
vert "$SRC/testimonial-shweta.mp4"           testimonial-shweta.mp4
vert "$SRC/testimonial-rajesh.mp4"           testimonial-rajesh.mp4
vert "$SRC/testimonial-karishma.mp4"         testimonial-karishma.mp4

for f in "Issue Vids"/*.mp4; do land "$f" "$(basename "$f")"; done
echo ALL DONE
