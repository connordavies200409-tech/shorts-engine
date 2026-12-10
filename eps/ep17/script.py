# "Gary's on telly" - geeked, nature documentary
STYLE = "toon"
NARR = "am_michael"
DOC = "bm_george"
LINES = [
    ("sofa",       NARR, "You're F*CK geeked, watching a nature documentary."),
    ("penguins",   NARR, "It's about penguins."),
    ("recognise",  NARR, "And you recognise one of them."),
    ("gary",       NARR, "It's Gary."),
    ("wave",       NARR, "So you wave at the telly."),
    ("waves_back", NARR, "Gary waves back."),
    ("doc1",       DOC,  "The male penguin is owed twelve fish."),
    ("stare",      NARR, "Gary looks straight down the camera."),
    ("doc2",       DOC,  "It was due on Friday."),
    ("off",        NARR, "You turn the telly off."),
    ("still",      NARR, "He's still F*CK there."),
]
TAIL = 1.8
HIGHLIGHT = {"GEEKED", "NATURE", "DOCUMENTARY", "PENGUINS", "RECOGNISE", "GARY", "WAVE", "TELLY", "WAVES", "BACK", "OWED", "TWELVE", "FISH", "CAMERA", "FRIDAY", "OFF", "STILL", "THERE"}
SFX = [
    ('sofa', 's0.2', 'pop', .7), (None, ('penguins', 'gary'), 'wind', .25), ('recognise', 0.5, 'boing', .6), ('gary', 's0.1', 'ding', .8),
    ('wave', 's0.3', 'pop', .7), (None, ('waves_back', 'doc2'), 'wind', .25), ('waves_back', 's0.2', 'boing', .7), ('doc1', 's0.0', 'pop', .5),
    ('stare', 's0.3', 'dong', .7), ('doc2', 0.6, 'thud', .7), ('off', 0.6, 'pop', 1.0), ('still', 's0.2', 'dong', .8),
]
POST = {
    "title": "Gary's on telly",
    "caption": "he's got a tv licence and i've got 12 fish to find 🐧📺 #fyp #geeked #munchies #documentary #animation #relatable #funny #british",
}
