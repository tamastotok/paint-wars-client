import { useEffect, useState } from 'react';
import { getLeaderboard } from './api.js';

// The best players, loaded from the user service
function Leaderboard({ currentUsername, onBack }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getLeaderboard()
      .then((data) => setRows(data))
      .catch(() =>
        setError('A ranglista most nem érhető el. A játék ettől még működik.'),
      );
  }, []);

  return (
    <div className="panel wide">
      <h2>
        <span className="emoji">🏆</span> Ranglista
      </h2>

      {error && <p className="info">{error}</p>}
      {!error && !rows && <div className="spinner" />}
      {rows && rows.length === 0 && (
        <p className="hint">Még senki nem játszott meccset.</p>
      )}

      {rows && rows.length > 0 && (
        <table className="leaderboard">
          <thead>
            <tr>
              <th>#</th>
              <th>Játékos</th>
              <th>Győzelem</th>
              <th>Meccs</th>
              <th>Győzelmi arány</th>
              <th>Átl. terület</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.username}
                className={row.username === currentUsername ? 'me-row' : ''}
              >
                <td>{row.rank}.</td>
                <td>{row.username}</td>
                <td>{row.wins}</td>
                <td>{row.gamesPlayed}</td>
                <td>{row.winRate}%</td>
                <td>{row.averagePercent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button className="btn secondary" onClick={onBack}>
        Vissza
      </button>
    </div>
  );
}

export default Leaderboard;
