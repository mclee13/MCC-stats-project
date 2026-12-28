import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { EventList } from "../src/Events";
import { PlayerList } from "../src/Playersandgames";
import { loadEvents, loadPlayers, saveEvents, savePlayers } from "../src/server/persistence";

describe("persistence", () => {
	let directory: string;

	beforeEach(async () => {
		directory = await mkdtemp(join(tmpdir(), "mcc-persistence-"));
	});

	afterEach(async () => {
		await rm(directory, { recursive: true, force: true });
	});

	test("saves and reloads events and players as JSON arrays", async () => {
		const eventList = new EventList();
		eventList.makeEvent("MCC 1", "1", new Date("2019-11-17T00:00:00.000Z"));
		const playerList = new PlayerList();
		playerList.addPlayer("Player One", "PlayerOne");

		const eventsFile = join(directory, "events.json");
		const playersFile = join(directory, "players.json");
		expect((await saveEvents(eventsFile, eventList)).ok).toBe(true);
		expect((await savePlayers(playersFile, playerList)).ok).toBe(true);
		expect(Array.isArray(JSON.parse(await readFile(eventsFile, "utf8")))).toBe(true);
		expect(Array.isArray(JSON.parse(await readFile(playersFile, "utf8")))).toBe(true);

		const restoredPlayers = new PlayerList();
		expect((await loadPlayers(playersFile, restoredPlayers)).ok).toBe(true);
		const restoredEvents = new EventList();
		expect((await loadEvents(eventsFile, restoredEvents, restoredPlayers)).ok).toBe(true);
		expect(restoredPlayers.getPlayers()).toEqual(playerList.getPlayers());
		expect(restoredEvents.getEvents()).toEqual(eventList.getEvents());
	});

	test("loads legacy double-encoded player and event files", async () => {
		const eventList = new EventList();
		eventList.makeEvent("MCC 1", "1", new Date("2019-11-17T00:00:00.000Z"));
		const playerList = new PlayerList();
		playerList.addPlayer("Player One", "PlayerOne");

		const eventsFile = join(directory, "events.json");
		const playersFile = join(directory, "players.json");
		await writeFile(eventsFile, JSON.stringify(JSON.stringify(eventList.getEvents())), "utf8");
		await writeFile(playersFile, JSON.stringify(JSON.stringify(playerList.getPlayers())), "utf8");

		const restoredPlayers = new PlayerList();
		expect((await loadPlayers(playersFile, restoredPlayers)).ok).toBe(true);
		const restoredEvents = new EventList();
		expect((await loadEvents(eventsFile, restoredEvents, restoredPlayers)).ok).toBe(true);
		expect(restoredPlayers.getPlayers()).toEqual(playerList.getPlayers());
		expect(restoredEvents.getEvents()).toEqual(eventList.getEvents());
	});
});
