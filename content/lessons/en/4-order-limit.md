---
number: 4
title: Sorting and limiting
description: Sort results with ORDER BY, keep the first rows with LIMIT and drop repeats with DISTINCT.
learned: ["ORDER BY", "DESC", "LIMIT", "DISTINCT"]
example:
  caption: The 5 matches where the home team scored the most goals. When the goal counts are equal, the older match comes first.
  sql: |
    SELECT date, home_team, away_team, home_goals, away_goals
    FROM matches
    ORDER BY home_goals DESC, date
    LIMIT 5;
exercises:
  - id: "4-1"
    task: "Return **every season** in the data exactly once, from oldest to newest."
    hint: "`SELECT DISTINCT season FROM matches` drops the repeats. Add `ORDER BY season` at the end."
    solution: "SELECT DISTINCT season FROM matches ORDER BY season;"
    ordered: true
  - id: "4-2"
    task: "Return the **cities** the teams come from, each one once, in alphabetical order."
    hint: "The `teams` table has a `city` column: `SELECT DISTINCT city ... ORDER BY city`. Some teams have no city, so you'll see an empty (NULL) row at the top of the list. That's normal."
    solution: "SELECT DISTINCT city FROM teams ORDER BY city;"
    ordered: true
  - id: "4-3"
    task: "Return the **name** and **founding year** of the 3 **most recently** founded teams. The newest comes first."
    hint: "Sort by founding year from largest to smallest (`DESC`) and add `LIMIT 3`."
    solution: "SELECT name, founded FROM teams ORDER BY founded DESC LIMIT 3;"
    ordered: true
  - id: "4-4"
    task: "Return Fenerbahçe's **first 5 home matches** in the data, in date order. Columns: `date`, `away_team`, `home_goals`, `away_goals`."
    hint: "In this order: `WHERE home_team = 'Fenerbahçe'`, then `ORDER BY date`, and finally `LIMIT 5`."
    solution: "SELECT date, away_team, home_goals, away_goals FROM matches WHERE home_team = 'Fenerbahçe' ORDER BY date LIMIT 5;"
    ordered: true
  - id: "4-5"
    task: "Return the **5 matches where the away team scored the most goals**. If the goal counts are equal, the older match comes first. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`."
    hint: "There are two sort keys: `ORDER BY away_goals DESC, date`. Then `LIMIT 5`."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals FROM matches ORDER BY away_goals DESC, date LIMIT 5;"
    ordered: true
---

In which matches in Süper Lig history did the home team score the most goals? You could write
`WHERE home_goals >= 8` and see what comes back, but you'd have to know the number of goals in
advance. A better way: **sort** all the matches by goals, from highest to lowest, and take only
the few at the top.

## ORDER BY

`ORDER BY` sorts the result by a column and goes near the end of the query:

```sql
SELECT columns
FROM table_name
WHERE condition
ORDER BY column;
```

- The default order is **smallest to largest** (`ASC`, ascending). For text that means
  alphabetical; for dates, oldest to newest.
- For largest to smallest, add `DESC` (descending) after the column: `ORDER BY home_goals DESC`.
- You can sort by more than one column: `ORDER BY home_goals DESC, date`. The rows are sorted by
  goals first; matches with the same number of goals are then sorted by date among themselves.

If you don't write `ORDER BY`, there is no guarantee what order the rows come back in. When order
matters, always write `ORDER BY`.

In this database, empty (NULL) values come first in an ascending sort and last with `DESC`.

## LIMIT

`LIMIT` keeps only the first few rows of the result and goes at the very end of the query. Together
with `ORDER BY` it answers questions like "most", "least", "first" and "last":
`ORDER BY home_goals DESC LIMIT 5` means "the 5 home matches with the most goals".

Watch out for ties: if several matches have 8 goals and you sort only by goals, it isn't
defined which of them make it into the top 5. Adding a second sort column (such as `date`) makes
the result the same every time.

## DISTINCT

To see which different values a column holds, write `DISTINCT` right after `SELECT`.
`SELECT season FROM matches` returns one row per match, 17,898 rows; `SELECT DISTINCT season FROM matches`
returns each season only once.

## Did you know?

Going by the founding years in the `teams` table (source: Wikidata), the three oldest teams
with a known founding year are Beşiktaş (1903), Galatasaray (1905) and Fenerbahçe (1907). Try it:
`SELECT name, founded FROM teams WHERE founded > 0 ORDER BY founded LIMIT 3;`
The condition `WHERE founded > 0` leaves out the teams whose founding year is empty.
