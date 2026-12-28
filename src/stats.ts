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
		scores: number[];
	}[];
	players: {
		ign: string;
		team: string;
		scores: number[];
	}[];
	dodgebolt: {
		teams: {
			name: string;
			players: { ign: string; hits: number; misses: number; dodges: number; timesHit: number }[];
			roundWins: number;
		}[];
	};
};

/**
 * A player and all in-game names they've used while playing in events.
 *
 * INVARIANTS:
 * - no two players may share a name or IGN
 */
export type Player = { name: string; igns: string[] };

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

export const allEvents: Event[] = [
	{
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
				scores: [1000, 2000, 800, 1200, 1400, 1200, 1300, 1300],
			},
			{
				name: "Orange Ocelots",
				scores: [1000, 2000, 800, 1000, 1200, 3000, 1450, 2200],
			},
		],
		players: [
			{
				ign: "Smajor1995",
				team: "Red Rabbits",
				scores: [400, 300, 500, 200, 300, 200, 200, 200],
			},
			{
				ign: "ShubbleYT",
				team: "Red Rabbits",
				scores: [111, 211, 411, 211, 111, 211, 311, 311],
			},
			{
				ign: "Quig",
				team: "Orange Ocelots",
				scores: [500, 500, 500, 200, 400, 200, 300, 200],
			},
			{
				ign: "HBomb94",
				team: "Orange Ocelots",
				scores: [411, 311, 211, 111, 311, 411, 211, 311],
			},
		],
		dodgebolt: {
			teams: [],
		},
	},
	{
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
				scores: [1500, 1200, 900, 500, 1100, 1000, 1600, 800],
			},
			{
				name: "Orange Ocelots",
				scores: [2100, 700, 900, 1000, 1000, 900, 1400, 1300],
			},
		],
		players: [
			{
				ign: "Tubbo_",
				team: "Red Rabbits",
				scores: [200, 500, 300, 200, 100, 400, 400, 300],
			},
			{
				ign: "ShubbleYT",
				team: "Red Rabbits",
				scores: [211, 311, 411, 111, 411, 511, 511, 211],
			},
			{
				ign: "Smajor1995",
				team: "Orange Ocelots",
				scores: [500, 200, 200, 400, 300, 300, 100, 500],
			},
			{
				ign: "HBomb94",
				team: "Orange Ocelots",
				scores: [511, 211, 211, 511, 611, 211, 111, 111],
			},
		],
		dodgebolt: {
			teams: [],
		},
	},
	{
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
				scores: [400, 1300, 1700, 1900, 700, 2000, 1200, 500],
			},
			{
				name: "Orange Ocelots",
				scores: [800, 700, 1000, 1600, 1200, 1100, 600, 1600],
			},
		],
		players: [
			{
				ign: "PeteZahHutt",
				team: "Red Rabbits",
				scores: [400, 300, 500, 200, 300, 200, 200, 200],
			},
			{
				ign: "Smajor1995",
				team: "Red Rabbits",
				scores: [100, 200, 400, 200, 100, 200, 300, 300],
			},
			{
				ign: "Quig",
				team: "Orange Ocelots",
				scores: [522, 322, 522, 222, 422, 222, 322, 222],
			},
			{
				ign: "Tubbo_Clone_",
				team: "Orange Ocelots",
				scores: [400, 300, 200, 100, 300, 400, 200, 300],
			},
		],
		dodgebolt: {
			teams: [],
		},
	},
];
export const allPlayers: Player[] = [
	{ name: "Smajor", igns: ["Smajor1995"] },
	{ name: "Shubble", igns: ["ShubbleYT"] },
	{ name: "Quig", igns: ["Quig"] },
	{ name: "HBomb94", igns: ["HBomb94"] },
	{ name: "PeteZahHutt", igns: ["PeteZahHutt"] },
	{ name: "Tubbo", igns: ["Tubbo_", "Tubbo_Clone_"] },
];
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
