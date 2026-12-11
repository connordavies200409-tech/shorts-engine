# The babysitter and the man upstairs (urban legend)
ENGINE = "flat"
N = "af_nicole"
LINES = [
    ("house",    N, "You're babysitting. The kids are asleep upstairs."),
    ("rings",    N, "The phone rings. A man's voice."),
    ("checked",  N, "Have you checked the children?", 0.3),
    ("again",    N, "You hang up. It rings again."),
    ("checked2", N, "Have you checked the children?", 0.3),
    ("police",   N, "You call the police. They say, keep him talking. We'll trace it."),
    ("laugh",    N, "He calls back. This time, he's laughing.", 0.2),
    ("ring3",    N, "Then the police ring."),
    ("getout",   N, "Get out of the house. Now.", 0.3),
    ("upstairs", N, "The calls are coming from upstairs."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 1.9
HIGHLIGHT = {"BABYSITTING", "ASLEEP", "UPSTAIRS", "PHONE", "RINGS", "VOICE", "CHECKED", "CHILDREN", "AGAIN", "POLICE", "TALKING", "TRACE", "LAUGHING", "OUT", "NOW", "CALLS", "HOUSE"}
SFX = [
    ('house', 's0.0', 'sting', .5), ('rings', 's0.0', 'ring', .6), ('checked', 's0.1', 'whisper', .7), ('again', 0.45, 'ring', .6),
    ('checked2', 's0.1', 'whisper', .8), ('checked2', 0.6, 'heart', .7), ('police', 's0.3', 'pop', .4), ('laugh', 's0.0', 'ring', .5), ('laugh', 0.6, 'whisper', .9),
    ('ring3', 's0.0', 'ring', .7), ('getout', 's0.0', 'sting', .9), ('upstairs', 0.5, 'creak', .9), ('upstairs', 0.8, 'sting', 1.0),
]
AMBIENCE = {'drone': 1.0, 'rain': 0.3, 'root': 46.2}
POST = {
    "title": "The babysitter",
    "caption": "have you checked the children? 📞 #urbanlegend #babysitter #scarystories #horrortok #creepy #scary #storytime #fyp",
}
