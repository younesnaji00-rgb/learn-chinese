# usage: sheet.sh <post dir>  -> <post dir>/sheet.png, 28 evenly spaced frames
d="$1"; f=$(ls "$d"/*.mp4 | head -1)
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
step=$(awk -v d="$dur" 'BEGIN{s=d/28; if(s<2)s=2; printf "%.3f", s}')
ffmpeg -v error -y -i "$f" -vf "fps=1/$step,scale=240:-2,tile=7x4:padding=4:color=white" -frames:v 1 "$d/sheet.png" && echo "$(basename "$d") dur=$dur step=$step"
