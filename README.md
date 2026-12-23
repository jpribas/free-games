# Unwrap

A browser extension that tells you when games are free to keep on Epic Games and Steam.

![Popup](docs/popup.png)

## Why I built this

I used to check two websites every day to see if there were any free games. I saw someone on LinkedIn build an extension for this and thought it was a good idea for me too, so I made my own from scratch.

The trickiest part was Steam: its search showed a paid game as free, so the extension now confirms every result with a second request before showing it.

## Features

- Shows the games you can claim right now and when each offer ends
- Shows the next free games on Epic Games
- Separates full games from DLC on Steam
- Checks for new games every hour and sends a notification
- Can open games directly in the Steam or Epic Games app
- No ads, tracking or store login
- Lets you choose your country

## Install

1. Download this repository (**Code → Download ZIP**) and extract it
2. Open `chrome://extensions` (or `brave://extensions`)
3. Turn on **Developer mode**
4. Click **Load unpacked** and select the extracted folder

## How it works

| File | What it does |
| --- | --- |
| `background.js` | Checks for new games every hour and sends notifications |
| `games.js` | Combines the games from both stores |
| `epic.js` | Gets the free games from Epic Games |
| `steam.js` | Gets the free games and DLC from Steam |
| `popup.js` | Shows the games in the popup |
| `open.js` | Opens a game in the app when you click a notification |
| `country.js` | Finds the user's country |

Built with plain JavaScript and Manifest V3, with no dependencies.

## Limitations

- Steam's search isn't an official API and may change
- Notifications only arrive while the browser is open

Not affiliated with Epic Games or Valve.