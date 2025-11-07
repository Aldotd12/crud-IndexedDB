import Dexie from 'dexie';

export const db = new Dexie('ProductInventoryDB');

db.version(1).stores({
    products: '++id, code, description, brand, price, stock'
});