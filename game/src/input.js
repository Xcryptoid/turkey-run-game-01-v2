// Keyboard and mouse input. The game reads this one object every frame, so
// the autopilot can drive the exact same interface a human uses: it writes
// the same fields (up, down, jump, confirm) and the game cannot tell them
// apart. That is the whole point of the autopilot proof.

export function makeInput(canvas) {
  const input = {
    up: false,
    down: false,
    jump: false,
    confirm: false,
    // Edge-triggered presses, consumed once per frame by the game loop.
    pressedUp: false,
    pressedDown: false,
    pressedJump: false,
    pressedConfirm: false,
    mouseX: 0,
    mouseY: 0,
    clicked: false,
  };

  const keyMap = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    Space: 'jump',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    Enter: 'confirm',
    KeyR: 'confirm',
  };

  window.addEventListener('keydown', (event) => {
    const field = keyMap[event.code];
    if (!field) return;
    event.preventDefault();
    if (field === 'confirm') {
      if (!input.confirm) input.pressedConfirm = true;
      input.confirm = true;
    } else if (field === 'jump') {
      if (!input.jump) input.pressedJump = true;
      input.jump = true;
    } else if (field === 'up') {
      if (!input.up) input.pressedUp = true;
      input.up = true;
    } else if (field === 'down') {
      if (!input.down) input.pressedDown = true;
      input.down = true;
    }
  });

  window.addEventListener('keyup', (event) => {
    const field = keyMap[event.code];
    if (!field) return;
    input[field] = false;
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  });

  canvas.addEventListener('mousedown', () => {
    input.clicked = true;
  });

  // The loop calls this after each frame so a press is seen exactly once.
  input.endFrame = function endFrame() {
    input.pressedUp = false;
    input.pressedDown = false;
    input.pressedJump = false;
    input.pressedConfirm = false;
    input.clicked = false;
  };

  return input;
}
