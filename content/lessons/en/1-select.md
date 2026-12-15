---
number: 1
title: Selecting columns
description: Use SELECT and FROM to pull the columns you want out of a table.
example:
  caption: This query returns the home team, away team and score of every match. Press Run, then change the query and run it again.
  sql: |
    SELECT home_team, away_team, home_goals, away_goals
    FROM matches;
exercises:
  - id: "1-1"
    task: "Return **every column** of the `teams` table."
    hint: "Instead of typing out each column name, you can use `*`."
    solution: "SELECT * FROM teams;"
    ordered: false
  - id: "1-2"
    task: "Return only the **date**, **home team** and **away team** of each match, in that order."
    hint: "List the column names between `SELECT` and `FROM`, separated by commas. The schema panel shows every column name."
    solution: "SELECT date, home_team, away_team FROM matches;"
    ordered: false
  - id: "1-3"
    task: "For each match, return the **season**, the **week** and the **half-time score** (`home_goals_ht`, `away_goals_ht`), in that order."
    hint: "You need four columns: `season`, `week`, `home_goals_ht`, `away_goals_ht`."
    solution: "SELECT season, week, home_goals_ht, away_goals_ht FROM matches;"
    ordered: false
---

<!-- DRAFT TEXT: to be rewritten by the content session. -->

A database keeps its information in **tables**. A table looks a lot like a spreadsheet:
each **row** is one record (say, one match) and each **column** is one property of that
record (the match date, or the home team).

This site has two tables: `matches`, with one row per match, and `teams`, with one row
per club. The **Tables** panel lists every column.

## SELECT and FROM

To read data from a table you write a `SELECT` query:

```sql
SELECT column1, column2
FROM table_name;
```

- `SELECT` names the **columns** you want, separated by commas.
- `FROM` names the **table** they come from.
- The columns come back in the order you list them.

## Every column: `*`

To see all the columns of a table, use an asterisk (`*`) instead of listing them:

```sql
SELECT *
FROM teams;
```

`*` is handy when you are getting to know a new table. In real queries it is usually
better to name the columns you need, so the result stays easy to read.

> Writing keywords like `SELECT` and `FROM` in capitals is a convention, not a rule.
> The semicolon (`;`) at the end is optional when you run a single query.
