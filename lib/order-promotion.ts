export const GIFT_THRESHOLD = 40_000;

export function getOrderPromotion(subtotal: number) {
    return {
        hasGift: subtotal >= GIFT_THRESHOLD,
    };
}
