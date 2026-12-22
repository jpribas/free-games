export async function getCountry() {
    const { country } = await chrome.storage.local.get("country");
    return country ?? new Intl.Locale(navigator.language).maximize().region;
}