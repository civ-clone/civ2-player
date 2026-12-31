import { Game, defaultGame } from '@civ-clone/core-game';
import playerTurnEvents from '@civ-clone/base-player/lib/playerEvents';
import turnStart from './Events/Turn/start';

export const registerEvents = (game: Game): void =>
  [
    ...playerTurnEvents(game),
    ...turnStart(game.players, game.currentPlayers, game.engine),
  ].forEach(([event, handler]) => game.engine.on(event, handler));

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game whose players never
// take a turn — and, as with the rules, nothing saying so.
registerEvents(defaultGame);

export default registerEvents;
