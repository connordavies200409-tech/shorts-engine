# "Gary moves in" - geeked, Gary story (long)
NARR = "am_michael"
LINES = [
    ("bell",    NARR, "It's 4am, you're F*CK geeked, and the doorbell goes."),
    ("gary",    NARR, "It's Gary. With a suitcase."),
    ("melted",  NARR, "His igloo's melted."),
    ("night",   NARR, "He asks if he can stay. Just for one night."),
    ("heating", NARR, "First, he turns the heating off."),
    ("thermo",  NARR, "Then he sets the thermostat to minus twenty."),
    ("snow",    NARR, "It starts F*CK snowing in the lounge."),
    ("brows",   NARR, "Your eyebrows freeze."),
    ("freezer", NARR, "He sleeps in the freezer."),
    ("snores",  NARR, "The fridge says, mate. He snores."),
    ("mate",    NARR, "Your flatmate loves him."),
    ("tea",     NARR, "She makes him tea. She's never made you tea."),
    ("weeks",   NARR, "One night becomes three weeks."),
    ("friday",  NARR, "Then on Friday, he asks you for rent."),
    ("own",     NARR, "For your own flat."),
    ("pay",     NARR, "You pay it."),
    ("leave",   NARR, "Then you pack a bag and go to Antarctica, for some peace."),
    ("rebuild", NARR, "You rebuild his igloo with your bare hands."),
    ("movein",  NARR, "You move in. It's lovely."),
    ("peace",   NARR, "No Gary. No rent. Just you and the wind."),
    ("letter",  NARR, "On Friday, there's a letter."),
    ("from",    NARR, "It's from Gary."),
    ("sublet",  NARR, "He's subletting it to you."),
    ("fish",    NARR, "Twelve fish. Plus bills."),
]
TAIL = 2.0
HIGHLIGHT = {"4AM", "GEEKED", "DOORBELL", "GARY", "SUITCASE", "IGLOO'S", "MELTED", "STAY", "ONE", "NIGHT", "HEATING", "OFF", "THERMOSTAT",
             "MINUS", "TWENTY", "SNOWING", "LOUNGE", "FREEZER", "FRIDGE", "SNORES", "FLATMATE", "LOVES", "THREE", "WEEKS", "FRIDAY", "RENT",
             "OWN", "FLAT", "PAY", "ANTARCTICA", "PEACE", "REBUILD", "IGLOO", "BARE", "HANDS", "LOVELY", "LETTER", "SUBLETTING", "TWELVE",
             "FISH", "BILLS", "EYEBROWS", "FREEZE", "TEA", "NEVER", "WIND"}
SFX = [
    ('bell', 0.55, 'dong', .8), ('gary', 's0.2', 'creak', .5), ('gary', 0.5, 'pop', .8), (None, ('melted', 'melted'), 'wind', .3),
    ('melted', 0.5, 'drip', .7), ('night', 0.6, 'boing', .4), ('heating', 0.55, 'thud', .5), ('thermo', 0.2, 'beep', .6), ('thermo', 0.45, 'beep', .6),
    ('thermo', 0.7, 'beep', .6), (None, ('snow', 'snow'), 'wind', .5), ('brows', 0.5, 'glass', .6), ('tea', 0.4, 'pop', .5), ('tea', 0.8, 'dong', .5), ('freezer', 's0.2', 'pop', .5), ('snores', 0.6, 'boing', .4),
    ('mate', 's0.2', 'pop', .6), ('weeks', 's0.1', 'whoosh', .5), ('friday', 0.6, 'ding', .6), ('own', 0.5, 'dong', .6), ('pay', 0.5, 'notif', .6),
    (None, ('leave', 'movein'), 'wind', .3), ('rebuild', 0.4, 'thud', .4), ('rebuild', 0.7, 'thud', .4), ('movein', 0.6, 'ding', .6),
    ('letter', 0.5, 'notif', .6), ('from', 's0.1', 'dong', .5), ('sublet', 0.4, 'boing', .6), ('fish', 0.5, 'ding', .8),
]
BPM = 104
POST = {
    "title": "Gary moves in",
    "caption": "he's been my landlord, my lodger and now my landlord again 🐧🔑 #fyp #geeked #landlord #flatmates #animation #relatable #funny #british",
}
