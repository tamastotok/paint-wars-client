import { useState } from 'react';
import { login, register } from './api.js';
import BrushIcon from './BrushIcon.jsx';

// Login, registration and guest play on one screen, links switch between them
function Login({ onLoggedIn, onGuest, message }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'guest'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';
  const isGuest = mode === 'guest';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // guest does not talk to the user service at all
    if (isGuest) {
      onGuest(username);
      return;
    }

    setBusy(true);
    try {
      const data = isRegister
        ? await register(username, password)
        : await login(username, password);
      onLoggedIn(data.token, data.user);
    } catch (err) {
      // no status = the user service did not answer at all: point to guest play
      setError(
        err.status
          ? err.message
          : err.message + ' Vendégként ettől még játszhatsz.',
      );
    } finally {
      setBusy(false);
    }
  }

  function switchTo(newMode) {
    setMode(newMode);
    setError('');
  }

  let title = 'Belépés';
  if (isRegister) title = 'Regisztráció';
  if (isGuest) title = 'Játék vendégként';

  let buttonText = 'Belépek';
  if (isRegister) buttonText = 'Regisztrálok';
  if (isGuest) buttonText = 'Tovább';

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <BrushIcon color="#4a3f6b" size={70} />
      <h2>{title}</h2>

      {message && <p className="info">{message}</p>}
      {isGuest && (
        <p className="hint">
          Vendégként is játszhatsz, de az eredményeid nem kerülnek a
          statisztikába.
        </p>
      )}

      <label className="label">{isGuest ? 'Neved' : 'Felhasználónév'}</label>
      <input
        className="input"
        type="text"
        maxLength={15}
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      {!isGuest && (
        <>
          <label className="label">Jelszó</label>
          <input
            className="input"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </>
      )}

      {error && <p className="error">{error}</p>}

      <button
        className="btn"
        type="submit"
        disabled={busy || !username.trim() || (!isGuest && !password)}
      >
        {buttonText}
      </button>

      {mode !== 'login' && (
        <button
          className="link-btn"
          type="button"
          onClick={() => switchTo('login')}
        >
          Van már fiókod? Lépj be!
        </button>
      )}
      {mode !== 'register' && (
        <button
          className="link-btn"
          type="button"
          onClick={() => switchTo('register')}
        >
          Nincs még fiókod? Regisztrálj!
        </button>
      )}
      {!isGuest && (
        <button
          className="link-btn"
          type="button"
          onClick={() => switchTo('guest')}
        >
          Játék vendégként (statisztika nélkül)
        </button>
      )}
    </form>
  );
}

export default Login;
