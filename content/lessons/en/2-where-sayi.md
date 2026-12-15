---
number: 2
title: Filtering with numbers
description: Use WHERE to return only the rows that meet a condition, with =, >, <, AND and OR.
learned: ["WHERE", "=, >, <", "AND", "OR"]
example:
  caption: Matches where the home team scored 7 or more goals. Change the number and run it again.
  sql: |
    SELECT date, home_team, away_team, home_goals, away_goals
    FROM matches
    WHERE home_goals >= 7;
exercises:
  - id: "2-1"
    task: "Return the matches where the away team scored **6 or more** goals. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`."
    hint: "The condition is on the `away_goals` column: `WHERE away_goals >= 6`."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals FROM matches WHERE away_goals >= 6;"
    ordered: false
  - id: "2-2"
    task: "Return the **name** and the **founding year** of every team founded **before 1910**."
    hint: "This time the table is `teams` and the columns are `name` and `founded`. \"Before\" means \"less than\": `<`."
    solution: "SELECT name, founded FROM teams WHERE founded < 1910;"
    ordered: false
  - id: "2-3"
    task: "Return the matches that ended **0-0**. Columns: `date`, `home_team`, `away_team`."
    hint: "Both conditions must be true: `home_goals = 0 AND away_goals = 0`."
    solution: "SELECT date, home_team, away_team FROM matches WHERE home_goals = 0 AND away_goals = 0;"
    ordered: false
  - id: "2-4"
    task: "Return the matches in which **both teams** had at least one player sent off. Columns: `date`, `home_team`, `away_team`, `home_red`, `away_red`."
    hint: "\"At least one\" means \"greater than zero\". Join the two conditions with `AND`: `home_red > 0 AND away_red > 0`."
    solution: "SELECT date, home_team, away_team, home_red, away_red FROM matches WHERE home_red > 0 AND away_red > 0;"
    ordered: false
  - id: "2-5"
    task: "Return the matches in which **either team** scored 7 or more goals: the home team or the away team. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`."
    hint: "It's enough if one of the two conditions is true. Use `OR`: `home_goals >= 7 OR away_goals >= 7`."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals FROM matches WHERE home_goals >= 7 OR away_goals >= 7;"
    ordered: false
---

Which league matches saw the home team score 7 or more goals? You could read through all 17,898
matches one by one, or you could give the database a **condition** and ask for only the rows
that meet it.

## WHERE

`WHERE` comes after `FROM` and tells the database which **rows** you want:

```sql
SELECT columns
FROM table_name
WHERE condition;
```

The database looks at every row in the table. If the condition is true for that row, the row goes
into the result; if not, it's skipped. `SELECT` still decides which columns you see, and `WHERE`
decides which rows.

## Comparison operators

With numbers you can use these operators:

| Operator | Meaning | Example |
|---|---|---|
| `=` | equal to | `week = 1` |
| `<>` | not equal to | `away_goals <> 0` |
| `>` | greater than | `home_goals > 3` |
| `<` | less than | `founded < 1920` |
| `>=` | greater than or equal to | `home_goals >= 7` |
| `<=` | less than or equal to | `away_goals <= 1` |

## AND and OR

Sometimes one condition isn't enough. To find 0-0 draws, two things must be true at once: the
home team scored nothing **and** the away team scored nothing.

- `AND`: the row is returned only if **both** conditions are true.
  `WHERE home_goals = 0 AND away_goals = 0`
- `OR`: the row is returned if **at least one** condition is true.
  `WHERE home_goals >= 7 OR away_goals >= 7`

Think about the difference once more: `AND` narrows the result, `OR` widens it.

If you use `AND` and `OR` in the same condition, add parentheses:
`WHERE (home_goals >= 5 OR away_goals >= 5) AND week = 1`. The parentheses spell out which
conditions belong together.

## Empty values

In the `teams` table, some teams have no founding year: the value is empty (NULL). An empty value
is neither greater nor less than any number, so those teams never show up in a condition like
`founded < 1910`. Keep that in mind; it will come back later.

## Did you know?

There is exactly one match in the data where a team scored 10 goals: on 15 October 1989,
Beşiktaş beat Adana Demirspor 10-0. Find it yourself:
`SELECT date, home_team, away_team, home_goals, away_goals FROM matches WHERE home_goals >= 10 OR away_goals >= 10;`
