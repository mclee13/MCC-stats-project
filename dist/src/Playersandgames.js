"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayerList = exports.allGames = void 0;
exports.allGames = [
    "Ace Race",
    "Battle Box",
    "Bingo But Fast",
    "Build Mart",
    "Grid Runners",
    "Hole in the Wall",
    "Meltdown",
    "Parkour Tag",
    "Parkour Warrior",
    "Railroad Rush",
    "Rocket Spleef Rush",
    "Sands of Time",
    "Sky Battle",
    "Survival Games",
    "TGTTOS",
    "Foot Race",
    "Lockout Bingo",
    "Rocket Spleef",
    "Skyblockle",
];
/**
 * A list of players and all in-game names they've used while playing in events.
 *
 * INVARIANTS:
 * - no two players may share a name or IGN
 *
 * addIgn and changeName were not mentioned in the user stories, but I intend to make use of them at some point. Whether or not that point is during CPSC 210, I do not know.
 */
class PlayerList {
    players;
    constructor() {
        this.players = [];
    }
    getPlayers() {
        return structuredClone(this.players);
    }
    avgStats(name, events) {
        const playerOfInterest = this.players.find((item) => item.name === name);
        const scores = [];
        const averages = [];
        if (playerOfInterest === undefined) {
            throw new Error("player not found");
        }
        for (const first of events) {
            const target = first.players.find((item) => item.name === name);
            if (target !== undefined) {
                let i = 0;
                for (const game of first.games) {
                    scores.push({ game: game, score: target.scores[i] });
                    i = i + 1;
                }
            }
        }
        for (const first of exports.allGames) {
            const scoresOfInterest = scores.filter((item) => item.game === first);
            if (scoresOfInterest.length > 0) {
                averages.push({
                    game: first,
                    average: scoresOfInterest.reduce((sum, item) => sum + item.score, 0) /
                        scoresOfInterest.length,
                });
            }
        }
        return averages;
    }
    addPlayer(name, ign) {
        if (this.players.find((player) => player.name === name) !== undefined) {
            throw new Error("2 players may not have the same name");
        }
        if (this.players.find((player) => player.igns.includes(ign)) !== undefined) {
            throw new Error("2 players may not have the same IGN");
        }
        this.players.push({ name: name, igns: [ign] });
        return `added ${name} (ign: ${ign}) to player list`;
    }
    addIgn(name, ign) {
        const target = this.players.find((player) => player.name === name);
        if (target === undefined) {
            throw new Error("player not found");
        }
        target.igns.push(ign);
        return `added ${ign} to ${target}'s igns`;
    }
    changeName(prev, curr, events) {
        const target = this.players.find((player) => player.name === prev);
        if (target === undefined) {
            throw new Error("player not found");
        }
        target.name = curr;
        events.changeNameHelper(prev, curr);
        return `changed {$prev}'s name to ${curr}`;
    }
}
exports.PlayerList = PlayerList;
//# sourceMappingURL=Playersandgames.js.map