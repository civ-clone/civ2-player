import unitDestroyed from '@civ-clone/base-player/lib/rules/unitDestroyed';

export const getRules: ReturnType<typeof unitDestroyed> =
  unitDestroyed('civ2-player');

export default getRules;
