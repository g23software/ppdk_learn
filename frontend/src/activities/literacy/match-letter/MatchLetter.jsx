import { useState } from 'react';
import { shuffled } from '../../core/shuffle.js';
import Choices from '../../core/Choices.jsx';

// One picture per letter, in a to z order.
const words = [
  ['🐜', 'ant'], ['🐝', 'bee'], ['🐱', 'cat'], ['🐶', 'dog'], ['🐘', 'elephant'], ['🐟', 'fish'],
  ['🦒', 'giraffe'], ['🐴', 'horse'], ['🦎', 'iguana'], ['🧃', 'juice'], ['🦘', 'kangaroo'], ['🦁', 'lion'],
  ['🐵', 'monkey'], ['👃', 'nose'], ['🐙', 'octopus'], ['🐼', 'panda'], ['👑', 'queen'], ['🐰', 'rabbit'],
  ['🐍', 'snake'], ['🐯', 'tiger'], ['☂️', 'umbrella'], ['🎻', 'violin'], ['🐳', 'whale'], ['🦊', 'fox'],
  ['🪀', 'yo-yo'], ['🦓', 'zebra'],
];
const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
// Letters that look alike are never offered together.
const lookAlikes = ['bdpq', 'mnw', 'ilj', 'uv'];
const alike = (a, b) => lookAlikes.some((group) => group.includes(a) && group.includes(b));

function pick(answer) {
  const chosen = [answer];
  for (const letter of shuffled(letters)) {
    if (chosen.length < 3 && !chosen.some((c) => c === letter || alike(c, letter))) chosen.push(letter);
  }
  return shuffled(chosen);
}

export default function MatchLetter({ questionIndex, onAnswer, say }) {
  const little = letters[questionIndex];
  const big = little.toUpperCase();
  const [picture, word] = words[questionIndex];
  const [choices] = useState(() => pick(little));
  const [happy, setHappy] = useState(false);
  const link = little === 'x' ? `x is in ${word}` : `${little} is for ${word}`;

  function answer(isCorrect, praise) {
    if (isCorrect) setHappy(true);
    onAnswer(isCorrect, praise);
  }

  return (
    <>
      <h1 data-say={`Find the small ${big}. ${word}`}>Find the small {little}</h1>
      <div className="picture">
        <button type="button" className={`animal${happy ? ' happy' : ''}`} onClick={() => say(word)} aria-label={`Hear the word ${word}`}>
          <span aria-hidden="true">{picture}</span>{word}
        </button>
        <div className="letter-card">{big}</div>
      </div>
      <Choices onAnswer={answer} options={choices.map((letter) => ({
        key: letter, label: letter, content: letter, correct: letter === little, praise: `Yes! ${link}`,
      }))} />
    </>
  );
}
