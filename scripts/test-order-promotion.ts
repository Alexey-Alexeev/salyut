import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getOrderPromotion, isPromotionExcluded } from '../lib/order-promotion';

const jackpot = { slug: 'jackpot', name: 'Джекпот', price: 60000, quantity: 1 };
const apocalypse = { slug: 'apokalipsis', name: 'Апокалипсис', price: 80000, quantity: 1 };

test('порог подарка учитывает только товары, участвующие в акции', () => {
    const regular = { slug: 'regular', price: 39999, quantity: 1 };
    assert.equal(getOrderPromotion([jackpot, apocalypse, regular]).hasGift, false);
    assert.equal(getOrderPromotion([jackpot, apocalypse, { ...regular, price: 40000 }]).hasGift, true);
    assert.deepEqual(getOrderPromotion([jackpot, apocalypse]), {
        subtotal: 140000,
        eligibleSubtotal: 0,
        discountPercent: 0,
        discount: 0,
        hasGift: false,
    });
});

test('пороги 5% и 10% и сумма скидки учитывают только участвующие товары', () => {
    const regular = { slug: 'regular', price: 0, quantity: 1 };
    for (const [price, percent, discount] of [
        [84999, 0, 0],
        [85000, 5, 4250],
        [104999, 5, 5250],
        [105000, 10, 10500],
    ]) {
        assert.deepEqual(getOrderPromotion([jackpot, apocalypse, { ...regular, price }]), {
            subtotal: 140000 + price,
            eligibleSubtotal: price,
            discountPercent: percent,
            discount,
            hasGift: true,
        });
    }
});

test('количество товаров в корзине учитывается при расчёте скидки', () => {
    const promotion = getOrderPromotion([
        { ...jackpot, quantity: 2 },
        { slug: 'regular', price: 35000, quantity: 3 },
    ]);
    assert.equal(promotion.subtotal, 225000);
    assert.equal(promotion.eligibleSubtotal, 105000);
    assert.equal(promotion.discount, 10500);
});

test('исключения определяются по slug, а для старых корзин — по названию', () => {
    assert.equal(isPromotionExcluded({ slug: 'JACKPOT' }), true);
    assert.equal(isPromotionExcluded({ slug: '', name: 'Салют «АПОКАЛИПСИС» 100 залпов' }), true);
    assert.equal(isPromotionExcluded({ name: 'Салют Джекпот' }), true);
    assert.equal(isPromotionExcluded({ slug: 'other', name: 'Апокалипсис' }), false);
});
