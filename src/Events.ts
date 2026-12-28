/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: <explanation> */
/** biome-ignore-all lint/style/noExcessiveLinesPerFile: <explanation> */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { allGames, Game, Player, PlayerList } from "../src/Playersandgames";
import type { Result } from "../src/result.ts";
import { readJsonFile, writeJsonFile } from "./server/persistence";
/** A list of events
 *
 * INVARIANTS:
 * - No two events may share a name or abbreviation
 * - The IGNs of all players in an event must match with a player in the list of Players
 *
 * Dodgebolt, subIn, and changeNameHelper were not mentioned in the user stories, but I intend to make use of them at some point. Whether or not that point is during CPSC 210, I do not know.
 */
export class EventList {
	private events: Event[];

	public constructor() {
		this.events = [];
	}

	public getEvents(): Event[] {
		return structuredClone(this.events);
	}

	public filters(abbrevs: string[], from?: Date, to?: Date): Event[] {
		if (from !== undefined && to !== undefined) {
			if (from > to) {
				throw new Error("from may not be later than to");
			}
			return structuredClone(
				this.events.filter((event: Event) => event.date >= from && event.date <= to && !abbrevs.includes(event.abbrev)),
			);
		}
		if (from !== undefined) {
			return structuredClone(
				this.events.filter((event: Event) => event.date >= from && !abbrevs.includes(event.abbrev)),
			);
		}
		if (to !== undefined) {
			return structuredClone(this.events.filter((event: Event) => event.date >= to && !abbrevs.includes(event.abbrev)));
		}
		return structuredClone(this.events.filter((event: Event) => !abbrevs.includes(event.abbrev)));
	}

	public makeEvent(name: string, abbrev: string, date: Date): string {
		const duplicates = this.events.find((event: Event) => event.name === name || event.abbrev === abbrev);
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

	public prepareEvent(
		abbrev: string,
		teams: string[],
		players: { team: string; ign: string }[],
		playerList: Player[],
	): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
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
			const poi = playerList.find((player: Player) => player.igns.find((ign: string) => ign === first.ign));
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

	public subIn(abbrev: string, sub: { team: string; ign: string }, playerList: Player[], dropped?: string): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
		if (target === undefined) {
			throw new Error("event abbreviation not found");
		}
		for (const first of target.players) {
			if (first.ign === sub.ign) {
				throw new Error("two players may not have the same ign");
			}
			const poi = playerList.find((player: Player) => player.igns.find((ign: string) => ign === first.ign));
			if (poi === undefined) {
				throw new Error("one or more IGNs not in player database");
			}
			target.players.push({ name: poi.name, ign: sub.ign, team: sub.team, scores: [] });
		}
		if (dropped !== undefined) {
			target.players = target.players.filter(
				(player: { name: string; ign: string; team: string; scores: number[] }) => player.ign !== dropped,
			);
			return `subbed in ${sub.ign} for ${dropped} on ${sub.team}`;
		}
		return `subbed in ${sub.ign} on ${sub.team}`;
	}

	public importScores(
		abbrev: string,
		games: Game[],
		unmult: number[][],
		mult: number[][],
		playerScores: number[][],
		dbTeams: string[],
		dbResult: number[],
	): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
		if (target === undefined) {
			throw new Error("event abbreviation not found");
		}
		if (
			unmult.length !== target.teams.length ||
			mult.length !== target.teams.length ||
			playerScores.length !== target.players.length
		) {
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
			const players = target.players.filter(
				(player: { name: string; ign: string; team: string; scores: number[] }) => player.team === first,
			);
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

	public importDodgebolt(abbrev: string, stats: number[][]): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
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

	public getScores(abbrev: string): {
		unmultipliedTeam: { name: string; score: number }[];
		multipliedTeam: { name: string; score: number }[];
		unmultipliedIndiv: { name: string; score: number }[];
		carryPct: { name: string; carry: string }[];
		gamesTeam: { game: Game; scores: { name: string; score: number }[] | undefined }[];
		gamesIndiv: { game: Game; scores: { name: string; score: number }[] | undefined }[];
	} {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);

		if (target === undefined) {
			throw new Error("event abbreviation not found");
		}

		const unmultipliedTeams = [];
		const multipliedTeams = [];
		const gamesTeams: { game: Game; scores: { name: string; score: number }[] }[] = [];
		const unmultipliedIndiv = [];
		const carryPct = [];
		const gamesIndiv: { game: Game; scores: { name: string; score: number }[] }[] = [];

		for (const game of target.games) {
			gamesTeams.push({ game: game, scores: [] });
			gamesIndiv.push({ game: game, scores: [] });
		}

		for (const first of target.teams) {
			let j = 0;
			for (const game of target.games) {
				gamesTeams
					.find((object: { game: Game; scores: { name: string; score: number }[] }) => object.game === game)
					?.scores.push({ name: first.name, score: first.unmult[j] });
				j = j + 1;
			}

			unmultipliedTeams.push({
				name: first.name,
				score: first.unmult.reduce((sum: number, score: number) => sum + score, 0),
			});
			multipliedTeams.push({
				name: first.name,
				score: first.mult.reduce((sum: number, score: number) => sum + score, 0),
			});
		}

		for (const first of target.players) {
			let j = 0;
			for (const game of target.games) {
				gamesIndiv
					.find((object: { game: Game; scores: { name: string; score: number }[] }) => object.game === game)
					?.scores.push({ name: first.name, score: first.scores[j] });
				j = j + 1;
			}
			const total = first.scores.reduce((sum: number, score: number) => sum + score, 0);
			unmultipliedIndiv.push({ name: first.name, score: total });
			const teamTotal = target.teams
				.filter((team: { name: string; unmult: number[]; mult: number[] }) => team.name === first.team)[0]
				.unmult.reduce((sum: number, score: number) => sum + score, 0);
			carryPct.push({ name: first.name, carry: (100 * total) / teamTotal });
		}

		const sortedUnmultTeams = unmultipliedTeams.sort(
			(a: { name: string; score: number }, b: { name: string; score: number }) => b.score - a.score,
		);
		const sortedMult = multipliedTeams.sort(
			(a: { name: string; score: number }, b: { name: string; score: number }) => b.score - a.score,
		);
		const sortedGamesTeam = [];
		const sortedUnmultIndiv = unmultipliedIndiv.sort(
			(a: { name: string; score: number }, b: { name: string; score: number }) => b.score - a.score,
		);
		const sortedcarryPct = carryPct.sort(
			(a: { name: string; carry: number }, b: { name: string; carry: number }) => b.carry - a.carry,
		);
		const sortedGamesIndiv = [];

		let k = 0;
		for (const game of target.games) {
			const gameTeams = gamesTeams.find(
				(object: { game: Game; scores: { name: string; score: number }[] }) => object.game === game,
			);
			const gameIndiv = gamesIndiv.find(
				(object: { game: Game; scores: { name: string; score: number }[] }) => object.game === game,
			);
			sortedGamesTeam.push({
				game: game,
				scores: gameTeams?.scores.toSorted(
					(a: { name: string; score: number }, b: { name: string; score: number }) => b.score - a.score,
				),
			});
			sortedGamesIndiv.push({
				game: game,
				scores: gameIndiv?.scores.toSorted(
					(a: { name: string; score: number }, b: { name: string; score: number }) => b.score - a.score,
				),
			});
			k = k + 1;
		}

		return {
			unmultipliedTeam: sortedUnmultTeams,
			multipliedTeam: sortedMult,
			unmultipliedIndiv: sortedUnmultIndiv,
			carryPct: sortedcarryPct.map((item: { name: string; carry: number }) => ({
				name: item.name,
				carry: item.carry.toFixed(2) + "%",
			})),
			gamesTeam: sortedGamesTeam,
			gamesIndiv: sortedGamesIndiv,
		};
	}

	public changeNameHelper(prev: string, curr: string): void {
		for (const first of this.events) {
			const target = first.players.find(
				(player: { name: string; ign: string; team: string; scores: number[] }) => player.name === prev,
			);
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
	/*
	public async saveEvents(file: string): Promise<Result<void, string>> {
		return await writeJsonFile(file, JSON.stringify(this.events, null, 2));
	}

	public async loadEvents(file: string): Promise<Result<number, string>> {
		const result = await readJsonFile(file);
		if (result.ok) {
			this.events = result.value as Event[];
			return { ok: true, value: this.events.length };
		} else {
			return { ok: false, error: result.error };
		}
	}*/
}

/**
 * An event and its full stats.
 *
 * INVARIANTS:
 * - No two events may share a name or abbreviation
 * - The IGNs of all players in an event must match with a player in the list of Players
 *
 * Dodgebolt was not mentioned in the user stories, but I intend to make use of it at some point. Whether or not that point is during CPSC 210, I do not know.
 */
export type Event = {
	name: string;
	abbrev: string;
	date: Date;
	games: Game[];
	teams: {
		name: string;
		unmult: number[];
		mult: number[];
	}[];
	players: {
		name: string;
		ign: string;
		team: string;
		scores: number[];
	}[];
	dodgebolt: {
		team: string;
		players: { name: string; ign: string; hits: number; misses: number; dodges: number; timesHit: number }[];
		roundWins: number;
	}[];
};
