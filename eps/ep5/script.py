NARR = "am_michael"
LINES = [
    ("look",       NARR, "You're F*CK geeked, and you look in the mirror."),
    ("blink",      NARR, "Your reflection blinks."),
    ("not_you",    NARR, "You didn't blink."),
    ("wave",       NARR, "You wave. It doesn't wave back."),
    ("sort_life",  NARR, "It just says, sort your life out."),
    ("walk_off",   NARR, "Then it walks off."),
    ("empty",      NARR, "Now the mirror's just empty."),
    ("back",       NARR, "Ten minutes later, it comes back. With a kebab."),
    ("no_kebab",   NARR, "It didn't get you one."),
    ("betrayed",   NARR, "You have never felt so F*CK betrayed."),
    ("monday",     NARR, "On Monday, it goes to work for you."),
    ("promoted",   NARR, "And gets promoted."),
]
TAIL = 1.6
HIGHLIGHT = {"GEEKED", "MIRROR", "REFLECTION", "BLINKS", "BLINK", "WAVE", "LIFE", "EMPTY", "KEBAB", "BETRAYED", "WALKS", "MONDAY", "WORK", "PROMOTED"}
SFX = [
    ('look', 's0.3', 'pop', .6), ('blink', 0.55, 'boing', .5), ('not_you', 's0.2', 'pop', .8), ('wave', 0.6, 'boing', .5),
    ('sort_life', 's0.15', 'pop', .7), ('walk_off', 's0.1', 'scurry', .6), ('empty', 's0.2', 'pop', .8),
    ('back', 0.6, 'pop', .8), ('no_kebab', 's0.3', 'sob', .6), ('betrayed', 's0.2', 'pop', .9), ('betrayed', 's0.5', 'sob'), ('betrayed', 's1.1', 'sob'), ('monday', 's0.2', 'pop', .8), ('promoted', 's0.1', 'ding', .7),
]
BPM = 92
CHORDS = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
POST = {
    "title": "Geeked mirror",
    "caption": "he didn't even get me one 😔 #fyp #geeked #mirror #kebab #animation #relatable #funny #british",
}
