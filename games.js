import { fetchEpicGames } from "./epic.js";
import { fetchSteamGames } from "./steam.js";

export const STORE_NAMES = {
    epic: "Epic Games",
    steam: "Steam",
};

export async function fetchAllGames() {
    const [epic, steam] = await Promise.all([
        fetchEpicGames(),
        fetchSteamGames(),
    ]);

    return {
        freeNow: [...epic.freeNow, ...steam],
        freeSoon: epic.freeSoon,
    };
}