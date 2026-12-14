# DEAD AIR, episode 1 (zombie series, found footage, viewers vote in the comments)
STYLE = "vhs"
N = "af_nicole"
LINES = [
    ("intro",    N, "Day twelve. I'm still filming. This is Brian."),
    ("food",     N, "We've been in this bedroom six days. The food ran out yesterday."),
    ("window",   N, "And they're still out there.", 0.3),
    ("noise",    N, "Then, an hour ago, we heard something. Downstairs.", 0.3),
    ("not_them", N, "It's not them. They don't open cupboards."),
    ("landing",  N, "Brian wants to go down and look."),
    ("me",       N, "I think we stay quiet, and wait.", 0.3),
    ("choice",   N, "So you decide. Should Brian go downstairs? Or stay where he is?"),
    ("comment",  N, "Comment A or B. We'll do what you say."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 2.2
HIGHLIGHT = {"TWELVE", "BRIAN", "FILMING", "SIX", "FOOD", "YESTERDAY", "STILL", "THERE", "SOMETHING", "DOWNSTAIRS", "THEM", "CUPBOARDS", "LOOK", "QUIET", "WAIT", "YOU", "DECIDE", "STAY", "COMMENT", "A", "B"}
SFX = [
    ('intro', 's0.0', 'sting', .5), ('food', 0.6, 'heart', .5), ('window', 's0.2', 'howl', .35), ('noise', 0.55, 'thud', 1.0), ('noise', 0.8, 'sting', .7),
    ('not_them', 0.5, 'creak', .8), ('not_them', 0.85, 'thud', .6), ('landing', 's0.3', 'creak', .7), ('me', 's0.3', 'heart', .7),
    ('choice', 's0.0', 'sting', .8), ('comment', 0.5, 'thud', .7), ('comment', 0.85, 'creak', .6),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.3, 'root': 41.2}
POST = {
    "title": "Dead Air: episode 1",
    "caption": "day 12. you decide what brian does next. comment A or B 🧟 #zombie #zombieapocalypse #youdecide #interactivestory #horrortok #scarystories #foundfootage #fyp",
}
