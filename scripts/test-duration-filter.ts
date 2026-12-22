import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchProducts } from '../lib/api-client';
import { getDurationSeconds, matchesDurationFilter, parseDurationBound } from '../lib/duration-filter';

test('продолжительность считывается из характеристик товара', () => {
    assert.equal(getDurationSeconds({ 'Время(секунды)': '90' }), 90);
    assert.equal(getDurationSeconds({ 'Время (сек.)': ' 75 сек. ' }), 75);
    assert.equal(getDurationSeconds({ 'Время(секунды)': 0 }), 0);
    assert.equal(getDurationSeconds({ 'Время(секунды)': '1,5' }), 1.5);
    assert.equal(getDurationSeconds({ 'Время(секунды)': '' }), undefined);
    assert.equal(getDurationSeconds({ 'Время(секунды)': 'не указано' }), undefined);
    assert.equal(getDurationSeconds(null), undefined);
    assert.equal(parseDurationBound('0'), 0);
    assert.equal(parseDurationBound('-1'), undefined);
});

test('границы диапазона включаются, неизвестное время исключается только при активном фильтре', () => {
    const characteristics = { 'Время(секунды)': '90' };
    assert.equal(matchesDurationFilter(characteristics, 90, 90), true);
    assert.equal(matchesDurationFilter(characteristics, 90), true);
    assert.equal(matchesDurationFilter(characteristics, undefined, 90), true);
    assert.equal(matchesDurationFilter(characteristics, 91), false);
    assert.equal(matchesDurationFilter(characteristics, undefined, 89), false);
    assert.equal(matchesDurationFilter(characteristics, 100, 80), false);
    assert.equal(matchesDurationFilter(null, 0), false);
    assert.equal(matchesDurationFilter(null), true);
});

test('фильтр времени работает вместе с другими фильтрами до пагинации', async context => {
    const products = [
        { id: 'short', name: 'A', price: 1000, category_id: 'fireworks', characteristics: { 'Время(секунды)': '30' } },
        { id: 'medium', name: 'B', price: 1500, category_id: 'fireworks', characteristics: { 'Время(секунды)': '60', 'Калибр заряда': '1.2' } },
        { id: 'long', name: 'C', price: 3000, category_id: 'fireworks', characteristics: { 'Время(секунды)': '90', 'Калибр заряда': '1.5' } },
        { id: 'unknown', name: 'D', price: 2000, category_id: 'fireworks', characteristics: null },
    ].map(product => ({ ...product, is_active: true }));

    context.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
        categories: [{ id: 'fireworks', slug: 'Fireworks', name: 'Салюты' }],
        products,
    })));

    const first = await fetchProducts({ minDuration: 60, maxDuration: 90, limit: 1 });
    const second = await fetchProducts({ minDuration: 60, maxDuration: 90, limit: 1, page: 2 });
    assert.deepEqual(first.products.map(product => product.id), ['medium']);
    assert.deepEqual(second.products.map(product => product.id), ['long']);
    assert.equal(first.pagination.totalCount, 2);

    const combined = await fetchProducts({ minDuration: 60, maxPrice: 2000, minCaliber: 1.2 });
    assert.deepEqual(combined.products.map(product => product.id), ['medium']);
    assert.equal((await fetchProducts()).pagination.totalCount, 4);
});
