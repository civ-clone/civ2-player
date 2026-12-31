import tileImprovementRemoved from '@civ-clone/base-player/lib/rules/tileImprovementRemoved';

export const getRules: ReturnType<typeof tileImprovementRemoved> =
  tileImprovementRemoved('civ2-player');

export default getRules;
