import { fetchEpicGames } from "./epic.js";

const ALARM_NAME = "check-games";

async function checkGames() {
    const { freeNow } = await fetchEpicGames();
    console.log("Free now:", freeNow);
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 60 });
    checkGames();
});

chrome.runtime.onStartup.addListener(checkGames);

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) checkGames();
});