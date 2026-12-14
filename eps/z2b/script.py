# DEAD AIR, episode 2 if the comments chose B (stay where he is)
STYLE = "vhs"
N = "af_nicole"
LINES = [
    ("recap",   N, "You said, stay where you are. So we stayed."),
    ("quiet",   N, "For ten minutes, nothing.", 0.3),
    ("steps",   N, "Then footsteps. Coming up the stairs. Slowly.", 0.3),
    ("knock",   N, "Someone knocks. The dead don't knock."),
    ("voice",   N, "A girl's voice says, please. I know you're in there.", 0.3),
    ("outside", N, "And outside, the street is filling up. Whoever she is, she led them here."),
    ("handle",  N, "The door handle starts to turn.", 0.3),
    ("choice",  N, "So you decide. Does Brian open the door? Or do we go out the window?"),
    ("comment", N, "Comment A or B. Quickly."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 2.2
HIGHLIGHT = {"STAY", "STAYED", "TEN", "NOTHING", "FOOTSTEPS", "STAIRS", "SLOWLY", "KNOCKS", "DEAD", "KNOCK", "GIRL'S", "PLEASE", "THERE", "OUTSIDE", "STREET", "LED", "HERE", "HANDLE", "TURN", "YOU", "DECIDE", "DOOR", "WINDOW", "COMMENT", "A", "B", "QUICKLY"}
SFX = [
    ('recap', 's0.0', 'sting', .5), ('recap', 0.6, 'thud', .7), ('quiet', 's0.3', 'heart', .6), ('steps', 's0.2', 'creak', .8), ('steps', 0.45, 'thud', .5), ('steps', 0.7, 'creak', .8), ('steps', 0.9, 'thud', .5),
    ('knock', 's0.2', 'knock3', 1.0), ('voice', 's0.1', 'whisper', .7), ('outside', 's0.2', 'howl', .45), ('outside', 0.6, 'sting', .7),
    ('handle', 's0.2', 'creak', 1.0), ('handle', 0.7, 'heart', .9), ('choice', 's0.0', 'sting', .8), ('comment', 0.4, 'knock3', .9),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.3, 'root': 41.2}
POST = {
    "title": "Dead Air: episode 2 (B)",
    "caption": "you told brian to stay. now someone's at the door. comment A or B 🧟 #zombie #zombieapocalypse #youdecide #interactivestory #horrortok #scarystories #foundfootage #fyp",
}
