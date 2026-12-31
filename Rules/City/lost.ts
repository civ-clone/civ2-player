import cityLost from '@civ-clone/base-player/lib/rules/cityLost';

export const getRules: ReturnType<typeof cityLost> = cityLost('civ2-player');

export default getRules;
