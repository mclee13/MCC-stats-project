/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: <explanation> */
/** biome-ignore-all lint/style/noExcessiveLinesPerFile: <explanation> */

import { EventList } from "../Events";
import { Game, PlayerList } from "../Playersandgames";
import { Result } from "../result";
import { fail, type HttpRequest, type HttpResponse, respond } from "./framework/router";
import { fieldsOf } from "./parsers";
import { saveEvents, savePlayers } from "./persistence";
import { type AppService, persistEvents, persistPlayers } from "./service";

function dateChecker(dateString: string): Result<Date, string> {
	const date = new Date(dateString);
	if (isNaN(date.getTime())) {
		return { ok: false, error: "Invalid date format" };
	}
	return { ok: true, value: date };
}

export function filterStats(request: HttpRequest, service: AppService): HttpResponse {
	const player = service.playerList.getPlayers().find((p) => p.name === request.params.name);
	if (!player) {
		return fail(404, `Player ${request.params.name} not found`);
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
		return fail(400, "Invalid date format");
	}
	if (fromDateResult.value > toDateResult.value) {
		return fail(400, "From date must be before to date");
	}
	const exclude = request.query.exclude ? request.query.exclude.split(",") : [];
	return respond(
		200,
		service.playerList.avgStats(
			request.params.name,
			service.eventList.filters(exclude, fromDateResult.value, toDateResult.value),
		),
	);
}

export async function addPlayer(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const ign = request.body;
	if (ign === undefined || typeof ign !== "string") {
		return fail(400, "Missing or invalid ign body parameter");
	}
	try {
		service.playerList.addPlayer(request.params.name, ign);
		const saved = await savePlayers(persistPlayers(service), service.playerList);
		if (!saved.ok) {
			return fail(500, saved.error);
		}
		return respond(201, { message: `Player ${request.params.name} added` });
	} catch (error) {
		return fail(400, String(error));
	}
}

export async function changeName(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const player = service.playerList.getPlayers().find((p) => p.name === request.params.name);
	if (!player) {
		return fail(404, `Player ${request.params.name} not found`);
	}
	const newName = request.body;
	if (newName === undefined || typeof newName !== "string") {
		return fail(400, "newName must be a string");
	}
	try {
		service.playerList.changeName(request.params.name, newName, service.eventList);
		const savedPlayers = await savePlayers(persistPlayers(service), service.playerList);
		if (!savedPlayers.ok) {
			return fail(500, savedPlayers.error);
		}
		const savedEvents = await saveEvents(persistEvents(service), service.eventList);
		if (!savedEvents.ok) {
			return fail(500, savedEvents.error);
		}
		return respond(200, { message: `Player ${request.params.name} updated to ${newName}` });
	} catch (error) {
		return fail(400, String(error));
	}
}

export function eventPage(request: HttpRequest, service: AppService): HttpResponse {
	const event = service.eventList.getEvents().find((e) => e.abbrev === request.params.abbrev);
	if (!event) {
		return fail(404, `Event ${request.params.abbrev} not found`);
	}
	return respond(200, service.eventList.getScores(request.params.abbrev));
}

function parseMake(value: unknown): Result<{ name: string; abbrev: string; date: string }, string> {
	const fields = fieldsOf(value);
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

export async function makeEvent(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const parseResult = parseMake(request.body);
	if (!parseResult.ok) {
		return fail(400, parseResult.error);
	}
	try {
		service.eventList.makeEvent(parseResult.value.name, parseResult.value.abbrev, new Date(parseResult.value.date));
		const saved = await saveEvents(persistEvents(service), service.eventList);
		if (!saved.ok) {
			return fail(500, saved.error);
		}
		return respond(201, parseResult.value);
	} catch (error) {
		return fail(400, String(error));
	}
}

function parsePrepare(
	value: unknown,
): Result<{ abbrev: string; teams: string[]; players: { team: string; ign: string }[] }, string> {
	const fields = fieldsOf(value);
	const teamNames: string[] = [];
	const players: { team: string; ign: string }[] = [];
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

export async function prepareEvent(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const event = service.eventList.getEvents().find((p) => p.abbrev === request.params.abbrev);
	if (!event) {
		return fail(404, `Event ${request.params.abbrev} not found`);
	}
	const parseResult = parsePrepare(request.body);
	if (!parseResult.ok) {
		return fail(400, parseResult.error);
	}
	try {
		service.eventList.prepareEvent(
			parseResult.value.abbrev,
			parseResult.value.teams,
			parseResult.value.players,
			service.playerList.getPlayers(),
		);
		const saved = await saveEvents(persistEvents(service), service.eventList);
		if (!saved.ok) {
			return fail(500, saved.error);
		}
		return respond(200, parseResult.value);
	} catch (error) {
		return fail(400, String(error));
	}
}

function parseScores(
	value: unknown,
	gamesList: Game[],
): Result<
	{
		abbrev: string;
		games: Game[];
		unmult: number[][];
		mult: number[][];
		playerScores: number[][];
		dbTeams: string[];
		dbResult: number[];
	},
	string
> {
	const fields = fieldsOf(value);
	const unmult: number[][] = [];
	const mult: number[][] = [];
	const playerScores: number[][] = [];
	const dbTeams: string[] = [];
	const dbResult: number[] = [];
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
		if (typeof game !== "string" || game === null || !gamesList.includes(game as Game)) {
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

export async function importScores(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const event = service.eventList.getEvents().find((p) => p.abbrev === request.params.abbrev);
	if (!event) {
		return fail(404, `Event ${request.params.abbrev} not found`);
	}
	const parseResult = parseScores(request.body, service.gameList);
	if (!parseResult.ok) {
		return fail(400, parseResult.error);
	}
	try {
		service.eventList.importScores(
			parseResult.value.abbrev,
			parseResult.value.games,
			parseResult.value.unmult,
			parseResult.value.mult,
			parseResult.value.playerScores,
			parseResult.value.dbTeams,
			parseResult.value.dbResult,
		);
		const saved = await saveEvents(persistEvents(service), service.eventList);
		if (!saved.ok) {
			return fail(500, saved.error);
		}
		return respond(200, parseResult.value);
	} catch (error) {
		return fail(400, String(error));
	}
}

function parseDodgebolt(value: unknown): Result<{ abbrev: string; stats: number[][] }, string> {
	const fields = fieldsOf(value);
	const dbStats: number[][] = [];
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
					error:
						"body must have a dodgebolt field of type array of objects with a players field of type array of objects with a hits field on number",
				};
			}
			if (player.misses === undefined || typeof player.misses !== "number") {
				return {
					ok: false,
					error:
						"body must have a dodgebolt field of type array of objects with a players field of type array of objects with a misses field on number",
				};
			}
			if (player.dodges === undefined || typeof player.dodges !== "number") {
				return {
					ok: false,
					error:
						"body must have a dodgebolt field of type array of objects with a players field of type array of objects with a dodges field on number",
				};
			}
			if (player.timesHit === undefined || typeof player.timesHit !== "number") {
				return {
					ok: false,
					error:
						"body must have a dodgebolt field of type array of objects with a players field of type array of objects with a timesHit field on number",
				};
			}
			dbStats.push([player.hits, player.misses, player.dodges, player.timesHit]);
		}
	}
	return { ok: true, value: { abbrev: fields.abbrev, stats: dbStats } };
}

export async function importDodgebolt(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const event = service.eventList.getEvents().find((p) => p.abbrev === request.params.abbrev);
	if (!event) {
		return fail(404, `Event ${request.params.abbrev} not found`);
	}
	const parseResult = parseDodgebolt(request.body);
	if (!parseResult.ok) {
		return fail(400, parseResult.error);
	}
	try {
		service.eventList.importDodgebolt(parseResult.value.abbrev, parseResult.value.stats);
		const saved = await saveEvents(persistEvents(service), service.eventList);
		if (!saved.ok) {
			return fail(500, saved.error);
		}
		return respond(200, parseResult.value);
	} catch (error) {
		return fail(400, String(error));
	}
}
