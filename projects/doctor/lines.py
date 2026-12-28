# Script of "Huss Huss Became a Doctor": (id, voice, text, gap_after_seconds)
N, D, B = 'JBFqnCBsd6RMkjVDRZzb', 'N2lVS1w4EtoT3dr4eOWO', 'cjVigY5qzO86Huf0OWal'  # George (narrator), Callum (Huss Huss), Eric (businessman)
SPK = {N: 'n', D: 'd', B: 'b'}
LINES = [
 ('n01', N, "Huss Huss became a doctor. He opened a clinic with a giant sign:", 0.3),
 ('n02', N, "Treatment costs fifty dollars. If I can't cure you, I'll give you one hundred dollars!", 0.5),
 ('n03', N, "A businessman saw an opportunity to make money.", 0.6),
 ('b01', B, "Doctor, I've lost my sense of taste.", 0.3),
 ('n04', N, "Huss Huss said:", 0.1),
 ('d01', D, "Nurse, bring medicine number twenty-two.", 0.5),
 ('n05', N, "The businessman tasted it.", 0.5),
 ('b02', B, "WHAT?! THIS IS TOOTHPASTE!", 0.3),
 ('d02', D, "Congratulations! Your taste is back. That'll be fifty dollars.", 0.8),
 ('n06', N, "The next day, he returned.", 0.3),
 ('b03', B, "Doctor, I've lost my memory.", 0.3),
 ('d03', D, "Nurse, bring medicine number twenty-two.", 0.2),
 ('b04', B, "NO! THAT'S TOOTHPASTE!", 0.3),
 ('d04', D, "Congratulations! Your memory is back. Another fifty dollars.", 0.8),
 ('n07', N, "The businessman returned again.", 0.3),
 ('b05', B, "Doctor, I've completely lost my eyesight.", 0.5),
 ('n08', N, "Huss Huss sighed.", 0.3),
 ('d05', D, "Unfortunately, I can't help you. Here's your one hundred dollars.", 0.6),
 ('n09', N, "The businessman looked at the money.", 0.3),
 ('b06', B, "HEY! THIS IS ONLY TEN DOLLARS!", 0.4),
 ('n10', N, "Huss Huss smiled.", 0.2),
 ('d06', D, "Congratulations! Your eyesight is back. That'll be fifty dollars.", 1.0),
 ('n11', N, "Huss... Huss...", 2.2),
]
SET = {'n': dict(stab=0.45, style=0.35, speed=1.0), 'd': dict(stab=0.35, style=0.55, speed=1.0), 'b': dict(stab=0.35, style=0.5, speed=1.05)}
