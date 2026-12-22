export const COUNTRIES = [
    "AR", "AT", "AU", "BE", "BR", "CA", "CH", "CL", "CO", "CZ", "DE", "DK",
    "ES", "FI", "FR", "GB", "GR", "HU", "IE", "IN", "IT", "JP", "KR", "MX",
    "NL", "NO", "NZ", "PL", "PT", "RO", "SE", "TR", "UA", "US", "ZA",
];

export async function getCountry() {
    const { country } = await chrome.storage.local.get("country");
    if (country) return country;

    const { region } = new Intl.Locale(navigator.language).maximize();
    return COUNTRIES.includes(region) ? region : "US";
}