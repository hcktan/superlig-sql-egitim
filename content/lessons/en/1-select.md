---
number: 1
title: Selecting columns
description: Use SELECT and FROM to pull only the columns you want out of a table.
learned: ["SELECT", "FROM", "*"]
example:
  caption: This query returns the home team, away team and goals of every match. Press Run, then change the columns and run it again.
  sql: |
    SELECT home_team, away_team, home_goals, away_goals
    FROM matches;
exercises:
  - id: "1-1"
    task: "Return the **name** and the **city** of every team, in that order."
    hint: "In the `teams` table these columns are called `name` and `city`. Put a comma between them."
    solution: "SELECT name, city FROM teams;"
    ordered: false
  - id: "1-2"
    task: "Return the **date**, the **home team** and the **away team** of every match, in that order."
    hint: "List the column names between `SELECT` and `FROM`, separated by commas: `date`, `home_team`, `away_team`."
    solution: "SELECT date, home_team, away_team FROM matches;"
    ordered: false
  - id: "1-3"
    task: "For every match, return the **season**, the **week** and the **half-time score** (`home_goals_ht`, `away_goals_ht`), in that order."
    hint: "You need four columns: `season`, `week`, `home_goals_ht`, `away_goals_ht`."
    solution: "SELECT season, week, home_goals_ht, away_goals_ht FROM matches;"
    ordered: false
  - id: "1-4"
    task: "Write the score from the away team's point of view: first the **away team**, then the **away goals**, then the **home team**, and last the **home goals**."
    hint: "Columns come back in the order you list them in `SELECT`: `away_team, away_goals, home_team, home_goals`."
    solution: "SELECT away_team, away_goals, home_team, home_goals FROM matches;"
    ordered: false
---

To find out the score of a match, you don't need the whole table. You need four things: the
home team, the away team and the goals each side scored. So how do you ask the database for just
those four **columns**?

## SELECT and FROM

In the last lesson you ran `SELECT * FROM teams;`. Let's take that query apart. A query that
reads data from a table follows this pattern:

```sql
SELECT column1, column2
FROM table_name;
```

- `SELECT` says which **columns** you want. Separate several columns with commas.
- `FROM` says which **table** they come from.
- The columns come back in the order you wrote them in `SELECT`. Write `home_goals, away_goals`
  and the home team's goals come first; write `away_goals, home_goals` and the away team's do.

You don't have to memorise column names. The **Tables** panel lists the columns of every table.
If you misspell a column name, the database tells you there is no such column. Check your
spelling and try again.

You can write a query on one line or spread it over several. The database doesn't care. For
longer queries, putting `SELECT` and `FROM` on separate lines makes them easier to read.

## All columns: `*`

If you want every column of a table, type an asterisk (`*`) instead of listing them one by one.
`SELECT * FROM matches;` returns all the columns of the matches table.

`*` is great for getting to know a new table. In real queries it's usually better to name the
columns you need: the result is easier to read, and you know exactly what you're looking at.

## What about the rows?

The queries in this lesson return **every row** of the table: for `matches` that's 17,898 rows.
The page only shows the first 200. You'll learn how to pick which rows you want in the next two
lessons.

> Writing keywords like `SELECT` and `FROM` in capitals is a habit, not a rule. The semicolon
> (`;`) at the end is also optional when you run a single query.

## Did you know?

The first match in the `matches` table (`match_id` = 1) was played on 21 February 1959:
Gençlerbirliği and Adalet drew 1-1. Six matches of week 1 were played that same day, and in one
of them Fenerbahçe beat MKE Ankaragücü 3-1. Run `SELECT * FROM matches;` and look at the first
rows to see it for yourself.
