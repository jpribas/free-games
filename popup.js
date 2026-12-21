const EPIC_URL =
    "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=PT";
const EPIC_FREE_PAGE = "https://store.epicgames.com/en-US/free-games";

function getFreeOffer(offerGroups) {
    for (const group of offerGroups) {
        for (const offer of group.promotionalOffers) {
            if (offer.discountSetting.discountPercentage === 0) {
                return offer;
            }
        }
    }
    return null;
}

function getImage(game) {
    const wide = game.keyImages.find((img) => img.type === "OfferImageWide");
    return wide ? wide.url : game.keyImages[0]?.url;
}

function getStoreUrl(game) {
    const slug =
        game.catalogNs?.mappings?.[0]?.pageSlug ||
        game.offerMappings?.[0]?.pageSlug ||
        game.productSlug;

    if (!slug || slug === "[]") {
        return EPIC_FREE_PAGE;
    }
    return `https://store.epicgames.com/en-US/p/${slug}`;
}

function formatDate(isoDate) {
    return new Date(isoDate).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function createCard(game, offer, mode) {
    const item = document.createElement("li");
    item.className = "game";

    const link = document.createElement("a");
    link.href = getStoreUrl(game);
    link.target = "_blank";

    const image = document.createElement("img");
    image.src = getImage(game);
    image.alt = game.title;

    const info = document.createElement("div");

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = game.title;

    const date = document.createElement("span");
    date.className = "date";
    date.textContent =
        mode === "now"
            ? `Until ${formatDate(offer.endDate)}`
            : `From ${formatDate(offer.startDate)}`;

    info.append(title, date);
    link.append(image, info);
    item.append(link);
    return item;
}

function renderList(listId, games, mode) {
    const list = document.getElementById(listId);

    if (games.length === 0) {
        const item = document.createElement("li");
        item.className = "empty";
        item.textContent = "No games right now.";
        list.append(item);
        return;
    }

    for (const game of games) {
        list.append(createCard(game, game.offer, mode));
    }
}

async function getEpicGames() {
    const response = await fetch(EPIC_URL);
    const json = await response.json();
    const games = json.data.Catalog.searchStore.elements;

    const freeNow = [];
    const freeSoon = [];

    for (const game of games) {
        const nowOffer = getFreeOffer(game.promotions?.promotionalOffers ?? []);
        const soonOffer = getFreeOffer(game.promotions?.upcomingPromotionalOffers ?? []);

        if (nowOffer) freeNow.push({ ...game, offer: nowOffer });
        if (soonOffer) freeSoon.push({ ...game, offer: soonOffer });
    }

    renderList("free-now", freeNow, "now");
    renderList("free-soon", freeSoon, "soon");
}

getEpicGames();