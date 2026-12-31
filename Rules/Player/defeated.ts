import playerDefeated from '@civ-clone/base-player/lib/rules/playerDefeated';

export const getRules: ReturnType<typeof playerDefeated> =
  playerDefeated('civ2-player');

export default getRules;
