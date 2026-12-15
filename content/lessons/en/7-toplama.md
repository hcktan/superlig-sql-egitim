---
number: 7
title: Aggregate functions
description: Use COUNT, SUM, AVG, MIN and MAX to boil thousands of rows down to a single number.
learned: ["COUNT()", "SUM()", "AVG()", "MIN()", "MAX()", "COUNT(DISTINCT)", "ROUND()"]
example:
  caption: A query that summarises all matches in one row. Each function looks at every row and returns a single value.
  sql: |
    SELECT COUNT(*) AS match_count,
           SUM(home_goals + away_goals) AS total_goals,
           AVG(home_goals + away_goals) AS goals_per_match,
           MAX(home_goals) AS most_home_goals,
           MIN(date) AS first_match
    FROM matches;
exercises:
  - id: "7-1"
    task: "How **many matches** are in the database? Return a single number."
    hint: "`COUNT(*)` counts the rows in the table."
    solution: "SELECT COUNT(*) FROM matches;"
    ordered: false
  - id: "7-2"
    task: "How **many goals** were scored in total in the **2019-20** season?"
    hint: "First pick the season with `WHERE`, then add up both teams' goals with `SUM(home_goals + away_goals)`."
    solution: "SELECT SUM(home_goals + away_goals) FROM matches WHERE season = '2019-20';"
    ordered: false
  - id: "7-3"
    task: "Return the **most goals a home team scored in a match** and the **most goals an away team scored in a match**, in that order, in a single row."
    hint: "You can use two separate `MAX`es in the same `SELECT`: `MAX(home_goals), MAX(away_goals)`."
    solution: "SELECT MAX(home_goals), MAX(away_goals) FROM matches;"
    ordered: false
  - id: "7-4"
    task: "How many goals does **Fenerbahçe** score **on average per home match**? Round the result to two decimal places with `ROUND(..., 2)`."
    hint: "Filter with `WHERE home_team = 'Fenerbahçe'`, then `ROUND(AVG(home_goals), 2)`."
    solution: "SELECT ROUND(AVG(home_goals), 2) FROM matches WHERE home_team = 'Fenerbahçe';"
    ordered: false
  - id: "7-5"
    task: "Across all matches, **how many times did the home team win**, **how many times did the away team win** and **how many matches were draws**? Return the three numbers in that order, in a single row."
    hint: "Use the `CASE` from Lesson 6 to give each match a 1 or a 0, then add them up: `SUM(CASE WHEN home_goals > away_goals THEN 1 ELSE 0 END)`. Change the condition for the other two numbers."
    solution: |
      SELECT SUM(CASE WHEN home_goals > away_goals THEN 1 ELSE 0 END),
             SUM(CASE WHEN home_goals < away_goals THEN 1 ELSE 0 END),
             SUM(CASE WHEN home_goals = away_goals THEN 1 ELSE 0 END)
      FROM matches;
    ordered: false
---

How many matches were played in 62 seasons? How many goals were scored? What's the most goals
seen in a single match? The answers to these questions aren't in individual rows but in a
**summary of all the rows**. You can't add up 17 thousand rows by eye; SQL does it for you.

## Five aggregate functions

Aggregate functions **take many values from a column and return a single value**:

| Function | What it does |
|---|---|
| `COUNT(*)` | Counts rows |
| `SUM(column)` | Adds up the values |
| `AVG(column)` | Takes the average |
| `MIN(column)` | Finds the smallest value |
| `MAX(column)` | Finds the largest value |

Run the example query: the 17,898-row table shrinks to a single row. When you use the functions
with `WHERE`, they look only at the **rows that pass the filter**:

```sql
SELECT COUNT(*)
FROM matches
WHERE home_team = 'Fenerbahçe';
```

Inside a function you can write not just a single column but an expression:
`SUM(home_goals + away_goals)` works out each match's total goals, then adds them all up.

## MIN and MAX aren't only for numbers

`MIN(date)` gives the earliest date. Because dates are stored as `YYYY-MM-DD`, alphabetical
order and time order are the same. `MIN(home_team)` gives the team that comes first in the
alphabet.

## Two more ways to count

- `COUNT(column)`: counts the rows where that column is **not empty**. In the `teams` table,
  `COUNT(*)` gives 72, but `COUNT(colors)` gives 12, because 60 teams have no colours recorded.
  We'll come back to empty values in Lesson 10.
- `COUNT(DISTINCT column)`: counts the **different** values. `COUNT(DISTINCT season)` tells you
  how many seasons there are: 62.

## Counting with a condition: SUM + CASE

For a question like "How many matches did the home team win?", use the `CASE` from Lesson 6: give
a match a 1 if it was won and a 0 otherwise, then add them up. The total is the number of rows that
meet the condition. We'll use this pattern a lot from here on.

> You can round a decimal result such as an average to two places with `ROUND(value, 2)`.
> If an exercise asks for rounding, round the same way, or your result won't match.

## Did you know?

The 17,898 matches in the data contain 44,449 goals in total: an average of 2.48 goals per match.
The most goals in a single match is 12: on 16 May 1992, Fenerbahçe beat Gaziantepspor 8-4.
