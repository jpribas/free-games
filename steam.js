const STEAM_URL =
    "https://store.steampowered.com/search/results/?maxprice=free&specials=1&json=1&cc=pt&l=english";

function toGame(item) {
    const appId = item.logo.match(/\/apps\/(\d+)\//)?.[1];
    if (!appId) return null;

    return {
        id: `steam-${appId}`,
        store: "steam",
        title: item.name,
        image: item.logo,
        url: `https://store.steampowered.com/app/${appId}/`,
        startDate: null,
        endDate: null,
    };
}

export async function fetchSteamGames() {
    const response = await fetch(STEAM_URL);
    const json = await response.json();
    return json.items.map(toGame).filter(Boolean);
}