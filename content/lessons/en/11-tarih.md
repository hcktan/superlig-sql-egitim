---
number: 11
title: Working with dates
description: Compare dates, pull out the year, month and day with strftime, and work out the gap between two dates.
learned: ["strftime()", "julianday()"]
example:
  caption: The number of matches played in each calendar year. strftime('%Y', date) takes only the year from the date.
  sql: |
    SELECT strftime('%Y', date) AS year, COUNT(*) AS match_count
    FROM matches
    GROUP BY year
    ORDER BY year;
exercises:
  - id: "11-1"
    task: "How many matches were played in the **calendar year 2000** (1 January – 31 December 2000)?"
    hint: "Dates are stored as text, but the `YYYY-MM-DD` form makes them comparable: `date BETWEEN '2000-01-01' AND '2000-12-31'`."
    solution: "SELECT COUNT(*) FROM matches WHERE date BETWEEN '2000-01-01' AND '2000-12-31';"
    ordered: false
  - id: "11-2"
    task: "Return the number of matches **by month**: the month number (`'01'`, `'02'`...) and the number of matches played in that month, in month order."
    hint: "`strftime('%m', date)` gives the month as two-digit text. Give it an alias, then group and sort by it."
    solution: |
      SELECT strftime('%m', date) AS month, COUNT(*)
      FROM matches
      GROUP BY month
      ORDER BY month;
    ordered: true
  - id: "11-3"
    task: "Return the number of matches **by day of the week**: the day number and the match count, in day-number order. (In SQLite, `0` is Sunday and `6` is Saturday.)"
    hint: "`strftime('%w', date)` gives the day of the week from `'0'` to `'6'`."
    solution: |
      SELECT strftime('%w', date) AS weekday, COUNT(*)
      FROM matches
      GROUP BY weekday
      ORDER BY weekday;
    ordered: true
  - id: "11-4"
    task: "Return the matches **Fenerbahçe** played in the **calendar year 2020**: `date`, `home_team`, `away_team`, `home_goals`, `away_goals`, in date order."
    hint: "Fenerbahçe can be the home team **or** the away team; put those two conditions in parentheses. For the year, use `strftime('%Y', date) = '2020'`."
    solution: |
      SELECT date, home_team, away_team, home_goals, away_goals
      FROM matches
      WHERE (home_team = 'Fenerbahçe' OR away_team = 'Fenerbahçe')
        AND strftime('%Y', date) = '2020'
      ORDER BY date;
    ordered: true
  - id: "11-5"
    task: "How many **days** are there between the first match and the last match of the **2019-20** season? Return a single number."
    hint: "`julianday(date)` turns a date into a day count. `julianday(MAX(date)) - julianday(MIN(date))`."
    solution: "SELECT julianday(MAX(date)) - julianday(MIN(date)) FROM matches WHERE season = '2019-20';"
    ordered: false
---

In which month are most Süper Lig matches played, and on which day of the week? The answers are
hidden in the `date` column, but there's no separate "month" or "weekday" column. You have to
pull them out of the date.

## A date is text, but clever text

SQLite has no separate date type. In this database, dates are stored as text in the form
**YYYY-MM-DD**, like `'2020-03-13'`. This form has a nice property: alphabetical order is the
same as time order. So you can compare dates directly:

```sql
SELECT COUNT(*)
FROM matches
WHERE date >= '2020-03-13';
```

`BETWEEN`, `ORDER BY date`, `MIN(date)` and `MAX(date)` work correctly for the same reason. There
is one condition: the value you compare against must be written in the same form (`'2020-03-13'`,
not `'2020-3-13'`).

## strftime: taking a part of a date

`strftime(format, date)` pulls out the part you want, as text:

| Format | Gives | Example (`2020-03-13`) |
|---|---|---|
| `'%Y'` | year | `'2020'` |
| `'%m'` | month | `'03'` |
| `'%d'` | day of the month | `'13'` |
| `'%w'` | day of the week (0 = Sunday) | `'5'` (Friday) |

The result is **text**. Use quotes when you compare: `strftime('%Y', date) = '2020'`.

> A calendar year and a season aren't the same thing. The 2019-20 season began in the summer of
> 2019 and ended in 2020; `strftime('%Y', date) = '2020'` returns only the season's matches that
> were played in 2020.

## The gap between two dates

`julianday(date)` turns a date into the number of days since a very distant starting point. If you
subtract the `julianday` values of two dates, you get the number of days between them. The result
is a decimal number (like `345.0`), because `julianday` takes the time of day into account too.

## Did you know?

11,070 of the 17,898 matches in the data were played on a Sunday: roughly 6 matches out of every
10. In the 2019-20 season, the matches in the data stop on 17 March 2020 and start again on
12 June 2020: the league was postponed because of the COVID-19 pandemic
([2019-20 Süper Lig, Wikipedia](https://tr.wikipedia.org/wiki/2019-20_S%C3%BCper_Lig)). That's why
there are 345 days between the first and last match of that season.
