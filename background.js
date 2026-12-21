import { fetchEpicGames } from "./epic.js";

const ALARM_NAME = "check-games";

async function checkGames() {
    const { freeNow, freeSoon } = await fetchEpicGames();
    const { freeNow: previous = [] } = await chrome.storage.local.get("freeNow");

    const newGames = freeNow.filter(
        (game) => !previous.some((old) => old.id === game.id)
    );

    await chrome.storage.local.set({ freeNow, freeSoon });
    console.log("New games:", newGames);
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 60 });
    checkGames();
});

chrome.runtime.onStartup.addListener(checkGames);

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) checkGames();
});