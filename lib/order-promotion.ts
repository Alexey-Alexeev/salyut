export const GIFT_THRESHOLD = 40_000;
export const FIVE_PERCENT_THRESHOLD = 80_000;
export const TEN_PERCENT_THRESHOLD = 105_000;

export function getOrderPromotion(subtotal: number) {
    let discountPercent = 0;
    if (subtotal >= TEN_PERCENT_THRESHOLD) {
        discountPercent = 10;
    } else if (subtotal >= FIVE_PERCENT_THRESHOLD) {
        discountPercent = 5;
    }

    return {
        discountPercent,
        discount: Math.round(subtotal * (discountPercent / 100)),
        hasGift: subtotal >= GIFT_THRESHOLD,
    };
}
