import { POWERUPS } from './constants.js';

// Draw brush on the canvas (x, y = a pamacs közepe)
function drawBrush(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5); // tilted
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;

  // handle
  ctx.fillStyle = '#8d5524';
  ctx.fillRect(-4, -38, 8, 22);
  ctx.strokeRect(-4, -38, 8, 22);

  // metallic part
  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(-7, -17, 14, 8);
  ctx.strokeRect(-7, -17, 14, 8);

  // brush
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-7, -9);
  ctx.quadraticCurveTo(-11, 6, 0, 14);
  ctx.quadraticCurveTo(11, 6, 7, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawPowerup(ctx, powerup) {
  const info = POWERUPS[powerup.type];

  ctx.beginPath();
  ctx.arc(powerup.x, powerup.y, 20, 0, Math.PI * 2);
  ctx.fillStyle = 'white';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = info.color;
  ctx.stroke();

  ctx.font = '22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(info.icon, powerup.x, powerup.y + 1);
}

function drawPlayer(ctx, player) {
  // effects
  if (player.effects.frozen) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(41, 182, 246, 0.35)';
    ctx.fill();
  }

  drawBrush(ctx, player.x, player.y, player.color);

  // name font style
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'white';
  ctx.strokeText(player.name, player.x, player.y - 46);
  ctx.fillStyle = '#222';
  ctx.fillText(player.name, player.x, player.y - 46);

  // effect icons
  let icons = '';
  if (player.effects.speed) icons += POWERUPS.speed.icon;
  if (player.effects.slow) icons += POWERUPS.slow.icon;
  if (player.effects.frozen) icons += POWERUPS.freeze.icon;
  if (icons) {
    ctx.font = '16px sans-serif';
    ctx.fillText(icons, player.x, player.y - 64);
  }
}

// Draw the whole field
export function drawGame(ctx, matchInfo, grid, players, powerups) {
  const { width, height, cell, cols } = matchInfo;

  // background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // check player's colors
  const colorOf = {};
  players.forEach((p) => {
    colorOf[p.num] = p.color;
  });

  // painted area
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] !== 0) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      ctx.fillStyle = colorOf[grid[i]];
      ctx.fillRect(col * cell, row * cell, cell, cell);
    }
  }

  powerups.forEach((powerup) => drawPowerup(ctx, powerup));
  players.forEach((player) => drawPlayer(ctx, player));
}
