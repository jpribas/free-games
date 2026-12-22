const EPIC_URL =
    "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US";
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

function getSlug(game) {
    const slug =
        game.catalogNs?.mappings?.[0]?.pageSlug ||
        game.offerMappings?.[0]?.pageSlug ||
        game.productSlug;

    return slug === "[]" ? null : slug;
}

function toGame(game, offer) {
    const slug = getSlug(game);

    return {
        id: game.id,
        store: "epic",
        title: game.title,
        image: getImage(game),
        url: slug ? `https://store.epicgames.com/en-US/p/${slug}` : EPIC_FREE_PAGE,
        appUrl: slug ? `com.epicgames.launcher://store/p/${slug}` : null,
        startDate: offer.startDate,
        endDate: offer.endDate,
    };
}

export async function fetchEpicGames(country) {
    const response = await fetch(`${EPIC_URL}&country=${country}`, {
        cache: "no-store",
    });
    const json = await response.json();
    const games = json.data.Catalog.searchStore.elements;

    const freeNow = [];
    const freeSoon = [];

    for (const game of games) {
        const nowOffer = getFreeOffer(game.promotions?.promotionalOffers ?? []);
        const soonOffer = getFreeOffer(game.promotions?.upcomingPromotionalOffers ?? []);

        if (nowOffer) freeNow.push(toGame(game, nowOffer));
        if (soonOffer) freeSoon.push(toGame(game, soonOffer));
    }

    return { freeNow, freeSoon };
}