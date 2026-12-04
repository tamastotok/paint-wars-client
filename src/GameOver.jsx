import socket from './socket.js';
import BrushIcon from './BrushIcon.jsx';

function GameOver({ result, isGuest, saveStatus, onBack }) {
  let title = 'Döntetlen!';
  if (result.winnerId === socket.id) title = '🏆 Nyertél!';
  else if (result.winnerId) title = 'Vesztettél!';

  // Saving results
  let saveText = 'Eredmény mentése...';
  let saveClass = 'hint';
  if (isGuest) {
    saveText = 'Vendégként játszottál, az eredmény nem mentődik.';
  } else if (saveStatus === true) {
    saveText = '✓ Az eredmény bekerült a statisztikádba.';
    saveClass = 'success';
  } else if (saveStatus === false) {
    saveText =
      'Az eredményt most nem sikerült elmenteni, mert a statisztika-szolgáltatás nem elérhető.';
    saveClass = 'info';
  }

  return (
    <div className="panel">
      <h2>{title}</h2>

      {result.reason === 'disconnect' && (
        <p className="hint">Az ellenfél kilépett a játékból.</p>
      )}
      {result.winnerName && (
        <p>
          Győztes: <b>{result.winnerName}</b>
        </p>
      )}

      <div className="results">
        {result.results.map((p) => (
          <div
            key={p.id}
            className="result-row"
            style={{ borderColor: p.color }}
          >
            <BrushIcon color={p.color} size={36} />
            <span className="result-name">
              {p.name} {p.guest && <span className="guest-tag">vendég</span>}
            </span>
            <span className="result-percent" style={{ color: p.color }}>
              {p.percent.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>

      <p className={saveClass}>{saveText}</p>

      <button className="btn" onClick={onBack}>
        Vissza a főmenübe
      </button>
    </div>
  );
}

export default GameOver;
