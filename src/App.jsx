import { useEffect, useState } from 'react';
import socket from './socket.js';
import { getMe } from './api.js';
import { COLORS } from './constants.js';
import Login from './Login.jsx';
import Menu from './Menu.jsx';
import Leaderboard from './Leaderboard.jsx';
import Game from './Game.jsx';
import GameOver from './GameOver.jsx';

const TOKEN_KEY = 'festo-parbaj-token';

function App() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);

  const [screen, setScreen] = useState(token ? 'loading' : 'login');
  const [loginMessage, setLoginMessage] = useState('');
  const [menuError, setMenuError] = useState('');

  const [color, setColor] = useState(COLORS[0].value);
  const [matchInfo, setMatchInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null); // null = waiting, true = saved, false = failed

  function handleLoggedIn(newToken, newUser) {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser({ id: newUser.id, username: newUser.username, guest: false });
    setLoginMessage('');
    setMenuError('');
    setScreen('menu');
  }

  function handleGuest(name) {
    const guestName = name.trim().slice(0, 15) || 'Vendég';
    setUser({ id: null, username: guestName, guest: true });
    setLoginMessage('');
    setMenuError('');
    setScreen('menu');
  }

  // A logged-in player switches to guest mode (e.g. because the user service is offline)
  function playAsGuest() {
    handleGuest(user.username);
  }

  function logout(message) {
    // a guest has no token, they just go back to the login screen
    if (!user || !user.guest) {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
    setUser(null);
    setLoginMessage(message || '');
    setScreen('login');
  }

  // If there is a token, check it with the user service
  useEffect(() => {
    if (!token) return;
    getMe(token)
      .then((me) => {
        setUser({ id: me.id, username: me.username, guest: false });
        setScreen('menu');
      })
      .catch((err) => {
        if (err.status === 401 || err.status === 404) {
          logout(err.message);
        } else {
          // the service is not respond/offline, keep the token, offer guest play
          setLoginMessage(err.message + ' A játék vendégként is elérhető.');
          setScreen('login');
        }
      });
  }, []);

  // Messages from the game server
  useEffect(() => {
    function onWaiting() {
      setScreen('waiting');
    }
    function onMatchFound(info) {
      setMatchInfo(info);
      setSaveStatus(null);
      setScreen('game');
    }
    function onGameOver(data) {
      setResult(data);
      setScreen('over');
    }
    function onMatchSaved(data) {
      setSaveStatus(data.saved);
    }
    function onAuthError(message) {
      logout(message); // the token is not valid any more: log in again
    }
    function onSearchError(message) {
      setMenuError(message);
      setScreen('menu');
    }

    socket.on('waiting', onWaiting);
    socket.on('matchFound', onMatchFound);
    socket.on('gameOver', onGameOver);
    socket.on('matchSaved', onMatchSaved);
    socket.on('authError', onAuthError);
    socket.on('searchError', onSearchError);

    return () => {
      socket.off('waiting', onWaiting);
      socket.off('matchFound', onMatchFound);
      socket.off('gameOver', onGameOver);
      socket.off('matchSaved', onMatchSaved);
      socket.off('authError', onAuthError);
      socket.off('searchError', onSearchError);
    };
  }, []);

  function findMatch() {
    setMenuError('');
    if (user.guest) {
      socket.emit('findMatch', {
        guest: true,
        guestName: user.username,
        color: color,
      });
    } else {
      // the name is not sent: the server finds it out from the token
      socket.emit('findMatch', { token: token, color: color });
    }
  }

  function cancelSearch() {
    socket.emit('cancelSearch');
    setScreen('menu');
  }

  function backToMenu() {
    setResult(null);
    setMatchInfo(null);
    setScreen('menu');
  }

  return (
    <div className="app">
      <h1 className="title">
        <span className="emoji">🎨</span> Festő párbaj
      </h1>

      {screen === 'loading' && (
        <div className="panel">
          <div className="spinner" />
        </div>
      )}

      {screen === 'login' && (
        <Login
          onLoggedIn={handleLoggedIn}
          onGuest={handleGuest}
          message={loginMessage}
        />
      )}

      {screen === 'menu' && user && (
        <Menu
          user={user}
          color={color}
          setColor={setColor}
          onFindMatch={findMatch}
          onLeaderboard={() => setScreen('leaderboard')}
          onPlayAsGuest={playAsGuest}
          onLogout={() => logout()}
          error={menuError}
        />
      )}

      {screen === 'leaderboard' && (
        <Leaderboard
          currentUsername={user && !user.guest ? user.username : null}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'waiting' && (
        <div className="panel">
          <div className="spinner" />
          <p>Ellenfél keresése...</p>
          <button className="btn secondary" onClick={cancelSearch}>
            Mégse
          </button>
        </div>
      )}

      {screen === 'game' && matchInfo && <Game matchInfo={matchInfo} />}

      {screen === 'over' && result && (
        <GameOver
          result={result}
          isGuest={user.guest}
          saveStatus={saveStatus}
          onBack={backToMenu}
        />
      )}
    </div>
  );
}

export default App;
