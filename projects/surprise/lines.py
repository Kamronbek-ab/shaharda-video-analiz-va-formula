# Script of "The Only Secret in Town": (id, voice, text, gap_after_seconds)
H, G, M = 'N2lVS1w4EtoT3dr4eOWO', 'JBFqnCBsd6RMkjVDRZzb', 'XrExE9yKIg1WjnnlVkGX'  # Callum (Huss Huss tells the story); George + Matilda join the SURPRISE! shout
SPK = {H: 'h', G: 's', M: 's'}
LINES = [
 ('h01', H, "In this town, everybody can read minds.", 0.35),
 ('h02', H, "Except me.", 0.7),
 ('h03', H, "Nobody here keeps secrets. Nobody tells lies.", 0.45),
 ('h04', H, "And nobody has ever been surprised.", 0.55),
 ('h05', H, "Birthday gifts? Everyone knows what's inside.", 0.5),
 ('h06', H, "Hide and seek? Over in two seconds.", 0.7),
 ('h07', H, "But my mind? To them, it's just static.", 0.8),
 ('h08', H, "So I did something this town had never seen.", 0.45),
 ('h09', H, "A surprise party. For Grandma's eightieth birthday.", 0.45),
 ('h10', H, "Everyone helped. But nobody knew who it was for.", 0.7),
 ('h11', H, "Grandma walked in.", 1.1),
 ('s01', G, "SURPRISE!", 0.5),
 ('h12', H, "For the first time in eighty years, she had no idea.", 0.45),
 ('h13', H, "She screamed. She laughed. She cried.", 0.8),
 ('h14', H, "Now everyone in town brings me their secrets.", 0.35),
 ('h15', H, "Kevin's crush. The teacher's diary. Even the bank's vault code.", 0.6),
 ('h16', H, "Because I'm the only one in town nobody can read.", 0.55),
 ('h17', H, "Which makes me...", 0.45),
 ('h18', H, "the most dangerous guy in town.", 2.2),
]
EXTRA = [('s02', M, "SURPRISE!"), ('s03', H, "SURPRISE!")]  # mixed into s01 as a crowd
SET = {'h': dict(stab=0.4, style=0.45, speed=1.0), 's': dict(stab=0.3, style=0.8, speed=1.0)}
