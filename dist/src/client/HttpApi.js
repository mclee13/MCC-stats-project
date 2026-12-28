"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpApi = void 0;
const api_1 = require("../client/api");
class HttpApi {
    fetch;
    constructor(fetch) {
        this.fetch = fetch;
    }
    async getEventSummary(abbrev) {
        const body = await (0, api_1.getJson)(this.fetch, "events/" + encodeURIComponent(abbrev) + "/eventpage");
        if (!body.ok) {
            return body;
        }
        return { ok: true, value: body.value };
    }
    async getPlayerStats(name, exclude, from, to) {
        let url = "players/" + encodeURIComponent(name) + "/stats";
        const params = [];
        if (exclude) {
            params.push("exclude=" + exclude.map(encodeURIComponent).join(","));
        }
        if (from) {
            params.push("from=" + encodeURIComponent(from));
        }
        if (to) {
            params.push("to=" + encodeURIComponent(to));
        }
        if (params.length > 0) {
            url += "?" + params.join("&");
        }
        const body = await (0, api_1.getJson)(this.fetch, url);
        if (!body.ok) {
            return body;
        }
        return { ok: true, value: body.value };
    }
    async makeEvent(name, abbrev, date) {
        const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/make", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name, abbrev: abbrev, date: date }),
        });
        if (!request.ok) {
            return { ok: false, error: "error " + request.status + ": " + request.statusText };
        }
        return { ok: true, value: null };
    }
    async prepareEvent(abbrev, teams, players) {
        const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/prepare", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ abbrev: abbrev, teams: teams, players: players }),
        });
        if (!request.ok) {
            return { ok: false, error: "error " + request.status + ": " + request.statusText };
        }
        return { ok: true, value: null };
    }
    async importScores(abbrev, games, teams, players, dodgebolt) {
        const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ abbrev: abbrev, games: games, teams: teams, players: players, dodgebolt: dodgebolt }),
        });
        if (!request.ok) {
            return { ok: false, error: "error " + request.status + ": " + request.statusText };
        }
        return { ok: true, value: null };
    }
    async addPlayer(name, ign) {
        const request = await this.fetch("players/" + encodeURIComponent(name) + "/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(ign),
        });
        if (!request.ok) {
            return { ok: false, error: "error " + request.status + ": " + request.statusText };
        }
        return { ok: true, value: null };
    }
    async changeName(name, newName) {
        const request = await this.fetch("players/" + encodeURIComponent(name) + "/change", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ newName: newName }),
        });
        if (!request.ok) {
            return { ok: false, error: "error " + request.status + ": " + request.statusText };
        }
        return { ok: true, value: null };
    }
}
exports.HttpApi = HttpApi;
//# sourceMappingURL=HttpApi.js.map