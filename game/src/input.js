// Keyboard, mouse and touch, in one place. Jump is an edge (one press = one jump,
// pressed twice mid-air = the double jump); slide is held. The same object drives
// real play and the screenshot autopilot, which just writes into it.
export function createInput() {
  const input = {
    jumpQueued: 0,
    slideHeld: false,
    restartQueued: false,
    anyQueued: false,
    muteQueued: false,
    queueJump() {
      input.jumpQueued += 1;
      input.anyQueued = true;
    },
    queueRestart() {
      input.restartQueued = true;
      input.anyQueued = true;
    },
    consumeJump() {
      const queued = input.jumpQueued;
      input.jumpQueued = 0;
      return queued;
    },
    consumeRestart() {
      const queued = input.restartQueued;
      input.restartQueued = false;
      return queued;
    },
    consumeAny() {
      const queued = input.anyQueued;
      input.anyQueued = false;
      return queued;
    },
    consumeMute() {
      const queued = input.muteQueued;
      input.muteQueued = false;
      return queued;
    },
  };
  return input;
}

// Wire a live input object to the page. Space / ArrowUp / W jump, ArrowDown / S
// slide, R restarts, M mutes, click or tap jumps too (and starts the game).
export function attachInput(input, element) {
  const onKey = (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      event.preventDefault();
      input.queueJump();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      input.slideHeld = true;
    } else if (key === 'r' || key === 'R' || key === 'Enter') {
      input.queueRestart();
    } else if (key === 'm' || key === 'M') {
      input.muteQueued = true;
    }
  };
  const onKeyUp = (event) => {
    const key = event.key;
    if (key === 'ArrowDown' || key === 's' || key === 'S') input.slideHeld = false;
  };
  const onPointer = (event) => {
    event.preventDefault();
    input.queueJump();
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  element.addEventListener('pointerdown', onPointer);
  return () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKeyUp);
    element.removeEventListener('pointerdown', onPointer);
  };
}
