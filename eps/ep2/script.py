NARR = "am_michael"
LINES = [
    ("face_phone", NARR, "It's 2am, you're F*CK wasted,"),
    ("chat_ex",    NARR, "and you decide to text your ex."),
    ("type",       NARR, "You type, heyyy, u up?"),
    ("phone_eyes", NARR, "Your phone looks at you."),
    ("phone_no",   NARR, "And says, absolutely not."),
    ("phone_run",  NARR, "Then it grows F*CK legs and runs off."),
    ("chase",      NARR, "You chase it round the kitchen for twenty minutes."),
    ("fridge_hide",NARR, "It hides in the fridge."),
    ("fridge_talk",NARR, "The fridge says, mate. We've talked about this."),
    ("floor_sleep",NARR, "So you give up and pass out on the floor."),
    ("morning",    NARR, "Next morning, your phone has sent one message."),
    ("to_mum",     NARR, "To your mum."),
    ("mum_reply",  NARR, "She replied, are you drunk again?"),
    ("favourite",  NARR, "Your phone is now her favourite child."),
    ("follow",     NARR, "Follow for more."),
]
HIGHLIGHT = {"2AM", "WASTED", "EX", "PHONE", "LEGS", "FRIDGE", "MUM", "MUM.", "DRUNK", "FAVOURITE", "FOLLOW", "KITCHEN", "FLOOR", "CHILD", "NOT"}
SFX = [
    ('face_phone', 's0.1', 'pop', .8), ('phone_eyes', 's0.1', 'pop'), ('phone_no', 's0.2', 'boing', .7),
    ('phone_run', 's0.3', 'scurry', .9), ('chase', 's0.0', 'scurry', .9), ('chase', 's0.2', 'pop', .8), ('chase', 0.5, 'scurry', .9),
    ('fridge_hide', 0.55, 'thud', .7), ('fridge_talk', 's0.2', 'pop', .7), ('floor_sleep', 0.25, 'thud'),
    ('morning', 's0.2', 'pop', .8), ('mum_reply', 's0.05', 'notif'), ('favourite', 's0.2', 'pop', .8), ('follow', 's0.2', 'pop', .8),
]
BPM = 118
POST = {
    "title": "Drunk text",
    "caption": "my phone has more self control than me 💀 #fyp #drunk #2am #drunktext #animation #relatable #funny #british",
}
