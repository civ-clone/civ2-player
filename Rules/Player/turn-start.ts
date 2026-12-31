import playerTurnStart from '@civ-clone/base-player/lib/rules/playerTurnStart';

export const getRules: ReturnType<typeof playerTurnStart> =
  playerTurnStart('civ2-player');

export default getRules;
