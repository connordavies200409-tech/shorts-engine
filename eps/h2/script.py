# Mary Celeste, December 1872 (true story)
N = "bm_george"
LINES = [
    ("date",       N, "December, eighteen seventy two. The middle of the Atlantic.", 0.3),
    ("sailor",     N, "You're a sailor on a ship called the Dei Gratia."),
    ("drifting",   N, "On the horizon, there's another ship. Drifting. Sails half up. Steering nowhere."),
    ("name",       N, "Her name is the Mary Celeste.", 0.3),
    ("signal",     N, "You signal her. Nobody answers."),
    ("row",        N, "So you row across, and climb aboard.", 0.3),
    ("deck",       N, "Nobody on deck."),
    ("below",      N, "Nobody below.", 0.5),
    ("cabin",      N, "In the captain's cabin, there's a toy. His wife and two year old daughter were on board."),
    ("food",       N, "Six months of food. Plenty of water."),
    ("things",     N, "Their clothes. Their boots. Their pipes."),
    ("cargo",      N, "The cargo is almost untouched. Seventeen hundred barrels of alcohol."),
    ("lifeboat",   N, "The only thing missing is the lifeboat.", 0.4),
    ("log",        N, "The last entry in the log is nine days old. It says nothing is wrong.", 0.4),
    ("ten",        N, "Ten people left a perfectly good ship, for a tiny boat, in the middle of the ocean."),
    ("never",      N, "None of them were ever seen again.", 0.6),
    ("theories",   N, "Pirates? A sea monster? Nobody knows."),
    ("reef",       N, "Twelve years later, her last captain wrecked her on a reef. On purpose."),
]
SPEED = 1.06
GAP = 0.16
TAIL = 2.2
HIGHLIGHT = {"EIGHTEEN", "SEVENTY", "ATLANTIC", "DRIFTING", "NOWHERE", "MARY", "CELESTE", "NOBODY", "TOY", "DAUGHTER", "FOOD", "WATER", "CLOTHES", "BOOTS", "ALCOHOL", "LIFEBOAT", "LOG", "NOTHING", "WRONG", "TEN", "NEVER", "SEEN", "CURSED", "REEF", "PURPOSE", "PIRATES", "MONSTER"}
SFX = [
    ('date', 's0.0', 'sting', .7), (None, ('date', 'row'), 'wind', .35), ('date', 's0.5', 'waves', .7), ('drifting', 's0.5', 'creak', .8),
    ('name', 's0.2', 'sting', .8), ('signal', 's0.1', 'horn', .6), ('row', 's0.3', 'waves', .6), ('deck', 's0.1', 'creak', .8),
    ('below', 's0.0', 'heart', .8), ('cabin', 's0.6', 'sting', .7), ('food', 's0.2', 'creak', .5), ('cargo', 0.4, 'creak', .6),
    ('lifeboat', 's0.3', 'sting', .9), ('log', 's0.2', 'whisper', .6), ('ten', 0.6, 'waves', .7), ('never', 's0.2', 'sting', .9),
    ('theories', 's0.1', 'whisper', .6), ('reef', 0.55, 'slam', .8),
]
AMBIENCE = {'drone': 1.0, 'wind': 0.45, 'root': 43.6}
POST = {
    "title": "Mary Celeste",
    "caption": "a ship found drifting in 1872. food, water, everything there. 10 people gone 🚢 #truestory #scary #horror #mystery #ghostship #creepy #history #fyp",
}
