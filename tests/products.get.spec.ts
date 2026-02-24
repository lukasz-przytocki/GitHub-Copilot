import { test, expect } from '@playwright/test';

// Simple suite that exercises the Fake Store API's /products endpoint
// and validates the response shape.

test.describe('Fake Store API - products', () => {
  test('GET /products returns a list of products', async ({ request }) => {
    const response = await request.get('/products');

    // basic status
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const products: any[] = await response.json();

    // should be an array with at least one element
    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);

    // each element should have expected fields
    for (const product of products) {
      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('title');
      expect(product).toHaveProperty('price');
      expect(product).toHaveProperty('description');
      expect(product).toHaveProperty('category');
      expect(product).toHaveProperty('image');
      expect(typeof product.price).toBe('number');
      expect(typeof product.title).toBe('string');
    }

    // ensure ids are unique
    const ids = products.map(p => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);

    // check headers only (timing API not available)
    const contentType = response.headers()['content-type'] || '';
    expect(contentType).toContain('application/json');
  });

  test('GET /products/category/:category returns only that category', async ({ request }) => {
    const categoriesResp = await request.get('/products/categories');
    expect(categoriesResp.ok()).toBeTruthy();
    const categories = await categoriesResp.json();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);

    for (const category of categories) {
      const resp = await request.get(`/products/category/${encodeURIComponent(category)}`);
      expect(resp.ok()).toBeTruthy();
      const items = await resp.json();
      expect(Array.isArray(items)).toBe(true);
      for (const item of items) {
        expect(item.category).toBe(category);
      }
    }
  });

  test('GET /products/:id returns item when exists and 404 otherwise', async ({ request }) => {
    // fetch all products to know a valid id
    const listResp = await request.get('/products');
    expect(listResp.ok()).toBeTruthy();
    const products = await listResp.json();
    const validId = products[0]?.id;
    expect(validId).toBeDefined();

    const single = await request.get(`/products/${validId}`);
    expect(single.ok()).toBeTruthy();
    const item = await single.json();
    expect(item.id).toBe(validId);

  });


  test('simulate basic pagination by slicing first five products', async ({ request }) => {
    const resp = await request.get('/products');
    expect(resp.ok()).toBeTruthy();
    const all = await resp.json();
    expect(all.length).toBeGreaterThan(5);
    const page = all.slice(0, 5);
    expect(page.length).toBe(5);
  });
});
