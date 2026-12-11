# The killer in the back seat / high beams (urban legend)
ENGINE = "flat"
N = "af_nicole"
LINES = [
    ("driving",  N, "You're driving home alone. It's late."),
    ("truck",    N, "A truck pulls out behind you. And flashes its high beams."),
    ("again",    N, "Then again."),
    ("faster",   N, "You speed up. It speeds up.", 0.2),
    ("flash",    N, "Every few minutes. Flash. Flash."),
    ("drive",    N, "You swing into your drive, and run for the door."),
    ("shout",    N, "The trucker jumps out, shouting."),
    ("lock",     N, "Lock the door. Call the police.", 0.3),
    ("man",      N, "There's a man in your back seat.", 0.4),
    ("satup",    N, "Every time he sat up, I hit the lights."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 1.9
HIGHLIGHT = {"ALONE", "LATE", "TRUCK", "BEHIND", "BEAMS", "HIGH", "AGAIN", "SPEED", "FLASH", "DRIVE", "DOOR", "TRUCKER", "SHOUTING", "LOCK", "POLICE", "MAN", "BACK", "SEAT", "SAT", "UP", "LIGHTS"}
SFX = [
    ('driving', 's0.0', 'sting', .5), ('truck', 0.6, 'horn', .5), ('again', 's0.0', 'pop', .6), ('faster', 's0.2', 'whoosh', .6), ('faster', 0.6, 'heart', .7),
    ('flash', 0.55, 'pop', .7), ('flash', 0.8, 'pop', .7), ('drive', 's0.3', 'scurry', .6), ('drive', 0.7, 'slam', .6), ('shout', 's0.2', 'horn', .5),
    ('lock', 's0.0', 'sting', .7), ('man', 's0.2', 'sting', 1.0), ('satup', 0.6, 'heart', .8), ('satup', 0.85, 'creak', .8),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.3, 'root': 41.2}
POST = {
    "title": "High beams",
    "caption": "he wasn't chasing you. he was saving you 🚚 #urbanlegend #highbeams #scarystories #horrortok #creepy #scary #storytime #fyp",
}
