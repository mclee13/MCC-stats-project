import type {Result, Option} from "./result.ts";
import type {Event, Player, Game} from "./stats.ts";
import {allEvents, allPlayers, allGames} from "./stats";


/**
 * Creates an event and adds it to allEvents.
 * 
 * Preconditions:
 * - the event may not share a name or abbreviation with an event already in allEvents
 * 
 * @param {string} name the name of the event being added
 * @param {string} abbrev the abbrevation of the event being added
 * @param {Date} date the date of the event being added
 * @returns {Result<void, string>} void if ok, error if not
 */
export function makeEvent(name: string, abbrev: string, date: Date): Result<void, string> {
    if (allEvents.find((event: Event) => event.name === name) !== undefined || allEvents.find((event: Event) => event.abbrev === abbrev) !== undefined) {
        return {ok: false, error: "event name and abbreviation must be unique"};
    }
    
    allEvents.push({ 
    name: name, 
    abbrev: abbrev, 
    date: date, 
    games: [], 
    teams: [], 
    players: [], 
    dodgebolt: { 
        teams: [] 
    }
});
    return { ok: true, value: undefined };
};


/**
 * Creates players and adds them to allPlayers. Uses lists to allow for up to a full event's worth of players to be added to the database at once.
 *   
 * Preconditions:
 * - each player may not share a name or IGN with another player in the input or in allPlayers
 * - names and igns are equal length
 * 
 * @param {string[]} names the names of the players being added
 * @param {string[]} igns the IGNs of the players being added
 * @returns {Result<void, string>} void if ok, error if not
 */
export function makePlayers(names: string[], igns: string[]): Result<void, string> {
    if (names.length !== igns.length) {
        return {ok: false, error: "names and igns must be equal lengths"};
    }

    if (names.some((name: string, index: number) => index !== names.indexOf(name))) {
        return {ok: false, error: "2 players may not have the same name"};
    }

    if (igns.some((ign: string, index: number) => index !== igns.indexOf(ign))) {
        return {ok: false, error: "two players may not have the same IGN"};
    }
 
    for (const first of names) {
         if (allPlayers.find((player: Player) => player.name === first) !== undefined) {
            return {ok: false, error: "2 players may not have the same name"};
        }
    }

    for (const first of igns) {
        if (allPlayers.find((player: Player) => player.igns.find((ign: string) => ign === first)) !== undefined) {
            return {ok: false, error: "two players may not have the same IGN"};
        }
    }

    let i = 0;
    for (const first of names) {
        allPlayers.push({ name: first, igns: [igns[i]] });
        i = i + 1;
    }
    return { ok: true, value: undefined };
};


/**
 * Adds players and teams to an event
 * 
 * Preconditions:
 * - no two players may share an IGN
 * - all igns in players must be within allPlayers
 * - event must be an abbreviation of an event found in allEvents
 * 
 * @param {string} event the abbreviation of the event being modified
 * @param {string[]} teams the names of the teams in the event
 * @param {string[]} players the IGNs of the players in the event
 * @returns {Result<void, string>} void if ok, error if not
 */
export function prepareEvent(event: string, teams: string[], players: { team: string, ign: string }[]): Result<void, string> {
    const target = allEvents.find((target: Event) => target.abbrev === event);

    if (target === undefined) {
        return {ok: false, error: "event abbreviation not found"};
    }

    for (const first of players) {
        for (const second of players) {
            if (first.ign === second.ign && players.indexOf(first) !== players.indexOf(second)) {
                return {ok: false, error: "two players may not have the same ign"};
            }
        }

        if (allPlayers.find((player: Player) => player.igns.find((ign: string) => ign === first.ign)) === undefined) {
            return {ok: false, error: "one or more IGNs not in player database"};
        }
    }

   
    for (const first of teams) {
        target.teams.push({ name: first, scores: [] });
    }

    for (const first of players) {
        target.players.push({ ign: first.ign, team: first.team, scores: [] });
    }
    
    return {ok: true, value: undefined};
};


/**
 * Adds scores, games, and the dodgebolt result to an event. Scores are assumed to be ordered by team, then player in the same order that teams and players were inputted.
 * 
 * dbTeams and dbResult are NOT IN USER STORIES and will not be tested. They may be used in the future.
 * 
 * Preconditions:
 * - scores must be equal in length to the number of teams + the number of players in the event
 * - event must be an abbreviation of an event found in allEvents
 * 
 * @param {string} event the abbreviation of the event being modified
 * @param {Game[]} games the games played in the event
 * @param {number[][]} scores the stats being imported
 * @param {string[]} dbTeams the teams that made Dodgebolt
 * @param {number[]} dbResult the number of rounds each team won in Dodgebolt
 * @returns {Result<void, string>} void if ok, error if not
 */
export function importScores(event: string, games: Game[], scores: number[][], dbTeams: string[], dbResult: number[]): Result<void, string> {
    const target = allEvents.find((target: Event) => target.abbrev === event);

    if (target === undefined) {
        return {ok: false, error: "event abbreviation not found"};
    }

    if (scores.length !== target.teams.length + target.players.length) {
        return {ok: false, error: "scores do not match number of teams and players"};
    }

    if (dbTeams.length !== dbResult.length) {
        return {ok: false, error: "DB teams and results are not equal in length"};
    }

    let i = 0;
    for (const first of target.teams) {
        first.scores.push(...scores[i]);
        i = i + 1;
    }

    for (const first of target.players) {
        first.scores.push(...scores[i]);
        i = i + 1;
    }

    let j = 0;
    for (const first of dbTeams) {
        const players = target.players.filter((player: { ign: string, team: string, scores: number[] }) => player.team === first);

        target.dodgebolt.teams.push({ name: first, players: [], roundWins: dbResult[j] });

        for (const player of players) {
            target.dodgebolt.teams[j].players.push({ ign: player.ign, hits: 0, misses: 0, dodges: 0, timesHit: 0 })
        }

        j = j + 1;
    }

    return {ok: true, value: undefined};
};


/**
 * Adds dodgebolt shooting stats to an event. Assumes stats are ordered properly by player and team, and assumes each list in the list of lists of numbers if 4 elements long
 * 
 * NOT IN USER STORIES and not tested. May be used in the future.
 * 
 * Preconditions:
 * - event must be an abbreviation of an event found in allEvents
 * 
 * @param {string} event the abbreviation of the event being modified
 * @param {number[][]} stats the stats being imported
 * @returns {Result<void, string>} void if ok, error if not
 */
export function importDodgebolt(event: string, stats: number[][]): Result<void, string> {
    const target = allEvents.find((target: Event) => target.abbrev === event);

    if (target === undefined) {
        return {ok: false, error: "event abbreviation not found"};
    }

    let i = 0;
    for (const first of target.dodgebolt.teams) {
        for (const player of first.players) {
            player.hits = stats[i][0];
            player.misses = stats[i][1];
            player.dodges = stats[i][2];
            player.timesHit = stats[i][3];

            i = i + 1;
        }
    }

    return {ok: true, value: undefined};
};


/**
 * Gets the average stats of a player. Helper function for avgStatsByDate and avgStatsByHand
 * 
 * Preconditions:
 * - the player name chosen must be found in allPlayers
 * 
 * @param {string} player the name of the player
 * @param {Event[]} events the events to filter from
 * @returns {Result<{ game: Game, average: number }[], string>} the player's average stats in each game, or error
 */
export function getAverageStats(player: string, events: Event[]): Result<{ game: Game, average: number }[], string> {
    const playerOfInterest = allPlayers.find((item: Player) => item.name === player);
    const scores = [];
    const averages = [];

    if (playerOfInterest === undefined) {
        return {ok: false, error: "player not found"};
    }
    
    for (const first of events) {
        for (const ign of playerOfInterest.igns) {
            const target = first.players.find((item: { ign: string, team: string, scores: number[] }) => item.ign === ign);

            if (target !== undefined) {
                let i = 0;

                for (const game of first.games) {
                    scores.push({ game: game, score: target.scores[i]})
                    i = i + 1;
                }
            }
        }
    }

    for (const first of allGames) {
        const scoresOfInterest = scores.filter((item: { game: Game, score: number}) => item.game === first);

        if (scoresOfInterest.length > 0) {
            averages.push({ game: first, average: scoresOfInterest.reduce((sum: number, item: { game: Game, score: number}) => sum + item.score, 0)/scoresOfInterest.length});
        }
    }

    return {ok: true, value: averages};
};


/**
 * Filters events by date. Helper function for avgStatsByDate
 * 
 * Preconditions:
 * - from may not be later than to
 * 
 * @param {Date} from start date of range
 * @param {Date} to end date of range
 * @param {Event[]} events the events to filter from
 * @returns {Result<Event[], string>} filtered list of events, or error
 */
export function filterByDate(from: Date, to: Date, events: Event[]): Result<Event[], string> {
    if (from > to) {
        return {ok: false, error: "from may not be later than to"}
    }

    return {ok: true, value: events.filter((event: Event) => event.date >= from && event.date <= to)};
};


/**
 * Filters events by name. Helper function for avgStatsByHand
 * 
 * @param {string[]} exclude the abbreviations of the events to exclude
 * @param {Event[]} events the events to filter from
 * @returns {Event[]} filtered list of events
 */
export function filterByHand(exclude: string[], events: Event[]): Event[] {
    return events.filter((event: Event) => !exclude.includes(event.abbrev));
};


/**
 * Shows a player's average stats from only events within a specified range of dates.
 * 
 * Preconditions:
 * - the player name chosen must be found in allPlayers
 * - from may not be later than to
 * 
 * @param {string} player the name of the player
 * @param {Date} from start date of range
 * @param {Date} to end date of range
 * @returns Result<{ game: string, average: number }[], string> the player's average stats in each game if ok, error message if not
 */
export function avgStatsByDate(player: string, from: Date, to: Date): Result<{ game: Game, average: number }[], string> {
    const dateFilter = filterByDate(from, to, allEvents)
    
    if (dateFilter.ok === true) {
        const getAverages = getAverageStats(player, dateFilter.value);

        if (getAverages.ok === true) {
            return {ok: true, value: getAverages.value};
        }

        return {ok: false, error: "player not found"};
    }

    return {ok: false, error: "from may not be later than to"};
};


/**
 * Shows a player's average stats from all events aside from a specified list.
 * 
 * Preconditions:
 * - the player name chosen must be found in allPlayers
 * 
 * @param {string} player the name of the player
 * @param {string[]} exclude the abbreviations of the events to exclude
 * @returns Result<{ game: string, average: number }[], string> the player's average stats in each game if ok, error message if not
 */
export function avgStatsByHand(player: string, exclude: string[]): Result<{ game: Game, average: number }[], string> {
    const getAverages = getAverageStats(player, filterByHand(exclude, allEvents));

    if (getAverages.ok === true) {
        return {ok: true, value: getAverages.value};
    }

    return {ok: false, error: "player not found"};
};


/**
 * Displays scores for each game, as well as the total multiplied and unmultiplied leaderboards. Scores are sorted from highest to lowest, with the teams being put before the players.
 * 
 * Preconditions:
 * the event abbreviation must be found in allEvents
 * 
 * @param {string} event the abbreviation of the event to display stats for
 * @returns { Result<{ unmultiplied: { name: string, score: number }[], multiplied: { name: string, score: number }[], games: { game: Game, scores: { name: string, score: number }[] }[] }, string> } the scores if ok, error message if not
 */
export function eventPage(event: string): Result<{ unmultiplied: { name: string, score: number }[], multiplied: { name: string, score: number }[], games: { game: Game, scores: { name: string, score: number }[] | undefined}[] }, string> {
    const target = allEvents.find((target: Event) => target.abbrev === event);

    if (target === undefined) {
        return {ok: false, error: "event abbreviation not found"};
    }

    const unmultipliedTeams = [];
    const multipliedTeams = [];
    const gamesTeams: {game: Game, scores: { name: string, score: number }[]}[] = [];
    const unmultipliedIndiv = [];
    const multipliedIndiv = [];
    const gamesIndiv: {game: Game, scores: { name: string, score: number }[]}[] = [];

    for (const game of target.games) {
        gamesTeams.push({game: game, scores: []});
        gamesIndiv.push({game: game, scores: []});
    }

    for (const first of target.teams) {
        const eventLength = first.scores.length;
        let multipliedScore = 0;
        let i = 2.5;

        if (target.date < new Date(2023, 0, 1)) {
            for (const score of first.scores) {
            multipliedScore = multipliedScore + Math.ceil(score * Math.floor(i) / 2);
            i = i + 1.5 - eventLength/8;
            } 
        }/*if (target.abbrev = "29") {
            let finalScores = [15425, 15893, 15249, 15894, 12405, 19488, 17164, 15497, 14323, 15855];
        }*/ else {
                for (const score of first.scores) {
                    multipliedScore = multipliedScore + Math.floor(score * Math.floor(i) / 2);
                    i = i + 1.5 - eventLength/8;
                }
        }

        let j = 0;
        for (const game of target.games) {
            gamesTeams.find((object: {game: Game, scores: { name: string, score: number }[]}) => object.game === game)?.scores.push({name: first.name, score: first.scores[j]});
            j = j + 1;
        }
        
        unmultipliedTeams.push({name: first.name, score: first.scores.reduce((sum: number, score: number) => sum + score, 0)});
        multipliedTeams.push({name: first.name, score: multipliedScore});
    }

    for (const first of target.players) {
        const eventLength = first.scores.length;
        let multipliedScore = 0;
        let i = 2.5;

        if (target.date < new Date(2023, 0, 1)) {
            for (const score of first.scores) {
            multipliedScore = multipliedScore + Math.ceil(score * Math.floor(i) / 2);
            i = i + 1.5 - eventLength/8;
            } 
        }/*if (target.abbrev = "29") {
            let finalScores = [15425, 15893, 15249, 15894, 12405, 19488, 17164, 15497, 14323, 15855];
        }*/ else {
                for (const score of first.scores) {
                    multipliedScore = multipliedScore + Math.floor(score * Math.floor(i) / 2);
                    i = i + 1.5 - eventLength/8;
                }
        }

        let j = 0;
        for (const game of target.games) {
            gamesIndiv.find((object: {game: Game, scores: { name: string, score: number }[]}) => object.game === game)?.scores.push({name: first.ign, score: first.scores[j]});
            j = j + 1;
        }
        
        unmultipliedIndiv.push({name: first.ign, score: first.scores.reduce((sum: number, score: number) => sum + score, 0)});
        multipliedIndiv.push({name: first.ign, score: multipliedScore});
    }

    const sortedUnmult = unmultipliedTeams.sort((a: { name: string, score: number }, b: { name: string, score: number }) => b.score - a.score);
    const sortedMult = multipliedTeams.sort((a: { name: string, score: number }, b: { name: string, score: number }) => b.score - a.score);
    const sortedGames = [];

    sortedUnmult.push(...unmultipliedIndiv.sort((a: { name: string, score: number }, b: { name: string, score: number }) => b.score - a.score));
    sortedMult.push(...multipliedIndiv.sort((a: { name: string, score: number }, b: { name: string, score: number }) => b.score - a.score));

    let k = 0;
    for (const game of target.games) {
        const gameTeams = gamesTeams.find((object: {game: Game, scores: { name: string, score: number }[]}) => object.game === game);
        const gameIndiv = gamesIndiv.find((object: {game: Game, scores: { name: string, score: number }[]}) => object.game === game);
        sortedGames.push({game: game, scores: gameTeams?.scores.toSorted((a: { name: string, score: number }, b: { name: string, score: number }) => b.score - a.score)});
        sortedGames[k].scores?.push(...gameIndiv?.scores.toSorted((a: { name: string, score: number }, b: { name: string, score: number }) => b.score - a.score) ?? []);
        k = k + 1;
    }
    
    return { ok: true, value: { unmultiplied: sortedUnmult, multiplied: sortedMult, games: sortedGames}};
};