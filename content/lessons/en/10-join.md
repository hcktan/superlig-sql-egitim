---
number: 10
title: Joining tables
description: Use JOIN to combine matches with team information, and get to know LEFT JOIN and empty values (NULL).
learned: ["JOIN", "ON", "LEFT JOIN", "NULL", "IS NULL"]
example:
  caption: A query that adds the home team's city next to each match. The matches table has no city; it comes from the teams table.
  sql: |
    SELECT m.date, m.home_team, t.city, m.away_team
    FROM matches AS m
    JOIN teams AS t ON m.home_team = t.name
    WHERE m.season = '2019-20';
exercises:
  - id: "10-1"
    task: "Count home matches by **city**: the home team's `city` and the number of matches played in that city. Return the **top 5 cities**, starting with the most matches."
    hint: "Join `matches` and `teams` on `m.home_team = t.name`, `GROUP BY t.city`, then `ORDER BY` and `LIMIT 5`."
    solution: |
      SELECT t.city, COUNT(*) AS match_count
      FROM matches AS m
      JOIN teams AS t ON m.home_team = t.name
      GROUP BY t.city
      ORDER BY match_count DESC
      LIMIT 5;
    ordered: true
  - id: "10-2"
    task: "Find the number of teams that **have no colours recorded**."
    hint: "An empty value is found with `IS NULL`, not with `= NULL`."
    solution: "SELECT COUNT(*) FROM teams WHERE colors IS NULL;"
    ordered: false
  - id: "10-3"
    task: "For every team that **has colours recorded**, return the number of home matches it played: the team name, `colors` and the match count."
    hint: "After the `JOIN`, add `WHERE t.colors IS NOT NULL`, then `GROUP BY t.name, t.colors`."
    solution: |
      SELECT t.name, t.colors, COUNT(*)
      FROM matches AS m
      JOIN teams AS t ON m.home_team = t.name
      WHERE t.colors IS NOT NULL
      GROUP BY t.name, t.colors;
    ordered: false
  - id: "10-4"
    task: "How many matches were played **between two teams from the same city**? Count by city: `city` and the match count, starting with the most."
    hint: "Join `teams` twice, with two different aliases: one for the home team (`ON m.home_team = h.name`) and one for the away team (`ON m.away_team = a.name`). Then `WHERE h.city = a.city`."
    solution: |
      SELECT h.city, COUNT(*) AS match_count
      FROM matches AS m
      JOIN teams AS h ON m.home_team = h.name
      JOIN teams AS a ON m.away_team = a.name
      WHERE h.city = a.city
      GROUP BY h.city
      ORDER BY match_count DESC;
    ordered: true
  - id: "10-5"
    task: "Return the names of the teams that **had no home matches in the 2019-20 season**."
    hint: "Start from `teams` and write `LEFT JOIN matches AS m ON m.home_team = t.name AND m.season = '2019-20'`. For teams with no match, `m.match_id` stays empty: `WHERE m.match_id IS NULL`."
    solution: |
      SELECT t.name
      FROM teams AS t
      LEFT JOIN matches AS m
        ON m.home_team = t.name AND m.season = '2019-20'
      WHERE m.match_id IS NULL;
    ordered: false
---

Which city has hosted the most Süper Lig matches? The `matches` table has no city; the city is in
the `teams` table. To answer, you need to **put the two tables side by side**.

## JOIN

`JOIN` matches up the rows of two tables according to a condition, so you can use them as if they
were one table. Our condition: the home team's name in the match must be the same as the name in
the teams table.

```sql
SELECT m.date, m.home_team, t.city
FROM matches AS m
JOIN teams AS t ON m.home_team = t.name;
```

- `AS m` and `AS t` give the tables short aliases. From now on you write columns as `m.date` and
  `t.city`, saying which table they come from.
- `ON` is the matching condition. Each match row is joined with the team row whose name matches.

You can do everything you already know on the joined table: `WHERE`, `GROUP BY`, `HAVING`,
`ORDER BY`.

You can also join the same table twice. If you need the away team's city too, you add `teams` a
second time under another alias (Exercise 10-4).

## The empty value: NULL

Open the `teams` table: 60 of the 72 teams have an empty `colors` column. In SQL an empty value is
called `NULL`, and it means "unknown". It isn't zero or an empty piece of text.

`NULL` isn't equal to anything, not even to itself. That's why `colors = NULL` returns no rows at
all. The right way is `colors IS NULL` or `colors IS NOT NULL`.

There's one more consequence: the four teams whose city is unknown (`city IS NULL`) don't get
counted in the "same city" count in Exercise 10-4. The data doesn't match what it doesn't know.

## LEFT JOIN

A plain `JOIN` keeps only the rows that **have a match**. `LEFT JOIN` keeps **all the rows** of
the left table (the one you wrote first); where there's no match on the right, the right-hand
columns are `NULL`.

Think about "teams that didn't play at home in 2019-20". You add the season to the matching
condition: `ON m.home_team = t.name AND m.season = '2019-20'`. A team that didn't play that season
finds no match, and its `m` columns stay `NULL`; `WHERE m.match_id IS NULL` catches them.

> If you put the season condition in `WHERE` instead of `ON`, the `NULL` rows get filtered out
> and the query behaves like a plain `JOIN`. In a `LEFT JOIN`, the matching condition goes in `ON`.

## Did you know?

4,741 of the home matches in the data were played at the grounds of Istanbul teams; that's 26.5
percent of all matches. There are 1,664 matches between two teams of the same city, 1,132 of them in
Istanbul.
