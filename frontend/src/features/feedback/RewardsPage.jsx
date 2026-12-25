// The child's rewards: total stars and badges (endpoint #7 GET /api/me/rewards).
// Uses the child token saved by the child login (M2, features/auth/authApi.js).
// Without a child token (child login not merged yet) it shows example data and says so.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { childSession } from '../auth/authApi.js';
import './feedback.css';

const BADGES = {
  'first-activity': { icon: '🎈', label: 'First activity' },
  'ten-stars': { icon: '🌟', label: '10 stars' },
  'fifty-stars': { icon: '🏆', label: '50 stars' },
};

const MOCK = { totalStars: 14, badges: ['first-activity', 'ten-stars'] }; // from shared/API.md

const childToken = () => childSession.get()?.token ?? null;

export default function RewardsPage() {
  const [token] = useState(childToken);
  const [rewards, setRewards] = useState(token ? null : MOCK);
  const [demo, setDemo] = useState(!token);

  useEffect(() => {
    if (!token) return;
    fetch('/api/me/rewards', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(setRewards)
      .catch(() => { setRewards(MOCK); setDemo(true); });
  }, [token]);

  if (!rewards) return null;

  return (
    <main className="fb-page">
      {demo && <p className="fb-demo">Demo data: log in as a child to see real stars.</p>}
      <h1 className="fb-title">My stars</h1>
      <p className="fb-total"><span aria-hidden="true">⭐</span> {rewards.totalStars}</p>
      <ul className="fb-badges">
        {Object.entries(BADGES).map(([id, badge]) => {
          const earned = rewards.badges.includes(id);
          return (
            <li key={id} className={earned ? 'fb-badge fb-badge-on' : 'fb-badge'}>
              <span className="fb-badge-icon" aria-hidden="true">{earned ? badge.icon : '🔒'}</span>
              {badge.label}
            </li>
          );
        })}
      </ul>
      <Link className="fb-big-button" to="/child/activities"><span aria-hidden="true">🏠</span> Home</Link>
    </main>
  );
}
