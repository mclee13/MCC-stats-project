import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventList } from "../../Events";
import { PlayerList } from "../../Playersandgames";
import { routes } from "../routes";
import { AppService, startService } from "../service";
import { dispatch, HttpResponse } from "./router";

export type TestClient = {
	/**
	 * GET `path`, which may carry a query string: "/stations/x/readings?day=3".
	 *
	 * @param {string} path the path to request
	 * @returns {Promise<HttpResponse>} the handler's response, or 404 if no route matches; rejects
	 *   if the handler throws
	 */
	get: (path: string) => Promise<HttpResponse>;
	/**
	 * POST `body` (already a value, not JSON text) to `path`.
	 *
	 * @param {string} path the path to post to
	 * @param {unknown} body the request body, passed to the handler as is
	 * @returns {Promise<HttpResponse>} the handler's response, or 404 if no route matches; rejects
	 *   if the handler throws
	 */
	post: (path: string, body: unknown) => Promise<HttpResponse>;
	/**
	 * Replaces the service with a new one on the same persist directory, as a server restart would.
	 *
	 * @returns {Promise<void>} resolves once the new service is up, each station loaded from its
	 *   persisted file if usable, otherwise reseeded
	 */
	restart: () => Promise<void>;
	/** Where this client's events persist their data. */
	eventPersistDir: string;
	/** Where this client's players persist their data. */
	playerPersistDir: string;
	/**
	 * Removes the persist directory.
	 *
	 * @returns {Promise<void>} resolves once the directory is removed
	 */
	stop: () => Promise<void>;
};

export async function startTestClient(eventList: EventList, playerList: PlayerList): Promise<TestClient> {
	const eventPersistDir = await mkdtemp(join(tmpdir(), "testevents-"));
	const playerPersistDir = await mkdtemp(join(tmpdir(), "testplayers-"));
	let service: AppService = await startService(eventList, playerList, eventPersistDir, playerPersistDir);
	return {
		get: (path: string): Promise<HttpResponse> => dispatch(routes, service, "GET", path, undefined),
		post: (path: string, body: unknown): Promise<HttpResponse> => dispatch(routes, service, "POST", path, body),
		restart: async (): Promise<void> => {
			service = await startService(eventList, playerList, eventPersistDir, playerPersistDir);
		},
		eventPersistDir: eventPersistDir,
		playerPersistDir: playerPersistDir,
		stop: (): Promise<void> =>
			rm(eventPersistDir, { recursive: true, force: true }).then(() =>
				rm(playerPersistDir, { recursive: true, force: true }),
			),
	};
}

export async function badTestClient(eventList: EventList, playerList: PlayerList): Promise<TestClient> {
	const eventPersistDir = await mkdtemp(join(tmpdir(), "testevents-"));
	const playerPersistDir = await mkdtemp(join(tmpdir(), "testplayers-"));
	let service: AppService = await startService(eventList, playerList, eventPersistDir, eventPersistDir);
	return {
		get: (path: string): Promise<HttpResponse> => dispatch(routes, service, "GET", path, undefined),
		post: (path: string, body: unknown): Promise<HttpResponse> => dispatch(routes, service, "POST", path, body),
		restart: async (): Promise<void> => {
			service = await startService(eventList, playerList, eventPersistDir, eventPersistDir);
		},
		eventPersistDir: eventPersistDir,
		playerPersistDir: eventPersistDir,
		stop: (): Promise<void> =>
			rm(eventPersistDir, { recursive: true, force: true }).then(() =>
				rm(playerPersistDir, { recursive: true, force: true }),
			),
	};
}
