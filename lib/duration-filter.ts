export function parseDurationBound(value: string): number | undefined {
    const text = value.trim().replace(',', '.');
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return undefined;
    const seconds = Number(text);
    return Number.isFinite(seconds) ? seconds : undefined;
}

export function getDurationSeconds(characteristics: Record<string, unknown> | null | undefined): number | undefined {
    const duration = Object.entries(characteristics ?? {}).find(([key]) => {
        const normalized = key.toLowerCase().replace(/[\s(),.]/g, '');
        return ['времясекунды', 'времясек', 'времясекунд', 'продолжительностьсекунды', 'продолжительностьсек', 'продолжительностьсекунд'].includes(normalized);
    })?.[1];

    if (typeof duration === 'number') {
        return Number.isFinite(duration) && duration >= 0 ? duration : undefined;
    }
    if (typeof duration !== 'string') return undefined;

    return parseDurationBound(duration.trim().replace(/\s*(?:с|сек|секунда|секунд|секунды)\.?$/i, ''));
}

export function matchesDurationFilter(
    characteristics: Record<string, unknown> | null | undefined,
    minDuration?: number,
    maxDuration?: number
): boolean {
    if (minDuration === undefined && maxDuration === undefined) return true;

    const seconds = getDurationSeconds(characteristics);
    return seconds !== undefined &&
        (minDuration === undefined || seconds >= minDuration) &&
        (maxDuration === undefined || seconds <= maxDuration);
}
