const gameId = new URLSearchParams(location.search).get("id");
const { freeNow = [] } = await chrome.storage.local.get("freeNow");
const game = freeNow.find((item) => item.id === gameId);

if (game) {
    document.getElementById("browser-link").href = game.url;
    location.href = game.appUrl;

    const tab = await chrome.tabs.getCurrent();
    setTimeout(() => chrome.tabs.remove(tab.id), 3000);
}