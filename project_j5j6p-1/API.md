## `GET /players/:name/stats`

Gets the average stats of the chosen player for each game they've played. Optionally, there are filters to exclude events manually or by date.

| | |
|---|---|
| Method | `GET` |
| Path | `/players/:name/stats`, where `:name` is a player name from the service's list of players |
| Parameters | `exclude` (query, optional): a list of abbreviations of events to exclude from the averages. `from` (query, optional): a date that excludes all events prior from the averages. `to` (query, optional): a date that excludes all events afterward from the averages. `to` must not be before `from`. |
| Success | `200` with a JSON array of `{ "average:" number, "game: string" }`, one per game. An empty array when the chosen player has played no events within the date range and exclusion parameters given. |
| Failures | `404` when no player has the chosen name. `400` when `from` is later than `to`, or when `from` and/or `to` are not able to be parsed into dates. |

## `GET /events/:abbrev/eventpage`

Gets the full stats for an event.

| | |
|---|---|
| Method | `GET` |
| Path | `/events/:abbrev/eventpage`, where `:abbrev` is an event abbreviation from the service's list of events |
| Parameters | none |
| Success | `200` with `{ "carryPct": {carry: string, name: string}[], "gamesIndiv": {"game": string, "scores": {"name": string, "score": number}[]}[], "gamesTeam": {"game": string, "scores": {"name": string, "score": number}[]}[], "multipliedTeam": {"name": string, "score": number}[], "unmultipliedIndiv": {"name": string, "score": number}[], "unmultipliedTeam": {"name": string, "score": number}[] }`. |
| Failures | `404` when no event has that abbreviation. |

## `POST /events/:abbrev/make`

Adds an event to the list of events and gives it a name, abbreviation, and date.

| | |
|---|---|
| Method | `POST` |
| Path | `/events/:abbrev/make` |
| Body | `{name: string, abbrev: string, date: string}`. `date` must be a valid date in the format YYYY-MM-DD. |
| Success | `201` with the recorded input (with `date` having been parsed to a date) `{"name": string, "abbrev": string, "date": Date}` . |
| Failures | `400` when the body or any of its fields are malformed or missing (checked first). `500` when the event was recorded but the event could not be saved to disk: the server's problem, not the client's. |

## `POST /events/:abbrev/prepare`

Adds teams and players to a freshly made event.

| | |
|---|---|
| Method | `POST` |
| Path | `/events/:abbrev/prepare` |
| Body | `{abbrev: string, teams: {name: string}[], players: {ign: string, team: string}[]}`. |
| Success | `200` with the recorded input `{"abbrev": string, "teams": {"name": string}[], "players": {"ign": string, "team": string}[]}`. |
| Failures | `404` when no event has that abbreviation. `400` when the body or any of its fields are malformed or missing. `500` when the event was recorded but the event could not be saved to disk: the server's problem, not the client's. |

## `POST /events/:abbrev/scores`

Adds games, scores, and the dodgebolt result to a prepared event.

| | |
|---|---|
| Method | `POST` |
| Path | `/events/:abbrev/scores` |
| Body | `{abbrev: number, games: string[], teams: {unmult: number[], mult: number[],}[], players: {scores: number[]}[], dodgebolt: {team: string, roundWins: number}[]}`. `teams` must be of length equal to the number of teams in the event, and `players` must be equal in length to the number of players in the event. |
| Success | `200` with the recorded input `{"abbrev": number, "games": string[], "teams": {"unmult": number[], "mult": number[],}[], "players": {"scores": number[]}[], "dodgebolt": {"team": string, "roundWins": number}[]}`. |
| Failures | `404` when no event has that abbreviation (checked first). `400` when the body or any of its fields are malformed or missing. `500` when the event was recorded but the event could not be saved to disk: the server's problem, not the client's. |

## `POST /events/:abbrev/dodgebolt`

Adds dodgebolt stats to a finished event.

| | |
|---|---|
| Method | `POST` |
| Path | `/events/:abbrev/dodgebolt` |
| Body | `{abbrev: number, dodgebolt: {players: {hits: number, misses: number, dodges: number, timesHit: number}[]}[]`. |
| Success | `200` with the recorded input `{"abbrev": number, "dodgebolt": {"players": {"hits": number, "misses": number, "dodges": number, "timesHit": number}[]}[]`. |
| Failures | `404` when no event has that abbreviation (checked first). `400` when the body or any of its fields are malformed or missing. `500` when the event was recorded but the event could not be saved to disk: the server's problem, not the client's. |

## `POST /players/:name/add`

Adds dodgebolt stats to a finished event.

| | |
|---|---|
| Method | `POST` |
| Path | `/players/:name/add` |
| Body | `string`. |
| Success | `201` with the message `Player <name> added`. |
| Failures | `400` when the body or any of its fields are malformed or missing, or if the inputted name or ign already match that of an existing player. `500` when the player was recorded but the player could not be saved to disk: the server's problem, not the client's. |

## `POST /players/:name/change`

Adds dodgebolt stats to a finished event.

| | |
|---|---|
| Method | `POST` |
| Path | `/players/:name/change` |
| Body | `string`. |
| Success | `200` with the message `Player <old name> updated to <new name>`. |
| Failures | `404` when no player has that name (checked first). `400` when the body or any of its fields are malformed or missing. `500` when the player was recorded but the player or events could not be saved to disk: the server's problem, not the client's. |

## Persistence

After the service restarts, the client can rely upon all saved players and events being loaded.