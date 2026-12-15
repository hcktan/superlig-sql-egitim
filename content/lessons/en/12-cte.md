---
number: 12
title: Step-by-step queries
description: Break a big question into small steps with subqueries, WITH and UNION ALL, and build a season's league table from scratch.
learned: ["Subquery", "WITH", "UNION ALL"]
example:
  caption: Fenerbahçe's 2019-20 matches, from Fenerbahçe's point of view. UNION ALL stacks the home and away matches, and WITH gives that intermediate result a name.
  sql: |
    WITH fb AS (
      SELECT date, away_team AS opponent, home_goals AS scored, away_goals AS conceded
      FROM matches WHERE home_team = 'Fenerbahçe' AND season = '2019-20'
      UNION ALL
      SELECT date, home_team, away_goals, home_goals
      FROM matches WHERE away_team = 'Fenerbahçe' AND season = '2019-20'
    )
    SELECT * FROM fb ORDER BY date;
exercises:
  - id: "12-1"
    task: "How many matches have **more total goals than the average match**?"
    hint: "Find the average with a separate query and put it in parentheses in the condition: `WHERE home_goals + away_goals > (SELECT AVG(home_goals + away_goals) FROM matches)`."
    solution: |
      SELECT COUNT(*)
      FROM matches
      WHERE home_goals + away_goals > (SELECT AVG(home_goals + away_goals) FROM matches);
    ordered: false
  - id: "12-2"
    task: "Return the **name** and **city**, from the `teams` table, of the teams that played in the league in the **2019-20 season**."
    hint: "A subquery can return a list too: `WHERE name IN (SELECT home_team FROM matches WHERE season = '2019-20')`."
    solution: |
      SELECT name, city
      FROM teams
      WHERE name IN (SELECT home_team FROM matches WHERE season = '2019-20');
    ordered: false
  - id: "12-3"
    task: "Return the total goals **Fenerbahçe** scored **in each season** (home and away together): `season` and the number of goals."
    hint: "Write a `WITH` like the example, but this time take the season and the goals scored, and drop the season filter. Then `GROUP BY season` with `SUM(scored)`."
    solution: |
      WITH fb AS (
        SELECT season, home_goals AS scored FROM matches WHERE home_team = 'Fenerbahçe'
        UNION ALL
        SELECT season, away_goals FROM matches WHERE away_team = 'Fenerbahçe'
      )
      SELECT season, SUM(scored)
      FROM fb
      GROUP BY season;
    ordered: false
  - id: "12-4"
    task: "For the 2019-20 season, return each team's number of **matches played**, **wins**, **draws** and **losses**: `team`, P, W, D, L, in that order."
    hint: "First, inside `WITH`, write every match twice (from the home side's and the away side's point of view): `team`, `scored`, `conceded`. Then `GROUP BY team` and a `SUM(CASE ...)` for each result."
    solution: |
      WITH t AS (
        SELECT home_team AS team, home_goals AS scored, away_goals AS conceded
        FROM matches WHERE season = '2019-20'
        UNION ALL
        SELECT away_team, away_goals, home_goals
        FROM matches WHERE season = '2019-20'
      )
      SELECT team,
             COUNT(*),
             SUM(CASE WHEN scored > conceded THEN 1 ELSE 0 END),
             SUM(CASE WHEN scored = conceded THEN 1 ELSE 0 END),
             SUM(CASE WHEN scored < conceded THEN 1 ELSE 0 END)
      FROM t
      GROUP BY team;
    ordered: false
  - id: "12-5"
    task: "Build the **2019-20 league table**: `team`, P, W, D, L, goals for (GF), goals against (GA), goal difference (GD = GF − GA) and points (Pts). A win is worth **3** points and a draw **1**. Sort by points, highest first; if points are equal, by goal difference, then by goals for (both highest first), and finally by team name."
    hint: "Take the query from 12-4 and add `SUM(scored)`, `SUM(conceded)`, their difference and `SUM(CASE WHEN scored > conceded THEN 3 WHEN scored = conceded THEN 1 ELSE 0 END)`. Sorting: `ORDER BY pts DESC, gd DESC, gf DESC, team`."
    solution: |
      WITH t AS (
        SELECT home_team AS team, home_goals AS scored, away_goals AS conceded
        FROM matches WHERE season = '2019-20'
        UNION ALL
        SELECT away_team, away_goals, home_goals
        FROM matches WHERE season = '2019-20'
      )
      SELECT team,
             COUNT(*) AS p,
             SUM(CASE WHEN scored > conceded THEN 1 ELSE 0 END) AS w,
             SUM(CASE WHEN scored = conceded THEN 1 ELSE 0 END) AS d,
             SUM(CASE WHEN scored < conceded THEN 1 ELSE 0 END) AS l,
             SUM(scored) AS gf,
             SUM(conceded) AS ga,
             SUM(scored) - SUM(conceded) AS gd,
             SUM(CASE WHEN scored > conceded THEN 3
                      WHEN scored = conceded THEN 1 ELSE 0 END) AS pts
      FROM t
      GROUP BY team
      ORDER BY pts DESC, gd DESC, gf DESC, team;
    ordered: true
---

Who won the 2019-20 season? There's no league table in the database; there are only matches. You
have to **build the table yourself**. That's not a query you write in one go, so we'll break it
into steps.

## Subqueries: a query inside a query

A `SELECT` written inside parentheses is called a subquery. If it returns a single value, you can
use it like a number:

```sql
SELECT COUNT(*) FROM matches
WHERE home_goals + away_goals > (SELECT AVG(home_goals + away_goals) FROM matches);
```

If it returns a column, you can use it like a list with `IN`:
`WHERE name IN (SELECT home_team FROM matches WHERE season = '2019-20')`.

## UNION ALL: stacking one result on another

The real difficulty with a league table is that every match row contains **two teams**. A team's
matches sit sometimes in the `home_team` column and sometimes in `away_team`. The solution: write
every match **twice**, once from the home side's point of view and once from the away side's.

`UNION ALL` stacks the results of two queries **one under the other**. Both queries must return
the same number of columns; the column names come from the first query. Notice that the order
`away_goals, home_goals` is flipped in the second query: the goals the away team "scored" are
`away_goals`.

> `UNION` (without ALL) removes repeated rows. It could squash two matches that ended with the
> same score into one row, so we use `UNION ALL` here.

## WITH: naming an intermediate result

`WITH name AS (...)` gives a temporary name to the result of a query (a common table expression,
or CTE for short). Then you use that name like a table. In the example query, `fb` is the list of
matches written from Fenerbahçe's point of view. The league table is built in three steps:

1. `WITH t AS (... UNION ALL ...)`: one row for every team–match pair: `team`, `scored`, `conceded`.
2. `GROUP BY team`: one row per team.
3. `SUM(CASE ...)`: wins, draws, losses and points.

## Which points system?

Today a win is worth 3 points. It wasn't always so: the first season in which the Turkish 1. Lig
awarded 3 points for a win was 1987-88
([1987-88 1.Lig, Wikipedia](https://en.wikipedia.org/wiki/1987%E2%80%9388_1.Lig));
before that, a win was worth 2. In this lesson we only use 2019-20, so the 3-point system.

The table you build shows **results earned on the pitch**. In official tables, rules such as
points deductions or head-to-head records for teams level on points can change the order; the data
has none of that.

## Did you know?

The top three places in the 2019-20 table you built (Başakşehir FK 69, Trabzonspor 65, Beşiktaş 62
points) match the official table on
[the season's Wikipedia page](https://en.wikipedia.org/wiki/2019%E2%80%9320_S%C3%BCper_Lig). If you
apply the same method to 1986-87, you find Galatasaray and Beşiktaş level on 23 wins each; under
the 2-point system in force that season, Galatasaray get 54 and Beşiktaş 53 points, and
[the table at the source](https://en.wikipedia.org/wiki/1986%E2%80%9387_1.Lig) shows the same.
