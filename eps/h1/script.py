# Flannan Isles lighthouse, Scotland, December 1900 (true story; last line is local legend)
N = "bm_george"
LINES = [
    ("date",       N, "Boxing Day, nineteen hundred.", 0.3),
    ("sailing",    N, "You're the relief keeper, sailing to the Flannan Isles, off the coast of Scotland."),
    ("three",      N, "Three men live on this rock, keeping the lighthouse burning."),
    ("no_light",   N, "But for eleven days, nobody has seen the light.", 0.4),
    ("landing",    N, "No flag. Nobody on the landing."),
    ("horn",       N, "The boat sounds its horn. Fires a flare."),
    ("nothing",    N, "Nothing.", 0.5),
    ("climb",      N, "So you climb up alone."),
    ("door",       N, "The door is shut. Inside, the fire is cold."),
    ("clock",      N, "And the clock on the wall has stopped.", 0.5),
    ("coats",      N, "Two of their waterproof coats are gone. The third is still hanging on its hook."),
    ("one_man",    N, "So one of them ran out into a December storm, without it.", 0.4),
    ("west",       N, "On the west landing, the iron railings are bent like wire."),
    ("slate",      N, "Their last notes are from the fifteenth of December.", 0.3),
    ("names",      N, "James Ducat. Thomas Marshall. Donald MacArthur.", 0.4),
    ("never",      N, "They were never found.", 0.6),
    ("legend",     N, "But fishermen say, on stormy nights, three men still stand on the landing.", 0.3),
    ("waiting",    N, "Waiting for a boat that came too late."),
]
SPEED = 1.06
GAP = 0.16
TAIL = 2.2
HIGHLIGHT = {"NINETEEN", "HUNDRED", "FLANNAN", "ISLES", "SCOTLAND", "THREE", "LIGHT", "ELEVEN", "NOBODY", "NOTHING", "ALONE", "COLD", "EMPTY", "CLOCK", "STOPPED", "COATS", "THIRD", "STORM", "WITHOUT", "WEST", "TORN", "FIFTEENTH", "NEVER", "FOUND", "STORMY", "LANDING", "LATE", "DUCAT", "MARSHALL", "MACARTHUR"}
SFX = [
    ('date', 's0.0', 'sting', .7), (None, ('sailing', 'landing'), 'wind', .4), ('sailing', 's0.2', 'waves', .7), ('no_light', 's0.3', 'heart', .8),
    ('horn', 's0.6', 'horn', .9), ('horn', 0.75, 'whoosh', .6), ('nothing', 's0.1', 'sting', .5), ('climb', 's0.2', 'creak', .5),
    ('door', 's0.1', 'creak', .9), ('clock', 's0.4', 'sting', .8), ('coats', 0.7, 'creak', .5), ('one_man', 's0.4', 'thunder', .9),
    ('west', 's0.2', 'waves', .8), ('west', 0.5, 'thunder', .6), ('names', 's0.1', 'heart', .7), ('never', 's0.2', 'sting', .9),
    (None, ('legend', 'waiting'), 'wind', .45), ('legend', 0.5, 'thunder', .7), ('waiting', 's0.4', 'whisper', .9),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.6, 'root': 46.0}
POST = {
    "title": "Flannan Isles",
    "caption": "3 lighthouse keepers vanished in 1900. they were never found 🌊 #truestory #scary #horror #mystery #scotland #lighthouse #creepy #fyp",
}
