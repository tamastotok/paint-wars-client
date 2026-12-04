import { useEffect, useState } from 'react';
import { getStats } from './api.js';

const RESULT_TEXT = { win: 'Győzelem', loss: 'Vereség', draw: 'Döntetlen' };

// The player's own stats and latest matches, loaded from the user service
function Stats({ username }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats(username)
      .then((data) => setStats(data))
      .catch(() =>
        setError(
          'A statisztika most nem érhető el. A játék ettől még működik.',
        ),
      );
  }, [username]);

  if (error) {
    return (
      <div className="panel stats">
        <h3>Statisztikád</h3>
        <p className="info">{error}</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="panel stats">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="panel stats">
      <h3>Statisztikád</h3>

      <div className="stat-grid">
        <StatBox label="Meccs" value={stats.gamesPlayed} />
        <StatBox label="Győzelem" value={stats.wins} />
        <StatBox label="Vereség" value={stats.losses} />
        <StatBox label="Döntetlen" value={stats.draws} />
        <StatBox label="Győzelmi arány" value={stats.winRate + '%'} />
        <StatBox label="Átlagos terület" value={stats.averagePercent + '%'} />
      </div>

      <h4>Utolsó meccsek</h4>
      {stats.recentMatches.length === 0 && (
        <p className="hint">Még nem játszottál meccset.</p>
      )}
      <ul className="recent">
        {stats.recentMatches.map((m) => (
          <li key={m.playedAt} className={'recent-row ' + m.result}>
            <span className="recent-result">{RESULT_TEXT[m.result]}</span>
            <span className="recent-opponent">
              {m.opponentName}{' '}
              {m.opponentGuest && <span className="guest-tag">vendég</span>}
            </span>
            <span className="recent-score">
              {m.myPercent.toFixed(1)}% – {m.opponentPercent.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div className="stat-box">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default Stats;
