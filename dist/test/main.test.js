"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/*
describe("makeEvent", () => {
    test("duplicate name returns error", () => {
        expect(makeEvent("MCC1", "E", new Date(2026, 2, 30)).ok).toEqual(false);
    });

    test("duplicate abbreviation returns error", () => {
        expect(makeEvent("MCC4", "3", new Date(2026, 2, 30)).ok).toEqual(false);
    });

    test("ok = true when name/abbrev aren't duplicates", () => {
        expect(makeEvent("MCC4", "4", new Date(2026, 2, 30)).ok).toEqual(true);
    });

    test("allEvents is updated when name/abbrev aren't duplicates", () => {
        makeEvent("MCC4", "4", new Date(2026, 2, 30));
        expect(allEvents.length).toEqual(4);
    });
});

describe("makePlayers", () => {
    test("duplicate name returns error", () => {
        expect(makePlayers(["Seapeekay", "Tubbo"], ["Seapeekay", "Tubbo"]).ok).toEqual(false);
    });

    test("duplicate IGN returns error", () => {
        expect(makePlayers(["Seapeekay", "Tubbo_"], ["Seapeekay", "Tubbo_"]).ok).toEqual(false);
    });

    test("mismatched name and ign lengths returns error", () => {
        expect(makePlayers(["Seapeekay", "Tubbo_"], ["Seapeekay"]).ok).toEqual(false);
    });

    test("ok = true when preconditions are met", () => {
        expect(makePlayers(["Seapeekay", "Technoblade"], ["Seapeekay", "Technoblade"]).ok).toEqual(true);
    });

    test("players added to allPlayers when preconditions are met", () => {
        makePlayers(["Seapeekay", "Technoblade"], ["Seapeekay", "Technoblade"]);
        expect(allPlayers.length).toEqual(8);
    });
});

describe("prepareEvent", () => {
    test("chosen event doesn't exist", () => {
        makeEvent("MCC14", "14", new Date(2026, 2, 30));
        expect(
            prepareEvent(
                "5",
                ["Red Rabbits", "Orange Ocelots"],
                [
                    { team: "Red Rabbits", ign: "Smajor1995" },
                    { team: "Red Rabbits", ign: "HBomb94" },
                    { team: "Orange Ocelots", ign: "Quig" },
                    { team: "Orange Ocelots", ign: "PeteZahHutt" },
                ],
            ).ok,
        ).toEqual(false);
    });

    test("duplicate igns in player list", () => {
        makeEvent("MCC24", "24", new Date(2026, 2, 30));
        expect(
            prepareEvent(
                "24",
                ["Red Rabbits", "Orange Ocelots"],
                [
                    { team: "Red Rabbits", ign: "Smajor1995" },
                    { team: "Red Rabbits", ign: "HBomb94" },
                    { team: "Orange Ocelots", ign: "HBomb94" },
                    { team: "Orange Ocelots", ign: "PeteZahHutt" },
                ],
            ).ok,
        ).toEqual(false);
    });

    test("ign not found in allPlayers", () => {
        makeEvent("MCC224", "224", new Date(2026, 2, 30));
        expect(
            prepareEvent(
                "224",
                ["Red Rabbits", "Orange Ocelots"],
                [
                    { team: "Red Rabbits", ign: "Smajor1995" },
                    { team: "Red Rabbits", ign: "HBomb94" },
                    { team: "Orange Ocelots", ign: "Dream" },
                    { team: "Orange Ocelots", ign: "PeteZahHutt" },
                ],
            ).ok,
        ).toEqual(false);
    });

    test("ok = true when preconditions are met", () => {
        makeEvent("MCC34", "34", new Date(2026, 2, 30));
        expect(
            prepareEvent(
                "34",
                ["Red Rabbits", "Orange Ocelots"],
                [
                    { team: "Red Rabbits", ign: "Smajor1995" },
                    { team: "Red Rabbits", ign: "HBomb94" },
                    { team: "Orange Ocelots", ign: "Quig" },
                    { team: "Orange Ocelots", ign: "PeteZahHutt" },
                ],
            ).ok,
        ).toEqual(true);
    });

    test("players are added when preconditions are met", () => {
        makeEvent("MCC5", "5", new Date(2026, 2, 30));
        prepareEvent(
            "5",
            ["Red Rabbits", "Orange Ocelots"],
            [
                { team: "Red Rabbits", ign: "Smajor1995" },
                { team: "Red Rabbits", ign: "HBomb94" },
                { team: "Orange Ocelots", ign: "Quig" },
                { team: "Orange Ocelots", ign: "PeteZahHutt" },
            ],
        );
        expect(allEvents.find((event: Event) => (event.abbrev = "5"))?.players.length).toEqual(4);
    });

    test("teams are added when preconditions are met", () => {
        makeEvent("MCC6", "6", new Date(2026, 2, 30));
        prepareEvent(
            "6",
            ["Red Rabbits", "Orange Ocelots"],
            [
                { team: "Red Rabbits", ign: "Smajor1995" },
                { team: "Red Rabbits", ign: "HBomb94" },
                { team: "Orange Ocelots", ign: "Quig" },
                { team: "Orange Ocelots", ign: "PeteZahHutt" },
            ],
        );
        expect(allEvents.find((event: Event) => (event.abbrev = "6"))?.teams.length).toEqual(2);
    });
});

describe("importScores", () => {
    test("chosen event doesn't exist", () => {
        makeEvent("MCC44", "44", new Date(2026, 2, 30));
        prepareEvent(
            "44",
            ["Red Rabbits", "Orange Ocelots"],
            [
                { team: "Red Rabbits", ign: "Smajor1995" },
                { team: "Red Rabbits", ign: "HBomb94" },
                { team: "Orange Ocelots", ign: "Quig" },
                { team: "Orange Ocelots", ign: "PeteZahHutt" },
            ],
        );
        expect(
            importScores(
                "444",
                ["Ace Race", "Battle Box"],
                [
                    [1400, 700],
                    [600, 1300],
                    [300, 200],
                    [400, 200],
                    [100, 500],
                    [300, 200],
                ],
                [],
                [],
            ).ok,
        ).toEqual(false);
    });

    test("scores are not equal in length to teams + players", () => {
        makeEvent("MCC4444", "4444", new Date(2026, 2, 30));
        prepareEvent(
            "4444",
            ["Red Rabbits", "Orange Ocelots"],
            [
                { team: "Red Rabbits", ign: "Smajor1995" },
                { team: "Red Rabbits", ign: "HBomb94" },
                { team: "Orange Ocelots", ign: "Quig" },
                { team: "Orange Ocelots", ign: "PeteZahHutt" },
            ],
        );
        expect(
            importScores(
                "4444",
                ["Ace Race", "Battle Box"],
                [
                    [1400, 700],
                    [600, 1300],
                    [400, 200],
                    [100, 500],
                    [300, 200],
                ],
                [],
                [],
            ).ok,
        ).toEqual(false);
    });

    test("ok = true when preconditions are met", () => {
        makeEvent("MCC8", "8", new Date(2026, 2, 30));
        prepareEvent(
            "8",
            ["Red Rabbits", "Orange Ocelots"],
            [
                { team: "Red Rabbits", ign: "Smajor1995" },
                { team: "Red Rabbits", ign: "HBomb94" },
                { team: "Orange Ocelots", ign: "Quig" },
                { team: "Orange Ocelots", ign: "PeteZahHutt" },
            ],
        );
        expect(
            importScores(
                "8",
                ["Ace Race", "Battle Box"],
                [
                    [1400, 700],
                    [600, 1300],
                    [300, 200],
                    [400, 200],
                    [100, 500],
                    [300, 200],
                ],
                [],
                [],
            ).ok,
        ).toEqual(true);
    });

    test("scores are updated when preconditions are met", () => {
        makeEvent("MCCAS", "AS", new Date(2026, 2, 30));
        prepareEvent(
            "AS",
            ["Red Rabbits", "Orange Ocelots"],
            [
                { team: "Red Rabbits", ign: "Smajor1995" },
                { team: "Red Rabbits", ign: "HBomb94" },
                { team: "Orange Ocelots", ign: "Quig" },
                { team: "Orange Ocelots", ign: "PeteZahHutt" },
            ],
        );
        importScores(
            "AS",
            ["Ace Race", "Battle Box"],
            [
                [1400, 700],
                [600, 1300],
                [300, 200],
                [400, 200],
                [100, 500],
                [300, 200],
            ],
            [],
            [],
        );
        expect(allEvents.find((event: Event) => (event.name = "MCCAS"))?.players[2].scores[1]).toEqual(500);
    });
});

describe("avgStatsByDate", () => {
    test("player not in allPlayers", () => {
        expect(avgStatsByDate("Dream", new Date(2016, 2, 30), new Date(2024, 2, 30)).ok).toEqual(false);
    });

    test("from later than to", () => {
        expect(avgStatsByDate("Smajor", new Date(2026, 2, 30), new Date(2024, 2, 30)).ok).toEqual(false);
    });

    test("functions properly", () => {
        expect(avgStatsByDate("Smajor", new Date(2022, 2, 30), new Date(2026, 2, 30))).toEqual({
            ok: true,
            value: [
                { game: "Ace Race", average: 500 },
                { game: "Bingo But Fast", average: 400 },
                { game: "Build Mart", average: 300 },
                { game: "Grid Runners", average: 200 },
                { game: "Hole in the Wall", average: 250 },
                { game: "Meltdown", average: 200 },
                { game: "Parkour Tag", average: 400 },
                { game: "Railroad Rush", average: 200 },
                { game: "Sands of Time", average: 200 },
                { game: "Sky Battle", average: 200 },
                { game: "Foot Race", average: 100 },
            ],
        });
    });
});

describe("avgStatsByHand", () => {
    test("player not in allPlayers", () => {
        expect(avgStatsByHand("Dream", ["1"]).ok).toEqual(false);
    });

    test("functions properly", () => {
        expect(
            avgStatsByHand("Smajor", ["1", "4", "5", "6", "7", "8", "9", "AS", "14", "24", "34", "44", "224", "444", "4444"]),
        ).toEqual({
            ok: true,
            value: [
                { game: "Ace Race", average: 500 },
                { game: "Bingo But Fast", average: 400 },
                { game: "Build Mart", average: 300 },
                { game: "Grid Runners", average: 200 },
                { game: "Hole in the Wall", average: 250 },
                { game: "Meltdown", average: 200 },
                { game: "Parkour Tag", average: 400 },
                { game: "Railroad Rush", average: 200 },
                { game: "Sands of Time", average: 200 },
                { game: "Sky Battle", average: 200 },
                { game: "Foot Race", average: 100 },
            ],
        });
    });
});

describe("getScores", () => {
    test("chosen event doesn't exist", () => {
        expect(events.getScores("G")).toEqual(false);
    });

    test("unmultiplied works as intended (team)", () => {
        const summary = eventPage("1");
        if (summary.ok) {
            expect(summary.value.unmultiplied[1].score).toEqual(10200);
        }
    });

    test("unmultiplied works as intended (indiv)", () => {
        const summary = eventPage("1");
        if (summary.ok) {
            expect(summary.value.unmultiplied[3].score).toEqual(2464);
        }
    });

    test("multiplied works as intended (team)", () => {
        const summary = eventPage("1");
        if (summary.ok) {
            expect(summary.value.multiplied[1].score).toEqual(20550);
        }
    });

    test("multiplied works as intended (indiv)", () => {
        const summary = eventPage("1");
        if (summary.ok) {
            expect(summary.value.multiplied[3].score).toEqual(4880);
        }
    });

    test("games works as intended", () => {
        const summary = eventPage("1");
        if (summary.ok) {
            expect(summary.value.games[1]).toEqual({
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
                    {
                        name: "HBomb94",
                        score: 333,
                    },
                    {
                        name: "Quig",
                        score: 322,
                    },
                    {
                        name: "Smajor1995",
                        score: 300,
                    },
                    {
                        name: "ShubbleYT",
                        score: 211,
                    },
                ],
            });
        }
    });
});
*/
//# sourceMappingURL=main.test.js.map