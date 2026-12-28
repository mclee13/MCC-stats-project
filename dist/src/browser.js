"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const HttpApi_1 = require("./client/HttpApi");
(0, app_1.wire)(document, new HttpApi_1.HttpApi((url, init) => fetch(url, init))).catch((error) => {
    document.body.textContent = "The dashboard could not start: " + String(error);
});
//# sourceMappingURL=browser.js.map