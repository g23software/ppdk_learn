import { useEffect, useState } from 'react';
import { getChildRewards, giveBonusStars } from './api.js';
import { BADGES } from './stats.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { BadgeList } from './ui.jsx';
import { timeAgo } from './format.js';

const QUICK_REASONS = ['Great focus today', 'Helped a friend', 'Tried something new'];

// Teacher use case "manage rewards": the child's stars and badges as the server counts
// them, the bonus history, and a form to give bonus stars. onTotal reports the new total.
export default function RewardsPanel({ child, onTotal }) {
  const handleApiError = useApiErrorHandler();
  const [rewards, setRewards] = useState(null);
  const [stars, setStars] = useState(1);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getChildRewards(child.id).then(setRewards).catch((err) => setError(handleApiError(err)));
  }, [child.id, handleApiError]);

  async function give(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const next = await giveBonusStars(child.id, stars, reason.trim());
      setRewards(next);
      setReason('');
      onTotal?.(next.totalStars);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="t-panel">
      <div className="t-panel-head">
        <h2>Rewards</h2>
        {rewards && <span className="t-stars" aria-label={`${rewards.totalStars} stars`}>★ {rewards.totalStars}</span>}
      </div>
      {!rewards && !error && <p className="t-muted t-small">Loading…</p>}
      {rewards && (
        <>
          <p className="t-muted t-small">{rewards.activityStars} from activities · {rewards.bonusStars} bonus from teachers</p>
          <BadgeList badges={BADGES.filter((b) => rewards.badges.includes(b.id))} />
          {rewards.bonuses.length > 0 && (
            <ul className="t-bonus-list" aria-label="Bonus stars">
              {rewards.bonuses.slice(0, 5).map((b) => (
                <li key={b.id}>
                  <span className="t-stars">+{b.stars} ★</span>
                  <span>{b.reason}</span>
                  <span className="t-muted t-small">{b.givenBy} · {timeAgo(b.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <form className="t-bonus-form" onSubmit={give}>
        <fieldset className="t-seg">
          <legend className="t-small"><strong>Give bonus stars</strong></legend>
          {[1, 2, 3].map((n) => (
            <label key={n}>
              <input type="radio" name="bonus-stars" value={n} checked={stars === n} onChange={() => setStars(n)} />
              <span aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}>{'★'.repeat(n)}</span>
            </label>
          ))}
        </fieldset>
        <div className="t-bonus-row">
          <label className="sr-only" htmlFor="bonus-reason">Reason</label>
          <input id="bonus-reason" type="text" list="bonus-reasons" maxLength={80} required placeholder="Reason, e.g. Great focus today"
            value={reason} onChange={(e) => setReason(e.target.value)} />
          <datalist id="bonus-reasons">{QUICK_REASONS.map((r) => <option key={r} value={r} />)}</datalist>
          <button type="submit" className="t-btn t-btn-primary" disabled={busy || !reason.trim()}>{busy ? 'Giving…' : 'Give'}</button>
        </div>
        {error && <p className="t-error t-small" role="alert">{error}</p>}
      </form>
    </section>
  );
}
