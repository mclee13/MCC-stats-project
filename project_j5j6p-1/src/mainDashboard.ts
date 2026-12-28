/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: <explanation> */
import { EventSummary, PlayerSummary } from "./client/api";
import { HttpApi } from "./client/HttpApi";
import { requireElement } from "./dom";
import { ManagerDashboard } from "./managerDashboard";

export class MainDashboard {
    private readonly eventField: HTMLInputElement;
    private readonly event: HTMLButtonElement;
    private readonly playerField: HTMLInputElement;
    private readonly player: HTMLButtonElement;
    private readonly from: HTMLInputElement;
    private readonly to: HTMLInputElement;
    private readonly exclude: HTMLInputElement;
    //private readonly manageEvents: HTMLButtonElement;
    private readonly table: HTMLTableElement;
    private readonly thead: HTMLTableSectionElement;
    private readonly tbody: HTMLTableSectionElement;
    private readonly document: Document;
    private readonly api: HttpApi;

    public constructor(document: Document, api: HttpApi) {
        this.event = requireElement<HTMLButtonElement>(document, "#event");
        this.eventField = requireElement<HTMLInputElement>(document, "#event-field");
        this.player = requireElement<HTMLButtonElement>(document, "#player");
        this.playerField = requireElement<HTMLInputElement>(document, "#player-field");
        this.from = requireElement<HTMLInputElement>(document, "#from");
        this.to = requireElement<HTMLInputElement>(document, "#to");
        this.exclude = requireElement<HTMLInputElement>(document, "#exclude");
        //this.manageEvents = requireElement<HTMLButtonElement>(document, "#manage-events");
        this.table = requireElement<HTMLTableElement>(document, "#table");
        this.thead = document.createElement("thead");
        this.tbody = document.createElement("tbody");
        this.document = document;
        this.api = api;
    }

    public async start(): Promise<void> {
        try{
        const summary = await this.api.getEventSummary("1");
        void summary
        } catch {} finally {
        this.event.addEventListener("click", async (): Promise<void> => {
            const abbrev = this.eventField.value;
            const data = await this.api.getEventSummary(abbrev);
            if(data.ok) {
                this.eventTable(data.value);
                alert("loaded event")
            } else {
                alert("failed to find event");
            }
        });
        this.player.addEventListener("click", async (): Promise<void> => {
            await this.showPlayerStats();
        });
        this.from.addEventListener("change", async (): Promise<void> => {
            await this.showPlayerStats();
        });
        this.to.addEventListener("change", async (): Promise<void> => {
            await this.showPlayerStats();
        });
        this.exclude.addEventListener("change", async (): Promise<void> => {
            await this.showPlayerStats();
        });
        //this.manageEvents.addEventListener("click", (): void => {
            //const managerDashboard = new ManagerDashboard(this.document, this.api);
            //managerDashboard.start();
        //});
        const managerDashboard = new ManagerDashboard(this.document, this.api);
        await managerDashboard.start();
        }
    }

    public async showPlayerStats(): Promise<void> {
        const name = this.playerField.value;
        let from = "1970-01-01";
        if (this.from.value !== "") {
            from = this.from.value;
        }
        let to = "9999-01-01"; 
        if (this.to.value !== "") {
            to = this.to.value;
        }
        const exclude = this.exclude.value.split(",").map((s) => s.trim()).filter((s) => s !== "");
        const data = await this.api.getPlayerStats(name, exclude, from, to);
        if(data.ok) {
            this.playerTable(data.value);
        }
    }

    public playerTable(data: PlayerSummary): void {
        const tr = document.createElement("tr");
        const th1 = document.createElement("th");
        th1.textContent = "Game";
        tr.appendChild(th1);
        const th2 = document.createElement("th");
        th2.textContent = "Average Score";
        tr.appendChild(th2);
        this.thead.replaceChildren(tr);
        this.tbody.replaceChildren();

        for (const entry of data) {
            const tdr = document.createElement("tr");
            const td1 = document.createElement("td");
            td1.textContent = entry.game;
            tdr.appendChild(td1);
            const td2 = document.createElement("td");
            td2.textContent = entry.average.toString();
            tdr.appendChild(td2);
            this.tbody.appendChild(tdr);
        }

        this.table.replaceChildren(this.thead, this.tbody);
    }

    public eventTable(data: EventSummary): void {
        this.thead.replaceChildren();
        this.tbody.replaceChildren();
        const tr1 = document.createElement("tr");
        const tr2 = document.createElement("tr");
        this.tbody.appendChild(tr1);
        this.tbody.appendChild(tr2);

        const teamMultTable = document.createElement("table");
        const tmthead = document.createElement("thead");
        const tmtbody = document.createElement("tbody");
        const tmth1 = document.createElement("th");
        tmth1.textContent = "Multiplied";
        tmthead.appendChild(tmth1);
        for (const entry of data.multipliedTeam) {
            const tdr = document.createElement("tr");
            const td1 = document.createElement("td");
            td1.textContent = entry.name;
            tdr.appendChild(td1);
            const td2 = document.createElement("td");
            td2.textContent = entry.score.toString();
            tdr.appendChild(td2);
            tmtbody.appendChild(tdr);
        }
        teamMultTable.append(tmthead, tmtbody);
        tr1.appendChild(teamMultTable);

        const teamUnmultTable = document.createElement("table");
        const tuthead = document.createElement("thead");
        const tutbody = document.createElement("tbody");
        const tuth1 = document.createElement("th");
        tuth1.textContent = "Unmultiplied";
        tuthead.appendChild(tuth1);
        for (const entry of data.unmultipliedTeam) {
            const tdr = document.createElement("tr");
            const td1 = document.createElement("td");
            td1.textContent = entry.name;
            tdr.appendChild(td1);
            const td2 = document.createElement("td");
            td2.textContent = entry.score.toString();
            tdr.appendChild(td2);
            tutbody.appendChild(tdr);
        }
        teamUnmultTable.append(tuthead, tutbody);
        tr1.appendChild(teamUnmultTable);

        const indivScoreTable = document.createElement("table");
        const ithead = document.createElement("thead");
        const itbody = document.createElement("tbody");
        const ith1 = document.createElement("th");
        ith1.textContent = "Individual";
        ithead.appendChild(ith1);
        for (const entry of data.unmultipliedIndiv) {
            const tdr = document.createElement("tr");
            const td1 = document.createElement("td");
            td1.textContent = entry.name;
            tdr.appendChild(td1);
            const td2 = document.createElement("td");
            td2.textContent = entry.score.toString();
            tdr.appendChild(td2);
            itbody.appendChild(tdr);
        }
        indivScoreTable.append(ithead, itbody);
        tr2.appendChild(indivScoreTable);

        const carryPctTable = document.createElement("table");
        const cpthead = document.createElement("thead");
        const cptbody = document.createElement("tbody");
        const cpth1 = document.createElement("th");
        cpth1.textContent = "Carry Percentage";
        cpthead.appendChild(cpth1);
        for (const entry of data.carryPct) {
            const tdr = document.createElement("tr");
            const td1 = document.createElement("td");
            td1.textContent = entry.name;
            tdr.appendChild(td1);
            const td2 = document.createElement("td");
            td2.textContent = entry.carry;
            tdr.appendChild(td2);
            cptbody.appendChild(tdr);
        }
        carryPctTable.append(cpthead, cptbody);
        tr2.appendChild(carryPctTable);

        for (let i = 0; i < data.gamesTeam.length; i++) {
            const gameTeamTable = document.createElement("table");
            const gtthead = document.createElement("thead");
            const gttbody = document.createElement("tbody");
            const gtth1 = document.createElement("th");
            gtth1.textContent = data.gamesTeam[i].game;
            gtthead.appendChild(gtth1);
            for (const entry of data.gamesTeam[i].scores ?? []) {
                const tdr = document.createElement("tr");
                const td1 = document.createElement("td");
                td1.textContent = entry.name;
                tdr.appendChild(td1);
                const td2 = document.createElement("td");
                td2.textContent = entry.score.toString() ?? "";
                tdr.appendChild(td2);
                gttbody.appendChild(tdr);
            }
            gameTeamTable.append(gtthead, gttbody);
            tr1.appendChild(gameTeamTable);

            const gameIndivTable = document.createElement("table");
            const githead = document.createElement("thead");
            const gitbody = document.createElement("tbody");
            const gith1 = document.createElement("th");
            gith1.textContent = data.gamesIndiv[i].game;
            githead.appendChild(gith1);
            for (const entry of data.gamesIndiv[i].scores ?? []) {
                const tdr = document.createElement("tr");
                const td1 = document.createElement("td");
                td1.textContent = entry.name;
                tdr.appendChild(td1);
                const td2 = document.createElement("td");
                td2.textContent = entry.score.toString() ?? "";
                tdr.appendChild(td2);
                gitbody.appendChild(tdr);
            }
            gameIndivTable.append(githead, gitbody);
            tr2.appendChild(gameIndivTable);
        }

        this.table.replaceChildren(this.tbody);
    }
}
