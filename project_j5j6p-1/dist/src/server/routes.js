"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const handlers_1 = require("./handlers");
/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
exports.routes = [
    { method: "GET", pattern: "/players/:name/stats", handler: handlers_1.filterStats },
    { method: "GET", pattern: "/events/:abbrev/eventpage", handler: handlers_1.eventPage },
    { method: "POST", pattern: "/events/:abbrev/make", handler: handlers_1.makeEvent },
    { method: "POST", pattern: "/events/:abbrev/prepare", handler: handlers_1.prepareEvent },
    { method: "POST", pattern: "/events/:abbrev/scores", handler: handlers_1.importScores },
    { method: "POST", pattern: "/events/:abbrev/dodgebolt", handler: handlers_1.importDodgebolt },
    { method: "POST", pattern: "/players/:name/add", handler: handlers_1.addPlayer },
    { method: "POST", pattern: "/players/:name/change", handler: handlers_1.changeName },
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
//# sourceMappingURL=routes.js.map