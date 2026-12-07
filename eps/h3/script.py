# Dyatlov Pass incident, Ural Mountains, February 1959 (true story)
N = "af_nicole"
LINES = [
    ("date",       N, "February, nineteen fifty nine. The Ural Mountains.", 0.3),
    ("missing",    N, "Nine hikers have gone missing. You're on the search team."),
    ("slope",      N, "On a slope the locals call Dead Mountain, you find their tent.", 0.3),
    ("cut",        N, "It's been slashed open. From the inside.", 0.6),
    ("boots",      N, "Their boots are still in there. Their coats. Their food."),
    ("prints",     N, "Outside, footprints. Nine people, walking away down the mountain."),
    ("socks",      N, "In their socks. Some barefoot. At minus thirty.", 0.4),
    ("tree",       N, "A mile downhill, under a cedar tree, there's a tiny dead fire."),
    ("two",        N, "That's where you find the first two.", 0.5),
    ("three",      N, "Three more lie between the tree and the tent. Facing back towards it.", 0.4),
    ("may",        N, "The last four aren't found until May, in a ravine."),
    ("injuries",   N, "Some had injuries nobody could explain.", 0.4),
    ("avalanche",  N, "Investigators now say, probably a small avalanche."),
    ("but",        N, "But whatever happened inside that tent,", 0.3),
    ("safer",      N, "nine people decided that minus thirty, in their socks, was safer."),
]
SPEED = 1.2
GAP = 0.16
TAIL = 2.2
HIGHLIGHT = {"NINETEEN", "FIFTY", "NINE", "URAL", "MISSING", "SEARCH", "DEAD", "MOUNTAIN", "TENT", "INSIDE", "SLASHED", "BOOTS", "FOOTPRINTS", "SOCKS", "BAREFOOT", "THIRTY", "CEDAR", "FIRE", "FIRST", "TWO", "BACK", "MAY", "RAVINE", "EXPLAIN", "AVALANCHE", "SAFER", "LIGHTS"}
SFX = [
    ('date', 's0.0', 'sting', .7), (None, ('date', 'slope'), 'wind', .5), ('slope', 's0.6', 'heart', .7), ('cut', 's0.3', 'sting', 1.0),
    ('boots', 's0.2', 'creak', .4), ('prints', 's0.3', 'whisper', .5), ('socks', 's0.2', 'heart', .8), 
    ('tree', 's0.5', 'creak', .6), ('two', 's0.4', 'sting', .9), ('three', 0.6, 'heart', .7), ('may', 's0.3', 'whoosh', .5),
    ('injuries', 's0.2', 'whisper', .7), (None, ('avalanche', 'safer'), 'wind', .5),
    ('but', 's0.2', 'heart', .8), ('safer', 0.75, 'sting', .9),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.9, 'root': 41.2}
POST = {
    "title": "Dyatlov Pass",
    "caption": "9 hikers cut their tent open from the inside and walked into -30° 🏔️ #truestory #dyatlovpass #scary #horror #mystery #creepy #unsolved #fyp",
}
