type CaliberRange = { min: number; max: number };

export function parseCaliberBound(value: string): number | undefined {
    const text = value.trim().replace(',', '.');
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return undefined;
    const number = Number(text);
    return Number.isFinite(number) ? number : undefined;
}

function parseCaliberRange(value: string): CaliberRange | undefined {
    const match = value.trim().match(
        /^(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*(мм|mm|["″]|дюйм(?:а|ов|\(а\))?)?$/i
    );
    if (!match) return undefined;

    const first = parseCaliberBound(match[1]);
    const last = parseCaliberBound(match[2] ?? match[1]);
    if (first === undefined || last === undefined) return undefined;

    const unit = match[3]?.toLowerCase();
    const divisor = unit === 'мм' || unit === 'mm' ? 25.4 : 1;
    return { min: Math.min(first, last) / divisor, max: Math.max(first, last) / divisor };
}

function parseCaliberValues(value: unknown): CaliberRange[] {
    if (Array.isArray(value)) return value.flatMap(parseCaliberValues);
    if (typeof value === 'number') {
        return Number.isFinite(value) && value >= 0 ? [{ min: value, max: value }] : [];
    }
    if (typeof value !== 'string') return [];

    // Запятая перед пробелом разделяет калибры, без пробела может быть десятичной.
    return value.split(/,\s+|[;/+]/).flatMap(part => {
        const range = parseCaliberRange(part);
        if (range) return [range];

        return part.split(',').flatMap(item => {
            const caliber = parseCaliberRange(item);
            return caliber ? [caliber] : [];
        });
    });
}

export function matchesCaliberFilter(
    characteristics: Record<string, unknown> | null | undefined,
    minCaliber?: number,
    maxCaliber?: number
): boolean {
    if (minCaliber === undefined && maxCaliber === undefined) return true;
    if (minCaliber !== undefined && maxCaliber !== undefined && minCaliber > maxCaliber) {
        return false;
    }

    const calibers = Object.entries(characteristics ?? {})
        .filter(([key]) => ['калибр заряда', 'калибр'].includes(key.trim().toLowerCase()))
        .flatMap(([, value]) => parseCaliberValues(value));

    return calibers.some(({ min, max }) =>
        (minCaliber === undefined || max >= minCaliber) &&
        (maxCaliber === undefined || min <= maxCaliber)
    );
}
