"use strict";
(() => {
  // src/dom.ts
  function requireElement(document2, selector) {
    const found = document2.querySelector(selector);
    if (found === null) {
      throw new Error("the page has no element matching " + selector);
    }
    return found;
  }

  // src/managerDashboard.ts
  var ManagerDashboard = class {
    makeEventButton;
    makeEventName;
    makeEventAbbrev;
    makeEventDate;
    inputStatsButton;
    inputStatsFields;
    inputStatsPasteButton;
    inputStatsAddRowButton;
    inputPlayersButton;
    inputPlayersFields;
    inputPlayersPasteButton;
    inputPlayersAddRowButton;
    changeNameButton;
    changeNameOld;
    changeNameNew;
    document;
    api;
    constructor(document2, api) {
      this.makeEventButton = requireElement(document2, "#make-event-button");
      this.makeEventName = requireElement(document2, "#make-event-name");
      this.makeEventAbbrev = requireElement(document2, "#make-event-abbrev");
      this.makeEventDate = requireElement(document2, "#make-event-date");
      this.inputStatsButton = requireElement(document2, "#input-stats-button");
      this.inputStatsFields = requireElement(document2, "#input-stats-fields");
      this.inputStatsPasteButton = requireElement(document2, "#input-stats-paste-button");
      this.inputStatsAddRowButton = requireElement(document2, "#input-stats-add-row-button");
      this.inputPlayersButton = requireElement(document2, "#input-players-button");
      this.inputPlayersFields = requireElement(document2, "#input-players-fields");
      this.inputPlayersPasteButton = requireElement(document2, "#input-players-paste-button");
      this.inputPlayersAddRowButton = requireElement(document2, "#input-players-add-row-button");
      this.changeNameButton = requireElement(document2, "#change-name-button");
      this.changeNameOld = requireElement(document2, "#change-name-old");
      this.changeNameNew = requireElement(document2, "#change-name-new");
      this.document = document2;
      this.api = api;
    }
    async start() {
      try {
        const summary = await this.api.getEventSummary("1");
        void summary;
      } catch {
      } finally {
        this.makeEventButton.addEventListener("click", async () => {
          const name = this.makeEventName.value;
          const abbrev = this.makeEventAbbrev.value;
          const date = this.makeEventDate.value;
          if (!name || !abbrev || !date) {
            alert("Please fill in all fields.");
            return;
          }
          const result = await this.api.makeEvent(name, abbrev, date);
          if (!result.ok) {
            alert(`Error: ${result.error}`);
          } else {
            alert("event created successfully");
          }
        });
        this.inputStatsButton.addEventListener("click", async () => {
          const firstCell = this.inputStatsFields.children[0].children[0];
          if (firstCell instanceof HTMLInputElement && firstCell.value !== "") {
            const abbrev = firstCell.value;
            if (!abbrev) {
              alert("Event abbreviation is required.");
              return;
            }
            const prepData = this.eventPreparer();
            await this.api.prepareEvent(abbrev, prepData.teams, prepData.players);
            const cell = this.inputStatsFields.children[0].children[2];
            if (cell instanceof HTMLInputElement && cell.value !== "") {
              const scoreData = this.eventScorer();
              await this.api.importScores(abbrev, scoreData.games, scoreData.teams, scoreData.players, scoreData.dodgebolt);
            }
            alert("stats added successfully");
          }
        });
        this.addInputStatsRow();
        this.inputStatsAddRowButton.addEventListener("click", () => {
          this.addInputStatsRow();
        });
        this.inputStatsPasteButton.addEventListener("click", async () => {
          const pasteData = await navigator.clipboard.readText();
          if (!pasteData) {
            alert("No data provided.");
            return;
          }
          const parsedData = pasteData.trim().split(/\r?\n/).map((line) => line.split("	"));
          for (let i = 0; i < parsedData.length; i++) {
            this.addInputStatsRow();
            const row = parsedData[i];
            if (row.length > 19) {
              row.splice(19);
            }
            for (let j = 0; j < row.length; j++) {
              const cell = this.inputStatsFields.children[i].children[j];
              if (cell instanceof HTMLInputElement) {
                cell.value = row[j];
              }
            }
          }
        });
        this.inputPlayersButton.addEventListener("click", async () => {
          const inputs = document.querySelectorAll(".pic");
          const values = Array.from(inputs).map((input) => input.value);
          const grid = [];
          let i = 0;
          let j = 0;
          for (const value of values) {
            if (i === 0) {
              grid.push([]);
            }
            grid[j].push(value);
            i = i + 1;
            if (i >= 2) {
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
            }
          }));
          alert("players added successfully");
        });
        this.inputPlayersPasteButton.addEventListener("click", async () => {
          const pasteData = await navigator.clipboard.readText();
          if (!pasteData) {
            alert("No data provided.");
            return;
          }
          const parsedData = pasteData.trim().split(/\r?\n/).map((line) => line.split("	"));
          for (let i = 0; i < parsedData.length; i++) {
            this.addInputPlayersRow();
            const row = parsedData[i];
            if (row.length > 2) {
              row.splice(2);
            }
            for (let j = 0; j < row.length; j++) {
              const cell = this.inputPlayersFields.children[i].children[j];
              if (cell instanceof HTMLInputElement) {
                cell.value = row[j];
              }
            }
          }
        });
        this.addInputPlayersRow();
        this.inputPlayersAddRowButton.addEventListener("click", () => {
          this.addInputPlayersRow();
        });
        this.changeNameButton.addEventListener("click", () => {
          const oldName = this.changeNameOld.value;
          const newName = this.changeNameNew.value;
          if (oldName !== void 0 && newName !== void 0) {
            this.api.changeName(oldName, newName);
            alert("name changed successfully");
          }
        });
      }
    }
    addInputStatsRow() {
      const source = this.inputStatsFields.lastElementChild;
      if (!(source instanceof HTMLElement)) {
        throw new Error("Cannot add a stats row: no row to copy.");
      }
      const row = source.cloneNode(true);
      row.removeAttribute("id");
      for (const input of row.querySelectorAll("input")) {
        input.removeAttribute("id");
        input.value = "";
      }
      this.inputStatsFields.appendChild(row);
    }
    eventPreparer() {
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
          inputPlayers.push({ team, ign: cell2.value });
        }
      }
      return { teams: inputTeams, players: inputPlayers };
    }
    eventScorer() {
      const inputGames = [];
      const inputTeams = [];
      const inputPlayers = [];
      const inputDodgebolt = [];
      for (let i = 2; i < 10; i++) {
        const cell = this.inputStatsFields.children[0].children[i];
        if (cell instanceof HTMLInputElement && cell.value !== "") {
          inputGames.push(cell.value);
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
            inputTeams.push({ unmult, mult });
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
            inputPlayers.push({ scores });
          }
        }
      }
      return { games: inputGames, teams: inputTeams, players: inputPlayers, dodgebolt: inputDodgebolt };
    }
    addInputPlayersRow() {
      const source = this.inputPlayersFields.lastElementChild;
      if (!(source instanceof HTMLElement)) {
        throw new Error("Cannot add a players row: no row to copy.");
      }
      const row = source.cloneNode(true);
      row.removeAttribute("id");
      for (const input of row.querySelectorAll("input")) {
        input.removeAttribute("id");
        input.value = "";
      }
      this.inputPlayersFields.appendChild(row);
    }
  };

  // src/mainDashboard.ts
  var MainDashboard = class {
    eventField;
    event;
    playerField;
    player;
    from;
    to;
    exclude;
    //private readonly manageEvents: HTMLButtonElement;
    table;
    thead;
    tbody;
    document;
    api;
    constructor(document2, api) {
      this.event = requireElement(document2, "#event");
      this.eventField = requireElement(document2, "#event-field");
      this.player = requireElement(document2, "#player");
      this.playerField = requireElement(document2, "#player-field");
      this.from = requireElement(document2, "#from");
      this.to = requireElement(document2, "#to");
      this.exclude = requireElement(document2, "#exclude");
      this.table = requireElement(document2, "#table");
      this.thead = document2.createElement("thead");
      this.tbody = document2.createElement("tbody");
      this.document = document2;
      this.api = api;
    }
    async start() {
      try {
        const summary = await this.api.getEventSummary("1");
        void summary;
      } catch {
      } finally {
        this.event.addEventListener("click", async () => {
          const abbrev = this.eventField.value;
          const data = await this.api.getEventSummary(abbrev);
          if (data.ok) {
            this.eventTable(data.value);
            alert("loaded event");
          } else {
            alert("failed to find event");
          }
        });
        this.player.addEventListener("click", async () => {
          await this.showPlayerStats();
        });
        this.from.addEventListener("change", async () => {
          await this.showPlayerStats();
        });
        this.to.addEventListener("change", async () => {
          await this.showPlayerStats();
        });
        this.exclude.addEventListener("change", async () => {
          await this.showPlayerStats();
        });
        const managerDashboard = new ManagerDashboard(this.document, this.api);
        await managerDashboard.start();
      }
    }
    async showPlayerStats() {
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
      if (data.ok) {
        this.playerTable(data.value);
      }
    }
    playerTable(data) {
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
    eventTable(data) {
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
  };

  // src/app.ts
  async function wire(document2, api) {
    const mainDashboard = new MainDashboard(document2, api);
    await mainDashboard.start();
  }

  // src/client/api.ts
  function fieldsOf(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return void 0;
    }
    return Object.fromEntries(Object.entries(value));
  }
  async function bodyOf(response) {
    try {
      return await response.json();
    } catch {
      return void 0;
    }
  }
  function failureMessage(status, body) {
    const fields = fieldsOf(body);
    if (fields !== void 0 && typeof fields.error === "string") {
      return fields.error;
    }
    return "the tide service answered with status " + status;
  }
  async function getJson(fetchLike, url) {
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

  // src/client/HttpApi.ts
  var HttpApi = class {
    fetch;
    constructor(fetch2) {
      this.fetch = fetch2;
    }
    async getEventSummary(abbrev) {
      const body = await getJson(this.fetch, "events/" + encodeURIComponent(abbrev) + "/eventpage");
      if (!body.ok) {
        return body;
      }
      return { ok: true, value: body.value };
    }
    async getPlayerStats(name, exclude, from, to) {
      let url = "players/" + encodeURIComponent(name) + "/stats";
      const params = [];
      if (exclude) {
        params.push("exclude=" + exclude.map(encodeURIComponent).join(","));
      }
      if (from) {
        params.push("from=" + encodeURIComponent(from));
      }
      if (to) {
        params.push("to=" + encodeURIComponent(to));
      }
      if (params.length > 0) {
        url += "?" + params.join("&");
      }
      const body = await getJson(this.fetch, url);
      if (!body.ok) {
        return body;
      }
      return { ok: true, value: body.value };
    }
    async makeEvent(name, abbrev, date) {
      const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/make", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, abbrev, date })
      });
      if (!request.ok) {
        return { ok: false, error: "error " + request.status + ": " + request.statusText };
      }
      return { ok: true, value: null };
    }
    async prepareEvent(abbrev, teams, players) {
      const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ abbrev, teams, players })
      });
      if (!request.ok) {
        return { ok: false, error: "error " + request.status + ": " + request.statusText };
      }
      return { ok: true, value: null };
    }
    async importScores(abbrev, games, teams, players, dodgebolt) {
      const request = await this.fetch("events/" + encodeURIComponent(abbrev) + "/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ abbrev, games, teams, players, dodgebolt })
      });
      if (!request.ok) {
        return { ok: false, error: "error " + request.status + ": " + request.statusText };
      }
      return { ok: true, value: null };
    }
    async addPlayer(name, ign) {
      const request = await this.fetch("players/" + encodeURIComponent(name) + "/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ign)
      });
      if (!request.ok) {
        return { ok: false, error: "error " + request.status + ": " + request.statusText };
      }
      return { ok: true, value: null };
    }
    async changeName(name, newName) {
      const request = await this.fetch("players/" + encodeURIComponent(name) + "/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newName)
      });
      if (!request.ok) {
        return { ok: false, error: "error " + request.status + ": " + request.statusText };
      }
      return { ok: true, value: null };
    }
  };

  // src/browser.ts
  wire(document, new HttpApi((url, init) => fetch(url, init))).catch(
    (error) => {
      document.body.textContent = "The dashboard could not start: " + String(error);
    }
  );
})();
//# sourceMappingURL=app.js.map
