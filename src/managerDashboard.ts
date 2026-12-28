/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: <explanation> */
import { HttpApi } from "./client/HttpApi";
import { requireElement } from "./dom";
import { Game } from "./stats";

export class ManagerDashboard {
    private readonly makeEventButton: HTMLButtonElement;
    private readonly makeEventName: HTMLInputElement;
    private readonly makeEventAbbrev: HTMLInputElement;
    private readonly makeEventDate: HTMLInputElement;
    private readonly inputStatsButton: HTMLButtonElement;
    private readonly inputStatsFields: HTMLElement;
    private readonly inputStatsPasteButton: HTMLButtonElement;
    private readonly inputStatsAddRowButton: HTMLButtonElement;
    private readonly inputPlayersButton: HTMLButtonElement;
    private readonly inputPlayersFields: HTMLElement;
    private readonly inputPlayersPasteButton: HTMLButtonElement;
    private readonly inputPlayersAddRowButton: HTMLButtonElement;
    private readonly changeNameButton: HTMLButtonElement;
    private readonly changeNameOld: HTMLInputElement;
    private readonly changeNameNew: HTMLInputElement;
    private readonly document: Document;
    private readonly api: HttpApi;

    public constructor(document: Document, api: HttpApi) {
        this.makeEventButton = requireElement<HTMLButtonElement>(document, "#make-event-button");
        this.makeEventName = requireElement<HTMLInputElement>(document, "#make-event-name");
        this.makeEventAbbrev = requireElement<HTMLInputElement>(document, "#make-event-abbrev");
        this.makeEventDate = requireElement<HTMLInputElement>(document, "#make-event-date");
        this.inputStatsButton = requireElement<HTMLButtonElement>(document, "#input-stats-button");
        this.inputStatsFields = requireElement<HTMLElement>(document, "#input-stats-fields");
        this.inputStatsPasteButton = requireElement<HTMLButtonElement>(document, "#input-stats-paste-button");
        this.inputStatsAddRowButton = requireElement<HTMLButtonElement>(document, "#input-stats-add-row-button");
        this.inputPlayersButton = requireElement<HTMLButtonElement>(document, "#input-players-button");
        this.inputPlayersFields = requireElement<HTMLElement>(document, "#input-players-fields");
        this.inputPlayersPasteButton = requireElement<HTMLButtonElement>(document, "#input-players-paste-button");
        this.inputPlayersAddRowButton = requireElement<HTMLButtonElement>(document, "#input-players-add-row-button");
        this.changeNameButton = requireElement<HTMLButtonElement>(document, "#change-name-button");
        this.changeNameOld = requireElement<HTMLInputElement>(document, "#change-name-old");
        this.changeNameNew = requireElement<HTMLInputElement>(document, "#change-name-new");
        this.document = document;
        this.api = api;
    }

    public async start(): Promise<void> {
        try{
        const summary = await this.api.getEventSummary("1");
        void summary
        } catch {} finally {
        this.makeEventButton.addEventListener("click", async (): Promise<void> => {
            const name = this.makeEventName.value;
            const abbrev = this.makeEventAbbrev.value;
            const date = this.makeEventDate.value;
            if(!name || !abbrev || !date) {
                alert("Please fill in all fields.");
                return;
            }
            const result = await this.api.makeEvent(name, abbrev, date);
            if(!result.ok) {
                alert(`Error: ${result.error}`);
            } else {
                alert("event created successfully");
            }
        });
        this.inputStatsButton.addEventListener("click", async (): Promise<void> => {
            const firstCell = this.inputStatsFields.children[0].children[0];
            if(firstCell instanceof HTMLInputElement && firstCell.value !== "") {
            const abbrev = firstCell.value;
            if(!abbrev) {
                alert("Event abbreviation is required.");
                return;
            }
            const prepData = this.eventPreparer();
            await this.api.prepareEvent(abbrev, prepData.teams, prepData.players);
            const cell = this.inputStatsFields.children[0].children[2];
            if(cell instanceof HTMLInputElement && cell.value !== "") {
                const scoreData = this.eventScorer();
                await this.api.importScores(abbrev, scoreData.games, scoreData.teams, scoreData.players, scoreData.dodgebolt);
            }
            alert("stats added successfully");
        }
        });
        this.addInputStatsRow();
        this.inputStatsAddRowButton.addEventListener("click", (): void => {
            this.addInputStatsRow();
        });
        this.inputStatsPasteButton.addEventListener("click", async (): Promise<void> => {
            const pasteData = await navigator.clipboard.readText();
            if(!pasteData) {
                alert("No data provided.");
                return;
            }
            const parsedData = pasteData.trim().split(/\r?\n/).map(line => line.split("\t"));
            for (let i = 0; i < parsedData.length; i++) {
                this.addInputStatsRow();
                const row = parsedData[i];
                if(row.length > 19) {
                    row.splice(19);
                }
                for (let j = 0; j < row.length; j++) {
                    const cell = this.inputStatsFields.children[i].children[j];
                    if(cell instanceof HTMLInputElement) {
                        cell.value = row[j];
                    }
                }
            }
        });
        this.inputPlayersButton.addEventListener("click", async (): Promise<void> => {
            const inputs: NodeListOf<HTMLInputElement> = document.querySelectorAll(".pic");
            const values = Array.from(inputs).map(input => input.value);
            const grid: string[][] = [];
            let i = 0;
            let j = 0;
            for (const value of values) {
                if(i === 0) {
                    grid.push([]);
                }
                grid[j].push(value);
                i = i + 1;
                if(i >= 2) {
                    i = 0;
                    j = j + 1;
                }
            }
            await Promise.all(grid.map((row) => {
                const name = row[0];
                const ign = row[1];
                try {
                    this.api.addPlayer(name, ign);
                } catch (error) {
                    alert(`Error: ${error}`);
                    //put addIgn here when that's ready!!!!
                }
            }));
            alert("players added successfully");

            /*const results = await Promise.all(
    grid.map(([name, ign]) => this.api.addPlayer(name, ign)),
);

const failed = results.find((result) => !result.ok);
if (failed && !failed.ok) {
    alert(`Could not add players: ${failed.error}`);
    return;
}

alert("Players added successfully");*/
        });
        this.inputPlayersPasteButton.addEventListener("click", async (): Promise<void> => {
            const pasteData = await navigator.clipboard.readText();
            if(!pasteData) {
                alert("No data provided.");
                return;
            }
            const parsedData = pasteData.trim().split(/\r?\n/).map(line => line.split("\t"));
            for (let i = 0; i < parsedData.length; i++) {
                this.addInputPlayersRow();
                const row = parsedData[i];
                if(row.length > 2) {
                    row.splice(2);
                }
                for (let j = 0; j < row.length; j++) {
                    const cell = this.inputPlayersFields.children[i].children[j];
                    if(cell instanceof HTMLInputElement){
                        cell.value=row[j];
                    }
                }
            }
        });
        this.addInputPlayersRow();
        this.inputPlayersAddRowButton.addEventListener("click", (): void => {
            this.addInputPlayersRow();
        });
        this.changeNameButton.addEventListener("click", (): void => {
            const oldName = this.changeNameOld.value;
            const newName = this.changeNameNew.value;
            if(oldName !== undefined && newName !== undefined) {
                this.api.changeName(oldName, newName);
                alert("name changed successfully");
            }
        });
    }
    }

    public addInputStatsRow(): void {
        /*const row = requireElement<HTMLElement>(this.document, "#event-row");
        for (let i = 0; i < 19; i++) {
            row.appendChild(requireElement<HTMLInputElement>(this.document, "#event-input-cell"));
        }
        this.inputStatsFields.appendChild(row);*/
        const source = this.inputStatsFields.lastElementChild;
    if (!(source instanceof HTMLElement)) {
        throw new Error("Cannot add a stats row: no row to copy.");
    }

    const row = source.cloneNode(true) as HTMLElement;
    row.removeAttribute("id");

    for (const input of row.querySelectorAll("input")) {
        input.removeAttribute("id");
        input.value = "";
    }

    this.inputStatsFields.appendChild(row);
    }

    public eventPreparer(): {teams: { name: string }[], players: {team: string, ign: string}[]} {
        let team = "";
        const inputTeams = [];
        const inputPlayers = [];
        for (let i = 1; i < this.inputStatsFields.children.length; i++) {
            const cell = this.inputStatsFields.children[i].children[0];
            const cell2 = this.inputStatsFields.children[i].children[1];
            if (cell instanceof HTMLInputElement && cell.value !== "") {
                team = cell.value;
            }
            if (cell2 instanceof HTMLInputElement && cell2.value === "TEAM TOTAL") {
                inputTeams.push({ name: team });
            } else if (cell2 instanceof HTMLInputElement && cell2.value !== "" && cell2.value !== "Dodgebolt") {
                inputPlayers.push({ team: team, ign: cell2.value });
            }
        }
        return { teams: inputTeams, players: inputPlayers };
    }

    public eventScorer(): {games: Game[], teams: {unmult: number[]; mult: number[] }[], players: {scores: number[]}[], dodgebolt: {team: string, roundWins: number}[]} {
        const inputGames: Game[] = [];
        const inputTeams: {unmult: number[]; mult: number[] }[] = [];
        const inputPlayers: {scores: number[]}[] = [];
        const inputDodgebolt: {team: string, roundWins: number}[] = [];
        for (let i = 2; i < 10; i++) {
            const cell = this.inputStatsFields.children[0].children[i];
            if (cell instanceof HTMLInputElement && cell.value !== "") {
                inputGames.push(cell.value as Game);
            }
        }
        for (let j = 1; j < this.inputStatsFields.children.length - 1; j++) {
            const row = this.inputStatsFields.children[j];
            const cell = row.children[1];
            if (cell instanceof HTMLInputElement && cell.value !== "") {
                if (cell.value === "TEAM TOTAL") {
                    const unmult = [];
                    const mult = [];
                    for (let i = 2; i < 10; i++) {
                        const val1 = row.children[i];
                        if (val1 instanceof HTMLInputElement && val1.value !== "" && !isNaN(Number(val1.value))) {
                            unmult.push(Number(val1.value));
                        }
                        const val2 = row.children[i + 9];
                        if (val2 instanceof HTMLInputElement && val2.value !== "" && !isNaN(Number(val2.value))) {
                            mult.push(Number(val2.value));
                        }
                    }
                    inputTeams.push({ unmult: unmult, mult: mult});
                } else if (cell.value === "Dodgebolt") {
                    for (let i = 2; i < 16; i += 2) {
                        const cell1 = row.children[i];
                        const cell2 = row.children[i + 1];
                        if (cell1 instanceof HTMLInputElement && cell1.value !== "" && cell2 instanceof HTMLInputElement && cell2.value !== "") {
                            inputDodgebolt.push({ team: cell1.value, roundWins: Number(cell2.value) });
                        }
                    }
                } else {
                    const scores = [];
                    for (let i = 2; i < 10; i++) {
                        const val = row.children[i];
                        if (val instanceof HTMLInputElement) {
                            if (val.value !== "" && !isNaN(Number(val.value))) {
                                scores.push(Number(val.value));
                            }
                        }
                    }
                    inputPlayers.push({ scores: scores });
                }
            }
        }
        return { games: inputGames, teams: inputTeams, players: inputPlayers, dodgebolt: inputDodgebolt };
    }

    public addInputPlayersRow(): void {
        /*const row = requireElement<HTMLElement>(this.document, "#player-row");
        for (let i = 0; i < 2; i++) {
            row.appendChild(requireElement<HTMLInputElement>(this.document, "#player-input-cell"));
        }
        this.inputPlayersFields.appendChild(row);*/
        const source = this.inputPlayersFields.lastElementChild;
    if (!(source instanceof HTMLElement)) {
        throw new Error("Cannot add a players row: no row to copy.");
    }

    const row = source.cloneNode(true) as HTMLElement;
    row.removeAttribute("id");

    for (const input of row.querySelectorAll("input")) {
        input.removeAttribute("id");
        input.value = "";
    }

    this.inputPlayersFields.appendChild(row);
    }
}