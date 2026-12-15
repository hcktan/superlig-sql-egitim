---
number: 5
title: Calculated columns
description: Add and subtract columns, and give the result a new name with AS.
learned: ["+, -", "AS"]
example:
  caption: Total goals in every match. `total_goals` isn't in the table; the query works it out for each row.
  sql: |
    SELECT date, home_team, away_team, home_goals + away_goals AS total_goals
    FROM matches;
exercises:
  - id: "5-1"
    task: "For every match, return the **date**, the **home team**, the **away team** and the **goal difference** (home goals minus away goals). Name the goal difference column `goal_diff`."
    hint: "`home_goals - away_goals AS goal_diff`. If the home team lost, the result is negative."
    solution: "SELECT date, home_team, away_team, home_goals - away_goals AS goal_diff FROM matches;"
    ordered: false
  - id: "5-2"
    task: "Return the matches with **10 or more** total goals. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`."
    hint: "You can do the calculation inside `WHERE` too: `WHERE home_goals + away_goals >= 10`."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals FROM matches WHERE home_goals + away_goals >= 10;"
    ordered: false
  - id: "5-3"
    task: "For every match in the **2019-20** season, return the **home team**, the **away team** and the **total goals scored in the second half**. Name the last column `second_half_goals`."
    hint: "Second-half goals = full-time goals − half-time goals. Add up both teams: `(home_goals + away_goals) - (home_goals_ht + away_goals_ht)`. For the season, use `WHERE season = '2019-20'`."
    solution: "SELECT home_team, away_team, (home_goals + away_goals) - (home_goals_ht + away_goals_ht) AS second_half_goals FROM matches WHERE season = '2019-20';"
    ordered: false
  - id: "5-4"
    task: "Return the **5 matches the away team won by the biggest margin**. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`, and the margin (`away_goals - home_goals`, named `margin`). If margins are equal, the older match comes first."
    hint: "You can use the alias in `ORDER BY`: `ORDER BY margin DESC, date LIMIT 5`."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals, away_goals - home_goals AS margin FROM matches ORDER BY margin DESC, date LIMIT 5;"
    ordered: true
---

How many goals were scored in a match? By how many did the home team win? The `matches` table has
no column that answers these questions; it only has each team's goals. But the answer is hidden in
those two columns: you just need to add or subtract them. SQL can do that for every row, so you
don't have to.

## Arithmetic with columns

In the `SELECT` line you can write not only a column name but also an **expression**:

```sql
SELECT home_team, away_team, home_goals + away_goals
FROM matches;
```

For each row the database works out `home_goals + away_goals` and shows the result as a new
column. The operators you can use are `+` (add), `-` (subtract), `*` (multiply) and `/` (divide).
The order of operations is the same as in maths; when in doubt, use parentheses.

A warning: when you divide one whole number by another, the result is also a whole number.
`7 / 2` gives `3`, not `3.5`. For a decimal result, write one of the numbers with a decimal
part: `7 / 2.0`.

If one of the values in a calculation is empty (NULL), the result is empty too. There are no
empty values in the `matches` columns used here, but there are in `teams`: for a team with no
founding year, `2020 - founded` comes out empty.

## AS: naming a column

The heading of a calculated column is the expression itself: `home_goals + away_goals`. For a more
readable name, give it an **alias** with `AS`:

```sql
SELECT home_team, away_team, home_goals + away_goals AS total_goals
FROM matches;
```

Aliases are easier to work with if, like table and column names, they have no spaces:
`total_goals`, `goal_diff`.

## Second-half goals

The table has full-time goals (`home_goals`, `away_goals`) and half-time goals (`home_goals_ht`,
`away_goals_ht`), but not second-half goals. You can work them out: the goals the home team scored
in the second half are `home_goals - home_goals_ht`. Deriving information the table doesn't have
from the columns it does have is something you'll do in SQL all the time.

> The half-time score is unknown for 9 matches; in those, `home_goals_ht` and `away_goals_ht` are
> empty (NULL). A calculation with an empty value comes out empty too. You'll see empty values in
> detail in Lesson 10.

## Using a calculation elsewhere

You can use the same calculation in `WHERE`: `WHERE home_goals + away_goals >= 10` returns the
matches with 10 or more goals. In `ORDER BY` you can use the alias directly:
`ORDER BY total_goals DESC`.

## Did you know?

The match with the most goals in the data was played on 16 May 1992: Fenerbahçe 8, Gaziantepspor 4.
That's 12 goals in total, and no other match reaches 12. Find it yourself:
`SELECT date, home_team, away_team, home_goals + away_goals AS total_goals FROM matches ORDER BY total_goals DESC, date LIMIT 3;`
