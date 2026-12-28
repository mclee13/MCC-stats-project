import { mkdir } from "fs/promises";
import { join } from "path/win32";
import { EventList } from "../Events";
import { allGames, Game, PlayerList } from "../Playersandgames";
import { loadEvents, loadPlayers } from "./persistence";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	eventList: EventList;
	playerList: PlayerList;
	gameList: Game[];
	eventsPersistDir: string;
	playersPersistDir: string;
};

export function persistEvents(service: AppService): string {
	return join(service.eventsPersistDir, "events.json");
}

export function persistPlayers(service: AppService): string {
	return join(service.playersPersistDir, "players.json");
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(
	eventList: EventList,
	playerList: PlayerList,
	eventsPersistDir: string,
	playersPersistDir: string,
): Promise<AppService> {
	await mkdir(eventsPersistDir, { recursive: true });
	await mkdir(playersPersistDir, { recursive: true });
	const loadedPlayers = await loadPlayers(join(playersPersistDir, "players.json"), playerList);
	if (!loadedPlayers.ok) {
		throw new Error(loadedPlayers.error);
	}
	const loadedEvents = await loadEvents(join(eventsPersistDir, "events.json"), eventList, playerList);
	if (!loadedEvents.ok) {
		throw new Error(loadedEvents.error);
	}
	return { eventList: eventList, playerList: playerList, gameList: allGames, eventsPersistDir, playersPersistDir };
}
