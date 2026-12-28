"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.persistEvents = persistEvents;
exports.persistPlayers = persistPlayers;
exports.startService = startService;
const promises_1 = require("fs/promises");
const win32_1 = require("path/win32");
const Playersandgames_1 = require("../Playersandgames");
const persistence_1 = require("./persistence");
function persistEvents(service) {
    return (0, win32_1.join)(service.eventsPersistDir, "events.json");
}
function persistPlayers(service) {
    return (0, win32_1.join)(service.playersPersistDir, "players.json");
}
/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
async function startService(eventList, playerList, eventsPersistDir, playersPersistDir) {
    await (0, promises_1.mkdir)(eventsPersistDir, { recursive: true });
    await (0, promises_1.mkdir)(playersPersistDir, { recursive: true });
    const loadedPlayers = await (0, persistence_1.loadPlayers)((0, win32_1.join)(playersPersistDir, "players.json"), playerList);
    if (!loadedPlayers.ok) {
        throw new Error(loadedPlayers.error);
    }
    const loadedEvents = await (0, persistence_1.loadEvents)((0, win32_1.join)(eventsPersistDir, "events.json"), eventList, playerList);
    if (!loadedEvents.ok) {
        throw new Error(loadedEvents.error);
    }
    return { eventList: eventList, playerList: playerList, gameList: Playersandgames_1.allGames, eventsPersistDir, playersPersistDir };
}
//# sourceMappingURL=service.js.map