import { createContext } from 'react';

// What the play screen shares with every game, so a game folder needs no extra wiring:
//   say         reads text aloud; already silent when the child's Sound setting is off
//   maxChoices  how many answer buttons this child gets (from the teacher's difficulty)
export const PlayContext = createContext({ say: null, maxChoices: null });
