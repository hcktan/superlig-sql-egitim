---
number: 6
title: Conditional values
description: Use CASE WHEN to make a label for every row, such as a match result written as W, D, L.
learned: ["CASE", "WHEN", "THEN", "ELSE", "END"]
example:
  caption: A query that says who won each match. The new column isn't in the table; CASE makes it for every row.
  sql: |
    SELECT date, home_team, away_team, home_goals, away_goals,
           CASE
             WHEN home_goals > away_goals THEN 'Home'
             WHEN home_goals < away_goals THEN 'Away'
             ELSE 'Draw'
           END AS winner
    FROM matches;
exercises:
  - id: "6-1"
    task: "Return Fenerbahçe's **home matches** and write Fenerbahçe's result for each: `'W'` for a win, `'D'` for a draw, `'L'` for a loss. Columns: `date`, `away_team`, `home_goals`, `away_goals` and the result (named `result`)."
    hint: "Fenerbahçe is the home team, so a win means `home_goals > away_goals`. `CASE WHEN home_goals > away_goals THEN 'W' WHEN home_goals = away_goals THEN 'D' ELSE 'L' END AS result`. Pick the rows with `WHERE home_team = 'Fenerbahçe'`."
    solution: "SELECT date, away_team, home_goals, away_goals, CASE WHEN home_goals > away_goals THEN 'W' WHEN home_goals = away_goals THEN 'D' ELSE 'L' END AS result FROM matches WHERE home_team = 'Fenerbahçe';"
    ordered: false
  - id: "6-2"
    task: "Return Fenerbahçe's **away matches** and write Fenerbahçe's result as `'W'`, `'D'` or `'L'`. Columns: `date`, `home_team`, `home_goals`, `away_goals` and `result`."
    hint: "This time Fenerbahçe is the away team: for a win, `away_goals > home_goals` must be true. The condition is `WHERE away_team = 'Fenerbahçe'`."
    solution: "SELECT date, home_team, home_goals, away_goals, CASE WHEN away_goals > home_goals THEN 'W' WHEN away_goals = home_goals THEN 'D' ELSE 'L' END AS result FROM matches WHERE away_team = 'Fenerbahçe';"
    ordered: false
  - id: "6-3"
    task: "Return the matches of the **2019-20** season and write the `has_fans` column in plain words: `'With fans'` if it is 1, `'No fans'` if it is 0. Columns: `date`, `home_team`, `away_team` and this label (named `crowd`)."
    hint: "`CASE WHEN has_fans = 1 THEN 'With fans' ELSE 'No fans' END AS crowd`. Add the season condition with `WHERE`."
    solution: "SELECT date, home_team, away_team, CASE WHEN has_fans = 1 THEN 'With fans' ELSE 'No fans' END AS crowd FROM matches WHERE season = '2019-20';"
    ordered: false
  - id: "6-4"
    task: "Return the **name** of every team and its founding period: `'Before 1923'` if it was founded before 1923, `'1923 or later'` if it was founded in 1923 or after, and `'Unknown'` if the founding year is empty. Name the period column `period`."
    hint: "An empty (NULL) value matches neither `< 1923` nor `>= 1923`. Write two `WHEN`s and let the empty ones fall through to `ELSE`: `... WHEN founded >= 1923 THEN '1923 or later' ELSE 'Unknown' END`."
    solution: "SELECT name, CASE WHEN founded < 1923 THEN 'Before 1923' WHEN founded >= 1923 THEN '1923 or later' ELSE 'Unknown' END AS period FROM teams;"
    ordered: false
  - id: "6-5"
    task: "Return **all of Fenerbahçe's matches** (home and away) in one query and write Fenerbahçe's result for each as `'W'`, `'D'` or `'L'`. Columns: `date`, `home_team`, `away_team`, `home_goals`, `away_goals` and `result`."
    hint: "Pick the rows with `WHERE home_team = 'Fenerbahçe' OR away_team = 'Fenerbahçe'`. A win can happen in two ways: `WHEN (home_team = 'Fenerbahçe' AND home_goals > away_goals) OR (away_team = 'Fenerbahçe' AND away_goals > home_goals) THEN 'W'`. A draw doesn't depend on the team: `WHEN home_goals = away_goals THEN 'D'`. Everything else goes to `ELSE 'L'`."
    solution: "SELECT date, home_team, away_team, home_goals, away_goals, CASE WHEN (home_team = 'Fenerbahçe' AND home_goals > away_goals) OR (away_team = 'Fenerbahçe' AND away_goals > home_goals) THEN 'W' WHEN home_goals = away_goals THEN 'D' ELSE 'L' END AS result FROM matches WHERE home_team = 'Fenerbahçe' OR away_team = 'Fenerbahçe';"
    ordered: false
---

Was a match a win, a draw or a loss for the home team? You can tell at a glance by looking at the
two goal columns. You can also make the database tell you, with a rule like "if the home team
scored more, write W; if the goals are equal, write D; otherwise write L".

## CASE WHEN

`CASE` looks at conditions for each row and produces a value. The pattern is:

```sql
CASE
  WHEN condition1 THEN value1
  WHEN condition2 THEN value2
  ELSE value3
END
```

- The database tries the conditions **from top to bottom**. It takes the value of the first one
  that is true and ignores the rest.
- If no condition is true, it takes the `ELSE` value. If you leave out `ELSE`, the result is empty
  (NULL).
- `CASE` always ends with `END`.
- The conditions are the same ones you learned for `WHERE`: `=`, `>`, `AND`, `OR`, `IN`, `LIKE`...
- The values after `THEN` and `ELSE` can be text (`'W'`) or numbers (`3`). Text still goes in
  single quotes.

`CASE ... END` as a whole behaves like a single column. So you put it in the `SELECT` line and
name it with `AS`:

```sql
SELECT home_team, away_team, home_goals, away_goals,
       CASE
         WHEN home_goals > away_goals THEN 'W'
         WHEN home_goals = away_goals THEN 'D'
         ELSE 'L'
       END AS home_result
FROM matches;
```

You don't need a separate `WHEN home_goals < away_goals` for the third case: if the first two
conditions didn't match, only a loss is left, and `ELSE` catches it.

## Whose point of view?

A result depends on which team you're looking from. A match that is a win for the home team is a
loss for the away team. When you write Fenerbahçe's results, you have to flip the conditions
depending on whether Fenerbahçe was at home or away. You can do that with two separate queries,
or in one query by adding the team's name to the conditions:
`WHEN home_team = 'Fenerbahçe' AND home_goals > away_goals THEN 'W'`.

## Empty values and ELSE

Some columns, such as `founded`, are empty in some rows. An empty value matches neither
`founded < 1923` nor `founded >= 1923`. You can catch those rows with `ELSE` and give them a label
such as "Unknown".

## Did you know?

The home team won 8,733 of the 17,898 matches in the data: almost half. 5,051 matches ended in a
draw, and the away team won 4,114. Is playing at home really an advantage? You'll learn to
count these numbers yourself two lessons from now, with `GROUP BY`. For now, take a look at the
`winner` column in the example query.
