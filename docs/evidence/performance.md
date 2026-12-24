# Performance: feedback under 100 ms (Khadidja, M5)

**Quality attribute** Performance: the child gets sound and animation feedback less than 100 ms after a tap.

**Architectural decision** AD4: feedback is produced on the tablet by the Feedback & Reward module, with preloaded media. No network call happens between the tap and the feedback.

**Implementation**
- `frontend/src/services/audio-manager.js`: all feedback sounds are generated once at app start and kept in memory as decoded `AudioBuffer`s, so playing one is immediate.
- `frontend/src/features/feedback/feedback.js`: the answer is checked locally and `giveFeedback()` is called first in the tap handler. Saving and syncing happen after.
- `frontend/src/features/feedback/feedback.css`: animations use only `transform` and `opacity` (GPU-friendly, no layout work).
- `frontend/src/services/feedback-timing.js` + `FeedbackLayer.jsx`: tap time = `event.timeStamp`; feedback time = the next `requestAnimationFrame` after the feedback is shown.

## How it was measured

- Page: `http://localhost:5173/debug/timing`
- Device: TODO (e.g. Chrome on laptop with DevTools CPU throttling 4×, or a real tablet)
- Number of taps: TODO (at least 50)

## Results

TODO: paste here the table from the "Copy table (Markdown)" button.

## Screenshots

- `performance-timing-page.png`: the timing page after 50+ taps
- `performance-lighthouse.png`: Lighthouse performance score
- `performance-devtools.png`: DevTools Performance recording of one tap
