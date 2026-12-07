NARR = "am_michael"
LINES = [
    ("door",       NARR, "You wake up F*CK hungover, and there's someone at the door."),
    ("parcels",    NARR, "It's forty seven parcels."),
    ("phone",      NARR, "You check your phone. You went shopping at 4am."),
    ("canoe",      NARR, "You bought a canoe."),
    ("teabags",    NARR, "Nine hundred tea bags."),
    ("hat",        NARR, "And a little hat for the fridge."),
    ("loves_it",   NARR, "Honestly? He loves it."),
    ("big_box",    NARR, "Then you open the big box."),
    ("new_fridge", NARR, "It's a new fridge."),
    ("seen_it",    NARR, "The old fridge has seen it."),
    ("not_talking",NARR, "He hasn't spoken to you since."),
]
TAIL = 1.8
HIGHLIGHT = {"HUNGOVER", "DOOR", "PARCELS", "SEVEN", "FORTY", "SHOPPING", "4AM", "CANOE", "TEA", "BAGS", "HAT", "FRIDGE", "LOVES", "BIG", "BOX", "NEW", "SEEN", "SPOKEN", "SINCE", "HUNDRED"}
SFX = [
    ('door', 0.6, 'thud', .7), ('door', 0.72, 'thud', .7), ('parcels', 's0.2', 'pop', .8), ('parcels', 0.6, 'boing', .5),
    ('phone', 's0.1', 'notif', .6), ('canoe', 's0.2', 'pop', .8), ('teabags', 's0.2', 'pop', .8), ('hat', 0.6, 'boing', .6),
    ('loves_it', 's0.2', 'ding', .6), ('big_box', 0.5, 'whoosh_s', .6), ('new_fridge', 's0.2', 'ding', .8),
    ('seen_it', 's0.3', 'sob', .6), ('not_talking', 's0.4', 'sob', .5),
]
BPM = 92
CHORDS = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]
POST = {
    "title": "4am shopping",
    "caption": "he still wears the hat tho 🥺 #fyp #hungover #drunkshopping #sunday #animation #relatable #funny #british",
}
