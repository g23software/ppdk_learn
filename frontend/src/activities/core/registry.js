import CountApples from '../numeracy/count-apples/CountApples.jsx';
import MatchLetter from '../literacy/match-letter/MatchLetter.jsx';
import MatchColours from '../cognitive/match-colours/MatchColours.jsx';
import MatchEmotion from '../cognitive/match-emotion/MatchEmotion.jsx';

// The activity catalog is the only place that connects an activity to the app.
// Each activity owns its prompt and choices; the shared screen handles play flow.
export const activityRegistry = Object.freeze([
  { id: 'count-apples', category: 'numeracy', title: 'Count the apples', description: 'Count how many apples you can see.', questionCount: 12, Component: CountApples },
  { id: 'letter-match', category: 'literacy', title: 'Match the letter', description: 'Find the letter shown at the top.', questionCount: 26, Component: MatchLetter },
  { id: 'colour-match', category: 'cognitive', title: 'Match the colours', description: 'Find the colour shown at the top.', questionCount: 8, Component: MatchColours },
  { id: 'match-emotion', category: 'cognitive', title: 'Match the Emotion', description: 'Match a face to a feeling.', questionCount: 5, Component: MatchEmotion },
]);
export const listActivities = () => activityRegistry;
export const getActivity = (id) => activityRegistry.find((activity) => activity.id === id);
