# MCC Stats Website

## Description

This is a website that will display stats for MCC, a Minecraft tournament series that runs an event every month or two. The target audience is fans of MCC, and it is useful because it will allow people to view stats in ways that no existing website or spreadsheet can do.

Right now, there are three main places you can find stats for MCC. The official website is very basic, displaying stats for each event but not allowing for any sort of cross-event comparison. There does exist a fan-made website, but its functionality is still quite limited. It's best used for looking at an individual player's stats, which it does fairly well, but it still lacks filters that would come in handy very often. Finally, there's a spreadsheet (which I currently maintain). It has all the stats at hand should someone want to make a copy and do these operations for themselves, but there are a few issues with this. First of all, performing these operations would require a level of spreadsheet knowledge I don't expect the average person to have. Second, the spreadsheet is very big and laggy, using at minimum 1.5 GB of RAM when run in Chrome. Even viewing it is a difficult task on some devices. I want this website to act as a successor to the spreadsheet. The goal is to allow people to easily view stats on a variety of leaderboards and filter them as they wish (and to do so in a much more efficient manner than Google Sheets allows for, so as to not put strain on the users' devices).

## User Interview

I interviewed a member of the MCC fan community who's particularly invested in its stats. I learned that the most important feature for this website to have is a good filtering system, as that's what all the current resources lack. I've decided that there will be plenty of ways to filter stats and players: there will be defaults, such as by date and by sample size, but also a manual system to include or exclude any player or event should the user so choose.

## User Stories

### Story 1: Filter events by Date

#### Statement

> As someone who likes looking at the event's history, I want to be able to view only stats from a specific window of time, so that I can view a snapshot of players' stats from that time.

#### Success Criteria

* Given a player who has played in every event (from November 2019 - present), when I request their average stats for each game in only events prior to March 2022, then I get their averate stats from each game from only events prior to March 2022.
* Given a player who has played in every event, when I request their average stats for each game from January 2025 to December 2025 (inclusive), then I get their averate stats from each game from only events that took place in 2025.

#### Error Criteria

* Given any player, when I request their average stats for each game in a period which starts later than it ends, then the operation reports an error outcome.
* Given any player, when I request their average stats for each game in only events after a date in the future, then the operation reports an error outcome.

### Story 2: View stats from a single event

#### Statement

> As someone who only has the time to watch one POV each event, I want to view the full stats from the most recent event, so that I can see everything that happened without having to spend 30 hours watching VODs

#### Success Criteria

* Given a list of events, when I select a specific event that's in said list, then the stats for that event are displayed (unmultiplied and multiplied scores for the full event, as well as unmultiplied scores for each game, sorted from most to least by teams and also by players).

#### Error Criteria

* Given a list of events, when I choose an event abbreviation that no event in the list has, then the operation reports an error outcome.

### Story 3: Filter out specific events

#### Statement

> As someone who wants to gauge players' skill levels as accurately as possible, I want the ability to filter out specific events, so that unusual circumstances that occurred in those events do not affect the stats being measured.

#### Success Criteria

* Given a player who has played in every event and a list of events including MCCs 2 and 3, when I request their average stats for each game excluding MCCs 2 and 3, then I get their average stats for each game from every event excluding 2 and 3.

#### Error Criteria

* Given any player and a list of events, when I request their average stats for each game excluding an event whose abbreviation does not match the name of any events in said list, then the operation reports an error outcome.

### Story 4: Add new events

#### Statement

> As a trusted admin of the website, I want to add new events and their scores whenever one is played, so that the website stays up-to-date.

#### Success Criteria

* Given a list of events, when I input an event that does not share a name or abbreviation with any of the events in the list, then it gets added to the list.
* Given an event and a list of players, when I add players whos IGNs match those found in the list of players, then the players get added to the event.

#### Error Criteria

* Given a list of events, when I input an event that shares a name and/or abbreviation with an event in the list, then the operation reports an error outcome.
* Given an event and a list of players, when I attempt to add one or more players whos IGNs do not match any found in the list of players, then the operation reports an error outcome.

### Story 5: Saving events

#### Statement

> As a trusted admin of the website, I want the additions and updates of events to be saved, so that they can be loaded by users.

#### Success Criteria

* Given an event that has never been saved before, when I save it, then it's saved to the JSON file.
* Given an event that's been saved before, when I make changes to it and save those changes, then those changes are saved to the JSON file.

#### Error Criteria

* Given an event that's never been saved before that shares a name/abbreviation with an event that's been saved before, when I try to save it, then an error is thrown and it doesn't get saved.

### Story 6: Loading events

#### Statement

> As a user of the website, I want the saved events to be loaded, so that I can view their stats.

#### Success Criteria

* Given a save file, when I open the website, then the file is loaded.

#### Error Criteria

* Given a save file, when I open the website and the file fails to load, then an error message is shown.

### Story 7: Adding Players

#### Statement

> As a trusted admin of the website, I want to be able to add players to the list of players, so that events that feature newcomers can be added to the database.

#### Success Criteria

* Given a list of players, when I add a player whose name and ign do not appear in that list, then that player is added to the list.

#### Error Criteria

* Given a list of players, when I attempt to add a player whose name and/or ign appear in that list, then an error is thrown and that player is not added to the list.

### Story 8: Changing Player Names

#### Statement

> As a trusted admin of the website, I want to be able to change the name of a player in the list of players, so that any rebranding done by a player is reflected in the database.

#### Success Criteria

* Given a list of players, when I change the name of a player to a name that does not appear in that list, then that player's name is successfully changed.

#### Error Criteria

* Given a list of players, when I attempt to change the name of a player to a name that appears in that list, then an error is thrown and that player's name not is successfully changed.

## Final Design

The main classes of this system are EventList and PlayerList. EventList uses the getScores method to display an event’s stats, and it has multiple methods dedicated to the stages of creating an event and filling out its data. EventList depends on PlayerList to ensure that all players are in the data before an event is made. PlayerList uses the avgStats method to display a player’s stats, and EventList is depended on by the client-side player stats request in order to make the filter functions work. PlayerList also has multiple methods dedicated to the addition and modification of players in the database.

One strength of the design is that there is no constraint as to the number of teams or players that can be in an event. The event is designed to have 10 teams and 40 players and has never deviated from that, but should there be a special event with a different number of teams or players, the application was coded in such a way that that can be recorded without issue.

Another strength of the design is that an event can only be prepared via prepareEvent if each of its players is already in the player database. This means that players can’t be forgotten to be added, and only remembered when a user can’t find them in the database and reports the issue.

One weakness of this design is that it cannot accommodate an event with more than 8 games played. That has not occurred thus far, but if it did, both the html (input-stats-fields) and typescript (inputStatsPasteButton) code would need to be updated in order to accept and parse that event’s data.

Another weakness of this design is that the Game type is unnecessarily rigid; it was made so that inputting errors wouldn’t cause games to not appear in players’ stats when viewed, but currently adding a new game requires going into the code to change the Game definition, then also adding it to the list allGames which is called upon startup and used in the avgStats method for getting a player’s stats. Removing Game and using a persisted list of strings would have made for a more flexible and future-proof design.

## Demo Video

https://docs.google.com/document/d/1F8r1Onwpi8WkkeqCx6ikE8BankST7Y23s6ZKafsobhU/edit?tab=t.0
