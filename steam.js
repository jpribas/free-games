const SEARCH_URL =
    "https://store.steampowered.com/search/results/?maxprice=free&specials=1&json=1&l=english";
const DETAILS_URL =
    "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/";

function getAppId(item) {
    return Number(item.logo.match(/\/apps\/(\d+)\//)?.[1]);
}

async function fetchDetails(appIds, country) {
    const input = {
        ids: appIds.map((appid) => ({ appid })),
        context: { country_code: country },
    };
    const query = encodeURIComponent(JSON.stringify(input));
    const response = await fetch(`${DETAILS_URL}?input_json=${query}`, {
        cache: "no-store",
    });
    const json = await response.json();
    return json.response.store_items ?? [];
}

function toGame(item, details) {
    const appId = getAppId(item);
    const endsAt = details?.best_purchase_option?.free_to_keep_ends;

    return {
        id: `steam-${appId}`,
        store: "steam",
        isDlc: details?.type === 4,
        title: item.name,
        image: item.logo,
        url: `https://store.steampowered.com/app/${appId}/`,
        appUrl: `steam://store/${appId}`,
        startDate: null,
        endDate: endsAt ? new Date(endsAt * 1000).toISOString() : null,
    };
}

export async function fetchSteamGames(country) {
    const response = await fetch(`${SEARCH_URL}&cc=${country}`, {
        cache: "no-store",
    });
    const json = await response.json();
    const items = json.items.filter(getAppId);
    if (items.length === 0) return [];

    const details = await fetchDetails(items.map(getAppId), country);
    const freeToKeep = details.filter(
        (detail) => detail.best_purchase_option?.is_free_to_keep
    );

    return freeToKeep.map((detail) =>
        toGame(items.find((item) => getAppId(item) === detail.appid), detail)
    );
}