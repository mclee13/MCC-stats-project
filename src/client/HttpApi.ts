import {FetchLike, EventSummary, PlayerSummary, getJson} from "../client/api";
import {Game} from "../Playersandgames";
import { Result } from "../result";

export class HttpApi {
    private fetch: FetchLike;

    public constructor(fetch: FetchLike) {
        this.fetch = fetch;
    }

    public async getEventSummary(abbrev: string): Promise<Result<EventSummary, string>> {
        const body = await getJson(this.fetch, "events/" + encodeURIComponent(abbrev) + "/eventpage");
        if (!body.ok) {
            return body;
        }
        return {ok: true, value: body.value as EventSummary};
    }

    public async getPlayerStats(name: string, exclude?: string[], from?: string, to?: string): Promise<Result<PlayerSummary, string>> {
        let url = "players/" + encodeURIComponent(name) + "/stats";
        const params: string[] = [];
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
        const body = await getJson(this.fetch, url);
        if (!body.ok) {
            return body;
        }
        return {ok: true, value: body.value as PlayerSummary};
    }

    public async makeEvent(name: string, abbrev: string, date: string): Promise<Result<null, string>> {
        const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/make", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name, abbrev: abbrev, date: date }),
        });
        if (!request.ok) {
            return {ok: false, error: "error " + request.status + ": " + request.statusText}
        }
        return {ok: true, value: null};
    }

    public async prepareEvent(abbrev: string, teams: {name:string}[], players: { team: string; ign: string }[]): Promise<Result<null, string>> {
        const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/prepare", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ abbrev: abbrev,teams: teams, players: players }),
        });
        if (!request.ok) {
            return {ok: false, error: "error " + request.status + ": " + request.statusText}
        }
        return {ok: true, value: null};
    }

    public async importScores(abbrev: string, games: Game[], teams: {unmult: number[]; mult: number[] }[], players: {scores: number[]}[], dodgebolt: {team: string, roundWins: number}[]): Promise<Result<null, string>> {
        const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ abbrev: abbrev, games: games, teams: teams, players: players, dodgebolt: dodgebolt }),
        });
        if (!request.ok) {
            return {ok: false, error: "error " + request.status + ": " + request.statusText}
        }
        return {ok: true, value: null};
    }

    public async addPlayer(name: string, ign: string): Promise<Result<null, string>> {
        const request = await this.fetch("players/" + encodeURIComponent(name) + "/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(ign),
        });
        if (!request.ok) {
            return {ok: false, error: "error " + request.status + ": " + request.statusText}
        }
        return {ok: true, value: null};
    }

    public async changeName(name: string, newName: string): Promise<Result<null, string>> {
        const request = await this.fetch("players/" + encodeURIComponent(name) + "/change", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newName),
        });
        if (!request.ok) {
            return {ok: false, error: "error " + request.status + ": " + request.statusText}
        }
        return {ok: true, value: null};
    }
}
