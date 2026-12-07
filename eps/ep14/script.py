NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("manual",     NARR, "You're F*CK geeked, and suddenly you're breathing manually."),
    ("in_out",     NARR, "In. Out. In. If you stop, that's it."),
    ("blinking",   NARR, "Then you realise you're blinking manually too."),
    ("tongue",     NARR, "And where does your tongue normally go?"),
    ("too_big",    NARR, "It's never been this big."),
    ("ask_fridge", NARR, "You ask the fridge how it breathes."),
    ("hum",        NARR, "The fridge says, I don't. I hum."),
    ("both_hum",   NARR, "So now you're both humming."),
    ("mate",       FLAT, "Why are you humming at the fridge?"),
    ("swallow",    NARR, "You'd explain, but now you're swallowing manually."),
]
TAIL = 1.7
HIGHLIGHT = {"GEEKED", "BREATHING", "MANUALLY", "IN", "OUT", "BLINKING", "TONGUE", "BIG", "FRIDGE", "BREATHES", "HUM", "HUMMING", "SWALLOWING", "NORMALLY", "STOP"}
SFX = [
    ('manual', 0.6, 'boing', .5), ('in_out', 's0.0', 'whoosh_s', .5), ('in_out', 's0.5', 'whoosh_s', .5), ('in_out', 's1.0', 'whoosh_s', .5),
    ('blinking', 0.5, 'pop', .7), ('blinking', 0.65, 'pop', .7), ('tongue', 's0.3', 'boing', .5), ('too_big', 's0.2', 'boing', .8),
    ('ask_fridge', 's0.2', 'pop', .7), ('hum', 's0.2', 'pop', .7), ('both_hum', 's0.1', 'fan', .5), ('mate', 's0.05', 'pop', .7),
    ('swallow', 0.6, 'bonk', .5),
]
BPM = 92
POST = {
    "title": "Manual breathing",
    "caption": "in. out. in. out. why is my tongue so big 😶 #fyp #geeked #overthinking #3am #animation #relatable #funny #british",
}
