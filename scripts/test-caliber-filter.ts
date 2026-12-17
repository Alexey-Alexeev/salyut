import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchProducts } from '../lib/api-client';
import { matchesCaliberFilter, parseCaliberBound } from '../lib/caliber-filter';

test('границы фильтра допускают ноль и десятичную запятую', () => {
    assert.equal(parseCaliberBound('0'), 0);
    assert.equal(parseCaliberBound('1,25'), 1.25);
    assert.equal(parseCaliberBound('1.5'), 1.5);
    assert.equal(parseCaliberBound(''), undefined);
    assert.equal(parseCaliberBound('-1'), undefined);
});

test('смешанный калибр соответствует фильтру, если подходит хотя бы одно значение', () => {
    const mixed = { 'Калибр заряда': '1, 1.2, 1.5' };
    assert.equal(matchesCaliberFilter(mixed, 1.2), true);
    assert.equal(matchesCaliberFilter(mixed, 1.5), true);
    assert.equal(matchesCaliberFilter(mixed, 1.6), false);
    assert.equal(matchesCaliberFilter(mixed, 1.2, 1.2), true);
    assert.equal(matchesCaliberFilter(mixed, 1.3, 1.4), false);
    assert.equal(matchesCaliberFilter(mixed, undefined, 1), true);
    assert.equal(matchesCaliberFilter(mixed, 1.5, 1), false);
});

test('форматы характеристик каталога и отсутствующий калибр', () => {
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': 0 }, 0, 0), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': '0' }, 0, 0), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': '1,25' }, 1.25, 1.25), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': '0.8, 1, 1.2,1.5' }, 1.5), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': '0.8-1.2' }, 1, 1.1), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': '0.8-1.2' }, 1.3), false);
    assert.equal(matchesCaliberFilter({ 'Калибр': '25.4 мм' }, 1, 1), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': [0, '1.2'] }, 1.2, 1.2), true);
    assert.equal(matchesCaliberFilter({ 'Калибр заряда': '' }, 0), false);
    assert.equal(matchesCaliberFilter(null, 0), false);
    assert.equal(matchesCaliberFilter(null), true);
});

test('каталог фильтрует до пагинации и учитывает остальные выбранные условия', async context => {
    const products = [
        { id: 'mixed', name: 'A', price: 1000, category_id: 'fireworks', characteristics: { 'Калибр заряда': '1, 1.2, 1.5' } },
        { id: 'large', name: 'B', price: 2000, category_id: 'fireworks', characteristics: { 'Калибр заряда': 2 } },
        { id: 'zero', name: 'C', price: 100, category_id: 'other', characteristics: { 'Калибр заряда': 0 } },
        { id: 'unknown', name: 'D', price: 1000, category_id: 'fireworks', characteristics: null },
    ].map(product => ({ ...product, is_active: true }));

    context.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
        categories: [{ id: 'fireworks', slug: 'Fireworks', name: 'Салюты' }],
        products,
    })));

    const first = await fetchProducts({ minCaliber: 1.5, limit: 1 });
    const second = await fetchProducts({ minCaliber: 1.5, limit: 1, page: 2 });
    assert.deepEqual(first.products.map(product => product.id), ['mixed']);
    assert.deepEqual(second.products.map(product => product.id), ['large']);
    assert.equal(first.pagination.totalCount, 2);

    const filtered = await fetchProducts({ minCaliber: 1.2, maxCaliber: 1.5, categoryId: ['fireworks'], maxPrice: 1000 });
    assert.deepEqual(filtered.products.map(product => product.id), ['mixed']);
    const zero = await fetchProducts({ minCaliber: 0, maxCaliber: 0 });
    assert.deepEqual(zero.products.map(product => product.id), ['zero']);
});
