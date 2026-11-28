// All drawing lives here: the turkey, the farmer, the farm, the kitchen,
// the HUD and the menus. Nothing else in the game touches the canvas, so a
// screenshot is always a render of this file's code and the game's state.

import { GAME, ZONES } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground(zone, distance) {
    // Sky and sun.
    ctx.fillStyle = zone.sky;
    ctx.fillRect(0, 0, GAME.width, 330);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(830, 70, 38, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const drift = (distance * 0.12) % 1100;
    for (const base of [120, 480, 820]) {
      const cx = ((base - drift) % 1100 + 1100) % 1100 - 70;
      ctx.beginPath();
      ctx.ellipse(cx, 80, 46, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, 88, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant hills.
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.quadraticCurveTo(240, 250, 480, 330);
    ctx.quadraticCurveTo(720, 260, 960, 330);
    ctx.lineTo(960, 340);
    ctx.lineTo(0, 340);
    ctx.fill();
    // Ground with lane guides.
    ctx.fillStyle = zone.ground;
    ctx.fillRect(0, 330, GAME.width, 210);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 330, GAME.width, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.setLineDash([14, 18]);
    ctx.lineWidth = 3;
    for (const laneY of [388, 324]) {
      ctx.beginPath();
      ctx.moveTo(0, laneY + 34);
      ctx.lineTo(GAME.width, laneY + 34);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawBarnAndFence(distance) {
    // A red barn sliding past in the farmyard, and a fence line.
    const barnX = 700 - ((distance * 0.5) % 1400);
    ctx.fillStyle = '#a83226';
    ctx.fillRect(barnX, 210, 150, 120);
    ctx.fillStyle = '#7c241a';
    ctx.beginPath();
    ctx.moveTo(barnX - 10, 212);
    ctx.lineTo(barnX + 75, 150);
    ctx.lineTo(barnX + 160, 212);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(barnX + 55, 260, 40, 70);
    ctx.strokeStyle = '#f7e8c8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(barnX + 55, 260);
    ctx.lineTo(barnX + 95, 330);
    ctx.moveTo(barnX + 95, 260);
    ctx.lineTo(barnX + 55, 330);
    ctx.stroke();
  }

  function drawTurkey(x, feetY, runPhase, hidden, invulnerable) {
    if (hidden) return; // tucked inside the haystack: nothing to see.
    ctx.save();
    if (invulnerable && Math.floor(runPhase * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45; // flashing while invulnerable.
    }
    const bob = Math.sin(runPhase * 10) * 3;
    const legSwing = Math.sin(runPhase * 10) * 8;
    // Fanned tail feathers.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(x - 22, feetY - 34 + bob);
      ctx.rotate(i * 0.32);
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a4b';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(x - 22, feetY - 34 + bob);
      ctx.rotate(i * 0.32);
      ctx.beginPath();
      ctx.ellipse(0, -26, 5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 4, feetY - 14);
    ctx.lineTo(x - 4 + legSwing, feetY);
    ctx.moveTo(x + 6, feetY - 14);
    ctx.lineTo(x + 6 - legSwing, feetY);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(x, feetY - 26 + bob, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c6b33';
    ctx.beginPath();
    ctx.ellipse(x + 4, feetY - 28 + bob, 18, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, beak, wattle, eye.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(x + 24, feetY - 48 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f08c1e';
    ctx.beginPath();
    ctx.moveTo(x + 33, feetY - 50 + bob);
    ctx.lineTo(x + 46, feetY - 45 + bob);
    ctx.lineTo(x + 33, feetY - 41 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(x + 30, feetY - 38 + bob, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 27, feetY - 51 + bob, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + 28, feetY - 51 + bob, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(x, feetY, runPhase, mode) {
    const bob = Math.abs(Math.sin(runPhase * 9)) * 4;
    const legSwing = Math.sin(runPhase * 9) * 10;
    // Legs and boots.
    ctx.strokeStyle = '#2b3a67';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 4, feetY - 34);
    ctx.lineTo(x - 4 + legSwing, feetY);
    ctx.moveTo(x + 6, feetY - 34);
    ctx.lineTo(x + 6 - legSwing, feetY);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = '#2b3a67';
    ctx.fillRect(x - 12, feetY - 62 + bob * 0.4, 26, 32);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 13, feetY - 84 + bob * 0.4, 28, 26);
    // Arms pumping.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 12, feetY - 78);
    ctx.lineTo(x + 24, feetY - 62 - legSwing * 0.5);
    ctx.moveTo(x - 12, feetY - 78);
    ctx.lineTo(x - 22, feetY - 62 + legSwing * 0.5);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(x + 2, feetY - 94 + bob * 0.4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath();
    ctx.ellipse(x + 2, feetY - 102 + bob * 0.4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 8, feetY - 116 + bob * 0.4, 20, 14);
    // Angry eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 4, feetY - 98 + bob * 0.4, 3, 3);
    ctx.fillRect(x + 11, feetY - 98 + bob * 0.4, 3, 3);
    // A pitchfork when he is lunging.
    if (mode === 'lunging' || mode === 'searching') {
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 26, feetY - 110);
      ctx.lineTo(x + 34, feetY - 40);
      ctx.stroke();
      ctx.strokeStyle = '#d8d8d8';
      ctx.lineWidth = 3;
      for (const dx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(x + 26 + dx, feetY - 110);
        ctx.lineTo(x + 26 + dx, feetY - 124);
        ctx.stroke();
      }
    }
  }

  function drawHazards(hazards, world) {
    for (const h of hazards.list) {
      const y = GAME.lanes[h.lane];
      if (h.kind === 'fence') {
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(h.x - 26, y - 46, 52, 10);
        ctx.fillRect(h.x - 26, y - 24, 52, 8);
        ctx.fillRect(h.x - 22, y - 52, 8, 52);
        ctx.fillRect(h.x + 14, y - 52, 8, 52);
      } else if (h.kind === 'puddle') {
        ctx.fillStyle = '#b5762e';
        ctx.beginPath();
        ctx.ellipse(h.x, y + 2, 34, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d99a45';
        ctx.beginPath();
        ctx.ellipse(h.x - 8, y, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.kind === 'knife') {
        ctx.save();
        ctx.translate(h.x, y - 34);
        ctx.rotate(-0.5);
        ctx.fillStyle = '#dfe6ea';
        ctx.beginPath();
        ctx.moveTo(-26, -6);
        ctx.lineTo(14, -6);
        ctx.lineTo(26, 0);
        ctx.lineTo(14, 6);
        ctx.lineTo(-26, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5a3a1e';
        ctx.fillRect(-40, -5, 16, 10);
        ctx.restore();
      } else if (h.kind === 'oven') {
        ctx.fillStyle = '#4a4a52';
        ctx.fillRect(h.x - 30, y - 84, 60, 84);
        ctx.fillStyle = '#2c2c33';
        ctx.fillRect(h.x - 22, y - 70, 44, 34);
        ctx.fillStyle = h.state === 'jetting' ? '#ff5a1e' : '#3d1e10';
        ctx.fillRect(h.x - 22, y - 70, 44, 34);
        if (h.state === 'glowing') {
          ctx.fillStyle = 'rgba(255,120,30,0.55)';
          ctx.fillRect(h.x - 30, y - 84, 60, 84);
        }
        if (h.jetUp) {
          ctx.fillStyle = '#ffb347';
          ctx.beginPath();
          ctx.moveTo(h.x - 18, y - 84);
          ctx.quadraticCurveTo(h.x - 26, y - 150, h.x, y - 168);
          ctx.quadraticCurveTo(h.x + 26, y - 150, h.x + 18, y - 84);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ff5a1e';
          ctx.beginPath();
          ctx.moveTo(h.x - 10, y - 84);
          ctx.quadraticCurveTo(h.x - 14, y - 130, h.x, y - 142);
          ctx.quadraticCurveTo(h.x + 14, y - 130, h.x + 10, y - 84);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    // Haystacks (hiding places) and corn.
    for (const hs of world.haystacks) {
      const y = GAME.lanes[hs.lane];
      ctx.fillStyle = '#e8c95a';
      ctx.beginPath();
      ctx.ellipse(hs.x, y, 34, 26, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#c9a83a';
      ctx.lineWidth = 2;
      for (const dx of [-18, -6, 6, 18]) {
        ctx.beginPath();
        ctx.moveTo(hs.x + dx, y - 4);
        ctx.lineTo(hs.x + dx * 0.7, y - 22);
        ctx.stroke();
      }
    }
    for (const c of world.corn) {
      const y = GAME.lanes[c.lane];
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(c.x, y - 22, 8, 14, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a9a2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c.x - 8, y - 34);
      ctx.lineTo(c.x - 4, y - 26);
      ctx.moveTo(c.x + 8, y - 34);
      ctx.lineTo(c.x + 4, y - 26);
      ctx.stroke();
    }
  }

  function drawHud(state) {
    const { world, farmer, lives, score } = state;
    // Top bar.
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    roundRect(ctx, 12, 10, 936, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(score)}`, 28, 34);
    ctx.fillText(`DISTANCE ${Math.floor(world.progress() * 100)}%`, 28, 56);
    // Hearts.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(430 + i * 28, 26, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(430 + i * 28 - 9, 28);
      ctx.lineTo(430 + i * 28, 40);
      ctx.lineTo(430 + i * 28 + 9, 28);
      ctx.fill();
    }
    // Farmer proximity bar.
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('FARMER', 520, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 590, 16, 150, 14, 7);
    ctx.fill();
    const danger = 1 - farmer.gap / 320;
    ctx.fillStyle = danger > 0.7 ? '#e63946' : '#f2a541';
    roundRect(ctx, 590, 16, Math.max(8, 150 * danger), 14, 7);
    ctx.fill();
    // Zone name and progress bar.
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(world.zone().name, 932, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(760, 44, 172, 8);
    ctx.fillStyle = '#7fb069';
    ctx.fillRect(760, 44, 172 * world.progress(), 8);
    ctx.textAlign = 'left';
    // Spotted warning.
    if (farmer.spotted) {
      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('! SPOTTED !', GAME.width / 2, 120);
      ctx.textAlign = 'left';
    }
  }

  function drawTitle(seed) {
    ctx.fillStyle = '#f7c873';
    ctx.fillRect(0, 0, GAME.width, GAME.height);
    ctx.fillStyle = '#a4713b';
    ctx.fillRect(0, 400, GAME.width, 140);
    // A big friendly title and the turkey, front and centre.
    ctx.fillStyle = '#7a2e0e';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText("Gobble's Great", GAME.width / 2, 120);
    ctx.fillText('Getaway', GAME.width / 2, 190);
    ctx.fillStyle = '#5a3a1e';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('One turkey. One farmer. One Thanksgiving to escape.', GAME.width / 2, 232);
    drawTurkey(GAME.width / 2, 400, 0.4, false, false);
    drawFarmer(150, 452, 0.4, 'chase');
    ctx.fillStyle = '#2b1a08';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('Arrows / WASD — switch lanes    SPACE — jump    HOLD DOWN in a haystack — hide', GAME.width / 2, 490);
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#a83226';
    ctx.fillText('Press ENTER to run for it!', GAME.width / 2, 524);
    ctx.textAlign = 'left';
  }

  function drawEnd(kind, score, distancePct, best) {
    ctx.fillStyle = kind === 'escaped' ? 'rgba(38,84,44,0.92)' : 'rgba(90,20,10,0.92)';
    ctx.fillRect(0, 0, GAME.width, GAME.height);
    if (kind === 'escaped') {
      // Confetti for the escape.
      const colours = ['#f2c230', '#e63946', '#7fb069', '#4cc9f0', '#ff8fa3'];
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = colours[i % colours.length];
        const cx = (i * 97) % GAME.width;
        const cy = (i * 61) % 220;
        ctx.fillRect(cx, cy, 10, 6);
      }
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText(kind === 'escaped' ? 'ESCAPED!' : 'CAUGHT!', GAME.width / 2, 170);
    ctx.font = '26px Georgia, serif';
    if (kind === 'escaped') {
      ctx.fillText('Gobble slipped out the back door and into the woods.', GAME.width / 2, 220);
      ctx.fillText('Thanksgiving is cancelled — for this turkey, anyway.', GAME.width / 2, 256);
    } else {
      ctx.fillText('The farmer got you. Dinner is served... almost.', GAME.width / 2, 220);
      ctx.fillText('The oven was already warm. Try again, faster.', GAME.width / 2, 256);
    }
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`Score ${Math.floor(score)}    Distance ${distancePct}%`, GAME.width / 2, 320);
    if (best) {
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(`Best score this session: ${Math.floor(best)}`, GAME.width / 2, 356);
    }
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Press R or click to run again', GAME.width / 2, 420);
    ctx.textAlign = 'left';
  }

  return {
    render(state) {
      const zone = state.world.zone();
      if (state.screen === 'title') {
        drawTitle(state.seed);
        return;
      }
      drawBackground(zone, state.world.distance);
      if (state.world.progress() < 0.35) drawBarnAndFence(state.world.distance);
      drawHazards(state.hazards, state.world);
      // The farmer runs behind the turkey, on the turkey's lane.
      const farmerX = 190 - state.farmer.gap;
      drawFarmer(farmerX, GAME.lanes[state.turkey.lane], state.runPhase, state.farmer.mode);
      const turkeyY = GAME.lanes[state.turkey.lane] - state.turkey.jumpY;
      drawTurkey(190, turkeyY, state.runPhase, state.turkey.hidden, state.turkey.invulnerable > 0);
      drawHud(state);
      if (state.screen === 'caught') {
        drawEnd('caught', state.world.score, Math.floor(state.world.progress() * 100), state.best);
      } else if (state.screen === 'escaped') {
        drawEnd('escaped', state.world.score, 100, state.best);
      }
    },
  };
}
