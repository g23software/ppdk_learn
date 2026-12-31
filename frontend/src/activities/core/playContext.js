import { createContext } from 'react';

// The play screen's say(): already silent when the child's Sound setting is off.
// Choices reads it, so every game reads its answers aloud without wiring anything.
export const SpeakContext = createContext(null);
