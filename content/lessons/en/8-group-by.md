---
number: 8
title: Grouping
description: Use GROUP BY to split rows into groups and get a separate summary for each group.
learned: ["GROUP BY"]
example:
  caption: One row per season. COUNT(*) no longer counts the whole table; it counts each season's matches separately.
  sql: |
    SELECT season, COUNT(*) AS match_count
    FROM matches
    GROUP BY season
    ORDER BY season;
exercises:
  - id: "8-1"
    task: "For every **season**, return the **total goals** scored in that season: `season` first, then the total goals."
    hint: "`SUM(home_goals + away_goals)` and `GROUP BY season`."
    solution: "SELECT season, SUM(home_goals + away_goals) FROM matches GROUP BY season;"
    ordered: false
  - id: "8-2"
    task: "Return the **5 teams that played the most home matches**, with their match counts. If the counts are equal, sort the teams by name."
    hint: "`GROUP BY home_team`, then `ORDER BY COUNT(*) DESC, home_team` and `LIMIT 5`."
    solution: |
      SELECT home_team, COUNT(*) AS match_count
      FROM matches
      GROUP BY home_team
      ORDER BY match_count DESC, home_team
      LIMIT 5;
    ordered: true
  - id: "8-3"
    task: "Return the **3 seasons with the highest average goals per match**: `season` and the average rounded to two decimal places (`ROUND(..., 2)`), highest first."
    hint: "Work out the average with `ROUND(AVG(home_goals + away_goals), 2)`, give it an alias and sort descending by it."
    solution: |
      SELECT season, ROUND(AVG(home_goals + away_goals), 2) AS average
      FROM matches
      GROUP BY season
      ORDER BY average DESC
      LIMIT 3;
    ordered: true
  - id: "8-4"
    task: "Group **Fenerbahçe**'s away matches by result. In the result column write `'W'` for a win, `'D'` for a draw and `'L'` for a loss, and next to it show how many times each result occurred."
    hint: "Away from home, Fenerbahçe's goals are `away_goals`. Write `CASE WHEN away_goals > home_goals THEN 'W' WHEN away_goals = home_goals THEN 'D' ELSE 'L' END AS result`, then `GROUP BY result`."
    solution: |
      SELECT CASE WHEN away_goals > home_goals THEN 'W'
                  WHEN away_goals = home_goals THEN 'D'
                  ELSE 'L' END AS result,
             COUNT(*)
      FROM matches
      WHERE away_team = 'Fenerbahçe'
      GROUP BY result;
    ordered: false
  - id: "8-5"
    task: "Count the matches played **without fans** (`has_fans = 0`) by season. Return `season` and the match count, in season order."
    hint: "First `WHERE has_fans = 0`, then `GROUP BY season`, and finally `ORDER BY season`."
    solution: |
      SELECT season, COUNT(*)
      FROM matches
      WHERE has_fans = 0
      GROUP BY season
      ORDER BY season;
    ordered: true
---

In which season were the most goals scored? In Lesson 7 you used `SUM` to add up the goals of all
matches, but for this question you need **a separate total for each season**. Instead of writing
`WHERE season = ...` 62 times, you can tell SQL: "split into seasons, then add up each one".

## GROUP BY

`GROUP BY` splits the rows into groups so that rows with **the same value** in the column you
name end up together. The aggregate functions then work **separately for each group**:

```sql
SELECT season, SUM(home_goals + away_goals) AS total_goals
FROM matches
GROUP BY season;
```

You get one row per season. Run the example query and look at how much the number of matches per
season changes: the league hasn't always been played with the same number of teams.

## The rule: what can go in SELECT?

In a grouped query, you can put two kinds of things in the `SELECT` line:

1. the columns you wrote in `GROUP BY` (here, `season`),
2. aggregate functions (`COUNT`, `SUM`, `AVG`...).

If you write `SELECT season, home_team, COUNT(*) ... GROUP BY season`, a season has dozens of home
teams and it isn't clear which one should be shown. Most databases give an error; SQLite shows a
random value from the group. Neither is what you want.

## The order: WHERE → GROUP BY → ORDER BY

The parts of a query are written in this order:

```sql
SELECT ...
FROM ...
WHERE ...      -- first filter the rows
GROUP BY ...   -- then group what's left
ORDER BY ...   -- sort last
LIMIT ...;
```

`WHERE` runs **before** grouping: if you say "count the matches without fans by season", the
matches without fans are picked first and then grouped.

## Grouping by a calculated value

The grouping column doesn't have to be a ready-made column in the table. You can give an alias to a
value you made with `CASE` and group by that too (`GROUP BY result`). You can also group by more
than one column: `GROUP BY season, home_team` gives one row for every season–team pair.

## Did you know?

The most goals per match were scored in the 2000-01 season: an average of 3.32. The fewest were
in 1973-74: 1.69 per match. The record for total goals is 1,032, in the 1987-88 season.
