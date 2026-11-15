const PRICE_FORMATTER = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

/**
 * Converts the value typed in a price field into the decimal string expected by the API
 * ("12,5" -> "12.50"). Empty input means "no price". Anything else is sent as typed so that the
 * API validation can explain what is wrong.
 */
export function toApiPrice(input: string | number | null | undefined): string | null {
    if (input === null || input === undefined) return null;

    const normalized = String(input).trim().replace(',', '.');
    if (normalized === '') return null;

    const value = Number(normalized);
    if (!Number.isFinite(value) || value < 0) return normalized;

    return value.toFixed(2);
}

/** Parses an API price ("12.50") to a number, or null. */
export function parsePrice(value: string | number | null | undefined): number | null {
    if (value === null || value === undefined || value === '') return null;

    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

/** "12.5" -> "12,50 €" ; null/invalid -> "" */
export function formatPrice(value: string | number | null | undefined): string {
    const parsed = parsePrice(value);
    return parsed === null ? '' : PRICE_FORMATTER.format(parsed);
}
