# Bloody Mary (urban legend)
ENGINE = "flat"
N = "af_nicole"
LINES = [
    ("dare",     N, "It's a sleepover. Someone dares you."),
    ("bathroom", N, "Go into the bathroom. Turn off the light."),
    ("candle",   N, "Light one candle. Look in the mirror."),
    ("three",    N, "And say her name three times.", 0.3),
    ("mary1",    N, "Bloody Mary.", 0.5),
    ("mary2",    N, "Bloody Mary.", 0.6),
    ("stop",     N, "You stop. You can't say the third one."),
    ("leave",    N, "So you turn to leave."),
    ("doesnt",   N, "But your reflection doesn't turn.", 0.4),
    ("closer",   N, "It leans closer to the glass."),
    ("third",    N, "And it says the third one for you."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 1.8
HIGHLIGHT = {"SLEEPOVER", "DARES", "BATHROOM", "LIGHT", "CANDLE", "MIRROR", "NAME", "THREE", "BLOODY", "MARY", "STOP", "THIRD", "LEAVE", "REFLECTION", "DOESN'T", "CLOSER", "GLASS", "YOU"}
SFX = [
    ('dare', 's0.0', 'sting', .5), ('bathroom', 0.55, 'pop', .5), ('candle', 's0.2', 'whoosh_s', .4), ('three', 's0.3', 'heart', .6),
    ('mary1', 's0.3', 'drip', .7), ('mary2', 's0.3', 'drip', .7), ('mary2', 0.7, 'creak', .5), ('stop', 's0.2', 'heart', .8),
    ('leave', 0.5, 'creak', .5), ('doesnt', 's0.3', 'sting', .9), ('closer', 's0.2', 'whisper', .7), ('third', 0.7, 'sting', 1.0), ('third', 0.75, 'whisper', .9),
]
AMBIENCE = {'drone': 1.0, 'root': 51.9}
POST = {
    "title": "Bloody Mary",
    "caption": "you only said it twice 🕯️ #bloodymary #urbanlegend #scarystories #horrortok #creepy #sleepover #scary #fyp",
}
