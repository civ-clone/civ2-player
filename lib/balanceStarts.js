"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.balanceStarts = exports.siteOf = exports.StartNotOnLandError = exports.civilizeOf = void 0;
const cost_1 = require("@civ-clone/civ2-science/Rules/Research/cost");
const startBalance_1 = require("./startBalance");
const advanceIndex_1 = require("@civ-clone/civ2-science/lib/advanceIndex");
const pickResearch_1 = require("@civ-clone/civ2-science/lib/pickResearch");
const TraitRegistry_1 = require("@civ-clone/core-civilization/TraitRegistry");
const LeaderScale_1 = require("@civ-clone/core-civilization/LeaderScale");
const Grassland_1 = require("@civ-clone/base-terrain-grassland/Grassland");
const River_1 = require("@civ-clone/base-terrain-feature-river/River");
const Settlers_1 = require("@civ-clone/base-unit-settlers/Settlers");
const fatCross_1 = require("@civ-clone/base-city-tiles-fat-cross/lib/fatCross");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("@civ-clone/civ2-difficulty/level");
const playerPlace_1 = require("@civ-clone/base-leader-personality/lib/playerPlace");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
const DEITY = 5;
/** The leader's civilize attitude: 1 civilized, −1 militaristic, 0 otherwise. */
const civilizeOf = (player, traitRegistry = TraitRegistry_1.instance) => 0 - (0, playerPlace_1.roundedPlayerPlace)(traitRegistry, player, LeaderScale_1.MilitarismScale);
exports.civilizeOf = civilizeOf;
/** A start square that is on none of the world's land masses: the balancing can't score it. */
class StartNotOnLandError extends Error {
}
exports.StartNotOnLandError = StartNotOnLandError;
/** The start's site: its land mass and what a city there would work. */
const siteOf = (tile, world, terrainFeatureRegistry) => {
    const landMass = world
        .landMasses()
        .find((candidate) => candidate.hasTile(tile)), squares = (0, fatCross_1.default)(tile).entries();
    if (!landMass) {
        throw new StartNotOnLandError(`The start at ${tile.x()}, ${tile.y()} is on none of the world's land masses.`);
    }
    return {
        tile,
        landMass,
        landMassSquares: landMass.tiles().length,
        grassland: squares.filter((square) => square.terrain() instanceof Grassland_1.default)
            .length,
        rivers: squares.filter((square) => terrainFeatureRegistry
            .getByTerrain(square.terrain())
            .some((feature) => feature instanceof River_1.default)).length,
    };
};
exports.siteOf = siteOf;
/**
 * Evens up the starts in `starts` (each player and the square it was seated on, in seating order): an extra Settlers
 * on the start square, then each free advance picked as the game picks research before the first turn
 * (`civ_research_complete` → `civ_pick_research_advance`). Every civilization's `num_advances` is still the 1 it is
 * placed with: advances given before the first turn aren't counted.
 */
const balanceStarts = (starts, world, { clientRegistry, gameDifficultyRegistry, playerResearchRegistry, ruleRegistry, terrainFeatureRegistry, traitRegistry, randomNumberGenerator, }) => {
    const sites = starts.map(([, tile]) => (0, exports.siteOf)(tile, world, terrainFeatureRegistry)), level = (0, level_1.levelOf)(gameDifficultyRegistry), humans = starts.map(([player]) => (0, isHuman_1.default)(player, clientRegistry)), bonuses = (0, startBalance_1.startBonuses)((0, startBalance_1.startScores)(sites, world.width()), humans, level === DEITY), knownByAnyone = (index) => playerResearchRegistry
        .entries()
        .some((playerResearch) => (0, advanceIndex_1.knownIndices)(playerResearch.complete()).has(index));
    starts.forEach(([player, tile], position) => {
        const { settlers, advances } = bonuses[position];
        if (settlers) {
            (0, spawnUnits_1.default)(player, tile, [Settlers_1.default], ruleRegistry);
        }
        const playerResearch = playerResearchRegistry
            .entries()
            .find((research) => research.player() === player);
        if (!playerResearch) {
            return;
        }
        for (let i = 0; i < advances; i++) {
            const known = (0, advanceIndex_1.knownIndices)(playerResearch.complete()), picked = (0, pickResearch_1.pickResearch)({
                candidates: (0, advanceIndex_1.researchCandidates)((index) => known.has(index)),
                human: humans[position],
                numberOfAdvances: cost_1.STARTING_NUMBER_OF_ADVANCES,
                level,
                value: (0, pickResearch_1.advanceValue)({
                    civilize: (0, exports.civilizeOf)(player, traitRegistry),
                    known: (index) => known.has(index),
                    knownByAnyone,
                }),
                randomNumberGenerator,
            });
            if (picked < 0) {
                return;
            }
            // One of its starting advances, not one it discovered (`civ_add_advance` on turn 0 sets no `first_discoverer`).
            playerResearch.addAdvance((0, advanceIndex_1.advanceAt)(picked), { starting: true });
        }
    });
};
exports.balanceStarts = balanceStarts;
exports.default = exports.balanceStarts;
//# sourceMappingURL=balanceStarts.js.map