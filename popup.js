import { fetchAllGames, STORE_NAMES } from "./games.js";

function formatDate(isoDate) {
    return new Date(isoDate).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getDateText(game, mode) {
    if (mode === "soon") return `From ${formatDate(game.startDate)}`;
    if (!game.endDate) return "Limited time";
    return `Until ${formatDate(game.endDate)}`;
}

function createCard(game, mode) {
    const item = document.createElement("li");
    item.className = "game";

    const link = document.createElement("a");
    link.href = game.url;
    link.target = "_blank";

    const image = document.createElement("img");
    image.src = game.image;
    image.alt = game.title;

    const info = document.createElement("div");

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = game.title;

    const date = document.createElement("span");
    date.className = "date";
    date.textContent =
        mode === "now"
            ? `Until ${formatDate(game.endDate)}`
            : `From ${formatDate(game.startDate)}`;

    info.append(title, date);
    link.append(image, info);
    item.append(link);
    return item;
}

function renderList(listId, games, mode) {
    const list = document.getElementById(listId);
    list.replaceChildren();

    if (games.length === 0) {
        const item = document.createElement("li");
        item.className = "empty";
        item.textContent = "No games right now.";
        list.append(item);
        return;
    }

    for (const game of games) {
        list.append(createCard(game, mode));
    }
}

function render({ freeNow = [], freeSoon = [] }) {
    renderList("free-now", freeNow, "now");
    renderList("free-soon", freeSoon, "soon");
}

async function init() {
    render(await chrome.storage.local.get(["freeNow", "freeSoon"]));
    render(await fetchEpicGames());
}

init();