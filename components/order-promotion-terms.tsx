import Link from 'next/link';
import { PROMOTION_EXCLUDED_PRODUCTS } from '@/lib/order-promotion';

export function OrderPromotionTerms({ className }: { className?: string }) {
    const [jackpot, apocalypse] = PROMOTION_EXCLUDED_PRODUCTS;

    return (
        <p className={className}>
            Салюты{' '}
            <Link href={`/product/${jackpot.slug}`} className="font-semibold underline underline-offset-2">
                «{jackpot.name}»
            </Link>{' '}и{' '}
            <Link href={`/product/${apocalypse.slug}`} className="font-semibold underline underline-offset-2">
                «{apocalypse.name}»
            </Link>{' '}не участвуют в акции со скидками и подарком.
        </p>
    );
}
