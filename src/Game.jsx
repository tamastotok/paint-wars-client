import { useEffect, useRef, useState } from 'react';
import socket from './socket.js';
import { POWERUPS } from './constants.js';
import { drawGame } from './draw.js';
import BrushIcon from './BrushIcon.jsx';

function Game({ matchInfo }) {
  const canvasRef = useRef(null);
  const gridRef = useRef(new Array(matchInfo.cols * matchInfo.rows).fill(0));

  const [timeLeft, setTimeLeft] = useState(matchInfo.gameTime);
  const [players, setPlayers] = useState(matchInfo.players);
  const [countdown, setCountdown] = useState(matchInfo.countdown);
  const [message, setMessage] = useState(null);

  // Countdown before game start
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Server messages and drawings
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    drawGame(ctx, matchInfo, gridRef.current, matchInfo.players, []);

    let messageTimer = null;

    // We get changed tiles only from the server
    function onState(state) {
      state.changes.forEach(([index, num]) => {
        gridRef.current[index] = num;
      });

      drawGame(ctx, matchInfo, gridRef.current, state.players, state.powerups);
      setTimeLeft(state.timeLeft);
      setPlayers(state.players);
    }

    function onPowerupTaken(data) {
      setMessage(data);
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => setMessage(null), 2500);
    }

    socket.on('state', onState);
    socket.on('powerupTaken', onPowerupTaken);

    return () => {
      socket.off('state', onState);
      socket.off('powerupTaken', onPowerupTaken);
      clearTimeout(messageTimer);
    };
  }, [matchInfo]);

  // WASD keys
  useEffect(() => {
    const keys = { w: false, a: false, s: false, d: false };

    function handleKey(e, isDown) {
      const key = e.key.toLowerCase();
      if (!['w', 'a', 's', 'd'].includes(key)) return;
      if (keys[key] !== isDown) {
        keys[key] = isDown;
        socket.emit('keys', keys);
      }
    }

    const onKeyDown = (e) => handleKey(e, true);
    const onKeyUp = (e) => handleKey(e, false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const [p1, p2] = players;
  const seconds = Math.ceil(timeLeft);

  return (
    <div className="game">
      {/* HUD */}
      <div className="hud">
        <PlayerCard player={p1} isMe={p1.id === socket.id} />

        <div className={'timer' + (seconds <= 10 ? ' danger' : '')}>
          <div className="timer-label">Idő</div>
          <div className="timer-value">
            0:{String(seconds).padStart(2, '0')}
          </div>
        </div>

        <PlayerCard player={p2} isMe={p2.id === socket.id} right />
      </div>

      {/* Ratio bar*/}
      <div className="bar">
        <div style={{ width: p1.percent + '%', backgroundColor: p1.color }} />
        <div style={{ flex: 1 }} />
        <div style={{ width: p2.percent + '%', backgroundColor: p2.color }} />
      </div>

      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          width={matchInfo.width}
          height={matchInfo.height}
        />

        {countdown > 0 && <div className="overlay big">{countdown}</div>}

        {message && (
          <div className="toast">
            <span style={{ color: message.color, fontWeight: 'bold' }}>
              {message.name}
            </span>{' '}
            felvette:{' '}
            <span className="emoji">{POWERUPS[message.type].icon}</span>{' '}
            {POWERUPS[message.type].name}
          </div>
        )}
      </div>

      {/* Power up description */}
      <div className="legend">
        {Object.keys(POWERUPS).map((type) => (
          <div key={type} className="legend-item">
            <span
              className="legend-icon"
              style={{ borderColor: POWERUPS[type].color }}
            >
              {POWERUPS[type].icon}
            </span>
            <div>
              <b>{POWERUPS[type].name}</b>
              <div className="legend-desc">{POWERUPS[type].desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlayerCard({ player, isMe, right }) {
  return (
    <div
      className={'player-card' + (right ? ' right' : '')}
      style={{ borderColor: player.color }}
    >
      <BrushIcon color={player.color} size={44} />
      <div className="player-container">
        <div className="player-name">
          <span className="short-name">{player.name}</span>{' '}
          {isMe && <span className="me">(te)</span>}
        </div>
        <div className="player-percent" style={{ color: player.color }}>
          {player.percent.toFixed(1)}%
        </div>
      </div>
    </div>
  );
}

export default Game;
