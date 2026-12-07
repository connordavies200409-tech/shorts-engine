NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("arrive",     NARR, "You get home from the work Christmas party, absolutely F*CK steaming."),
    ("no_tree",    NARR, "And you realise you haven't got a Christmas tree."),
    ("fridge",     NARR, "But you have got a fridge."),
    ("tinsel",     NARR, "So you wrap it in tinsel."),
    ("appliance",  NARR, "The fridge says, mate. I'm an appliance."),
    ("star",       NARR, "You stick a star on its head anyway."),
    ("lights",     NARR, "Then you plug in the fairy lights."),
    ("dark",       NARR, "The whole street goes dark."),
    ("warm",       NARR, "And the fridge starts getting warm."),
    ("gary",       NARR, "So Gary's coming for Christmas. He's bringing the ice."),
]
TAIL = 1.7
HIGHLIGHT = {"CHRISTMAS", "PARTY", "STEAMING", "TREE", "FRIDGE", "TINSEL", "APPLIANCE", "STAR", "HEAD", "FAIRY", "LIGHTS", "DARK", "STREET", "WARM", "GARY'S", "ICE"}
SFX = [
    ('arrive', 's0.2', 'pop', .8), ('no_tree', 0.6, 'sob', .5), ('fridge', 's0.3', 'ding', .6),
    ('tinsel', 's0.1', 'whoosh', .6), ('tinsel', 0.7, 'pop', .8), ('appliance', 's0.2', 'pop', .7),
    ('star', 0.5, 'bonk', .6), ('star', 0.55, 'ding', .6), ('lights', 0.5, 'pop', .9),
    ('dark', 's0.0', 'thud', 1.0), ('warm', 's0.3', 'sob', .4), (None, ('gary', 'gary'), 'wind', .25), ('gary', 's0.2', 'dong', .7),
]
BPM = 100
POST = {
    "title": "Christmas fridge",
    "caption": "he's an appliance AND a tree now 🎄 #fyp #drunk #christmasparty #christmas #animation #relatable #funny #british",
}
