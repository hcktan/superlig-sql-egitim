---
number: 9
title: Filtering groups
description: Use HAVING to filter grouped results, and learn the difference between WHERE and HAVING.
learned: ["HAVING"]
example:
  caption: Teams that played more than 800 home matches. HAVING runs after the groups are formed.
  sql: |
    SELECT home_team, COUNT(*) AS home_matches
    FROM matches
    GROUP BY home_team
    HAVING COUNT(*) > 800
    ORDER BY home_matches DESC;
exercises:
  - id: "9-1"
    task: "Return the teams that played home matches in **at least 50 different seasons**, along with the number of seasons they played."
    hint: "`COUNT(DISTINCT season)` from Lesson 7 counts how many different seasons each team played in. `HAVING COUNT(DISTINCT season) >= 50`."
    solution: |
      SELECT home_team, COUNT(DISTINCT season)
      FROM matches
      GROUP BY home_team
      HAVING COUNT(DISTINCT season) >= 50;
    ordered: false
  - id: "9-2"
    task: "Return the seasons in which **1000 or more goals** were scored in total, with their goal counts."
    hint: "`GROUP BY season`, then `HAVING SUM(home_goals + away_goals) >= 1000`."
    solution: |
      SELECT season, SUM(home_goals + away_goals)
      FROM matches
      GROUP BY season
      HAVING SUM(home_goals + away_goals) >= 1000;
    ordered: false
  - id: "9-3"
    task: "Return the seasons that had **10 or more matches without fans** (`has_fans = 0`), with their counts of matches without fans."
    hint: "You need both in this question: `WHERE has_fans = 0` filters the rows, and `HAVING COUNT(*) >= 10` filters the groups."
    solution: |
      SELECT season, COUNT(*)
      FROM matches
      WHERE has_fans = 0
      GROUP BY season
      HAVING COUNT(*) >= 10;
    ordered: false
  - id: "9-4"
    task: "Return the teams that played **at least 100 home matches** and scored an **average of 1.8 or more goals per home match**: the team name and the average rounded with `ROUND(..., 2)`, highest average first."
    hint: "Inside `HAVING` you can join two conditions with `AND`: `HAVING COUNT(*) >= 100 AND AVG(home_goals) >= 1.8`."
    solution: |
      SELECT home_team, ROUND(AVG(home_goals), 2) AS average
      FROM matches
      GROUP BY home_team
      HAVING COUNT(*) >= 100 AND AVG(home_goals) >= 1.8
      ORDER BY average DESC;
    ordered: true
---

How many teams have spent at least 50 seasons in the league? In Lesson 8 you learned to find the
number of seasons for each team. Now you want to filter that list: only the teams with at least
50 seasons. `WHERE` is the first thing that comes to mind, but it won't work.

## Why doesn't WHERE work?

`WHERE` looks at rows and runs **before grouping**. At that moment there's no such thing yet as
"the team's number of seasons"; that number is only worked out once the groups are formed. So if
you write `WHERE COUNT(*) > 800`, SQLite gives an error.

## HAVING

`HAVING` looks at **groups** and runs **after** `GROUP BY`:

```sql
SELECT home_team, COUNT(*)
FROM matches
GROUP BY home_team
HAVING COUNT(*) > 800;
```

First the home matches are counted for each team, then the groups that don't pass 800 are dropped.

## Using both

A query can have both `WHERE` and `HAVING`. The order is always this:

```sql
SELECT ...
FROM ...
WHERE ...      -- 1. filter the rows
GROUP BY ...   -- 2. group them
HAVING ...     -- 3. filter the groups
ORDER BY ...   -- 4. sort
LIMIT ...;
```

Think about the question "seasons with more than 10 matches without fans". "Without fans" is a
property of a match, known at row level: `WHERE has_fans = 0`. "More than 10" is a property of a
season, known only once the counting is done: `HAVING COUNT(*) >= 10`.

A simple rule: if the condition is about **a single match**, use `WHERE`; if it's about **a
summary of a group**, use `HAVING`.

> Inside `HAVING` you can also use an aggregate function you didn't write in `SELECT`. In
> Exercise 9-4, `COUNT(*)` doesn't appear in the result but it still works in the filter.

## Aliases in HAVING

If you gave a calculation an alias in the `SELECT` line (`COUNT(*) AS home_matches`), SQLite lets
you write `HAVING home_matches > 800`. This shortcut doesn't work in every database; if you get an
error in another system, write the function out again inside `HAVING`. In this lesson we accept
both as correct, because the answer check looks at the result of your query, not its text.

## Did you know?

Three teams played in the league in all 62 seasons of the data: Beşiktaş, Fenerbahçe and
Galatasaray. They are followed by MKE Ankaragücü with 51 seasons and Bursaspor with 50.
