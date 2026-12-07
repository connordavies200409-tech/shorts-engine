NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("text",       NARR, "You're F*CK geeked, and your flatmate texts you, we need to talk."),
    ("moving",     NARR, "You instantly know she's moving out."),
    ("fridge",     NARR, "And she's taking the fridge."),
    ("packing",    NARR, "The fridge is already packing."),
    ("apology",    NARR, "So you write her a three page apology."),
    ("walks_in",   NARR, "Then she walks in."),
    ("yoghurt",    FLAT, "Did you eat my yoghurt?"),
    ("thats_it",   NARR, "That's it. That's all it was."),
    ("confess",    NARR, "You confess to eleven other things anyway."),
    ("actually",   NARR, "Now she's actually moving out."),
    ("helping",    NARR, "The fridge is helping her pack."),
]
TAIL = 1.7
HIGHLIGHT = {"GEEKED", "TALK", "MOVING", "FRIDGE", "PACKING", "THREE", "PAGE", "APOLOGY", "YOGHURT", "IT", "ELEVEN", "CONFESS", "ACTUALLY", "HELPING", "PACK", "INSTANTLY"}
SFX = [
    ('text', 's0.1', 'notif', .6), ('moving', 's0.1', 'whoosh_s', .6), ('moving', 0.6, 'sob', .5), ('fridge', 's0.2', 'pop', .8),
    ('packing', 0.5, 'thud', .6), ('apology', 's0.1', 'scurry', .6), ('apology', 0.8, 'pop', .8), ('walks_in', 's0.2', 'scurry', .4),
    ('yoghurt', 's0.05', 'pop', .7), ('thats_it', 's0.3', 'boing', .6), ('confess', 's0.3', 'pop', .8), ('confess', 0.7, 'ding', .6),
    ('actually', 's0.2', 'thud', .7), ('helping', 's0.3', 'pop', .8),
]
BPM = 94
CHORDS = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
POST = {
    "title": "We need to talk",
    "caption": "it was about the yoghurt the whole time 🥄 #fyp #geeked #overthinking #flatmates #animation #relatable #funny #british",
}
