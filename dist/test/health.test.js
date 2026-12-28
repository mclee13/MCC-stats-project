"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const router_1 = require("../src/server/framework/router");
const routes_1 = require("../src/server/routes");
// An example endpoint You won't need this until Phase 2,
// so you can comment this out for now if you would like.
(0, vitest_1.describe)("GET /health", () => {
    (0, vitest_1.test)("reports the service name", async () => {
        const service = { name: "test" };
        const response = await (0, router_1.dispatch)(routes_1.routes, service, "GET", "/health", undefined);
        (0, vitest_1.expect)(response.status).to.equal(200);
        (0, vitest_1.expect)(response.body).to.deep.equal({ ok: true, service: "test" });
    });
    (0, vitest_1.test)("an unknown path is a 404 with an error body", async () => {
        const service = { name: "test" };
        const response = await (0, router_1.dispatch)(routes_1.routes, service, "GET", "/nothing", undefined);
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
//# sourceMappingURL=health.test.js.map