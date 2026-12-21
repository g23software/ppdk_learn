import { useState } from 'react';
import { shuffled } from '../../core/shuffle.js';
import Choices from '../../core/Choices.jsx';

const numbers = Array.from({ length: 12 }, (_, i) => i + 1);
const dots = (count) => Array.from({ length: count }, (_, i) => <i key={i} />);

export default function CountApples({ questionIndex, onAnswer }) {
  const answer = numbers[questionIndex];
  const [choices] = useState(() => shuffled([answer, ...shuffled(numbers.filter((n) => n !== answer && Math.abs(n - answer) <= 3)).slice(0, 2)]));
  return (
    <>
      <h1 data-say="How many apples?">How many apples?</h1>
      <div className="picture">
        <div className="apples" role="img" aria-label="Apples to count" style={{ '--columns': Math.min(answer, 5) }}>
          {Array.from({ length: answer }, (_, i) => <span className="apple" key={i} />)}
        </div>
      </div>
      <Choices onAnswer={onAnswer} options={choices.map((n) => ({
        key: n, label: String(n), correct: n === answer, praise: `Yes! ${n}`,
        content: <>{n}<span className="count-dots" aria-hidden="true">{dots(n)}</span></>,
      }))} />
    </>
  );
}
