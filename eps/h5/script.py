# "Humans can lick too" urban legend
N = "af_nicole"
LINES = [
    ("legend",     N, "This one's an urban legend.", 0.4),
    ("alone",      N, "You're home alone for the night."),
    ("news",       N, "On the news, a dangerous man has escaped, near your street."),
    ("locks",      N, "So you lock every door, and check every window."),
    ("dog",        N, "Your dog sleeps under your bed. He always has.", 0.4),
    ("wake",       N, "Around midnight, you wake up.", 0.3),
    ("drip",       N, "Drip. Drip. Drip.", 0.4),
    ("tap",        N, "It's coming from the bathroom. Probably the tap."),
    ("hand",       N, "You're too scared to get up. So you hang your hand off the bed."),
    ("lick",       N, "And you feel it get licked. Good boy.", 0.4),
    ("again",      N, "All night, whenever the dripping wakes you, you put your hand down."),
    ("every",      N, "And every time, it gets licked.", 0.5),
    ("morning",    N, "In the morning, you go to turn the tap off."),
    ("tap_off",    N, "The tap is off.", 0.4),
    ("shower",     N, "It's the shower. And your dog is shut inside it. Shaking. He's been there all night.", 0.6),
    ("mirror",     N, "Then you see the mirror. Someone has written on it.", 0.4),
    ("words",      N, "Humans can lick too.", 0.8),
    ("covers",     N, "Sleep well. Keep your hands under the covers."),
]
SPEED = 1.2
GAP = 0.16
TAIL = 2.2
HIGHLIGHT = {"URBAN", "LEGEND", "ALONE", "ESCAPED", "LOCK", "WINDOW", "DOG", "MIDNIGHT", "DRIP", "BATHROOM", "TAP", "HAND", "LICKED", "BOY", "EVERY", "OFF", "SHOWER", "SHAKING", "NIGHT", "MIRROR", "WRITTEN", "HUMANS", "LICK", "TOO", "COVERS"}
SFX = [
    ('legend', 's0.0', 'sting', .6), ('alone', 's0.3', 'creak', .4), ('news', 's0.2', 'notif', .4), ('locks', 0.3, 'thud', .6), ('locks', 0.6, 'thud', .6),
    ('dog', 's0.5', 'heart', .4), ('wake', 's0.1', 'sting', .6), ('drip', 0.02, 'drip', 1.0), ('drip', 0.32, 'drip', 1.0), ('drip', 0.62, 'drip', 1.0),
    ('tap', 's0.4', 'drip', .7), ('hand', 0.5, 'heart', .8), ('lick', 's0.3', 'whisper', .5), 
    ('again', 0.3, 'drip', .7), ('again', 0.8, 'drip', .7), ('every', 's0.4', 'whisper', .6), ('morning', 's0.5', 'creak', .7),
    ('tap_off', 's0.2', 'sting', .8), ('shower', 's0.4', 'drip', .8), ('shower', 0.5, 'heart', .9), ('mirror', 0.6, 'heart', .9),
    ('words', 's0.0', 'sting', 1.1), ('covers', 's0.4', 'whisper', .8),
]
AMBIENCE = {'drone': 1.0, 'root': 51.9}
POST = {
    "title": "Humans can lick too",
    "caption": "the dog was under the bed. so what licked my hand 🫣 #urbanlegend #scary #horror #creepy #scarystories #storytime #fyp",
}
