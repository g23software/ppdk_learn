import { useState } from 'react';

// The three big answer buttons used by every game.
export default function Choices({ options, onAnswer }) {
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);

  function choose(option) {
    if (solved) return;
    if (option.correct) setSolved(true);
    else setWrong((list) => [...list, option.key]);
    onAnswer(option.correct, option.praise);
  }

  return (
    <div className="choices">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-label={option.label}
          disabled={wrong.includes(option.key)}
          className={`choice${option.correct && (solved || wrong.length) ? ' glow' : ''}`}
          onClick={() => choose(option)}
        >
          {option.content}
        </button>
      ))}
    </div>
  );
}
