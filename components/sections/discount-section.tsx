import { PartyPopper } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { OrderPromotionTerms } from '@/components/order-promotion-terms';
import { FIVE_PERCENT_THRESHOLD, GIFT_THRESHOLD, TEN_PERCENT_THRESHOLD } from '@/lib/order-promotion';

export function DiscountSection() {
    return (
        <section className="w-full">
            <Card className="rounded-none bg-gradient-to-r from-orange-500 to-red-500 text-white">
                <CardContent className="container mx-auto space-y-6 px-4 py-6 text-center md:py-12">
                    <h2 className="flex items-center justify-center gap-2 text-2xl font-bold md:text-4xl">
                        <PartyPopper className="shrink-0 animate-bounce text-yellow-200" size={32} aria-hidden="true" />
                        Выгодные скидки при покупке!
                    </h2>
                    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
                        <Card className="border-white/20 bg-white/20 backdrop-blur">
                            <CardContent className="p-6 text-center">
                                <div className="mb-2 text-4xl font-bold text-yellow-300">🎁</div>
                                <div className="mb-1 text-lg font-semibold">подарок</div>
                                <div className="text-sm text-white/90">
                                    при покупке участвующих в акции товаров на сумму от {GIFT_THRESHOLD.toLocaleString('ru-RU')} ₽
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-white/20 bg-white/20 backdrop-blur">
                            <CardContent className="p-6 text-center">
                                <div className="mb-2 text-4xl font-bold text-yellow-300">5%</div>
                                <div className="mb-1 text-lg font-semibold">скидка + подарок</div>
                                <div className="text-sm text-white/90">
                                    при покупке участвующих в акции товаров на сумму от {FIVE_PERCENT_THRESHOLD.toLocaleString('ru-RU')} ₽
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-white/20 bg-white/20 backdrop-blur">
                            <CardContent className="p-6 text-center">
                                <div className="mb-2 text-4xl font-bold text-yellow-300">10%</div>
                                <div className="mb-1 text-lg font-semibold">скидка + подарок</div>
                                <div className="text-sm text-white/90">
                                    при покупке участвующих в акции товаров на сумму от {TEN_PERCENT_THRESHOLD.toLocaleString('ru-RU')} ₽
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <OrderPromotionTerms className="mx-auto max-w-4xl text-sm leading-relaxed text-white md:text-base" />
                </CardContent>
            </Card>
        </section>
    );
}
