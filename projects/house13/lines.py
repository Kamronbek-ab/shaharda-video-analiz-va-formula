# Script of Episode 1, split by speaker: (id, voice, text, gap_after_seconds)
N, A, M, R = 'JBFqnCBsd6RMkjVDRZzb', 'TX3LPaxmHKxFdv7VOQHJ', 'pFZP5JQG7iQjIQuC4Bku', 'EXAVITQu4vr4xnSDxMaL'  # George, Liam, Lily, Sarah
SPK = {N: 'n', A: 'a', M: 'm', R: 'r'}
LINES = [
 ('n01', N, "In this town, there was one strange rule.", 0.5),
 ('n02', N, "If you ever see house number thirteen... NEVER knock on its door.", 0.7),
 ('n03', N, "Because officially, house number thirteen didn't exist.", 0.3),
 ('n04', N, "House number twelve was right next to house number fourteen.", 0.7),
 ('n05', N, "But one evening, a sixteen-year-old boy named Alex was walking home from school, when he noticed something unusual.", 0.6),
 ('n06', N, "An old, black house had appeared between them.", 0.4),
 ('n07', N, "The number on its door was... thirteen.", 0.8),
 ('n08', N, "Alex laughed.", 0.2),
 ('a01', A, "Ha! People probably made up this story just to scare kids.", 0.5),
 ('n09', N, "He walked up to the door, and knocked three times.", 2.6),
 ('n10', N, "The door slowly opened.", 0.6),
 ('n11', N, "It was his mother.", 0.4),
 ('m01', M, "You're finally back, sweetheart! We've been waiting for you for five years!", 0.6),
 ('n12', N, "Alex froze.", 0.3),
 ('a02', A, "Mom?! But I just saw you this morning!", 0.6),
 ('n13', N, "He turned around. The streets had changed. The cars were covered in rust. A thick fog surrounded everything.", 0.7),
 ('n14', N, "Suddenly, his phone rang. The caller ID said... MOM.", 0.5),
 ('r01', R, "Alex, where are you? Come home immediately!", 0.5),
 ('n15', N, "His hands started shaking.", 0.3),
 ('a03', A, "Mom... then who's standing in front of me?", 1.4),
 ('n16', N, "There was complete silence. Then his mother whispered.", 0.4),
 ('r02', R, "Alex... don't look at her face. I knocked on that door five years ago, too.", 0.8),
 ('n17', N, "Alex slowly looked up. The woman was smiling. Her smile grew wider... and wider.", 0.6),
 ('m02', M, "Now our family is finally together again.", 0.5),
 ('n18', N, "The door slammed shut.", 1.6),
 ('n19', N, "The next morning, there was nothing between houses twelve and fourteen. Except for a message, scratched into the wall.", 0.5),
 ('n20', N, "House number fourteen needs a new family...", 1.4),
 ('n21', N, "Huss... Huss... Some secrets are better left unknown.", 1.5),
]
SET = {  # voice settings per id prefix / id
 'n': dict(speed=0.95, style=0.45, stab=0.45), 'a': dict(speed=1.05, style=0.5, stab=0.35), 'm01': dict(speed=0.95, style=0.6, stab=0.35),
 'm02': dict(speed=0.8, style=0.8, stab=0.25), 'r01': dict(speed=1.08, style=0.6, stab=0.3), 'r02': dict(speed=0.85, style=0.7, stab=0.3), 'a03': dict(speed=0.9, style=0.6, stab=0.3)}
