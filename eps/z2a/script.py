# DEAD AIR, episode 2 if the comments chose A (go downstairs)
STYLE = "vhs"
N = "af_nicole"
LINES = [
    ("recap",   N, "You said, go downstairs. So we're going."),
    ("stairs",  N, "Every step creaks. Brian goes first."),
    ("kitchen", N, "The kitchen door is open. Something's moving in there.", 0.3),
    ("girl",    N, "It's a girl. Alive. Going through our cupboards."),
    ("name",    N, "She says her name is Maya. She says she's alone."),
    ("sleeve",  N, "But she keeps pulling her sleeve down over her arm.", 0.3),
    ("outside", N, "And outside, the street is filling up. She led them here.", 0.3),
    ("choice",  N, "So you decide. Does Brian let her stay? Or send her back out?"),
    ("comment", N, "Comment A or B. Quickly."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 2.2
HIGHLIGHT = {"DOWNSTAIRS", "GOING", "CREAKS", "BRIAN", "FIRST", "KITCHEN", "OPEN", "MOVING", "GIRL", "ALIVE", "CUPBOARDS", "MAYA", "ALONE", "SLEEVE", "ARM", "OUTSIDE", "STREET", "LED", "HERE", "YOU", "DECIDE", "STAY", "OUT", "COMMENT", "A", "B", "QUICKLY"}
SFX = [
    ('recap', 's0.0', 'sting', .5), ('stairs', 's0.1', 'creak', .9), ('stairs', 0.6, 'creak', .8), ('kitchen', 0.6, 'scurry', .7), ('kitchen', 0.9, 'heart', .7),
    ('girl', 's0.1', 'sting', .8), ('name', 0.5, 'whisper', .5), ('sleeve', 's0.3', 'heart', .8), ('outside', 's0.2', 'howl', .45), ('outside', 0.6, 'sting', .7),
    ('choice', 's0.0', 'sting', .8), ('comment', 0.4, 'knock3', .8),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.3, 'root': 41.2}
POST = {
    "title": "Dead Air: episode 2 (A)",
    "caption": "you sent brian downstairs. now what does he do with her? comment A or B 🧟 #zombie #zombieapocalypse #youdecide #interactivestory #horrortok #scarystories #foundfootage #fyp",
}
