"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = require("node:fs/promises");
const node_os_1 = require("node:os");
const node_path_1 = require("node:path");
const vitest_1 = require("vitest");
const Events_1 = require("../src/Events");
const Playersandgames_1 = require("../src/Playersandgames");
const persistence_1 = require("../src/server/persistence");
(0, vitest_1.describe)("persistence", () => {
    let directory;
    (0, vitest_1.beforeEach)(async () => {
        directory = await (0, promises_1.mkdtemp)((0, node_path_1.join)((0, node_os_1.tmpdir)(), "mcc-persistence-"));
    });
    (0, vitest_1.afterEach)(async () => {
        await (0, promises_1.rm)(directory, { recursive: true, force: true });
    });
    (0, vitest_1.test)("saves and reloads events and players as JSON arrays", async () => {
        const eventList = new Events_1.EventList();
        eventList.makeEvent("MCC 1", "1", new Date("2019-11-17T00:00:00.000Z"));
        const playerList = new Playersandgames_1.PlayerList();
        playerList.addPlayer("Player One", "PlayerOne");
        const eventsFile = (0, node_path_1.join)(directory, "events.json");
        const playersFile = (0, node_path_1.join)(directory, "players.json");
        (0, vitest_1.expect)((await (0, persistence_1.saveEvents)(eventsFile, eventList)).ok).toBe(true);
        (0, vitest_1.expect)((await (0, persistence_1.savePlayers)(playersFile, playerList)).ok).toBe(true);
        (0, vitest_1.expect)(Array.isArray(JSON.parse(await (0, promises_1.readFile)(eventsFile, "utf8")))).toBe(true);
        (0, vitest_1.expect)(Array.isArray(JSON.parse(await (0, promises_1.readFile)(playersFile, "utf8")))).toBe(true);
        const restoredPlayers = new Playersandgames_1.PlayerList();
        (0, vitest_1.expect)((await (0, persistence_1.loadPlayers)(playersFile, restoredPlayers)).ok).toBe(true);
        const restoredEvents = new Events_1.EventList();
        (0, vitest_1.expect)((await (0, persistence_1.loadEvents)(eventsFile, restoredEvents, restoredPlayers)).ok).toBe(true);
        (0, vitest_1.expect)(restoredPlayers.getPlayers()).toEqual(playerList.getPlayers());
        (0, vitest_1.expect)(restoredEvents.getEvents()).toEqual(eventList.getEvents());
    });
    (0, vitest_1.test)("loads legacy double-encoded player and event files", async () => {
        const eventList = new Events_1.EventList();
        eventList.makeEvent("MCC 1", "1", new Date("2019-11-17T00:00:00.000Z"));
        const playerList = new Playersandgames_1.PlayerList();
        playerList.addPlayer("Player One", "PlayerOne");
        const eventsFile = (0, node_path_1.join)(directory, "events.json");
        const playersFile = (0, node_path_1.join)(directory, "players.json");
        await (0, promises_1.writeFile)(eventsFile, JSON.stringify(JSON.stringify(eventList.getEvents())), "utf8");
        await (0, promises_1.writeFile)(playersFile, JSON.stringify(JSON.stringify(playerList.getPlayers())), "utf8");
        const restoredPlayers = new Playersandgames_1.PlayerList();
        (0, vitest_1.expect)((await (0, persistence_1.loadPlayers)(playersFile, restoredPlayers)).ok).toBe(true);
        const restoredEvents = new Events_1.EventList();
        (0, vitest_1.expect)((await (0, persistence_1.loadEvents)(eventsFile, restoredEvents, restoredPlayers)).ok).toBe(true);
        (0, vitest_1.expect)(restoredPlayers.getPlayers()).toEqual(playerList.getPlayers());
        (0, vitest_1.expect)(restoredEvents.getEvents()).toEqual(eventList.getEvents());
    });
});
//# sourceMappingURL=persistence.test.js.map