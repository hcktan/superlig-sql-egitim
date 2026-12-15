---
number: 3
title: Filtering with text
description: Filter on team names, cities and dates with =, LIKE, IN and BETWEEN.
learned: ["LIKE", "%", "IN", "BETWEEN"]
example:
  caption: Matches where Fenerbahçe hosted Galatasaray. Change the team names to look at another pairing.
  sql: |
    SELECT date, home_team, away_team, home_goals, away_goals
    FROM matches
    WHERE home_team = 'Fenerbahçe' AND away_team = 'Galatasaray';
exercises:
  - id: "3-1"
    task: "Return the **name** of every team whose city is **İzmir**."
    hint: "Put the text in single quotes: `WHERE city = 'İzmir'`. Copy the spelling exactly: the first letter is a capital dotted İ."
    solution: "SELECT name FROM teams WHERE city = 'İzmir';"
    ordered: false
  - id: "3-2"
    task: "Return the **name** of every team whose name **starts with Ankara**."
    hint: "Use `LIKE` with `%`: `'Ankara%'` means \"starts with Ankara, followed by anything\"."
    solution: "SELECT name FROM teams WHERE name LIKE 'Ankara%';"
    ordered: false
  - id: "3-3"
    task: "Return the **name** and **city** of every team whose city is **Trabzon**, **Rize** or **Giresun**."
    hint: "Instead of writing three `OR`s, use `IN`: `city IN ('Trabzon', 'Rize', 'Giresun')`."
    solution: "SELECT name, city FROM teams WHERE city IN ('Trabzon', 'Rize', 'Giresun');"
    ordered: false
  - id: "3-4"
    task: "Return the home matches Fenerbahçe played **in 2010** (between 1 January and 31 December 2010). Columns: `date`, `away_team`, `home_goals`, `away_goals`."
    hint: "You need two conditions: `home_team = 'Fenerbahçe'` and `date BETWEEN '2010-01-01' AND '2010-12-31'`. Put `AND` between them."
    solution: "SELECT date, away_team, home_goals, away_goals FROM matches WHERE home_team = 'Fenerbahçe' AND date BETWEEN '2010-01-01' AND '2010-12-31';"
    ordered: false
  - id: "3-5"
    task: "Return **all** matches played between Fenerbahçe and Galatasaray, whichever of them was at home. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`."
    hint: "The home team must be one of the two, and so must the away team: join two separate `IN ('Fenerbahçe', 'Galatasaray')` conditions with `AND`. A team never plays itself, so that's enough."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals FROM matches WHERE home_team IN ('Fenerbahçe', 'Galatasaray') AND away_team IN ('Fenerbahçe', 'Galatasaray');"
    ordered: false
---

How many times has Fenerbahçe hosted Galatasaray at home, and what were the scores? This time our
condition isn't a number but **text**: a team's name. `WHERE` works with text too. You just need to
know a few rules.

## Text goes in quotes

In SQL, text values are written in **single quotes**:

```sql
WHERE home_team = 'Fenerbahçe'
```

Without the quotes, the database thinks `Fenerbahçe` is a column name and gives an error. Column
names have no quotes; text values do.

When you compare text with `=`, the spelling must match exactly: write `'fenerbahçe'` or
`'Fenerbahce'` and you'll get no rows at all. Team names keep their Turkish spelling here. You
can see the exact spelling of every name with `SELECT name FROM teams;`.

`<>` (not equal) works with text too: `WHERE home_team <> 'Fenerbahçe'` returns every home team
except Fenerbahçe. You can combine text and number conditions with `AND` and `OR`:
`WHERE home_team = 'Fenerbahçe' AND home_goals >= 5`.

## LIKE: matching a pattern

When you don't know the whole value, or you want everything that fits a pattern, use `LIKE`.
The `%` sign means "any text can go here (or none at all)":

- `name LIKE 'Ankara%'`: starts with Ankara
- `name LIKE '%spor'`: ends with spor
- `name LIKE '%Demir%'`: contains Demir

In this site's database, `LIKE` ignores upper and lower case for the English alphabet, but not for
Turkish letters (such as `İ`, `ı`, `Ş`, `ş`). If you're not sure, write the value the way it
appears in the data.

## IN: one of a list

When you want a column to be one of several values, use `IN` instead of a long chain of `OR`s:

```sql
WHERE city IN ('Trabzon', 'Rize', 'Giresun')
```

This does the same job as `city = 'Trabzon' OR city = 'Rize' OR city = 'Giresun'`, but it's
shorter and easier to read. Separate the values with commas, each one in quotes.

## BETWEEN: from one value to another

`BETWEEN a AND b` returns the values from a to b, **both ends included**. It works with numbers
(`founded BETWEEN 1920 AND 1930`) and with dates. In this database, dates are stored as text in
the form `'YYYY-MM-DD'`, for example `'2010-05-16'`. Because they're written year first, then
month, then day, alphabetical order is the same as calendar order:

```sql
WHERE date BETWEEN '2010-01-01' AND '2010-12-31'
```

## Did you know?

46 of the 72 teams in the `teams` table have names ending in "spor": Adanaspor, Bursaspor,
Trabzonspor and so on. Count them yourself:
`SELECT name FROM teams WHERE name LIKE '%spor';`
