"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/** biome-ignore-all lint/suspicious/noExplicitAny: <explanation> */
const vitest_1 = require("vitest");
const Events_1 = require("../src/Events");
const Playersandgames_1 = require("../src/Playersandgames");
const testClient_1 = require("../src/server/framework/testClient");
// An example endpoint You won't need this until Phase 2,
// so you can comment this out for now if you would like.
/*describe("GET /health", () => {
    test("reports the service name", async () => {
        const service: AppService = { name: "test" };
        const response = await dispatch(routes, service, "GET", "/health", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({ ok: true, service: "test" });
    });

    test("an unknown path is a 404 with an error body", async () => {
        const service: AppService = { name: "test" };
        const response = await dispatch(routes, service, "GET", "/nothing", undefined);
        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
});*/
let client;
let allPlayers = [];
let mcc1 = undefined;
let mcc2 = undefined;
let mcc3 = undefined;
let allEvents = [];
let players = undefined;
let events = undefined;
let make = undefined;
let prepare = undefined;
let scores = undefined;
let db = undefined;
(0, vitest_1.beforeEach)(async () => {
    allPlayers = [
        { name: "Smajor", igns: ["Smajor1995"] },
        { name: "Shubble", igns: ["ShubbleYT"] },
        { name: "Quig", igns: ["Quig"] },
        { name: "HBomb94", igns: ["HBomb94"] },
        { name: "PeteZahHutt", igns: ["PeteZahHutt"] },
        { name: "Tubbo", igns: ["Tubbo_", "Tubbo_Clone_"] },
    ];
    mcc1 = {
        name: "MCC1",
        abbrev: "1",
        date: new Date(2019, 10, 19),
        games: [
            "Hole in the Wall",
            "Parkour Warrior",
            "Rocket Spleef",
            "Ace Race",
            "Battle Box",
            "Bingo But Fast",
            "Build Mart",
            "Grid Runners",
        ],
        teams: [
            {
                name: "Red Rabbits",
                unmult: [1000, 2000, 800, 1200, 1400, 1200, 1300, 1300],
                mult: [1000, 3000, 1200, 2400, 2800, 3000, 3250, 3900],
            },
            {
                name: "Orange Ocelots",
                unmult: [1000, 2000, 800, 1000, 1200, 3000, 1450, 2200],
                mult: [1000, 3000, 1200, 2000, 2400, 7500, 3625, 6600],
            },
        ],
        players: [
            {
                name: "Smajor",
                ign: "Smajor1995",
                team: "Red Rabbits",
                scores: [400, 300, 500, 200, 300, 200, 200, 200],
            },
            {
                name: "Shubble",
                ign: "ShubbleYT",
                team: "Red Rabbits",
                scores: [111, 211, 411, 211, 111, 211, 311, 311],
            },
            {
                name: "Quig",
                ign: "Quig",
                team: "Orange Ocelots",
                scores: [500, 500, 500, 200, 400, 200, 300, 200],
            },
            {
                name: "HBomb94",
                ign: "HBomb94",
                team: "Orange Ocelots",
                scores: [411, 311, 211, 111, 311, 411, 211, 311],
            },
        ],
        dodgebolt: [],
    };
    mcc2 = {
        name: "MCC2",
        abbrev: "2",
        date: new Date(2022, 2, 30),
        games: [
            "Ace Race",
            "Railroad Rush",
            "Sands of Time",
            "Build Mart",
            "Grid Runners",
            "Hole in the Wall",
            "Meltdown",
            "Parkour Tag",
        ],
        teams: [
            {
                name: "Red Rabbits",
                unmult: [1500, 1200, 900, 500, 1100, 1000, 1600, 800],
                mult: [1500, 1800, 1350, 1000, 2200, 2500, 4000, 2400],
            },
            {
                name: "Orange Ocelots",
                unmult: [2100, 700, 900, 1000, 1000, 900, 1400, 1300],
                mult: [2100, 1050, 1350, 2000, 2000, 2250, 3500, 3900],
            },
        ],
        players: [
            {
                name: "Tubbo",
                ign: "Tubbo_",
                team: "Red Rabbits",
                scores: [200, 500, 300, 200, 100, 400, 400, 300],
            },
            {
                name: "Shubble",
                ign: "ShubbleYT",
                team: "Red Rabbits",
                scores: [211, 311, 411, 111, 411, 511, 511, 211],
            },
            {
                name: "Smajor",
                ign: "Smajor1995",
                team: "Orange Ocelots",
                scores: [500, 200, 200, 400, 300, 300, 100, 500],
            },
            {
                name: "HBomb94",
                ign: "HBomb94",
                team: "Orange Ocelots",
                scores: [511, 211, 211, 511, 611, 211, 111, 111],
            },
        ],
        dodgebolt: [],
    };
    mcc3 = {
        name: "MCC3",
        abbrev: "3",
        date: new Date(2025, 2, 30),
        games: [
            "Foot Race",
            "Sky Battle",
            "Bingo But Fast",
            "Build Mart",
            "Grid Runners",
            "Hole in the Wall",
            "Meltdown",
            "Parkour Tag",
        ],
        teams: [
            {
                name: "Red Rabbits",
                unmult: [400, 1300, 1700, 1900, 700, 2000, 1200, 500],
                mult: [400, 1950, 2550, 3800, 1400, 5000, 3000, 1500],
            },
            {
                name: "Orange Ocelots",
                unmult: [800, 700, 1000, 1600, 1200, 1100, 600, 1600],
                mult: [800, 1050, 1500, 3200, 2400, 2750, 1500, 4800],
            },
        ],
        players: [
            {
                name: "PeteZahHutt",
                ign: "PeteZahHutt",
                team: "Red Rabbits",
                scores: [400, 300, 500, 200, 300, 200, 200, 200],
            },
            {
                name: "Smajor",
                ign: "Smajor1995",
                team: "Red Rabbits",
                scores: [100, 200, 400, 200, 100, 200, 300, 300],
            },
            {
                name: "Quig",
                ign: "Quig",
                team: "Orange Ocelots",
                scores: [522, 322, 522, 222, 422, 222, 322, 222],
            },
            {
                name: "Tubbo",
                ign: "Tubbo_Clone_",
                team: "Orange Ocelots",
                scores: [400, 300, 200, 100, 300, 400, 200, 300],
            },
        ],
        dodgebolt: [],
    };
    allEvents = [mcc1, mcc2, mcc3];
    players = new Playersandgames_1.PlayerList();
    for (const first of allPlayers) {
        players.addPlayer(first.name, first.igns[0]);
    }
    players.addIgn("Tubbo", "Tubbo_Clone_");
    events = new Events_1.EventList();
    for (const first of allEvents) {
        events.makeEvent(first.name, first.abbrev, first.date);
        events.prepareEvent(first.abbrev, first.teams.map((team) => team.name), first.players.map((player) => ({ team: player.team, ign: player.ign })), players.getPlayers());
        events.importScores(first.abbrev, first.games, first.teams.map((team) => team.unmult), first.teams.map((team) => team.mult), first.players.map((player) => player.scores), first.teams.map((team) => team.name), first.teams.map((team) => team.result));
    }
    client = await (0, testClient_1.startTestClient)(events, players);
    make = { name: "MCC4", abbrev: "4", date: "2026-01-01" };
    prepare = {
        abbrev: "4",
        teams: [{ name: "Red Rabbits" }, { name: "Orange Ocelots" }],
        players: [
            { ign: "Smajor1995", team: "Red Rabbits" },
            { ign: "Quig", team: "Red Rabbits" },
            { ign: "PeteZahHutt", team: "Orange Ocelots" },
            { ign: "Tubbo_", team: "Orange Ocelots" },
        ],
    };
    scores = {
        abbrev: "4",
        games: [
            "Foot Race",
            "Sky Battle",
            "Bingo But Fast",
            "Build Mart",
            "Grid Runners",
            "Hole in the Wall",
            "Meltdown",
            "Parkour Tag",
        ],
        teams: [
            {
                name: "Red Rabbits",
                unmult: [400, 1300, 1700, 1900, 700, 2000, 1200, 500],
                mult: [400, 1950, 2550, 3800, 1400, 5000, 3000, 1500],
            },
            {
                name: "Orange Ocelots",
                unmult: [800, 700, 1000, 1600, 1200, 1100, 600, 1600],
                mult: [800, 1050, 1500, 3200, 2400, 2750, 1500, 4800],
            },
        ],
        players: [
            {
                name: "PeteZahHutt",
                ign: "PeteZahHutt",
                team: "Red Rabbits",
                scores: [400, 300, 500, 200, 300, 200, 200, 200],
            },
            {
                name: "Smajor",
                ign: "Smajor1995",
                team: "Red Rabbits",
                scores: [100, 200, 400, 200, 100, 200, 300, 300],
            },
            {
                name: "Quig",
                ign: "Quig",
                team: "Orange Ocelots",
                scores: [522, 322, 522, 222, 422, 222, 322, 222],
            },
            {
                name: "Tubbo",
                ign: "Tubbo_Clone_",
                team: "Orange Ocelots",
                scores: [400, 300, 200, 100, 300, 400, 200, 300],
            },
        ],
        dodgebolt: [
            { team: "Red Rabbits", roundWins: 3 },
            { team: "Orange Ocelots", roundWins: 1 },
        ],
    };
    db = {
        abbrev: 4,
        dodgebolt: [
            {
                team: "Red Rabbits",
                players: [
                    { hits: 3, misses: 2, dodges: 4, timesHit: 1 },
                    { hits: 3, misses: 2, dodges: 4, timesHit: 1 },
                ],
                roundWins: 3,
            },
            {
                team: "Orange Ocelots",
                players: [
                    { hits: 3, misses: 2, dodges: 4, timesHit: 1 },
                    { hits: 3, misses: 2, dodges: 4, timesHit: 1 },
                ],
                roundWins: 1,
            },
        ],
    };
});
(0, vitest_1.afterEach)(async () => {
    await client.stop();
});
(0, vitest_1.describe)("GET /players/:name/stats", () => {
    (0, vitest_1.test)("only from", async () => {
        const response = await client.get("/players/Smajor/stats?from=2021-01-01");
        (0, vitest_1.expect)(response.status).to.equal(200);
        (0, vitest_1.expect)(response.body).to.deep.equal([
            {
                average: 500,
                game: "Ace Race",
            },
            {
                average: 400,
                game: "Bingo But Fast",
            },
            {
                average: 300,
                game: "Build Mart",
            },
            {
                average: 200,
                game: "Grid Runners",
            },
            {
                average: 250,
                game: "Hole in the Wall",
            },
            {
                average: 200,
                game: "Meltdown",
            },
            {
                average: 400,
                game: "Parkour Tag",
            },
            {
                average: 200,
                game: "Railroad Rush",
            },
            {
                average: 200,
                game: "Sands of Time",
            },
            {
                average: 200,
                game: "Sky Battle",
            },
            {
                average: 100,
                game: "Foot Race",
            },
        ]);
    });
    (0, vitest_1.test)("from and to", async () => {
        const response = await client.get("/players/Smajor/stats?from=2021-01-01&to=2023-01-01");
        (0, vitest_1.expect)(response.status).to.equal(200);
        (0, vitest_1.expect)(response.body).to.deep.equal([
            {
                average: 500,
                game: "Ace Race",
            },
            {
                average: 400,
                game: "Build Mart",
            },
            {
                average: 300,
                game: "Grid Runners",
            },
            {
                average: 300,
                game: "Hole in the Wall",
            },
            {
                average: 100,
                game: "Meltdown",
            },
            {
                average: 500,
                game: "Parkour Tag",
            },
            {
                average: 200,
                game: "Railroad Rush",
            },
            {
                average: 200,
                game: "Sands of Time",
            },
        ]);
    });
    (0, vitest_1.test)("filtered list", async () => {
        const response = await client.get("/players/Smajor/stats?exclude=2,3");
        (0, vitest_1.expect)(response.status).to.equal(200);
        (0, vitest_1.expect)(response.body).to.deep.equal([
            {
                average: 200,
                game: "Ace Race",
            },
            {
                average: 300,
                game: "Battle Box",
            },
            {
                average: 200,
                game: "Bingo But Fast",
            },
            {
                average: 200,
                game: "Build Mart",
            },
            {
                average: 200,
                game: "Grid Runners",
            },
            {
                average: 400,
                game: "Hole in the Wall",
            },
            {
                average: 300,
                game: "Parkour Warrior",
            },
            {
                average: 500,
                game: "Rocket Spleef",
            },
        ]);
    });
    (0, vitest_1.test)("filtered list and to", async () => {
        const response = await client.get("/players/Smajor/stats?exclude=1&to=2023-01-01");
        (0, vitest_1.expect)(response.status).to.equal(200);
        (0, vitest_1.expect)(response.body).to.deep.equal([
            {
                average: 500,
                game: "Ace Race",
            },
            {
                average: 400,
                game: "Build Mart",
            },
            {
                average: 300,
                game: "Grid Runners",
            },
            {
                average: 300,
                game: "Hole in the Wall",
            },
            {
                average: 100,
                game: "Meltdown",
            },
            {
                average: 500,
                game: "Parkour Tag",
            },
            {
                average: 200,
                game: "Railroad Rush",
            },
            {
                average: 200,
                game: "Sands of Time",
            },
        ]);
    });
    (0, vitest_1.test)("an unknown player is a 404 with an error body", async () => {
        const response = await client.get("/players/Dimeax/stats");
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
(0, vitest_1.describe)("GET /events/:abbrev/eventpage", () => {
    (0, vitest_1.test)("gets event page", async () => {
        const response = await client.get("/events/1/eventpage");
        (0, vitest_1.expect)(response.status).to.equal(200);
        (0, vitest_1.expect)(response.body).to.deep.equal({
            carryPct: [
                {
                    carry: "22.55%",
                    name: "Smajor",
                },
                {
                    carry: "22.13%",
                    name: "Quig",
                },
                {
                    carry: "18.51%",
                    name: "Shubble",
                },
                {
                    carry: "18.09%",
                    name: "HBomb94",
                },
            ],
            gamesIndiv: [
                {
                    game: "Hole in the Wall",
                    scores: [
                        {
                            name: "Quig",
                            score: 500,
                        },
                        {
                            name: "HBomb94",
                            score: 411,
                        },
                        {
                            name: "Smajor",
                            score: 400,
                        },
                        {
                            name: "Shubble",
                            score: 111,
                        },
                    ],
                },
                {
                    game: "Parkour Warrior",
                    scores: [
                        {
                            name: "Quig",
                            score: 500,
                        },
                        {
                            name: "HBomb94",
                            score: 311,
                        },
                        {
                            name: "Smajor",
                            score: 300,
                        },
                        {
                            name: "Shubble",
                            score: 211,
                        },
                    ],
                },
                {
                    game: "Rocket Spleef",
                    scores: [
                        {
                            name: "Smajor",
                            score: 500,
                        },
                        {
                            name: "Quig",
                            score: 500,
                        },
                        {
                            name: "Shubble",
                            score: 411,
                        },
                        {
                            name: "HBomb94",
                            score: 211,
                        },
                    ],
                },
                {
                    game: "Ace Race",
                    scores: [
                        {
                            name: "Shubble",
                            score: 211,
                        },
                        {
                            name: "Smajor",
                            score: 200,
                        },
                        {
                            name: "Quig",
                            score: 200,
                        },
                        {
                            name: "HBomb94",
                            score: 111,
                        },
                    ],
                },
                {
                    game: "Battle Box",
                    scores: [
                        {
                            name: "Quig",
                            score: 400,
                        },
                        {
                            name: "HBomb94",
                            score: 311,
                        },
                        {
                            name: "Smajor",
                            score: 300,
                        },
                        {
                            name: "Shubble",
                            score: 111,
                        },
                    ],
                },
                {
                    game: "Bingo But Fast",
                    scores: [
                        {
                            name: "HBomb94",
                            score: 411,
                        },
                        {
                            name: "Shubble",
                            score: 211,
                        },
                        {
                            name: "Smajor",
                            score: 200,
                        },
                        {
                            name: "Quig",
                            score: 200,
                        },
                    ],
                },
                {
                    game: "Build Mart",
                    scores: [
                        {
                            name: "Shubble",
                            score: 311,
                        },
                        {
                            name: "Quig",
                            score: 300,
                        },
                        {
                            name: "HBomb94",
                            score: 211,
                        },
                        {
                            name: "Smajor",
                            score: 200,
                        },
                    ],
                },
                {
                    game: "Grid Runners",
                    scores: [
                        {
                            name: "Shubble",
                            score: 311,
                        },
                        {
                            name: "HBomb94",
                            score: 311,
                        },
                        {
                            name: "Smajor",
                            score: 200,
                        },
                        {
                            name: "Quig",
                            score: 200,
                        },
                    ],
                },
            ],
            gamesTeam: [
                {
                    game: "Hole in the Wall",
                    scores: [
                        {
                            name: "Red Rabbits",
                            score: 1000,
                        },
                        {
                            name: "Orange Ocelots",
                            score: 1000,
                        },
                    ],
                },
                {
                    game: "Parkour Warrior",
                    scores: [
                        {
                            name: "Red Rabbits",
                            score: 2000,
                        },
                        {
                            name: "Orange Ocelots",
                            score: 2000,
                        },
                    ],
                },
                {
                    game: "Rocket Spleef",
                    scores: [
                        {
                            name: "Red Rabbits",
                            score: 800,
                        },
                        {
                            name: "Orange Ocelots",
                            score: 800,
                        },
                    ],
                },
                {
                    game: "Ace Race",
                    scores: [
                        {
                            name: "Red Rabbits",
                            score: 1200,
                        },
                        {
                            name: "Orange Ocelots",
                            score: 1000,
                        },
                    ],
                },
                {
                    game: "Battle Box",
                    scores: [
                        {
                            name: "Red Rabbits",
                            score: 1400,
                        },
                        {
                            name: "Orange Ocelots",
                            score: 1200,
                        },
                    ],
                },
                {
                    game: "Bingo But Fast",
                    scores: [
                        {
                            name: "Orange Ocelots",
                            score: 3000,
                        },
                        {
                            name: "Red Rabbits",
                            score: 1200,
                        },
                    ],
                },
                {
                    game: "Build Mart",
                    scores: [
                        {
                            name: "Orange Ocelots",
                            score: 1450,
                        },
                        {
                            name: "Red Rabbits",
                            score: 1300,
                        },
                    ],
                },
                {
                    game: "Grid Runners",
                    scores: [
                        {
                            name: "Orange Ocelots",
                            score: 2200,
                        },
                        {
                            name: "Red Rabbits",
                            score: 1300,
                        },
                    ],
                },
            ],
            multipliedTeam: [
                {
                    name: "Orange Ocelots",
                    score: 27325,
                },
                {
                    name: "Red Rabbits",
                    score: 20550,
                },
            ],
            unmultipliedIndiv: [
                {
                    name: "Quig",
                    score: 2800,
                },
                {
                    name: "Smajor",
                    score: 2300,
                },
                {
                    name: "HBomb94",
                    score: 2288,
                },
                {
                    name: "Shubble",
                    score: 1888,
                },
            ],
            unmultipliedTeam: [
                {
                    name: "Orange Ocelots",
                    score: 12650,
                },
                {
                    name: "Red Rabbits",
                    score: 10200,
                },
            ],
        });
    });
    (0, vitest_1.test)("an unknown event is a 404 with an error body", async () => {
        const response = await client.get("/events/5/stats");
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
(0, vitest_1.describe)("POST /events/:abbrev/make", () => {
    (0, vitest_1.test)("makes and persists event", async () => {
        const response = await client.post("/events/4/make", make);
        (0, vitest_1.expect)(response.status).to.equal(201);
        (0, vitest_1.expect)(response.body).to.deep.equal({ abbrev: "4", date: "2026-01-01", name: "MCC4" });
        await client.restart();
        const page = await client.get("/events/4/eventpage");
        (0, vitest_1.expect)(page.status).to.equal(200);
    });
    (0, vitest_1.test)("poorly formatted body is a 400", async () => {
        const response = await client.post("/events/4/make", { hits: 3, misses: 2, dodges: 4, timesHit: 1 });
        (0, vitest_1.expect)(response.status).to.equal(400);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
(0, vitest_1.describe)("POST /events/:abbrev/prepare", () => {
    (0, vitest_1.test)("prepares and persists event", async () => {
        await client.post("/events/4/make", make);
        const response = await client.post("/events/4/prepare", prepare);
        (0, vitest_1.expect)(response.status).to.equal(200);
        await client.restart();
        const page = await client.get("/events/4/eventpage");
        (0, vitest_1.expect)(page.status).to.equal(200);
    });
    (0, vitest_1.test)("an unknown event is a 404 with an error body", async () => {
        const response = await client.post("/events/5/prepare", prepare);
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
(0, vitest_1.describe)("POST /events/:abbrev/scores", () => {
    (0, vitest_1.test)("imports and persists event's scores", async () => {
        await client.post("/events/4/make", make);
        await client.post("/events/4/prepare", prepare);
        const response = await client.post("/events/4/scores", scores);
        (0, vitest_1.expect)(response.status).to.equal(200);
        await client.restart();
        const page = await client.get("/events/4/eventpage");
        (0, vitest_1.expect)(page.status).to.equal(200);
    });
    (0, vitest_1.test)("an unknown event is a 404 with an error body", async () => {
        const response = await client.post("/events/5/scores", scores);
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
(0, vitest_1.describe)("POST /events/:abbrev/dodgebolt", () => {
    (0, vitest_1.test)("imports and persists event's dodgebolt", async () => {
        await client.post("/events/4/make", make);
        await client.post("/events/4/prepare", prepare);
        await client.post("/events/4/scores", scores);
        const response = await client.post("/events/4/dodgebolt", db);
        (0, vitest_1.expect)(response.status).to.equal(400);
        await client.restart();
        const page = await client.get("/events/4/eventpage");
        (0, vitest_1.expect)(page.status).to.equal(200);
    });
    (0, vitest_1.test)("an unknown event is a 404 with an error body", async () => {
        const response = await client.post("/events/5/dodgebolt", db);
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
(0, vitest_1.describe)("persistence - loading bad file", () => {
    (0, vitest_1.test)("bad file causes 404", async () => {
        const badclient = await (0, testClient_1.badTestClient)(events, players);
        const response = await badclient.get("/players/MCC1/stats");
        (0, vitest_1.expect)(response.status).to.equal(404);
    });
});
(0, vitest_1.describe)("POST /players/:name/add", () => {
    (0, vitest_1.test)("adds and persists player", async () => {
        const response = await client.post("/players/Dream/add", "Dream");
        (0, vitest_1.expect)(response.status).to.equal(201);
        await client.restart();
        const stats = await client.get("/players/Dream/stats");
        (0, vitest_1.expect)(stats.status).to.equal(200);
    });
    (0, vitest_1.test)("an already existing player name is a 400 with an error body", async () => {
        const response = await client.post("/players/Smajor/add", "NewName");
        (0, vitest_1.expect)(response.status).to.equal(400);
        (0, vitest_1.expect)(response.body).to.have.property("error");
    });
});
(0, vitest_1.describe)("POST /players/:name/change", () => {
    (0, vitest_1.test)("changes and persists player name", async () => {
        const response = await client.post("/players/Smajor/change", "Scott");
        (0, vitest_1.expect)(response.status).to.equal(200);
        await client.restart();
        const stats = await client.get("/players/Scott/stats");
        (0, vitest_1.expect)(stats.status).to.equal(200);
    });
    (0, vitest_1.test)("an unknown player is a 404 with an error body", async () => {
        const response = await client.post("/players/UnknownPlayer/change", "NewName");
        (0, vitest_1.expect)(response.status).to.equal(404);
        (0, vitest_1.expect)(response.body).to.have.property("error").that.is.a("string");
    });
});
//# sourceMappingURL=handlers.test.js.map