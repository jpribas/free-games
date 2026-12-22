import { fetchAllGames, STORE_NAMES } from "./games.js";

const ALARM_NAME = "check-games";

function notify(game) {
    chrome.notifications.create(game.id, {
        type: "basic",
        iconUrl: "icons/icon128.png",
        title: "New free game!",
        message: `${game.title} is free on ${STORE_NAMES[game.store]}.`,
    });
}

function scheduleNextCheck(freeSoon) {
    if (freeSoon.length === 0) return;

    const nextStart = Math.min(
        ...freeSoon.map((game) => Date.parse(game.startDate))
    );
    const when = Math.max(nextStart + 60_000, Date.now() + 5 * 60_000);
    chrome.alarms.create("next-game", { when });
}

async function checkGames() {
    const { freeNow, freeSoon } = await fetchAllGames();
    const { freeNow: previous = [] } = await chrome.storage.local.get("freeNow");

    const newGames = freeNow.filter(
        (game) => !previous.some((old) => old.id === game.id)
    );

    await chrome.storage.local.set({ freeNow, freeSoon });
    newGames.forEach(notify);
    scheduleNextCheck(freeSoon);
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 60 });
    checkGames();
});

chrome.runtime.onStartup.addListener(() => checkGames());

chrome.alarms.onAlarm.addListener(() => checkGames());

chrome.notifications.onClicked.addListener(async (gameId) => {
    const { freeNow = [], openInApp } = await chrome.storage.local.get([
        "freeNow",
        "openInApp",
    ]);
    const game = freeNow.find((item) => item.id === gameId);

    if (game) {
        const useApp = openInApp && game.appUrl;
        const appPage = chrome.runtime.getURL(`open.html?id=${gameId}`);
        chrome.tabs.create({ url: useApp ? appPage : game.url });
    }
    chrome.notifications.clear(gameId);
});