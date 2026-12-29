const GAME_STATES = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  WIN: "win",
  GAME_OVER: "game_over",
});

const VALID_TRANSITIONS = Object.freeze({
  [GAME_STATES.MENU]: [GAME_STATES.PLAYING],
  [GAME_STATES.PLAYING]: [
    GAME_STATES.PAUSED,
    GAME_STATES.WIN,
    GAME_STATES.GAME_OVER,
    GAME_STATES.MENU,
  ],
  [GAME_STATES.PAUSED]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.WIN]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.GAME_OVER]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
});

class StateManager {
  constructor(initialState = GAME_STATES.MENU) {
    this.current = initialState;
    this.previous = null;
    this.listeners = new Set();
  }

  getState() {
    return this.current;
  }

  is(state) {
    return this.current === state;
  }

  canTransition(nextState) {
    const allowed = VALID_TRANSITIONS[this.current];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transition(nextState) {
    if (nextState === this.current) return false;
    if (!this.canTransition(nextState)) {
      console.warn(`Invalid state transition: ${this.current} -> ${nextState}`);
      return false;
    }

    this.previous = this.current;
    this.current = nextState;

    for (const listener of this.listeners) {
      listener(this.current, this.previous);
    }
    return true;
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

// Game state enum and validated state transition manager.

// Transitions outside VALID_TRANSITIONS are safely ignored.
