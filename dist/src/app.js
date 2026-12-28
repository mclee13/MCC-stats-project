"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wire = wire;
const mainDashboard_1 = require("./mainDashboard");
async function wire(document, api) {
    const mainDashboard = new mainDashboard_1.MainDashboard(document, api);
    await mainDashboard.start();
}
//# sourceMappingURL=app.js.map