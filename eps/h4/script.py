# Black Shuck, Bungay and Blythburgh, Suffolk, 4 August 1577 (recorded event + folklore)
N = "bm_george"
LINES = [
    ("date",       N, "August the fourth, fifteen seventy seven. Bungay, in Suffolk.", 0.3),
    ("church",     N, "It's Sunday morning, and you're in church."),
    ("storm",      N, "Outside, the sky turns black. The worst storm anyone has ever seen."),
    ("dark",       N, "Thunder shakes the walls. The candles go out.", 0.4),
    ("doors",      N, "Then the doors fly open.", 0.3),
    ("dog",        N, "And a huge black dog walks in.", 0.5),
    ("aisle",      N, "It runs down the aisle, straight between the people praying."),
    ("two_men",    N, "Two men are kneeling as it passes them. They never get up again.", 0.4),
    ("another",    N, "Another man is left shrivelled, like burnt leather."),
    ("gone",       N, "And then it's gone.", 0.5),
    ("blythburgh", N, "That same morning, it bursts into another church, a few miles away in Blythburgh."),
    ("spire",      N, "Two more people die. The spire crashes through the roof."),
    ("marks",      N, "On the church door, it leaves black scorch marks. Like claws. They're still there today.", 0.4),
    ("bones",      N, "In twenty fourteen, the skeleton of a giant dog was dug up nearby."),
    ("shuck",      N, "Locals call him Black Shuck. If you see him, you won't live out the year.", 0.4),
    ("end",        N, "So if you're ever in Suffolk at night, and you hear paws behind you,", 0.2),
    ("dont",       N, "don't look back."),
]
SPEED = 1.06
GAP = 0.16
TAIL = 2.2
HIGHLIGHT = {"FIFTEEN", "SEVENTY", "BUNGAY", "SUFFOLK", "CHURCH", "BLACK", "STORM", "THUNDER", "CANDLES", "DOORS", "DOG", "AISLE", "KNEELING", "NEVER", "LEATHER", "GONE", "BLYTHBURGH", "SPIRE", "SCORCH", "CLAW", "TODAY", "SKELETON", "GIANT", "SEVEN", "SHUCK", "YEAR", "PAWS", "LOOK", "BACK"}
SFX = [
    ('date', 's0.0', 'sting', .7), ('church', 's0.3', 'creak', .4), ('storm', 's0.4', 'thunder', .9), (None, ('storm', 'dark'), 'wind', .5),
    ('dark', 's0.1', 'thunder', 1.0), ('doors', 's0.4', 'slam', 1.0), ('dog', 's0.2', 'sting', .9), ('dog', 0.7, 'howl', .7),
    ('aisle', 's0.1', 'scurry', .9), ('aisle', 's0.8', 'scurry', .9), ('two_men', 0.55, 'sting', .8), ('another', 0.5, 'whoosh', .6),
    ('gone', 's0.2', 'thunder', .7), ('blythburgh', 's0.6', 'thunder', .8), ('spire', 0.45, 'slam', 1.0), ('marks', 's0.3', 'sting', .7),
    ('bones', 0.6, 'heart', .6), ('shuck', 's0.3', 'howl', .6), ('shuck', 0.75, 'whisper', .7), ('end', 0.7, 'scurry', .6), ('dont', 's0.1', 'sting', 1.0),
]
AMBIENCE = {'drone': 1.0, 'rain': 0.6, 'wind': 0.35, 'root': 38.9}
POST = {
    "title": "Black Shuck",
    "caption": "1577: a black dog ran into a church during a storm. the scorch marks are still on the door 🐕‍⬛ #blackshuck #truestory #scary #horror #folklore #suffolk #creepy #fyp",
}
