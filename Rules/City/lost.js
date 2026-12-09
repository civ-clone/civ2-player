"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const defeat_1 = require("@civ-clone/base-player/lib/defeat");
const isDefeatedWithFounders_1 = require("@civ-clone/base-player/lib/isDefeatedWithFounders");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
// A player that loses a city, taken or destroyed, and with it the last that kept them in the game, is defeated, by
//  whoever took or destroyed it (civ-clone/web-renderer#627). Once for each loss, as the player who held the city: a
//  size 1 city razed in its capture is the old owner's loss alone, never the capturer's.
const getRules = (cityRegistry = CityRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, playerRegistry = PlayerRegistry_1.instance) => [
    new Lost_1.default('civ2-player:city/lost/defeat-when-last-city', 
    // Barbarians are never defeated (civ-clone/web-renderer#169).
    new Criterion_1.default((city, player) => !(0, isBarbarian_1.default)(player)), new Criterion_1.default((city, player) => (0, isDefeatedWithFounders_1.default)(player, cityRegistry, unitRegistry, clientRegistry, city)), 
    // `defeat` passes over a player already out: the city rules disband the units a lost city supported, and when it was
    //  the player's last, the first of those to go can be what defeats them (civ-clone/web-renderer#600).
    new Effect_1.default((city, player, by) => (0, defeat_1.defeat)(player, by, playerRegistry, ruleRegistry))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map