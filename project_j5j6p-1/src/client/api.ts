import { Game, Player } from "../Playersandgames";
import {Result} from "../result";

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export type EventSummary = {
    unmultipliedTeam: { name: string; score: number }[];
    multipliedTeam: { name: string; score: number }[];
    unmultipliedIndiv: { name: string; score: number }[];
    carryPct: { name: string; carry: string }[];
    gamesTeam: { game: Game; scores: { name: string; score: number }[] | undefined }[];
    gamesIndiv: { game: Game; scores: { name: string; score: number }[] | undefined }[];
}

export type PlayerSummary = { game: Game; average: number }[];

/**
 * The fields of a JSON object.
 *
 * @param {unknown} value a parsed JSON value
 * @returns {Record<string, unknown> | undefined} a shallow copy of its fields, or undefined if value
 *   is null, an array, or not an object
 */
function fieldsOf(value: unknown): Record<string, unknown> | undefined {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return undefined;
	}
	return Object.fromEntries(Object.entries(value));
}

/**
 * A response's body, parsed as JSON.
 *
 * @param {Response} response the response
 * @returns {Promise<unknown>} the parsed body, or undefined if it is not JSON; never rejects
 */
async function bodyOf(response: Response): Promise<unknown> {
	try {
		return await response.json();
	} catch {
		return undefined;
	}
}

/**
 * The error message a failure response carries.
 *
 * @param {number} status the response's status code
 * @param {unknown} body the parsed body
 * @returns {string} the body's `error` string, or "the tide service answered with status <status>"
 */
function failureMessage(status: number, body: unknown): string {
	const fields = fieldsOf(body);
	if (fields !== undefined && typeof fields.error === "string") {
		return fields.error;
	}
	return "the tide service answered with status " + status;
}

/**
 * GETs a relative URL. A network failure, such as the service not running, is an error, not an
 * exception.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} url a relative URL, such as "stations/tofino"
 * @returns {Promise<Result<unknown, string>>} the parsed body; or the server's error message for a
 *   failure status, or "could not reach the tide service: <reason>"; never rejects
 */
export async function getJson(fetchLike: FetchLike, url: string): Promise<Result<unknown, string>> {
	try {
		const response = await fetchLike(url);
		const body = await bodyOf(response);
		if (response.ok === false) {
			return { ok: false, error: failureMessage(response.status, body) };
		}
		return { ok: true, value: body };
	} catch (error) {
		return { ok: false, error: "could not reach the tide service: " + String(error) };
	}
}