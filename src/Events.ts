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
			players: [],
			scores: {
				teams: {
					games: [],
					totals: [],
					metric: { name: "Multiplied", scores: [] },
				},
				indiv: {
					games: [],
					totals: [],
				},
			},
			dodgebolt: [],
			tags: [],
		});
		return "added " + name + " (abbrev: " + abbrev + ") to list of events";
	}

	public prepareEvent(
		abbrev: string,
		players: { team: string; ign: string }[],
		playerList: Player[],
	): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
		if (target === undefined) {
			throw new Error("event abbreviation not found");
		}
		const namedPlayers = [];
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
			namedPlayers.push({ name: poi.name, ign: first.ign, team: first.team });
		}
		target.players = namedPlayers;
		return `added ${namedPlayers.length} players to the event`;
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
			target.players.push({ name: poi.name, ign: sub.ign, team: sub.team });
		}
		if (dropped !== undefined) {
			target.players = target.players.filter(
				(player: { name: string; ign: string; team: string }) => player.ign !== dropped,
			);
			return `subbed in ${sub.ign} for ${dropped} on ${sub.team}`;
		}
		return `subbed in ${sub.ign} on ${sub.team}`;
	}

	public importScores(
		abbrev: string,
		games: {game: string, teamScores: {team: string, score: number}[], indivScores: {player: string, score: number}[]}[],
		totals: {teamTotals: {team: string, score: number}[], indivTotals: {player: string, score: number}[]},
		metric: {name: string, scores: {team: string, progression: number[]}[]},
		dbTeams: string[],
		dbResult: number[],
	): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
		if (target === undefined) {
			throw new Error("event abbreviation not found");
		}
		if (dbTeams.length !== dbResult.length) {
			throw new Error("DB teams and results are not equal in length");
		}
		for (const first of games) {
			const teamScores = first.teamScores.map((score) => ({ team: score.team, score: score.score }));
			const indivScores = first.indivScores.map((score) => ({ player: score.player, score: score.score }));
			target.scores.teams.games.push({
				game: first.game,
				scores: teamScores.sort((a, b) => b.score - a.score),
			});
			target.scores.indiv.games.push({
				game: first.game,
				scores: indivScores.sort((a, b) => b.score - a.score),
			});
		}
		target.scores.teams.totals = totals.teamTotals.sort((a, b) => b.score - a.score);
		target.scores.indiv.totals = totals.indivTotals.sort((a, b) => b.score - a.score);
		target.scores.teams.metric.name = metric.name;
		target.scores.teams.metric.scores = metric.scores;
		let j = 0;
		for (const first of dbTeams) {
			const players = target.players.filter(
				(player: { name: string; ign: string; team: string }) => player.team === first,
			);
			target.dodgebolt.push({ team: first, players: [], roundWins: dbResult[j] });
			for (const player of players) {
				target.dodgebolt[j].players.push({
					name: player.name,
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

	public importDodgebolt(abbrev: string, stats: {player: string, hits: number, misses: number, dodges: number, timesHit: number}[]): string {
		const target = this.events.find((event: Event) => event.abbrev === abbrev);
		if (target === undefined) {
			throw new Error("event abbreviation not found");
		}
		for (const first of target.dodgebolt) {
			for (const player of first.players) {
				const poi = stats.find((s) => s.player === player.name);
				if (poi !== undefined) {
					player.hits = poi.hits;
					player.misses = poi.misses;
					player.dodges = poi.dodges;
					player.timesHit = poi.timesHit;
				}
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
				(player: { name: string; ign: string; team: string }) => player.name === prev,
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
	players: {
		name: string;
		ign: string;
		team: string;
	}[];
	scores: {
		teams: {
			games: {
				game: string;
				scores: {
					team: string;
					score: number;
				}[];
			}[];
			totals: {
				team: string;
				score: number;
			}[];
			metric: {
				name: string;
				scores: {
					team: string;
					progression: number[];
				}[];
			}
		}
		indiv: {
			games: {
				game: string;
				scores: {
					player: string;
					score: number;
				}[];
			}[];
			totals: {
				player: string;
				score: number;
			}[];
		}
	}
	dodgebolt: {
		team: string;
		players: { name: string; hits: number; misses: number; dodges: number; timesHit: number }[];
		roundWins: number;
	}[];
	tags: string[];
};
