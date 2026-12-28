import { type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import {
	addPlayer,
	changeName,
	eventPage,
	filterStats,
	importDodgebolt,
	importScores,
	makeEvent,
	prepareEvent,
} from "./handlers";
import type { AppService } from "./service";

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/players/:name/stats", handler: filterStats },
	{ method: "GET", pattern: "/events/:abbrev/eventpage", handler: eventPage },
	{ method: "POST", pattern: "/events/:abbrev/make", handler: makeEvent },
	{ method: "POST", pattern: "/events/:abbrev/prepare", handler: prepareEvent },
	{ method: "POST", pattern: "/events/:abbrev/scores", handler: importScores },
	{ method: "POST", pattern: "/events/:abbrev/dodgebolt", handler: importDodgebolt },
	{ method: "POST", pattern: "/players/:name/add", handler: addPlayer },
	{ method: "POST", pattern: "/players/:name/change", handler: changeName },
];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 *
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}
*/
