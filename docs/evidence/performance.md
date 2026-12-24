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
- Device: Safari on MacBook Air (no CPU throttling)
- Number of taps: 75

## Results

| Taps | Min (ms) | Average (ms) | Max (ms) | 95th percentile (ms) | Under 100 ms |
| --- | --- | --- | --- | --- | --- |
| 75 | 16 | 18.8 | 106 | 21 | 74 / 75 |

| # | Feedback | Tap → feedback (ms) |
| --- | --- | --- |
| 1 | correct | 106 |
| 2 | correct | 17 |
| 3 | correct | 16 |
| 4 | tryAgain | 18 |
| 5 | tryAgain | 17 |
| 6 | tryAgain | 18 |
| 7 | tryAgain | 17 |
| 8 | tryAgain | 18 |
| 9 | tryAgain | 17 |
| 10 | tryAgain | 17 |
| 11 | tryAgain | 21 |
| 12 | tryAgain | 16 |
| 13 | tryAgain | 16 |
| 14 | tryAgain | 19 |
| 15 | tryAgain | 17 |
| 16 | correct | 18 |
| 17 | correct | 19 |
| 18 | correct | 18 |
| 19 | correct | 20 |
| 20 | correct | 16 |
| 21 | correct | 17 |
| 22 | tryAgain | 18 |
| 23 | tryAgain | 16 |
| 24 | tryAgain | 18 |
| 25 | tryAgain | 18 |
| 26 | tryAgain | 17 |
| 27 | tryAgain | 16 |
| 28 | tryAgain | 17 |
| 29 | tryAgain | 17 |
| 30 | tryAgain | 17 |
| 31 | tryAgain | 18 |
| 32 | tryAgain | 17 |
| 33 | tryAgain | 18 |
| 34 | tryAgain | 19 |
| 35 | tryAgain | 17 |
| 36 | tryAgain | 17 |
| 37 | tryAgain | 16 |
| 38 | tryAgain | 16 |
| 39 | tryAgain | 18 |
| 40 | tryAgain | 18 |
| 41 | tryAgain | 16 |
| 42 | tryAgain | 33 |
| 43 | tryAgain | 19 |
| 44 | tryAgain | 17 |
| 45 | tryAgain | 18 |
| 46 | tryAgain | 17 |
| 47 | tryAgain | 17 |
| 48 | tryAgain | 16 |
| 49 | tryAgain | 17 |
| 50 | tryAgain | 17 |
| 51 | tryAgain | 18 |
| 52 | tryAgain | 16 |
| 53 | tryAgain | 17 |
| 54 | tryAgain | 18 |
| 55 | tryAgain | 17 |
| 56 | tryAgain | 16 |
| 57 | tryAgain | 18 |
| 58 | tryAgain | 17 |
| 59 | tryAgain | 17 |
| 60 | tryAgain | 18 |
| 61 | tryAgain | 18 |
| 62 | tryAgain | 18 |
| 63 | tryAgain | 18 |
| 64 | tryAgain | 17 |
| 65 | tryAgain | 22 |
| 66 | correct | 18 |
| 67 | correct | 18 |
| 68 | correct | 17 |
| 69 | tryAgain | 16 |
| 70 | tryAgain | 16 |
| 71 | tryAgain | 16 |
| 72 | tryAgain | 16 |
| 73 | tryAgain | 17 |
| 74 | correct | 18 |
| 75 | correct | 17 |

## Screenshots
## Discussion

74 of 75 taps (98.7%) gave feedback in under 100 ms. The average was 18.8 ms and the 95th percentile 21 ms, which is about one screen frame (16.7 ms at 60 Hz). One tap took 106 ms. We kept it in the results instead of removing it. A single slow tap like this is usually caused by the browser doing other work at that moment (for example garbage collection). This was measured in Safari on a MacBook Air without CPU throttling, so a low-cost tablet would be slower. Testing on a real tablet would be the next step.
- `performance-timing-page.png`: the timing page after 50+ taps
- `performance-lighthouse.png`: Lighthouse performance score
- `performance-devtools.png`: DevTools Performance recording of one tap
