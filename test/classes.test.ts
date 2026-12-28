/** biome-ignore-all lint/suspicious/noExplicitAny: <explanation> */
import { beforeEach, describe, expect, test } from "vitest";
import { Event, EventList } from "../src/Events";
import {
	avgStatsByDate,
	avgStatsByHand,
	eventPage,
	importScores,
	makeEvent,
	makePlayers,
	prepareEvent,
} from "../src/main";
import { allGames, Game, Player, PlayerList } from "../src/Playersandgames";
import type { Option, Result } from "../src/result.ts";
import { parseEvent } from "../src/server/parsers";

let allPlayers: any = undefined;
let mcc1: any = undefined;
let mcc2: any = undefined;
let mcc3: any = undefined;
let allEvents: any = undefined;
let players: any = undefined;
let events: any = undefined;

beforeEach(() => {
	allPlayers = [
		{ name: "Smajor", igns: ["Smajor1995"] },
		{ name: "Shubble", igns: ["ShubbleYT"] },
		{ name: "Quig", igns: ["Quig"] },
		{ name: "HBomb94", igns: ["HBomb94"] },
		{ name: "PeteZahHutt", igns: ["PeteZahHutt"] },
		{ name: "Tubbo", igns: ["Tubbo_", "Tubbo_Clone_"] },
	];

	mcc1 = {
		name: "MCC1",
		abbrev: "1",
		date: new Date(2019, 10, 19),
		games: [
			"Hole in the Wall",
			"Parkour Warrior",
			"Rocket Spleef",
			"Ace Race",
			"Battle Box",
			"Bingo But Fast",
			"Build Mart",
			"Grid Runners",
		],
		teams: [
			{
				name: "Red Rabbits",
				unmult: [1000, 2000, 800, 1200, 1400, 1200, 1300, 1300],
				mult: [1000, 3000, 1200, 2400, 2800, 3000, 3250, 3900],
			},
			{
				name: "Orange Ocelots",
				unmult: [1000, 2000, 800, 1000, 1200, 3000, 1450, 2200],
				mult: [1000, 3000, 1200, 2000, 2400, 7500, 3625, 6600],
			},
		],
		players: [
			{
				name: "Smajor",
				ign: "Smajor1995",
				team: "Red Rabbits",
				scores: [400, 300, 500, 200, 300, 200, 200, 200],
			},
			{
				name: "Shubble",
				ign: "ShubbleYT",
				team: "Red Rabbits",
				scores: [111, 211, 411, 211, 111, 211, 311, 311],
			},
			{
				name: "Quig",
				ign: "Quig",
				team: "Orange Ocelots",
				scores: [500, 500, 500, 200, 400, 200, 300, 200],
			},
			{
				name: "HBomb94",
				ign: "HBomb94",
				team: "Orange Ocelots",
				scores: [411, 311, 211, 111, 311, 411, 211, 311],
			},
		],
		dodgebolt: [],
	};
	mcc2 = {
		name: "MCC2",
		abbrev: "2",
		date: new Date(2022, 2, 30),
		games: [
			"Ace Race",
			"Railroad Rush",
			"Sands of Time",
			"Build Mart",
			"Grid Runners",
			"Hole in the Wall",
			"Meltdown",
			"Parkour Tag",
		],
		teams: [
			{
				name: "Red Rabbits",
				unmult: [1500, 1200, 900, 500, 1100, 1000, 1600, 800],
				mult: [1500, 1800, 1350, 1000, 2200, 2500, 4000, 2400],
			},
			{
				name: "Orange Ocelots",
				unmult: [2100, 700, 900, 1000, 1000, 900, 1400, 1300],
				mult: [2100, 1050, 1350, 2000, 2000, 2250, 3500, 3900],
			},
		],
		players: [
			{
				name: "Tubbo",
				ign: "Tubbo_",
				team: "Red Rabbits",
				scores: [200, 500, 300, 200, 100, 400, 400, 300],
			},
			{
				name: "Shubble",
				ign: "ShubbleYT",
				team: "Red Rabbits",
				scores: [211, 311, 411, 111, 411, 511, 511, 211],
			},
			{
				name: "Smajor",
				ign: "Smajor1995",
				team: "Orange Ocelots",
				scores: [500, 200, 200, 400, 300, 300, 100, 500],
			},
			{
				name: "HBomb94",
				ign: "HBomb94",
				team: "Orange Ocelots",
				scores: [511, 211, 211, 511, 611, 211, 111, 111],
			},
		],
		dodgebolt: [],
	};
	mcc3 = {
		name: "MCC3",
		abbrev: "3",
		date: new Date(2025, 2, 30),
		games: [
			"Foot Race",
			"Sky Battle",
			"Bingo But Fast",
			"Build Mart",
			"Grid Runners",
			"Hole in the Wall",
			"Meltdown",
			"Parkour Tag",
		],
		teams: [
			{
				name: "Red Rabbits",
				unmult: [400, 1300, 1700, 1900, 700, 2000, 1200, 500],
				mult: [400, 1950, 2550, 3800, 1400, 5000, 3000, 1500],
			},
			{
				name: "Orange Ocelots",
				unmult: [800, 700, 1000, 1600, 1200, 1100, 600, 1600],
				mult: [800, 1050, 1500, 3200, 2400, 2750, 1500, 4800],
			},
		],
		players: [
			{
				name: "PeteZahHutt",
				ign: "PeteZahHutt",
				team: "Red Rabbits",
				scores: [400, 300, 500, 200, 300, 200, 200, 200],
			},
			{
				name: "Smajor",
				ign: "Smajor1995",
				team: "Red Rabbits",
				scores: [100, 200, 400, 200, 100, 200, 300, 300],
			},
			{
				name: "Quig",
				ign: "Quig",
				team: "Orange Ocelots",
				scores: [522, 322, 522, 222, 422, 222, 322, 222],
			},
			{
				name: "Tubbo",
				ign: "Tubbo_Clone_",
				team: "Orange Ocelots",
				scores: [400, 300, 200, 100, 300, 400, 200, 300],
			},
		],
		dodgebolt: [],
	};
	allEvents = [mcc1, mcc2, mcc3];

	players = new PlayerList();
	for (const first of allPlayers) {
		players.addPlayer(first.name, first.igns[0]);
	}
	players.addIgn("Tubbo", "Tubbo_Clone_");

	events = new EventList();
	for (const first of allEvents) {
		events.makeEvent(first.name, first.abbrev, first.date);
		events.prepareEvent(
			first.abbrev,
			first.teams.map((team: { name: string }) => team.name),
			first.players.map((player: { team: string; ign: string }) => ({ team: player.team, ign: player.ign })),
			players.getPlayers(),
		);
		events.importScores(
			first.abbrev,
			first.games,
			first.teams.map((team: { unmult: number[] }) => team.unmult),
			first.teams.map((team: { mult: number[] }) => team.mult),
			first.players.map((player: { scores: number[] }) => player.scores),
			first.teams.map((team: { name: string }) => team.name),
			first.teams.map((team: { result: number }) => team.result),
		);
	}
});

describe("makeEvent", () => {
	test("duplicate name returns error", () => {
		expect(() => events.makeEvent("MCC1", "E", new Date(2026, 2, 30))).to.throw();
	});

	test("duplicate abbreviation returns error", () => {
		expect(() => events.makeEvent("MCC4", "3", new Date(2026, 2, 30))).to.throw();
	});

	test("works when name/abbrev aren't duplicates", () => {
		expect(events.makeEvent("MCC4", "4", new Date(2026, 2, 30))).to.equal("added MCC4 (abbrev: 4) to list of events");
	});

	test("EventList is updated when name/abbrev aren't duplicates", () => {
		events.makeEvent("MCC4", "4", new Date(2026, 2, 30));
		expect(events.events.length).toEqual(4);
	});
});

describe("addPlayer", () => {
	test("duplicate name returns error", () => {
		expect(() => players.addPlayer("Tubbo", "Tubbo")).to.throw();
	});

	test("duplicate IGN returns error", () => {
		expect(() => players.addPlayer("Tubbo_", "Tubbo_")).to.throw();
	});

	test("ok = true when preconditions are met", () => {
		expect(() => players.addPlayer("Seapeekay", "Seapeekay")).not.to.throw();
	});

	test("players added to PlayerList when preconditions are met", () => {
		players.addPlayer("Seapeekay", "Seapeekay");
		players.addPlayer("Technoblade", "Technoblade");
		expect(players.players.length).toEqual(8);
	});
});

describe("changeName", () => {
	test("player not found", () => {
		expect(() => players.changeName("FBM", "FBM_", events)).to.throw();
	});

	test("name successfully changed and events updated", () => {
		expect(() => players.changeName("Smajor", "Smajor1995", events)).not.to.throw();
		expect(players.getPlayers().find((player: Player) => player.name === "Smajor1995")).not.toBeUndefined();
		expect(players.getPlayers().find((player: Player) => player.name === "Smajor")).toBeUndefined();
		expect(
			events
				.getEvents()
				.find((event: Event) => event.abbrev === "1")
				?.players.find((player: { name: string }) => player.name === "Smajor1995"),
		).not.toBeUndefined();
		expect(
			events
				.getEvents()
				.find((event: Event) => event.abbrev === "1")
				?.players.find((player: { name: string }) => player.name === "Smajor"),
		).toBeUndefined();
	});
});

describe("prepare", () => {
	test("chosen event doesn't exist", () => {
		events.makeEvent("MCC14", "14", new Date(2026, 2, 30));
		expect(() =>
			events.prepareEvent(
				"5",
				["Red Rabbits", "Orange Ocelots"],
				[
					{ team: "Red Rabbits", ign: "Smajor1995" },
					{ team: "Red Rabbits", ign: "HBomb94" },
					{ team: "Orange Ocelots", ign: "Quig" },
					{ team: "Orange Ocelots", ign: "PeteZahHutt" },
				],
				allPlayers,
			),
		).to.throw();
	});

	test("duplicate igns in player list", () => {
		events.makeEvent("MCC24", "24", new Date(2026, 2, 30));
		expect(() =>
			events.prepareEvent(
				"24",
				["Red Rabbits", "Orange Ocelots"],
				[
					{ team: "Red Rabbits", ign: "Smajor1995" },
					{ team: "Red Rabbits", ign: "HBomb94" },
					{ team: "Orange Ocelots", ign: "HBomb94" },
					{ team: "Orange Ocelots", ign: "PeteZahHutt" },
				],
				allPlayers,
			),
		).to.throw();
	});

	test("ign not found in allPlayers", () => {
		events.makeEvent("MCC224", "224", new Date(2026, 2, 30));
		expect(() =>
			events.prepareEvent(
				"224",
				["Red Rabbits", "Orange Ocelots"],
				[
					{ team: "Red Rabbits", ign: "Smajor1995" },
					{ team: "Red Rabbits", ign: "HBomb94" },
					{ team: "Orange Ocelots", ign: "Dream" },
					{ team: "Orange Ocelots", ign: "PeteZahHutt" },
				],
				allPlayers,
			),
		).to.throw();
	});

	test("ok = true when preconditions are met", () => {
		events.makeEvent("MCC34", "34", new Date(2026, 2, 30));
		expect(() =>
			events.prepareEvent(
				"34",
				["Red Rabbits", "Orange Ocelots"],
				[
					{ team: "Red Rabbits", ign: "Smajor1995" },
					{ team: "Red Rabbits", ign: "HBomb94" },
					{ team: "Orange Ocelots", ign: "Quig" },
					{ team: "Orange Ocelots", ign: "PeteZahHutt" },
				],
				allPlayers,
			),
		).not.to.throw();
	});

	test("players are added when preconditions are met", () => {
		events.makeEvent("MCC5", "5", new Date(2026, 2, 30));
		events.prepareEvent(
			"5",
			["Red Rabbits", "Orange Ocelots"],
			[
				{ team: "Red Rabbits", ign: "Smajor1995" },
				{ team: "Red Rabbits", ign: "HBomb94" },
				{ team: "Orange Ocelots", ign: "Quig" },
				{ team: "Orange Ocelots", ign: "PeteZahHutt" },
			],
			allPlayers,
		);
		expect(events.getEvents().find((event: Event) => (event.abbrev = "5"))?.players.length).toEqual(4);
	});

	test("teams are added when preconditions are met", () => {
		events.makeEvent("MCC6", "6", new Date(2026, 2, 30));
		events.prepareEvent(
			"6",
			["Red Rabbits", "Orange Ocelots"],
			[
				{ team: "Red Rabbits", ign: "Smajor1995" },
				{ team: "Red Rabbits", ign: "HBomb94" },
				{ team: "Orange Ocelots", ign: "Quig" },
				{ team: "Orange Ocelots", ign: "PeteZahHutt" },
			],
			allPlayers,
		);
		expect(events.getEvents().find((event: Event) => (event.abbrev = "6"))?.teams.length).toEqual(2);
	});
});

describe("importScores", () => {
	test("chosen event doesn't exist", () => {
		events.makeEvent("MCC44", "44", new Date(2026, 2, 30));
		events.prepareEvent(
			"44",
			["Red Rabbits", "Orange Ocelots"],
			[
				{ team: "Red Rabbits", ign: "Smajor1995" },
				{ team: "Red Rabbits", ign: "HBomb94" },
				{ team: "Orange Ocelots", ign: "Quig" },
				{ team: "Orange Ocelots", ign: "PeteZahHutt" },
			],
			allPlayers,
		);
		expect(() =>
			events.importScores(
				"444",
				["Ace Race", "Battle Box"],
				[
					[1400, 700],
					[600, 1300],
				],
				[
					[1400, 1050],
					[600, 1950],
				],
				[
					[300, 200],
					[400, 200],
					[100, 500],
					[300, 200],
				],
				[],
				[],
			),
		).to.throw();
	});

	test("scores are not equal in length to teams + players", () => {
		events.makeEvent("MCC4444", "4444", new Date(2026, 2, 30));
		events.prepareEvent(
			"4444",
			["Red Rabbits", "Orange Ocelots"],
			[
				{ team: "Red Rabbits", ign: "Smajor1995" },
				{ team: "Red Rabbits", ign: "HBomb94" },
				{ team: "Orange Ocelots", ign: "Quig" },
				{ team: "Orange Ocelots", ign: "PeteZahHutt" },
			],
			allPlayers,
		);
		expect(() =>
			events.importScores(
				"4444",
				["Ace Race", "Battle Box"],
				[[1400, 700]],
				[
					[1400, 1050],
					[600, 1950],
				],
				[
					[300, 200],
					[400, 200],
					[100, 500],
					[300, 200],
				],
				[],
				[],
			),
		).to.throw();
		expect(() =>
			events.importScores(
				"4444",
				["Ace Race", "Battle Box"],
				[
					[1400, 700],
					[600, 1300],
				],
				[[1400, 1050]],
				[
					[300, 200],
					[400, 200],
					[100, 500],
					[300, 200],
				],
				[],
				[],
			),
		).to.throw();
		expect(() =>
			events.importScores(
				"4444",
				["Ace Race", "Battle Box"],
				[
					[1400, 700],
					[600, 1300],
				],
				[
					[1400, 1050],
					[600, 1950],
				],
				[
					[300, 200],
					[400, 200],
					[100, 500],
				],
				[],
				[],
			),
		).to.throw();
	});

	test("ok = true when preconditions are met", () => {
		events.makeEvent("MCC8", "8", new Date(2026, 2, 30));
		events.prepareEvent(
			"8",
			["Red Rabbits", "Orange Ocelots"],
			[
				{ team: "Red Rabbits", ign: "Smajor1995" },
				{ team: "Red Rabbits", ign: "HBomb94" },
				{ team: "Orange Ocelots", ign: "Quig" },
				{ team: "Orange Ocelots", ign: "PeteZahHutt" },
			],
			allPlayers,
		);
		expect(() =>
			events.importScores(
				"8",
				["Ace Race", "Battle Box"],
				[
					[1400, 700],
					[600, 1300],
				],
				[
					[1400, 1050],
					[600, 1950],
				],
				[
					[300, 200],
					[400, 200],
					[100, 500],
					[300, 200],
				],
				[],
				[],
			),
		).not.to.throw();
	});

	test("scores are updated when preconditions are met", () => {
		events.makeEvent("MCCAS", "AS", new Date(2026, 2, 30));
		events.prepareEvent(
			"AS",
			["Red Rabbits", "Orange Ocelots"],
			[
				{ team: "Red Rabbits", ign: "Smajor1995" },
				{ team: "Red Rabbits", ign: "HBomb94" },
				{ team: "Orange Ocelots", ign: "Quig" },
				{ team: "Orange Ocelots", ign: "PeteZahHutt" },
			],
			allPlayers,
		);
		events.importScores(
			"AS",
			["Ace Race", "Battle Box"],
			[
				[1400, 700],
				[600, 1300],
			],
			[
				[1400, 1050],
				[600, 1950],
			],
			[
				[300, 200],
				[400, 200],
				[100, 500],
				[300, 200],
			],
			[],
			[],
		);
		expect(events.getEvents().find((event: Event) => (event.name = "MCCAS"))?.players[2].scores[1]).toEqual(500);
	});
});

describe("avgStats and filter", () => {
	test("player not in allPlayers", () => {
		const filteredEvents = events.filters([], new Date(2022, 2, 30), new Date(2026, 2, 30));
		expect(() => players.avgStats("Dream", filteredEvents)).to.throw();
	});

	test("from later than to", () => {
		expect(() => events.filters([], new Date(2026, 2, 30), new Date(2024, 2, 30))).to.throw();
	});

	test("date filter functions properly", () => {
		const filteredEvents = events.filters([], new Date(2022, 2, 30), new Date(2026, 2, 30));
		expect(players.avgStats("Smajor", filteredEvents)).toEqual([
			{ game: "Ace Race", average: 500 },
			{ game: "Bingo But Fast", average: 400 },
			{ game: "Build Mart", average: 300 },
			{ game: "Grid Runners", average: 200 },
			{ game: "Hole in the Wall", average: 250 },
			{ game: "Meltdown", average: 200 },
			{ game: "Parkour Tag", average: 400 },
			{ game: "Railroad Rush", average: 200 },
			{ game: "Sands of Time", average: 200 },
			{ game: "Sky Battle", average: 200 },
			{ game: "Foot Race", average: 100 },
		]);
	});

	test("manual filter functions properly", () => {
		const filteredEvents = events.filters([
			"1",
			"4",
			"5",
			"6",
			"7",
			"8",
			"9",
			"AS",
			"14",
			"24",
			"34",
			"44",
			"224",
			"444",
			"4444",
		]);
		expect(players.avgStats("Smajor", filteredEvents)).toEqual([
			{ game: "Ace Race", average: 500 },
			{ game: "Bingo But Fast", average: 400 },
			{ game: "Build Mart", average: 300 },
			{ game: "Grid Runners", average: 200 },
			{ game: "Hole in the Wall", average: 250 },
			{ game: "Meltdown", average: 200 },
			{ game: "Parkour Tag", average: 400 },
			{ game: "Railroad Rush", average: 200 },
			{ game: "Sands of Time", average: 200 },
			{ game: "Sky Battle", average: 200 },
			{ game: "Foot Race", average: 100 },
		]);
	});
});

describe("getScores", () => {
	test("chosen event doesn't exist", () => {
		expect(() => events.getScores("G")).to.throw();
	});

	test("unmultipliedTeam works as intended", () => {
		const summary = events.getScores("1");
		expect(summary.unmultipliedTeam[1].score).toEqual(10200);
	});

	test("unmultipliedIndiv works as intended", () => {
		const summary = events.getScores("1");
		expect(summary.unmultipliedIndiv[1].score).toEqual(2300);
	});

	test("multipliedTeam works as intended", () => {
		const summary = events.getScores("1");
		expect(summary.multipliedTeam[1].score).toEqual(20550);
	});

	test("carryPct works as intended", () => {
		const summary = events.getScores("1");
		expect(summary.carryPct[0].carry).toEqual(((100 * 2300) / 10200).toFixed(2) + "%");
	});

	test("gamesTeams works as intended", () => {
		const summary = events.getScores("1");
		expect(summary.gamesTeam[1]).to.deep.equal({
			game: "Parkour Warrior",
			scores: [
				{
					name: "Red Rabbits",
					score: 2000,
				},
				{
					name: "Orange Ocelots",
					score: 2000,
				},
			],
		});
	});

	test("gamesIndiv works as intended", () => {
		const summary = events.getScores("1");
		expect(summary.gamesIndiv[1]).to.deep.equal({
			game: "Parkour Warrior",
			scores: [
				{
					name: "Quig",
					score: 500,
				},
				{
					name: "HBomb94",
					score: 311,
				},
				{
					name: "Smajor",
					score: 300,
				},
				{
					name: "Shubble",
					score: 211,
				},
			],
		});
	});
});
