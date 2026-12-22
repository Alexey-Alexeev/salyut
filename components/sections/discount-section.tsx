import { Gift } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { GIFT_THRESHOLD } from '@/lib/order-promotion';

export function DiscountSection() {
    return (
        <section className="w-full">
            <Card className="rounded-none bg-gradient-to-r from-orange-500 to-red-500 text-white">
                <CardContent className="container mx-auto px-4 py-6 text-center md:py-8">
                    <h2 className="flex items-center justify-center gap-2 text-2xl font-bold md:text-4xl">
                        <Gift className="shrink-0 text-yellow-200" size={32} aria-hidden="true" />
                        <span>Подарок при заказе от {GIFT_THRESHOLD.toLocaleString('ru-RU')} ₽</span>
                    </h2>
                </CardContent>
            </Card>
        </section>
    );
}
