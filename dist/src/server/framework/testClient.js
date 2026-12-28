"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startTestClient = startTestClient;
exports.badTestClient = badTestClient;
const promises_1 = require("node:fs/promises");
const node_os_1 = require("node:os");
const node_path_1 = require("node:path");
const routes_1 = require("../routes");
const service_1 = require("../service");
const router_1 = require("./router");
async function startTestClient(eventList, playerList) {
    const eventPersistDir = await (0, promises_1.mkdtemp)((0, node_path_1.join)((0, node_os_1.tmpdir)(), "testevents-"));
    const playerPersistDir = await (0, promises_1.mkdtemp)((0, node_path_1.join)((0, node_os_1.tmpdir)(), "testplayers-"));
    let service = await (0, service_1.startService)(eventList, playerList, eventPersistDir, playerPersistDir);
    return {
        get: (path) => (0, router_1.dispatch)(routes_1.routes, service, "GET", path, undefined),
        post: (path, body) => (0, router_1.dispatch)(routes_1.routes, service, "POST", path, body),
        restart: async () => {
            service = await (0, service_1.startService)(eventList, playerList, eventPersistDir, playerPersistDir);
        },
        eventPersistDir: eventPersistDir,
        playerPersistDir: playerPersistDir,
        stop: () => (0, promises_1.rm)(eventPersistDir, { recursive: true, force: true }).then(() => (0, promises_1.rm)(playerPersistDir, { recursive: true, force: true })),
    };
}
async function badTestClient(eventList, playerList) {
    const eventPersistDir = await (0, promises_1.mkdtemp)((0, node_path_1.join)((0, node_os_1.tmpdir)(), "testevents-"));
    const playerPersistDir = await (0, promises_1.mkdtemp)((0, node_path_1.join)((0, node_os_1.tmpdir)(), "testplayers-"));
    let service = await (0, service_1.startService)(eventList, playerList, eventPersistDir, eventPersistDir);
    return {
        get: (path) => (0, router_1.dispatch)(routes_1.routes, service, "GET", path, undefined),
        post: (path, body) => (0, router_1.dispatch)(routes_1.routes, service, "POST", path, body),
        restart: async () => {
            service = await (0, service_1.startService)(eventList, playerList, eventPersistDir, eventPersistDir);
        },
        eventPersistDir: eventPersistDir,
        playerPersistDir: eventPersistDir,
        stop: () => (0, promises_1.rm)(eventPersistDir, { recursive: true, force: true }).then(() => (0, promises_1.rm)(playerPersistDir, { recursive: true, force: true })),
    };
}
//# sourceMappingURL=testClient.js.map