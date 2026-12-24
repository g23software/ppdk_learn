import { useState } from 'react';
import { shuffled } from '../../core/shuffle.js';
import Choices from '../../core/Choices.jsx';

const emoji = (...points) => String.fromCodePoint(...points);

const emotions = [
  {
    name: 'happy', face: emoji(0x1f60a), prompt: 'Which one makes you feel happy?', options: [
      { icon: emoji(0x1f366), label: 'Ice cream cone', spokenLabel: 'Ice cream', correct: true },
      { icon: emoji(0x1f9f8), label: 'A toy is broken', spokenLabel: 'A toy is broken' },
      { icon: emoji(0x1f6cf, 0xfe0f), label: 'Bed', spokenLabel: 'Bed' },
    ],
  },
  {
    name: 'sad', face: emoji(0x1f622), prompt: 'Which one makes you feel sad?', options: [
      { icon: emoji(0x1f327, 0xfe0f), label: 'Rainy cloud', spokenLabel: 'Rainy cloud', correct: true },
      { icon: emoji(0x1f382), label: 'Birthday cake', spokenLabel: 'Birthday cake' },
      { icon: emoji(0x1f436), label: 'Puppy', spokenLabel: 'Puppy' },
    ],
  },
  {
    name: 'sleepy', face: emoji(0x1f634), prompt: 'Which one is for feeling sleepy?', options: [
      { icon: emoji(0x1f6cf, 0xfe0f), label: 'Bed', spokenLabel: 'Bed', correct: true },
      { icon: emoji(0x26bd), label: 'Soccer ball', spokenLabel: 'Soccer ball' },
      { icon: emoji(0x1f389), label: 'Party hat', spokenLabel: 'Party hat' },
    ],
  },
  {
    name: 'surprised', face: emoji(0x1f62e), prompt: 'Which one makes you feel surprised?', options: [
      { icon: emoji(0x1f381), label: 'Gift box', spokenLabel: 'Gift box', correct: true },
      { icon: emoji(0x1faa5), label: 'Toothbrush', spokenLabel: 'Toothbrush' },
      { icon: emoji(0x1f944), label: 'Spoon', spokenLabel: 'Spoon' },
    ],
  },
  {
    name: 'angry', face: emoji(0x1f620), prompt: 'Which one might make you feel angry?', options: [
      { icon: emoji(0x1f95b), label: 'Spilled milk', spokenLabel: 'Spilled milk', correct: true },
      { icon: emoji(0x1f333), label: 'Sunny park', spokenLabel: 'Sunny park' },
      { icon: emoji(0x1f9f8), label: 'Teddy bear', spokenLabel: 'Teddy bear' },
    ],
  },
];

export default function MatchEmotion({ questionIndex, onAnswer, say }) {
  const answer = emotions[questionIndex];
  const [choices] = useState(() => shuffled(answer.options));

  return (
    <>
      <h1 data-say={answer.prompt}>{answer.prompt}</h1>
      <div className="emotion-face" role="img" aria-label={`${answer.name} face`}>{answer.face}</div>
      <Choices
        onAnswer={onAnswer}
        onOptionSpeak={say}
        options={choices.map((option) => ({
          key: option.label,
          label: option.label,
          spokenLabel: option.spokenLabel,
          correct: Boolean(option.correct),
          praise: 'Great matching!',
          content: <><span className="emotion-scenario" aria-hidden="true">{option.icon}</span><span className="emotion-label">{option.label}</span></>,
        }))}
      />
    </>
  );
}
