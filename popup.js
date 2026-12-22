import { fetchAllGames } from "./games.js";
import { COUNTRIES, getCountry } from "./country.js";

const tabs = document.querySelectorAll(".tabs button");
const openInApp = document.getElementById("open-in-app");
const countrySelect = document.getElementById("country");
let games = { freeNow: [], freeSoon: [], failedStores: [] };
let activeStore = "epic";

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
    link.addEventListener("click", () => {
        const useApp = openInApp.checked && game.appUrl;
        link.href = useApp ? game.appUrl : game.url;
    });

    const image = document.createElement("img");
    image.src = game.image;
    image.alt = game.title;

    const info = document.createElement("div");

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = game.title;

    const date = document.createElement("span");
    date.className = "date";
    date.textContent = getDateText(game, mode);

    info.append(title, date);
    link.append(image, info);
    item.append(link);
    return item;
}

function renderList(listId, list, mode) {
    const element = document.getElementById(listId);
    element.replaceChildren();

    if (list.length === 0) {
        const item = document.createElement("li");
        item.className = "empty";
        item.textContent = "No games right now.";
        element.append(item);
        return;
    }

    for (const game of list) {
        element.append(createCard(game, mode));
    }
}

function render() {
    const isActiveStore = (game) => game.store === activeStore;
    const available = games.freeNow.filter(isActiveStore);
    const freeNow = available.filter((game) => !game.isDlc);
    const freeDlc = available.filter((game) => game.isDlc);
    const freeSoon = games.freeSoon.filter(isActiveStore);

    renderList("free-now", freeNow, "now");
    renderList("free-dlc", freeDlc, "now");
    renderList("free-soon", freeSoon, "soon");
    document.getElementById("dlc-section").hidden = freeDlc.length === 0;
    document.getElementById("soon-section").hidden = freeSoon.length === 0;
    document.getElementById("error").hidden =
        !games.failedStores.includes(activeStore);
}

for (const tab of tabs) {
    tab.addEventListener("click", () => {
        activeStore = tab.dataset.store;
        tabs.forEach((other) => other.classList.toggle("active", other === tab));
        render();
    });
}

openInApp.addEventListener("change", () => {
    chrome.storage.local.set({ openInApp: openInApp.checked });
});

countrySelect.addEventListener("change", async () => {
    await chrome.storage.local.set({ country: countrySelect.value });
    loadGames();
});

async function loadGames() {
    games = await fetchAllGames();
    render();
}

async function fillCountries() {
    const names = new Intl.DisplayNames("en", { type: "region" });
    const options = COUNTRIES.map((code) => new Option(names.of(code), code));
    options.sort((a, b) => a.text.localeCompare(b.text));

    countrySelect.append(...options);
    countrySelect.value = await getCountry();
}

async function init() {
    const { openInApp: savedOption = false, ...saved } =
        await chrome.storage.local.get(["freeNow", "freeSoon", "openInApp"]);

    openInApp.checked = savedOption;
    games = { ...games, ...saved };
    render();

    fillCountries();
    loadGames();
}

init();