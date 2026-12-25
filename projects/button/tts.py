# Generates narration takes with ElevenLabs (with character timestamps). Proxy injects the key.
import json, base64, urllib.request, sys
def tts(voice, text, name, speed=1.08, style=0.35, stab=0.4):
    body = json.dumps({"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": stab, "similarity_boost": 0.8, "style": style, "speed": speed}}).encode()
    q = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", body, {"xi-api-key": "dummy", "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(q))
    open(name + ".mp3", "wb").write(base64.b64decode(d["audio_base64"])); json.dump(d["alignment"], open(name + ".json", "w"))
    print(name, d["alignment"]["character_end_times_seconds"][-1])
N = open("narrator.txt").read().strip()
tts("TX3LPaxmHKxFdv7VOQHJ", N, "segN")
tts("pqHfZKP75CvOlQylNhV4", "What are you doing here?! ... Kid... this is the waiting room for people who pressed the button.", "segG", speed=1.0, style=0.5)
tts("bIHbv24MWmeRgasZH58o", "Bro... I pressed the button.", "segJ", speed=0.95, style=0.6, stab=0.3)
