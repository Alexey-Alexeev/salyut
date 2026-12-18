import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';

const product = {
    id: 'firework',
    name: 'Салют',
    price: 2500,
    old_price: 3000,
    image: '/photo.jpg',
    slug: 'firework',
};

function mockStorage(context: TestContext, initialValue: string | null) {
    let value = initialValue;
    const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
    Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: {
            localStorage: {
                getItem: () => value,
                setItem: (key: string, nextValue: string) => {
                    assert.equal(key, 'cart-storage');
                    value = nextValue;
                },
                removeItem: () => { value = null; },
            },
        },
    });
    context.after(() => {
        if (previousWindow) {
            Object.defineProperty(globalThis, 'window', previousWindow);
        } else {
            Reflect.deleteProperty(globalThis, 'window');
        }
    });
    return () => value;
}

function reloadCart() {
    const modulePath = require.resolve('../lib/cart-store');
    delete require.cache[modulePath];
    return (require(modulePath) as typeof import('../lib/cart-store')).useCartStore;
}

test('повреждённая запись восстанавливается и следующая загрузка проходит без ошибки', context => {
    const savedValue = mockStorage(context, '{broken');
    const cart = reloadCart();
    assert.equal(cart.persist.hasHydrated(), true);
    assert.deepEqual(cart.getState().items, []);
    assert.deepEqual(JSON.parse(savedValue()!), { state: { items: [] }, version: 0 });

    cart.getState().addItem(product);
    const reloaded = reloadCart();
    assert.equal(reloaded.getState().getTotalItems(), 1);
    assert.equal(reloaded.getState().getTotalPrice(), 2500);
});

test('старый флаг загрузки и повреждённые элементы не мешают восстановлению остальных товаров', context => {
    const item = { ...product, quantity: 2 };
    const savedValue = mockStorage(context, JSON.stringify({
        state: { items: [item, null, { id: 'bad', quantity: '3' }], isInitialized: false },
        version: 0,
    }));
    const cart = reloadCart();
    assert.equal(cart.persist.hasHydrated(), true);
    assert.deepEqual(cart.getState().items, [item]);
    assert.deepEqual(JSON.parse(savedValue()!).state, { items: [item] });
    assert.deepEqual(reloadCart().getState().items, [item]);

    cart.getState().updateQuantity(item.id, 3);
    assert.equal(cart.getState().getTotalItems(), 3);
    assert.equal(cart.getState().getTotalPrice(), 7500);
});

test('корзина работает при недоступном localStorage', context => {
    mockStorage(context, null);
    const warn = context.mock.method(console, 'warn', () => {});
    Object.defineProperty(window, 'localStorage', {
        get() { throw new Error('Storage disabled'); },
    });
    const cart = reloadCart();
    assert.equal(cart.persist.hasHydrated(), true);
    cart.getState().addItem(product);
    cart.getState().addItem(product);
    assert.equal(cart.getState().getTotalItems(), 2);
    cart.getState().clearCart();
    assert.equal(cart.getState().getTotalItems(), 0);
    assert.ok(warn.mock.callCount() > 0);
});
