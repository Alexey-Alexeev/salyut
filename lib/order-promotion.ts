export const GIFT_THRESHOLD = 40_000;
export const FIVE_PERCENT_THRESHOLD = 85_000;
export const TEN_PERCENT_THRESHOLD = 105_000;

export const PROMOTION_EXCLUDED_PRODUCTS = [
    { slug: 'jackpot', name: 'Джекпот' },
    { slug: 'apokalipsis', name: 'Апокалипсис' },
] as const;

interface PromotionItem {
    slug?: string | null;
    name?: string | null;
    price: number;
    quantity: number;
}

export function isPromotionExcluded(item: Pick<PromotionItem, 'slug' | 'name'>) {
    const slug = item.slug?.trim().toLowerCase();
    if (slug) {
        return PROMOTION_EXCLUDED_PRODUCTS.some(product => product.slug === slug);
    }

    // В старых сохранённых корзинах может отсутствовать slug товара.
    const nameWords = (item.name ?? '').toLowerCase().split(/[^а-яёa-z0-9]+/);
    return PROMOTION_EXCLUDED_PRODUCTS.some(product =>
        nameWords.includes(product.name.toLowerCase()) || nameWords.includes(product.slug)
    );
}

export function getOrderPromotion(items: readonly PromotionItem[]) {
    let subtotal = 0;
    let eligibleSubtotal = 0;

    for (const item of items) {
        const lineTotal = item.price * item.quantity;
        subtotal += lineTotal;
        if (!isPromotionExcluded(item)) {
            eligibleSubtotal += lineTotal;
        }
    }

    let discountPercent = 0;
    if (eligibleSubtotal >= TEN_PERCENT_THRESHOLD) {
        discountPercent = 10;
    } else if (eligibleSubtotal >= FIVE_PERCENT_THRESHOLD) {
        discountPercent = 5;
    }

    return {
        subtotal,
        eligibleSubtotal,
        discountPercent,
        discount: Math.round(eligibleSubtotal * (discountPercent / 100)),
        hasGift: eligibleSubtotal >= GIFT_THRESHOLD,
    };
}
