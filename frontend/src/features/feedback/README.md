# Feedback & rewards (M5, Khadidja)

Quality attribute: **Performance, feedback under 100 ms (AD4)**.

Chain: Performance → Feedback & Reward module on the tablet + preloaded sounds → no network call between the tap and the feedback → measured tap-to-feedback time.

## How it is connected

- `activities/core/Choices.jsx` calls `giveFeedback(option.correct, event)` first in the tap handler, so every activity (count apples, match letter, match colours, and any new one) gets the feedback for free.
- `activities/core/ActivityPlay.jsx` shows `<StarsResult score={score} showText={false} />` on the end screen.
- `features/child-home/audio.js` (home screen) finds `playTap()` and `speak()` in `services/audio-manager.js`.
- Sound and animation follow the logged-in child's settings (`childSession` from `features/auth/authApi.js`) and the browser's "reduce motion" option.
- Routes added in `App.jsx`: `/child/rewards` (my stars) and `/debug/timing` (measurement page).

## Files

| File | What it does |
| --- | --- |
| `services/audio-manager.js` | Makes the sounds once at start (Web Audio API) and plays them instantly |
| `features/feedback/feedback.js` | `giveFeedback(correct, event)`: sound + animation, follows the child's settings |
| `features/feedback/FeedbackLayer.jsx` | The animation on top of every screen; measures tap → feedback |
| `features/feedback/StarsResult.jsx` | Stars at the end of an activity (`starsForScore` from `shared/contract.js`) |
| `features/feedback/RewardsPage.jsx` | `/rewards`: total stars and badges from `GET /api/me/rewards` |
| `features/feedback/TimingPage.jsx` | `/debug/timing`: measure 50+ taps, copy the table for the evidence |
| `services/feedback-timing.js` | Stores the timings, computes min / average / max / 95th percentile |
