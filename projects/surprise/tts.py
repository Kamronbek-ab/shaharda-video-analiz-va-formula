# Generates every line with ElevenLabs (with character timestamps). The proxy injects the key.
import json, base64, urllib.request, os, sys
from lines import LINES, SET, EXTRA
os.makedirs('vo', exist_ok=True)
for i, v, text, *_ in LINES + EXTRA:
    if os.path.exists(f'vo/{i}.mp3') and '--force' not in sys.argv and i not in sys.argv: continue
    s = SET.get(i, SET.get(i[0]))
    body = json.dumps({"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": s['stab'], "similarity_boost": 0.8, "style": s['style'], "speed": s['speed']}}).encode()
    q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128", body, {"xi-api-key": "dummy", "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(q))
    open(f'vo/{i}.mp3', 'wb').write(base64.b64decode(d["audio_base64"])); json.dump(d["alignment"], open(f'vo/{i}.json', 'w'))
    print(i, round(d["alignment"]["character_end_times_seconds"][-1], 2))
