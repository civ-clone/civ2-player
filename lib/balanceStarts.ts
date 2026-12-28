import { STARTING_NUMBER_OF_ADVANCES } from '@civ-clone/civ2-science/Rules/Research/cost';
import { StartSite, startBonuses, startScores } from './startBalance';
import {
  advanceAt,
  knownIndices,
  researchCandidates,
} from '@civ-clone/civ2-science/lib/advanceIndex';
import {
  advanceValue,
  pickResearch,
} from '@civ-clone/civ2-science/lib/pickResearch';
import {
  TraitRegistry,
  instance as traitRegistryInstance,
} from '@civ-clone/core-civilization/TraitRegistry';
import { MilitarismScale } from '@civ-clone/core-civilization/LeaderScale';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Player from '@civ-clone/core-player/Player';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import River from '@civ-clone/base-terrain-feature-river/River';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Settlers from '@civ-clone/base-unit-settlers/Settlers';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import fatCross from '@civ-clone/base-city-tiles-fat-cross/lib/fatCross';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { levelOf } from '@civ-clone/civ2-difficulty/level';
import { roundedPlayerPlace } from '@civ-clone/base-leader-personality/lib/playerPlace';
import spawnUnits from '@civ-clone/base-player/lib/spawnUnits';

const DEITY = 5;

export interface BalanceRegistries {
  clientRegistry: ClientRegistry;
  gameDifficultyRegistry: GameDifficultyRegistry;
  playerResearchRegistry: PlayerResearchRegistry;
  ruleRegistry: RuleRegistry;
  terrainFeatureRegistry: TerrainFeatureRegistry;
  traitRegistry?: TraitRegistry;
  randomNumberGenerator: () => number;
}

/** The leader's civilize attitude: 1 civilized, −1 militaristic, 0 otherwise. */
export const civilizeOf = (
  player: Player,
  traitRegistry: TraitRegistry = traitRegistryInstance
): number => 0 - roundedPlayerPlace(traitRegistry, player, MilitarismScale);

/** A start square that is on none of the world's land masses: the balancing can't score it. */
export class StartNotOnLandError extends Error {}

/** The start's site: its land mass and what a city there would work. */
export const siteOf = (
  tile: Tile,
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry
): StartSite => {
  const landMass = world
      .landMasses()
      .find((candidate) => candidate.hasTile(tile)),
    squares = fatCross(tile).entries();

  if (!landMass) {
    throw new StartNotOnLandError(
      `The start at ${tile.x()}, ${tile.y()} is on none of the world's land masses.`
    );
  }

  return {
    tile,
    landMass,
    landMassSquares: landMass.tiles().length,
    grassland: squares.filter((square) => square.terrain() instanceof Grassland)
      .length,
    rivers: squares.filter((square) =>
      terrainFeatureRegistry
        .getByTerrain(square.terrain())
        .some((feature) => feature instanceof River)
    ).length,
  };
};

/**
 * Evens up the starts in `starts` (each player and the square it was seated on, in seating order): an extra Settlers
 * on the start square, then each free advance picked as the game picks research before the first turn
 * (`civ_research_complete` → `civ_pick_research_advance`). Every civilization's `num_advances` is still the 1 it is
 * placed with: advances given before the first turn aren't counted.
 */
export const balanceStarts = (
  starts: [Player, Tile][],
  world: World,
  {
    clientRegistry,
    gameDifficultyRegistry,
    playerResearchRegistry,
    ruleRegistry,
    terrainFeatureRegistry,
    traitRegistry,
    randomNumberGenerator,
  }: BalanceRegistries
): void => {
  const sites = starts.map(([, tile]) =>
      siteOf(tile, world, terrainFeatureRegistry)
    ),
    level = levelOf(gameDifficultyRegistry),
    humans = starts.map(([player]) => isHuman(player, clientRegistry)),
    bonuses = startBonuses(
      startScores(sites, world.width()),
      humans,
      level === DEITY
    ),
    knownByAnyone = (index: number): boolean =>
      playerResearchRegistry
        .entries()
        .some((playerResearch) =>
          knownIndices(playerResearch.complete()).has(index)
        );

  starts.forEach(([player, tile], position): void => {
    const { settlers, advances } = bonuses[position];

    if (settlers) {
      spawnUnits(player, tile, [Settlers], ruleRegistry);
    }

    const playerResearch = playerResearchRegistry
      .entries()
      .find((research) => research.player() === player);

    if (!playerResearch) {
      return;
    }

    for (let i = 0; i < advances; i++) {
      const known = knownIndices(playerResearch.complete()),
        picked = pickResearch({
          candidates: researchCandidates((index) => known.has(index)),
          human: humans[position],
          numberOfAdvances: STARTING_NUMBER_OF_ADVANCES,
          level,
          value: advanceValue({
            civilize: civilizeOf(player, traitRegistry),
            known: (index) => known.has(index),
            knownByAnyone,
          }),
          randomNumberGenerator,
        });

      if (picked < 0) {
        return;
      }

      // One of its starting advances, not one it discovered (`civ_add_advance` on turn 0 sets no `first_discoverer`).
      playerResearch.addAdvance(advanceAt(picked), { starting: true });
    }
  });
};

export default balanceStarts;
