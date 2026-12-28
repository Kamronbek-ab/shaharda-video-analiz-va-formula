#!/bin/bash
# contact sheet of stills: sheet.sh out.jpg t1 t2 ...
out=$1;shift;args=();for t in "$@";do args+=(-i "stills/s_$(python3 -c "print('%g'%$t)").jpg");done
n=$#;ffmpeg -y -loglevel error "${args[@]}" -filter_complex "$(i=0;for t in "$@";do printf "[$i]scale=270:480,drawtext=text='$t':x=8:y=8:fontsize=26:fontcolor=yellow:box=1:boxcolor=black[v$i];";i=$((i+1));done)$(for i in $(seq 0 $((n-1)));do printf "[v$i]";done)xstack=inputs=$n:layout=$(python3 -c "
n=$n;c=6;print('|'.join(f'{(i%c)*270}_{(i//c)*480}' for i in range(n)))")" $out
