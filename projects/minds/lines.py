# Script of "The Town Where Everyone Can Read Minds": (id, voice, text, gap_after_seconds)
H, G, C = 'N2lVS1w4EtoT3dr4eOWO', 'XrExE9yKIg1WjnnlVkGX', 'JBFqnCBsd6RMkjVDRZzb'  # Callum (Huss Huss, telling the story), Matilda (the girl), George (the town chanting)
SPK = {H: 'h', G: 'g', C: 'c'}
LINES = [
 ('h01', H, "In this town, everybody can read minds.", 0.4),
 ('h02', H, "Except me.", 0.3),
 ('c01', C, "HUSS! HUSS! HUSS! HUSS!", 0.5),
 ('h03', H, "The cashier knows what you're buying before you enter.", 0.5),
 ('h04', H, "The teacher knows you didn't do your homework.", 0.5),
 ('h05', H, "The police arrest thieves before they steal anything.", 0.5),
 ('h06', H, "Even my dog knows when I'm planning to give him a bath.", 0.3),
 ('h07', H, "He disappears three days earlier.", 0.6),
 ('h08', H, "And me? I can't even understand myself.", 0.8),
 ('h09', H, "One day, a beautiful girl moved into town.", 0.3),
 ('h10', H, "Finally!", 0.4),
 ('h11', H, "I fixed my hair. Bought some flowers. Walked up to her.", 0.4),
 ('h12', H, "Before I could say anything, she smiled.", 0.2),
 ('g01', G, "Yes, I'll go out with you!", 0.3),
 ('h13', H, "I couldn't believe it!", 0.3),
 ('h14', H, "Then she suddenly slapped me.", 0.2),
 ('h15', H, "WHAT WAS THAT FOR?!", 0.2),
 ('g02', G, "For what you were thinking about my sister!", 0.3),
 ('h16', H, "AAAAAAAAAHHHH!", 0.6),
 ('h17', H, "In this town, everybody can read minds. Except me.", 0.4),
 ('c02', C, "HUSS! HUSS! HUSS!", 2.0),
]
SET = {'h': dict(stab=0.35, style=0.55, speed=1.0), 'g': dict(stab=0.4, style=0.5, speed=1.0), 'c': dict(stab=0.3, style=0.7, speed=1.0)}
