import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { Event, EventList } from "../src/Events";
import type { Result } from "../src/result.ts";
import { readJsonFile, writeJsonFile } from "./server/persistence";

// List of games. Not worthy of being made into a class.
export type Game =
	| "Ace Race"
	| "Battle Box"
	| "Bingo But Fast"
	| "Build Mart"
	| "Grid Runners"
	| "Hole in the Wall"
	| "Meltdown"
	| "Parkour Tag"
	| "Parkour Warrior"
	| "Railroad Rush"
	| "Rocket Spleef Rush"
	| "Sands of Time"
	| "Sky Battle"
	| "Survival Games"
	| "TGTTOS"
	| "Foot Race"
	| "Lockout Bingo"
	| "Rocket Spleef"
	| "Skyblockle";

export const allGames: Game[] = [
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

export type Player = { name: string; igns: string[] };

/**
 * A list of players and all in-game names they've used while playing in events.
 *
 * INVARIANTS:
 * - no two players may share a name or IGN
 *
 * addIgn and changeName were not mentioned in the user stories, but I intend to make use of them at some point. Whether or not that point is during CPSC 210, I do not know.
 */
export class PlayerList {
	private players: Player[];

	public constructor() {
		this.players = [];
	}

	public getPlayers(): { name: string; igns: string[] }[] {
		return structuredClone(this.players);
	}

	public avgStats(name: string, events: Event[]): { game: Game; average: number }[] {
		const playerOfInterest = this.players.find((item: Player) => item.name === name);
		const scores = [];
		const averages = [];

		if (playerOfInterest === undefined) {
			throw new Error("player not found");
		}

		for (const first of events) {
			const target = first.players.find(
				(item: { name: string; ign: string; team: string; scores: number[] }) => item.name === name,
			);

			if (target !== undefined) {
				let i = 0;

				for (const game of first.games) {
					scores.push({ game: game, score: target.scores[i] });
					i = i + 1;
				}
			}
		}

		for (const first of allGames) {
			const scoresOfInterest = scores.filter((item: { game: Game; score: number }) => item.game === first);

			if (scoresOfInterest.length > 0) {
				averages.push({
					game: first,
					average:
						scoresOfInterest.reduce((sum: number, item: { game: Game; score: number }) => sum + item.score, 0) /
						scoresOfInterest.length,
				});
			}
		}

		return averages;
	}

	public addPlayer(name: string, ign: string): string {
		if (this.players.find((player: Player) => player.name === name) !== undefined) {
			throw new Error("2 players may not have the same name");
		}
		if (this.players.find((player: Player) => player.igns.includes(ign)) !== undefined) {
			throw new Error("2 players may not have the same IGN");
		}
		this.players.push({ name: name, igns: [ign] });
		return `added ${name} (ign: ${ign}) to player list`;
	}

	public addIgn(name: string, ign: string): string {
		const target = this.players.find((player: Player) => player.name === name);
		if (target === undefined) {
			throw new Error("player not found");
		}
		target.igns.push(ign);
		return `added ${ign} to ${target}'s igns`;
	}

	public changeName(prev: string, curr: string, events: EventList): string {
		const target = this.players.find((player: Player) => player.name === prev);
		if (target === undefined) {
			throw new Error("player not found");
		}
		target.name = curr;
		events.changeNameHelper(prev, curr);
		return `changed {$prev}'s name to ${curr}`;
	}
	/*
	public async savePlayers(file: string): Promise<Result<void, string>> {
		return await writeJsonFile(file, JSON.stringify(this.players, null, 2));
	}

	public async loadPlayers(file: string): Promise<Result<number, string>> {
		const result = await readJsonFile(file);
		if (result.ok) {
			this.players = result.value as Player[];
			return { ok: true, value: this.players.length };
		} else {
			return { ok: false, error: result.error };
		}
	}*/
}
