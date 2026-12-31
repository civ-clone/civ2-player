import tileImprovementBuilt from '@civ-clone/base-player/lib/rules/tileImprovementBuilt';

export const getRules: ReturnType<typeof tileImprovementBuilt> =
  tileImprovementBuilt('civ2-player');

export default getRules;
