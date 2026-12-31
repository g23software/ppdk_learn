import { useContext, useState } from 'react';
import { giveFeedback } from '../../features/feedback/feedback.js';
import { PlayContext } from './playContext.js';

// Easy difficulty shows fewer buttons: the right answer stays, the last wrong ones go.
function limitChoices(options, max) {
  if (!max || options.length <= max) return options;
  let wrongLeft = max - 1;
  return options.filter((o) => o.correct || wrongLeft-- > 0);
}

// The big answer buttons used by every game.
export default function Choices({ options: allOptions, onAnswer, onOptionSpeak }) {
  const play = useContext(PlayContext);
  const speakOption = onOptionSpeak ?? play.say;
  const options = limitChoices(allOptions, play.maxChoices);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);

  function choose(option, event) {
    if (solved) return;
    giveFeedback(option.correct, event); // M5: sound + animation first, in the tap itself (AD4)
    if (option.correct) setSolved(true);
    else setWrong((list) => [...list, option.key]);
    onAnswer(option.correct, option.praise, option.spokenLabel);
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
          onClick={(event) => choose(option, event)}
          onMouseEnter={() => speakOption?.(option.spokenLabel ?? option.label)}
          onFocus={() => speakOption?.(option.spokenLabel ?? option.label)}
          
        >
          {option.content}
        </button>
      ))}
    </div>
  );
}
