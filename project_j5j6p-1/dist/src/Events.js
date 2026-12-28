"use strict";
/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: <explanation> */
/** biome-ignore-all lint/style/noExcessiveLinesPerFile: <explanation> */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventList = void 0;
/** A list of events
 *
 * INVARIANTS:
 * - No two events may share a name or abbreviation
 * - The IGNs of all players in an event must match with a player in the list of Players
 *
 * Dodgebolt, subIn, and changeNameHelper were not mentioned in the user stories, but I intend to make use of them at some point. Whether or not that point is during CPSC 210, I do not know.
 */
class EventList {
    events;
    constructor() {
        this.events = [];
    }
    getEvents() {
        return structuredClone(this.events);
    }
    filters(abbrevs, from, to) {
        if (from !== undefined && to !== undefined) {
            if (from > to) {
                throw new Error("from may not be later than to");
            }
            return structuredClone(this.events.filter((event) => event.date >= from && event.date <= to && !abbrevs.includes(event.abbrev)));
        }
        if (from !== undefined) {
            return structuredClone(this.events.filter((event) => event.date >= from && !abbrevs.includes(event.abbrev)));
        }
        if (to !== undefined) {
            return structuredClone(this.events.filter((event) => event.date >= to && !abbrevs.includes(event.abbrev)));
        }
        return structuredClone(this.events.filter((event) => !abbrevs.includes(event.abbrev)));
    }
    makeEvent(name, abbrev, date) {
        const duplicates = this.events.find((event) => event.name === name || event.abbrev === abbrev);
        if (duplicates !== undefined) {
            throw new Error("Events may not share a name or abbreviation");
        }
        this.events.push({
            name: name,
            abbrev: abbrev,
            date: date,
            games: [],
            teams: [],
            players: [],
            dodgebolt: [],
        });
        return "added " + name + " (abbrev: " + abbrev + ") to list of events";
    }
    prepareEvent(abbrev, teams, players, playerList) {
        const target = this.events.find((event) => event.abbrev === abbrev);
        if (target === undefined) {
            throw new Error("event abbreviation not found");
        }
        const namedPlayers = [];
        const namedTeams = [];
        for (const first of players) {
            for (const second of players) {
                if (first.ign === second.ign && players.indexOf(first) !== players.indexOf(second)) {
                    throw new Error("two players may not have the same ign");
                }
            }
            const poi = playerList.find((player) => player.igns.find((ign) => ign === first.ign));
            if (poi === undefined) {
                throw new Error("one or more IGNs not in player database");
            }
            namedPlayers.push({ name: poi.name, ign: first.ign, team: first.team, scores: [] });
        }
        for (const first of teams) {
            namedTeams.push({ name: first, unmult: [], mult: [] });
        }
        target.players = namedPlayers;
        target.teams = namedTeams;
        return `added ${target.teams.length} teams and ${namedPlayers.length} players to the event`;
    }
    subIn(abbrev, sub, playerList, dropped) {
        const target = this.events.find((event) => event.abbrev === abbrev);
        if (target === undefined) {
            throw new Error("event abbreviation not found");
        }
        for (const first of target.players) {
            if (first.ign === sub.ign) {
                throw new Error("two players may not have the same ign");
            }
            const poi = playerList.find((player) => player.igns.find((ign) => ign === first.ign));
            if (poi === undefined) {
                throw new Error("one or more IGNs not in player database");
            }
            target.players.push({ name: poi.name, ign: sub.ign, team: sub.team, scores: [] });
        }
        if (dropped !== undefined) {
            target.players = target.players.filter((player) => player.ign !== dropped);
            return `subbed in ${sub.ign} for ${dropped} on ${sub.team}`;
        }
        return `subbed in ${sub.ign} on ${sub.team}`;
    }
    importScores(abbrev, games, unmult, mult, playerScores, dbTeams, dbResult) {
        const target = this.events.find((event) => event.abbrev === abbrev);
        if (target === undefined) {
            throw new Error("event abbreviation not found");
        }
        if (unmult.length !== target.teams.length ||
            mult.length !== target.teams.length ||
            playerScores.length !== target.players.length) {
            throw new Error("scores do not match number of teams/players");
        }
        if (dbTeams.length !== dbResult.length) {
            throw new Error("DB teams and results are not equal in length");
        }
        target.games = games;
        let i = 0;
        for (const first of target.teams) {
            first.unmult.push(...unmult[i]);
            first.mult.push(...mult[i]);
            i = i + 1;
        }
        i = 0;
        for (const first of target.players) {
            first.scores.push(...playerScores[i]);
            i = i + 1;
        }
        let j = 0;
        for (const first of dbTeams) {
            const players = target.players.filter((player) => player.team === first);
            target.dodgebolt.push({ team: first, players: [], roundWins: dbResult[j] });
            for (const player of players) {
                target.dodgebolt[j].players.push({
                    name: player.name,
                    ign: player.ign,
                    hits: 0,
                    misses: 0,
                    dodges: 0,
                    timesHit: 0,
                });
            }
            j = j + 1;
        }
        return "added scores and DB results to MCC " + abbrev;
    }
    importDodgebolt(abbrev, stats) {
        const target = this.events.find((event) => event.abbrev === abbrev);
        if (target === undefined) {
            throw new Error("event abbreviation not found");
        }
        let i = 0;
        for (const first of target.dodgebolt) {
            for (const player of first.players) {
                player.hits = stats[i][0];
                player.misses = stats[i][1];
                player.dodges = stats[i][2];
                player.timesHit = stats[i][3];
                i = i + 1;
            }
        }
        return "added DB stats to MCC " + abbrev;
    }
    getScores(abbrev) {
        const target = this.events.find((event) => event.abbrev === abbrev);
        if (target === undefined) {
            throw new Error("event abbreviation not found");
        }
        const unmultipliedTeams = [];
        const multipliedTeams = [];
        const gamesTeams = [];
        const unmultipliedIndiv = [];
        const carryPct = [];
        const gamesIndiv = [];
        for (const game of target.games) {
            gamesTeams.push({ game: game, scores: [] });
            gamesIndiv.push({ game: game, scores: [] });
        }
        for (const first of target.teams) {
            let j = 0;
            for (const game of target.games) {
                gamesTeams
                    .find((object) => object.game === game)
                    ?.scores.push({ name: first.name, score: first.unmult[j] });
                j = j + 1;
            }
            unmultipliedTeams.push({
                name: first.name,
                score: first.unmult.reduce((sum, score) => sum + score, 0),
            });
            multipliedTeams.push({
                name: first.name,
                score: first.mult.reduce((sum, score) => sum + score, 0),
            });
        }
        for (const first of target.players) {
            let j = 0;
            for (const game of target.games) {
                gamesIndiv
                    .find((object) => object.game === game)
                    ?.scores.push({ name: first.name, score: first.scores[j] });
                j = j + 1;
            }
            const total = first.scores.reduce((sum, score) => sum + score, 0);
            unmultipliedIndiv.push({ name: first.name, score: total });
            const teamTotal = target.teams
                .filter((team) => team.name === first.team)[0]
                .unmult.reduce((sum, score) => sum + score, 0);
            carryPct.push({ name: first.name, carry: (100 * total) / teamTotal });
        }
        const sortedUnmultTeams = unmultipliedTeams.sort((a, b) => b.score - a.score);
        const sortedMult = multipliedTeams.sort((a, b) => b.score - a.score);
        const sortedGamesTeam = [];
        const sortedUnmultIndiv = unmultipliedIndiv.sort((a, b) => b.score - a.score);
        const sortedcarryPct = carryPct.sort((a, b) => b.carry - a.carry);
        const sortedGamesIndiv = [];
        let k = 0;
        for (const game of target.games) {
            const gameTeams = gamesTeams.find((object) => object.game === game);
            const gameIndiv = gamesIndiv.find((object) => object.game === game);
            sortedGamesTeam.push({
                game: game,
                scores: gameTeams?.scores.toSorted((a, b) => b.score - a.score),
            });
            sortedGamesIndiv.push({
                game: game,
                scores: gameIndiv?.scores.toSorted((a, b) => b.score - a.score),
            });
            k = k + 1;
        }
        return {
            unmultipliedTeam: sortedUnmultTeams,
            multipliedTeam: sortedMult,
            unmultipliedIndiv: sortedUnmultIndiv,
            carryPct: sortedcarryPct.map((item) => ({
                name: item.name,
                carry: item.carry.toFixed(2) + "%",
            })),
            gamesTeam: sortedGamesTeam,
            gamesIndiv: sortedGamesIndiv,
        };
    }
    changeNameHelper(prev, curr) {
        for (const first of this.events) {
            const target = first.players.find((player) => player.name === prev);
            if (target !== undefined) {
                target.name = curr;
                for (const dbolt of first.dodgebolt) {
                    for (const player of dbolt.players) {
                        if (player.name === prev) {
                            player.name === curr;
                        }
                    }
                }
            }
        }
    }
}
exports.EventList = EventList;
//# sourceMappingURL=Events.js.map