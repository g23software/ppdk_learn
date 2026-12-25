import { useState } from 'react';
import { shuffled } from '../../core/shuffle.js';
import Choices from '../../core/Choices.jsx';

const colours = [
  { name: 'red', value: '#ff0000' },
  { name: 'orange', value: '#ff7f00' },
  { name: 'yellow', value: '#ffd700' },
  { name: 'green', value: '#00a550' },
  { name: 'blue', value: '#0000ff', family: 'cool' },
  { name: 'violet', value: '#8b00ff', family: 'cool' },
  { name: 'black', value: '#000000' },
  { name: 'white', value: '#ffffff' },
];

// Similar cool colours never appear together as choices.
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
