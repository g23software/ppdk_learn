import { useState } from 'react';
import { shuffled } from '../../core/shuffle.js';
import Choices from '../../core/Choices.jsx';

const colours = [
  { name: 'red', value: '#c9362c' },
  { name: 'orange', value: '#ef7d1a' },
  { name: 'yellow', value: '#f2c318' },
  { name: 'green', value: '#2e9e68' },
  { name: 'blue', value: '#2368c4', family: 'cool' },
  { name: 'indigo', value: '#322a7a', family: 'cool' },
  { name: 'violet', value: '#b566d9', family: 'cool' },
];

// Look-alike colours (blue, indigo, violet) never appear together.
function pick(answer) {
  const chosen = [answer];
  for (const colour of shuffled(colours)) {
    const clash = chosen.some((c) => c === colour || (c.family && c.family === colour.family));
    if (chosen.length < 3 && !clash) chosen.push(colour);
  }
  return shuffled(chosen);
}

export default function MatchColours({ questionIndex, onAnswer }) {
  const answer = colours[questionIndex];
  const [choices] = useState(() => pick(answer));
  return (
    <>
      <h1 data-say={`Find ${answer.name}`}>Find {answer.name}</h1>
      <div className="picture"><span className="dot big" style={{ '--swatch': answer.value }} /></div>
      <Choices onAnswer={onAnswer} options={choices.map((colour) => ({
        key: colour.name, label: colour.name, correct: colour === answer, praise: `Yes! ${colour.name}`,
        content: <><span className="dot" style={{ '--swatch': colour.value }} /><span className="colour-name">{colour.name}</span></>,
      }))} />
    </>
  );
}
