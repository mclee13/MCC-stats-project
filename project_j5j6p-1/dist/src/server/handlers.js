"use strict";
/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: <explanation> */
/** biome-ignore-all lint/style/noExcessiveLinesPerFile: <explanation> */
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterStats = filterStats;
exports.addPlayer = addPlayer;
exports.changeName = changeName;
exports.eventPage = eventPage;
exports.makeEvent = makeEvent;
exports.prepareEvent = prepareEvent;
exports.importScores = importScores;
exports.importDodgebolt = importDodgebolt;
const router_1 = require("./framework/router");
const parsers_1 = require("./parsers");
const persistence_1 = require("./persistence");
const service_1 = require("./service");
function dateChecker(dateString) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        return { ok: false, error: "Invalid date format" };
    }
    return { ok: true, value: date };
}
function filterStats(request, service) {
    const player = service.playerList.getPlayers().find((p) => p.name === request.params.name);
    if (!player) {
        return (0, router_1.fail)(404, `Player ${request.params.name} not found`);
    }
    let from = request.query.from;
    let to = request.query.to;
    if (from === undefined) {
        from = "1970-01-01";
    }
    if (to === undefined) {
        to = "9999-12-31";
    }
    const fromDateResult = dateChecker(from);
    const toDateResult = dateChecker(to);
    if (!fromDateResult.ok || !toDateResult.ok) {
        return (0, router_1.fail)(400, "Invalid date format");
    }
    if (fromDateResult.value > toDateResult.value) {
        return (0, router_1.fail)(400, "From date must be before to date");
    }
    const exclude = request.query.exclude ? request.query.exclude.split(",") : [];
    return (0, router_1.respond)(200, service.playerList.avgStats(request.params.name, service.eventList.filters(exclude, fromDateResult.value, toDateResult.value)));
}
async function addPlayer(request, service) {
    const ign = request.body;
    if (ign === undefined || typeof ign !== "string") {
        return (0, router_1.fail)(400, "Missing or invalid ign body parameter");
    }
    try {
        service.playerList.addPlayer(request.params.name, ign);
        const saved = await (0, persistence_1.savePlayers)((0, service_1.persistPlayers)(service), service.playerList);
        if (!saved.ok) {
            return (0, router_1.fail)(500, saved.error);
        }
        return (0, router_1.respond)(201, { message: `Player ${request.params.name} added` });
    }
    catch (error) {
        return (0, router_1.fail)(400, String(error));
    }
}
async function changeName(request, service) {
    const player = service.playerList.getPlayers().find((p) => p.name === request.params.name);
    if (!player) {
        return (0, router_1.fail)(404, `Player ${request.params.name} not found`);
    }
    const newName = request.body;
    if (newName === undefined || typeof newName !== "string") {
        return (0, router_1.fail)(400, "newName must be a string");
    }
    try {
        service.playerList.changeName(request.params.name, newName, service.eventList);
        const savedPlayers = await (0, persistence_1.savePlayers)((0, service_1.persistPlayers)(service), service.playerList);
        if (!savedPlayers.ok) {
            return (0, router_1.fail)(500, savedPlayers.error);
        }
        const savedEvents = await (0, persistence_1.saveEvents)((0, service_1.persistEvents)(service), service.eventList);
        if (!savedEvents.ok) {
            return (0, router_1.fail)(500, savedEvents.error);
        }
        return (0, router_1.respond)(200, { message: `Player ${request.params.name} updated to ${newName}` });
    }
    catch (error) {
        return (0, router_1.fail)(400, String(error));
    }
}
function eventPage(request, service) {
    const event = service.eventList.getEvents().find((e) => e.abbrev === request.params.abbrev);
    if (!event) {
        return (0, router_1.fail)(404, `Event ${request.params.abbrev} not found`);
    }
    return (0, router_1.respond)(200, service.eventList.getScores(request.params.abbrev));
}
function parseMake(value) {
    const fields = (0, parsers_1.fieldsOf)(value);
    if (fields === undefined) {
        return {
            ok: false,
            error: "body must be a JSON object with name, abbrev, date, games, teams, players, and dodgebolt",
        };
    }
    if (fields.name === undefined || typeof fields.name !== "string") {
        return { ok: false, error: "body must have a name field of type string" };
    }
    if (fields.abbrev === undefined || typeof fields.abbrev !== "string") {
        return { ok: false, error: "body must have an abbrev field of type string" };
    }
    if (fields.date === undefined || typeof fields.date !== "string") {
        return { ok: false, error: "body must have a date field of type string" };
    }
    const date = new Date(fields.date);
    if (Number.isNaN(date.getTime())) {
        return { ok: false, error: "date must be a valid date string" };
    }
    return { ok: true, value: { name: fields.name, abbrev: fields.abbrev, date: fields.date } };
}
async function makeEvent(request, service) {
    const parseResult = parseMake(request.body);
    if (!parseResult.ok) {
        return (0, router_1.fail)(400, parseResult.error);
    }
    try {
        service.eventList.makeEvent(parseResult.value.name, parseResult.value.abbrev, new Date(parseResult.value.date));
        const saved = await (0, persistence_1.saveEvents)((0, service_1.persistEvents)(service), service.eventList);
        if (!saved.ok) {
            return (0, router_1.fail)(500, saved.error);
        }
        return (0, router_1.respond)(201, parseResult.value);
    }
    catch (error) {
        return (0, router_1.fail)(400, String(error));
    }
}
function parsePrepare(value) {
    const fields = (0, parsers_1.fieldsOf)(value);
    const teamNames = [];
    const players = [];
    if (fields === undefined) {
        return {
            ok: false,
            error: "body must be a JSON object with name, abbrev, date, games, teams, players, and dodgebolt",
        };
    }
    if (fields.abbrev === undefined || typeof fields.abbrev !== "string") {
        return { ok: false, error: "body must have an abbrev field of type string" };
    }
    if (fields.teams === undefined || !Array.isArray(fields.teams)) {
        return { ok: false, error: "body must have a teams field of type array" };
    }
    for (const first of fields.teams) {
        if (first.name === undefined || typeof first.name !== "string") {
            return { ok: false, error: "body must have a teams.name field of type string" };
        }
        teamNames.push(first.name);
    }
    if (fields.players === undefined || !Array.isArray(fields.players)) {
        return { ok: false, error: "body must have a players field of type array" };
    }
    for (const player of fields.players) {
        if (typeof player !== "object" || player === null) {
            return { ok: false, error: "body must have a players field of type array of objects" };
        }
        if (player.team === undefined || typeof player.team !== "string") {
            return {
                ok: false,
                error: "body must have a players field of type array of objects with a team field of type string",
            };
        }
        if (player.ign === undefined || typeof player.ign !== "string") {
            return {
                ok: false,
                error: "body must have a players field of type array of objects with an ign field of type string",
            };
        }
        players.push({ team: player.team, ign: player.ign });
    }
    return { ok: true, value: { abbrev: fields.abbrev, teams: teamNames, players: players } };
}
async function prepareEvent(request, service) {
    const event = service.eventList.getEvents().find((p) => p.abbrev === request.params.abbrev);
    if (!event) {
        return (0, router_1.fail)(404, `Event ${request.params.abbrev} not found`);
    }
    const parseResult = parsePrepare(request.body);
    if (!parseResult.ok) {
        return (0, router_1.fail)(400, parseResult.error);
    }
    try {
        service.eventList.prepareEvent(parseResult.value.abbrev, parseResult.value.teams, parseResult.value.players, service.playerList.getPlayers());
        const saved = await (0, persistence_1.saveEvents)((0, service_1.persistEvents)(service), service.eventList);
        if (!saved.ok) {
            return (0, router_1.fail)(500, saved.error);
        }
        return (0, router_1.respond)(200, parseResult.value);
    }
    catch (error) {
        return (0, router_1.fail)(400, String(error));
    }
}
function parseScores(value, gamesList) {
    const fields = (0, parsers_1.fieldsOf)(value);
    const unmult = [];
    const mult = [];
    const playerScores = [];
    const dbTeams = [];
    const dbResult = [];
    if (fields === undefined) {
        return {
            ok: false,
            error: "body must be a JSON object with name, abbrev, date, games, teams, players, and dodgebolt",
        };
    }
    if (fields.abbrev === undefined || typeof fields.abbrev !== "string") {
        return { ok: false, error: "body must have an abbrev field of type string" };
    }
    if (fields.games === undefined || !Array.isArray(fields.games)) {
        return { ok: false, error: "body must have a games field of type array" };
    }
    for (const game of fields.games) {
        if (typeof game !== "string" || game === null || !gamesList.includes(game)) {
            return { ok: false, error: "body must have a games field of type array of games" };
        }
    }
    if (fields.teams === undefined || !Array.isArray(fields.teams)) {
        return { ok: false, error: "body must have a teams field of type array" };
    }
    for (const team of fields.teams) {
        if (typeof team !== "object" || team === null) {
            return { ok: false, error: "body must have a players field of type array of objects" };
        }
        if (team.unmult === undefined || !Array.isArray(team.unmult)) {
            return {
                ok: false,
                error: "body must have a team field of type array of objects with an unmult field of type array",
            };
        }
        for (const score of team.unmult) {
            if (typeof score !== "number") {
                return { ok: false, error: "body must have an unmult field of type array of numbers" };
            }
        }
        if (team.mult === undefined || !Array.isArray(team.mult)) {
            return {
                ok: false,
                error: "body must have a team field of type array of objects with a mult field of type array",
            };
        }
        for (const score of team.mult) {
            if (typeof score !== "number") {
                return { ok: false, error: "body must have a mult field of type array of numbers" };
            }
        }
        unmult.push(team.unmult);
        mult.push(team.mult);
    }
    if (fields.players === undefined || !Array.isArray(fields.players)) {
        return { ok: false, error: "body must have a players field of type array" };
    }
    for (const player of fields.players) {
        if (typeof player !== "object" || player === null) {
            return { ok: false, error: "body must have a players field of type array of objects" };
        }
        if (player.scores === undefined || !Array.isArray(player.scores)) {
            return {
                ok: false,
                error: "body must have a players field of type array of objects with a scores field of type array",
            };
        }
        for (const score of player.scores) {
            if (typeof score !== "number") {
                return { ok: false, error: "body must have a player.scores field of type array of arrays of numbers" };
            }
        }
        playerScores.push(player.scores);
    }
    if (fields.dodgebolt === undefined || !Array.isArray(fields.dodgebolt)) {
        return { ok: false, error: "body must have a dbTeams field of type array" };
    }
    for (const db of fields.dodgebolt) {
        if (typeof db !== "object" || db === null) {
            return { ok: false, error: "body must have a dodgebolt field of type array of objects" };
        }
        if (db.team === undefined || typeof db.team !== "string") {
            return {
                ok: false,
                error: "body must have a dodgebolt field of type array of objects with a teams field of type string",
            };
        }
        if (db.roundWins === undefined || typeof db.roundWins !== "number") {
            return {
                ok: false,
                error: "body must have a dodgebolt field of type array of objects with a roundWins field of type number",
            };
        }
        dbTeams.push(db.team);
        dbResult.push(db.roundWins);
    }
    return {
        ok: true,
        value: {
            abbrev: fields.abbrev,
            games: fields.games,
            unmult: unmult,
            mult: mult,
            playerScores: playerScores,
            dbTeams: dbTeams,
            dbResult: dbResult,
        },
    };
}
async function importScores(request, service) {
    const event = service.eventList.getEvents().find((p) => p.abbrev === request.params.abbrev);
    if (!event) {
        return (0, router_1.fail)(404, `Event ${request.params.abbrev} not found`);
    }
    const parseResult = parseScores(request.body, service.gameList);
    if (!parseResult.ok) {
        return (0, router_1.fail)(400, parseResult.error);
    }
    try {
        service.eventList.importScores(parseResult.value.abbrev, parseResult.value.games, parseResult.value.unmult, parseResult.value.mult, parseResult.value.playerScores, parseResult.value.dbTeams, parseResult.value.dbResult);
        const saved = await (0, persistence_1.saveEvents)((0, service_1.persistEvents)(service), service.eventList);
        if (!saved.ok) {
            return (0, router_1.fail)(500, saved.error);
        }
        return (0, router_1.respond)(200, parseResult.value);
    }
    catch (error) {
        return (0, router_1.fail)(400, String(error));
    }
}
function parseDodgebolt(value) {
    const fields = (0, parsers_1.fieldsOf)(value);
    const dbStats = [];
    if (fields === undefined) {
        return {
            ok: false,
            error: "body must be a JSON object with name, abbrev, date, games, teams, players, and dodgebolt",
        };
    }
    if (fields.abbrev === undefined || typeof fields.abbrev !== "string") {
        return { ok: false, error: "body must have an abbrev field of type string" };
    }
    if (fields.dodgebolt === undefined || !Array.isArray(fields.dodgebolt)) {
        return { ok: false, error: "body must have a dbTeams field of type array" };
    }
    for (const db of fields.dodgebolt) {
        if (typeof db !== "object" || db === null) {
            return { ok: false, error: "body must have a dodgebolt field of type array of objects" };
        }
        if (db.players === undefined || !Array.isArray(db.players)) {
            return {
                ok: false,
                error: "body must have a dodgebolt field of type array of objects with a players field of type array",
            };
        }
        for (const player of db.players) {
            if (typeof player !== "object" || player === null) {
                return { ok: false, error: "body must have a dodgebolt.players field of type array of objects" };
            }
            if (player.hits === undefined || typeof player.hits !== "number") {
                return {
                    ok: false,
                    error: "body must have a dodgebolt field of type array of objects with a players field of type array of objects with a hits field on number",
                };
            }
            if (player.misses === undefined || typeof player.misses !== "number") {
                return {
                    ok: false,
                    error: "body must have a dodgebolt field of type array of objects with a players field of type array of objects with a misses field on number",
                };
            }
            if (player.dodges === undefined || typeof player.dodges !== "number") {
                return {
                    ok: false,
                    error: "body must have a dodgebolt field of type array of objects with a players field of type array of objects with a dodges field on number",
                };
            }
            if (player.timesHit === undefined || typeof player.timesHit !== "number") {
                return {
                    ok: false,
                    error: "body must have a dodgebolt field of type array of objects with a players field of type array of objects with a timesHit field on number",
                };
            }
            dbStats.push([player.hits, player.misses, player.dodges, player.timesHit]);
        }
    }
    return { ok: true, value: { abbrev: fields.abbrev, stats: dbStats } };
}
async function importDodgebolt(request, service) {
    const event = service.eventList.getEvents().find((p) => p.abbrev === request.params.abbrev);
    if (!event) {
        return (0, router_1.fail)(404, `Event ${request.params.abbrev} not found`);
    }
    const parseResult = parseDodgebolt(request.body);
    if (!parseResult.ok) {
        return (0, router_1.fail)(400, parseResult.error);
    }
    try {
        service.eventList.importDodgebolt(parseResult.value.abbrev, parseResult.value.stats);
        const saved = await (0, persistence_1.saveEvents)((0, service_1.persistEvents)(service), service.eventList);
        if (!saved.ok) {
            return (0, router_1.fail)(500, saved.error);
        }
        return (0, router_1.respond)(200, parseResult.value);
    }
    catch (error) {
        return (0, router_1.fail)(400, String(error));
    }
}
//# sourceMappingURL=handlers.js.map