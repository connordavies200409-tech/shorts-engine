# The vanishing hitchhiker (urban legend)
ENGINE = "flat"
N = "af_nicole"
LINES = [
    ("road",     N, "It's midnight. It's raining. You're driving home down an empty road."),
    ("girl",     N, "There's a girl at the roadside. White dress. Soaked through.", 0.2),
    ("gets_in",  N, "You pull over. She gets in the back."),
    ("address",  N, "She gives you an address. Then she doesn't say another word.", 0.2),
    ("arrive",   N, "When you pull up outside, you turn around."),
    ("empty",    N, "The back seat is empty.", 0.4),
    ("door",     N, "You knock anyway. An old woman answers."),
    ("daughter", N, "She says, that's my daughter.", 0.3),
    ("died",     N, "She died on that road. Thirty years ago tonight.", 0.3),
    ("every",    N, "And every year, someone brings her home."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 1.8
HIGHLIGHT = {"MIDNIGHT", "EMPTY", "GIRL", "WHITE", "SOAKED", "BACK", "ADDRESS", "WORD", "AROUND", "SEAT", "WOMAN", "DAUGHTER", "DIED", "THIRTY", "TONIGHT", "HOME", "YEAR"}
SFX = [
    ('road', 's0.0', 'sting', .5), ('girl', 's0.3', 'heart', .6), ('gets_in', 0.55, 'slam', .5), ('address', 0.6, 'whisper', .6),
    ('arrive', 's0.2', 'creak', .5), ('empty', 's0.1', 'sting', .9), ('door', 's0.2', 'knock3', .7), ('door', 0.6, 'creak', .7),
    ('daughter', 's0.3', 'heart', .7), ('died', 's0.2', 'sting', .8), ('every', 0.6, 'whisper', .8),
]
AMBIENCE = {'drone': 1.0, 'rain': 0.8, 'wind': 0.25, 'root': 43.6}
POST = {
    "title": "The vanishing hitchhiker",
    "caption": "she just wanted a lift home 🌧️ #urbanlegend #scarystories #horrortok #creepy #ghoststory #scary #storytime #fyp",
}
