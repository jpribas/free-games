import { getCountry } from "./country.js";
import { fetchEpicGames } from "./epic.js";
import { fetchSteamGames } from "./steam.js";

export const STORE_NAMES = {
    epic: "Epic Games",
    steam: "Steam",
};

export async function fetchAllGames() {
    const { freeNow = [], freeSoon = [] } = await chrome.storage.local.get([
        "freeNow",
        "freeSoon",
    ]);

    const country = await getCountry();
    const [epicResult, steamResult] = await Promise.allSettled([
        fetchEpicGames(country),
        fetchSteamGames(country),
    ]);

    const failedStores = [];
    if (epicResult.status === "rejected") failedStores.push("epic");
    if (steamResult.status === "rejected") failedStores.push("steam");

    const epic = epicResult.value ?? {
        freeNow: freeNow.filter((game) => game.store === "epic"),
        freeSoon,
    };
    const steam =
        steamResult.value ?? freeNow.filter((game) => game.store === "steam");

    return {
        freeNow: [...epic.freeNow, ...steam],
        freeSoon: epic.freeSoon,
        failedStores,
    };
}