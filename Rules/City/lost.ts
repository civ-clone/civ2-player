import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Player from '@civ-clone/core-player/Player';
import { defeat } from '@civ-clone/base-player/lib/defeat';
import isDefeated from '@civ-clone/base-player/lib/isDefeatedWithFounders';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

// A player that loses a city, taken or destroyed, and with it the last that kept them in the game, is defeated, by
//  whoever took or destroyed it (civ-clone/web-renderer#627). Once for each loss, as the player who held the city: a
//  size 1 city razed in its capture is the old owner's loss alone, never the capturer's.
export const getRules = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  playerRegistry: PlayerRegistry = playerRegistryInstance
): Lost[] => [
  new Lost(
    'civ2-player:city/lost/defeat-when-last-city',
    // Barbarians are never defeated (civ-clone/web-renderer#169).
    new Criterion(
      (city: City, player: Player): boolean => !isBarbarian(player)
    ),
    new Criterion((city: City, player: Player): boolean =>
      isDefeated(player, cityRegistry, unitRegistry, clientRegistry, city)
    ),
    // `defeat` passes over a player already out: the city rules disband the units a lost city supported, and when it was
    //  the player's last, the first of those to go can be what defeats them (civ-clone/web-renderer#600).
    new Effect((city: City, player: Player, by: Player | null): void =>
      defeat(player, by, playerRegistry, ruleRegistry)
    )
  ),
];

export default getRules;
