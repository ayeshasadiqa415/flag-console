# Flag Console

A console for turning product features on or off, for everyone or only for the users you choose. Built with React, TypeScript and Redux Toolkit.

**[Open the live demo](https://ayeshasadiqa415.github.io/flag-console/)**

![A flag with two targeting rules, a user test and a list of unsaved changes](docs/screenshot.png)

## What it does

- **Separate settings** for development, staging and production.
- **Targeting rules** by user id, email, country or plan, checked from top to bottom.
- **Gradual rollouts** that give a feature to a share of users.
- **Try it as a user:** see what one person would get and which rule decided, before you save.
- **Review before saving:** every unsaved change is listed in plain words.
- **History** of all changes, with a way back to any earlier state.

It runs entirely in the browser with sample data. Changes are kept in local storage.

## Run it

Needs Node.js 22.22 or newer.

```sh
npm install
npm run dev
```

`npm test` runs the tests, and `npm run build` checks the types and creates a production build.

## How it works

| Folder                        | Contents                                                   |
| ----------------------------- | ---------------------------------------------------------- |
| `src/domain`                  | The rules of the product as plain functions, without React |
| `src/store`                   | Redux state, history and saving to local storage           |
| `src/components`, `src/pages` | The interface                                              |

**Rollouts are stable.** A hash of the flag key and user id gives each user a fixed position from 0 to 99.99. A 20% rollout includes everyone below 20, so raising it to 40% never takes the feature away from anyone. The flag key is part of the hash, so the same people are not first in line for every feature. See [`bucket.ts`](src/domain/bucket.ts).

**One way to change a configuration.** The editor works on a draft and saves it with a single Redux action. The reducer compares old and new, writes the history entry and stores the previous version. Undoing a change is the same action with the older version, so it appears in the history too. See [`flagsSlice.ts`](src/store/flagsSlice.ts).

**Unfinished rules are safe.** A rule without conditions, or a condition without a value, matches nobody. A half-written rule cannot switch a feature on for everyone.
