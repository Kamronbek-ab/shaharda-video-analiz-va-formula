#!/bin/bash
# usage: sheet.sh out.jpg t1 t2 ...
out=$1;shift;args=();for t in "$@";do args+=(-i "stills/s_$t.jpg");done
n=$#;ffmpeg -y -loglevel error "${args[@]}" -filter_complex "$(for i in $(seq 0 $((n-1)));do printf "[$i]scale=288:512,drawtext=text='$(echo $@|cut -d' ' -f$((i+1)))':x=8:y=8:fontsize=28:fontcolor=yellow:box=1:boxcolor=black[v$i];";done)$(for i in $(seq 0 $((n-1)));do printf "[v$i]";done)xstack=inputs=$n:layout=$(python3 -c "
n=$n;c=5;print('|'.join(f'{(i%c)*288}_{(i//c)*512}' for i in range(n)))")" $out
