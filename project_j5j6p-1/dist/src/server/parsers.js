"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fieldsOf = fieldsOf;
exports.parseEvent = parseEvent;
exports.parsePlayer = parsePlayer;
const Playersandgames_1 = require("../Playersandgames");
function fieldsOf(body) {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return undefined;
    }
    return Object.fromEntries(Object.entries(body));
}
function parseEvent(value, eventList, playerList) {
    const fields = fieldsOf(value);
    if (fields === undefined) {
        return {
            ok: false,
            error: "body must be a JSON object with name, abbrev, date, games, teams, players, and dodgebolt",
        };
    } //console.log("parsed fields");
    if (fields.name === undefined || typeof fields.name !== "string") {
        return { ok: false, error: "body must have a name field of type string" };
    } //console.log("parsed name");
    if (fields.abbrev === undefined || typeof fields.abbrev !== "string") {
        return { ok: false, error: "body must have an abbrev field of type string" };
    } //console.log("parsed abbrev");
    if (fields.date === undefined || typeof fields.date !== "string") {
        return { ok: false, error: "body must have a date field of type string" };
    } //console.log("parsed date");
    const date = new Date(fields.date);
    if (Number.isNaN(date.getTime())) {
        return { ok: false, error: "date must be a valid date string" };
    } //console.log("parsed date string");
    if (fields.games === undefined ||
        !Array.isArray(fields.games) ||
        !fields.games.every((game) => typeof game === "string" && Playersandgames_1.allGames.includes(game))) {
        return { ok: false, error: "body must have a games field of type array of valid game strings" };
    }
    if (fields.teams === undefined ||
        !Array.isArray(fields.teams) ||
        !fields.teams.every((team) => typeof team === "object" &&
            team !== null &&
            "name" in team &&
            typeof team.name === "string" &&
            "unmult" in team &&
            Array.isArray(team.unmult) &&
            team.unmult.every((score) => typeof score === "number") &&
            "mult" in team &&
            Array.isArray(team.mult) &&
            team.mult.every((score) => typeof score === "number"))) {
        return { ok: false, error: "body must have a teams field of type array of valid team objects" };
    }
    if (fields.players === undefined ||
        !Array.isArray(fields.players) ||
        !fields.players.every((player) => typeof player === "object" &&
            player !== null &&
            "name" in player &&
            typeof player.name === "string" &&
            "ign" in player &&
            typeof player.ign === "string" &&
            "team" in player &&
            typeof player.team === "string" &&
            "scores" in player &&
            Array.isArray(player.scores) &&
            player.scores.every((score) => typeof score === "number"))) {
        return { ok: false, error: "body must have a players field of type array of valid player objects" };
    }
    eventList.makeEvent(fields.name, fields.abbrev, date);
    //console.log("made event");
    eventList.prepareEvent(fields.abbrev, fields.teams.map((team) => team.name), fields.players.map((player) => ({ team: player.team, ign: player.ign })), playerList.getPlayers());
    //console.log("prepared event");
    eventList.importScores(fields.abbrev, fields.games, fields.teams.map((team) => team.unmult), fields.teams.map((team) => team.mult), fields.players.map((player) => player.scores), fields.teams.map((team) => team.name), fields.teams.map((team) => team.result));
    //console.log("imported scores");
    if (fields.dodgebolt === undefined ||
        !Array.isArray(fields.dodgebolt) ||
        !fields.dodgebolt.every((db) => typeof db === "object" &&
            db !== null &&
            "team" in db &&
            typeof db.team === "string" &&
            "players" in db &&
            Array.isArray(db.players) &&
            db.players.every((player) => typeof player === "object" &&
                player !== null &&
                "name" in player &&
                typeof player.name === "string" &&
                "ign" in player &&
                typeof player.ign === "string" &&
                "hits" in player &&
                typeof player.hits === "number" &&
                "misses" in player &&
                typeof player.misses === "number" &&
                "dodges" in player &&
                typeof player.dodges === "number" &&
                "timesHit" in player &&
                typeof player.timesHit === "number") &&
            "roundWins" in db &&
            typeof db.roundWins === "number")) {
        return { ok: true, value: undefined };
    }
    eventList.importDodgebolt(fields.abbrev, fields.dodgebolt.flatMap((db) => db.players.map((player) => [
        player.hits,
        player.misses,
        player.dodges,
        player.timesHit,
    ])));
    //console.log("imported dodgebolt");
    return { ok: true, value: undefined };
}
function parsePlayer(value, playerList) {
    const fields = fieldsOf(value);
    if (fields === undefined) {
        return { ok: false, error: "body must be a JSON object with name and igns" };
    }
    if (fields.name === undefined || typeof fields.name !== "string") {
        return { ok: false, error: "body must have a name field of type string" };
    }
    if (fields.igns === undefined ||
        !Array.isArray(fields.igns) ||
        !fields.igns.every((ign) => typeof ign === "string")) {
        return { ok: false, error: "body must have an igns field of type array of strings" };
    }
    playerList.addPlayer(fields.name, fields.igns[0]);
    for (const ign of fields.igns.slice(1)) {
        playerList.addIgn(fields.name, ign);
    }
    return { ok: true, value: undefined };
}
//# sourceMappingURL=parsers.js.map