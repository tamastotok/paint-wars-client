import { COLORS } from './constants.js';
import BrushIcon from './BrushIcon.jsx';
import Stats from './Stats.jsx';

function Menu({
  user,
  color,
  setColor,
  onFindMatch,
  onLeaderboard,
  onPlayAsGuest,
  onLogout,
  error,
}) {
  function handleSubmit(e) {
    e.preventDefault();
    onFindMatch();
  }

  return (
    <div className="menu-layout">
      <form className="panel" onSubmit={handleSubmit}>
        <BrushIcon color={color} size={90} />

        <p className="welcome">
          Szia, <b>{user.username}</b>!{' '}
          {user.guest && <span className="guest-tag">vendég</span>}
        </p>

        <label className="label">Válassz színt</label>
        <div className="palette">
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              title={c.name}
              className={'swatch' + (color === c.value ? ' selected' : '')}
              style={{ backgroundColor: c.value }}
              onClick={() => setColor(c.value)}
            />
          ))}
        </div>

        {error && <p className="error">{error}</p>}
        {/* if the user service is down, a logged-in player can still play as a guest */}
        {error && !user.guest && (
          <button
            className="btn secondary"
            type="button"
            onClick={onPlayAsGuest}
          >
            Játék vendégként
          </button>
        )}

        <button className="btn" type="submit">
          Meccs keresése
        </button>

        <button className="btn secondary" type="button" onClick={onLeaderboard}>
          Ranglista
        </button>

        <p className="hint">Irányítás: W A S D</p>

        <button className="link-btn" type="button" onClick={onLogout}>
          {user.guest ? 'Belépés / regisztráció' : 'Kijelentkezés'}
        </button>
      </form>

      {user.guest ? (
        <div className="panel stats">
          <h3>Statisztika</h3>
          <p className="hint">
            Vendégként játszol, ezért az eredményeid nem mentődnek. Lépj be, ha
            szeretnéd látni a statisztikádat!
          </p>
        </div>
      ) : (
        <Stats username={user.username} />
      )}
    </div>
  );
}

export default Menu;
