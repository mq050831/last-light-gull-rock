// Every line of dialogue, and how Old Bram remembers what Wren has done.
// Bram is the one NPC: his lines change with the puzzle flags, so talking to him
// after oiling the lamp is a different conversation from talking to him before.
export const NOTE_TEXT =
  '“Wren — the lamp is dark and the Gull Rock ship is due before the tide turns. ' +
  'The door key is yours already. Oil her, then come to me. — B.”';

export const LINES = {
  intro:
    'The lamp is dark, and the tide is coming in. Somewhere out past the rocks, the Gull Rock ship is looking for a light that isn’t there.',
  doorLocked:
    'The lamp-room door is locked fast. The brass key in your pocket should fit — select it in your inventory, then click the door.',
  doorUnlocked:
    'The key turns with a rusty groan. The lamp-room door stands open, and the cold stair smells of oil and salt.',
  lampDark:
    'The great lamp sits dark in its glass. It needs oil before anything will burn in it.',
  lampNeedsDoor:
    'The lamp is up in the lamp room, behind the locked door. Open the door first.',
  oilTaken: 'You take the oil can. It is heavy, and it sloshes.',
  lampOiled:
    'You pour the oil in, slow and steady, until the wick drinks dark. The lamp is ready — it only needs a flame.',
  logbook:
    '“Third night of the gale. The lamp drank a full can. Bram says a lamp that is oiled and unlit is worse than a dark one — it promises a light.”',
  boat: 'The rowboat bobs at its rope, patient as a dog. It has carried keepers out to the rock and back for thirty years.',
  gull: 'The gull eyes you, unimpressed, and goes back to guarding its rock.',
  shed: 'The shed leans into the wind like an old man into a story. Inside: rope, tar, and the smell of rain.',
  lampLit:
    'The wick catches. The lamp flares gold, and the beam swings out over the black water — the Gull Rock ship turns for home.',
  win: 'The light is lit. Out on the water, the Gull Rock ship turns for home, and Old Bram laughs like a boy.',
};

/** Bram's lines, chosen by what Wren has already done — he remembers. */
export function bramLine(flags) {
  if (flags.lampLit) return '“There she burns! I told the harbourmaster you’d do it. Come inside, lass — there’s cocoa.”';
  if (flags.hasMatches) return '“Strike true, and mind the wick. She’ll burn all night now.”';
  if (flags.lampOiled) return '“She’s oiled, then. I can smell it from here. Take my matches — strike true, lass.”';
  if (flags.metBram) return '“The lamp, Wren. Oil her first — the can is by the shed — then come back to me.”';
  return '“Wren! You came. The lamp’s dark, the ship’s due, and my knees won’t climb the stair. Oil her first — the can is by the shed — then come back to me.”';
}
