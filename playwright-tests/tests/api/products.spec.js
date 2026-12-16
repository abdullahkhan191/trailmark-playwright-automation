// REST API tests with the built in request fixture: GET, POST, PUT, PATCH, DELETE.
const { test, expect } = require('../../fixtures/test-fixtures');

const API = '/api/v1';
const product = { name: 'API Test Stove', category: 'Camp', price: 55, stock: 4 };
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

test.describe('Products REST API', { tag: ['@api', '@regression'] }, () => {
  test('API-01 GET list returns status, headers, data and paging', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get(`${API}/products`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    const body = await response.json();
    expect(body.data).toHaveLength(6);
    expect(body.meta).toMatchObject({ total: 12, page: 1, totalPages: 2 });
  });

  test('API-02 GET categories', async ({ request }) => {
    const body = await (await request.get(`${API}/products/categories`)).json();
    expect(body.data).toEqual(['Accessories', 'Camp', 'Footwear', 'Packs']);
  });

  test('API-03 POST, PUT, PATCH and DELETE one product', { tag: '@smoke' }, async ({ request, apiToken }) => {
    const headers = bearer(await apiToken('admin'));
    let url;

    await test.step('POST creates it (201 and Location)', async () => {
      const response = await request.post(`${API}/products`, { headers, data: product });
      expect(response.status()).toBe(201);
      url = response.headers().location;
      expect(url).toBe(`${API}/products/${(await response.json()).data._id}`);
    });
    await test.step('PUT replaces it', async () => {
      const response = await request.put(url, { headers, data: { ...product, price: 60 } });
      expect((await response.json()).data.price).toBe(60);
    });
    await test.step('PATCH changes one field', async () => {
      const response = await request.patch(url, { headers, data: { stock: 9 } });
      expect((await response.json()).data).toMatchObject({ stock: 9, price: 60, name: product.name });
    });
    await test.step('DELETE removes it', async () => {
      expect((await request.delete(url, { headers })).status()).toBe(204);
      expect((await request.get(url)).status()).toBe(404);
    });
  });

  test('API-04 refuses a missing token, a forged token and a customer', async ({ request, apiToken }) => {
    expect((await request.post(`${API}/products`, { data: product })).status()).toBe(401);
    expect((await request.post(`${API}/products`, { headers: bearer('not.a.token'), data: product })).status()).toBe(401);
    const customer = bearer(await apiToken('customer'));
    expect((await request.post(`${API}/products`, { headers: customer, data: product })).status()).toBe(403);
  });

  test('API-05 answers 422 with details for invalid data', async ({ request, apiToken }) => {
    const headers = bearer(await apiToken('admin'));
    const response = await request.post(`${API}/products`, { headers, data: { name: 'x', category: 'Boats', price: -1 } });
    expect(response.status()).toBe(422);
    expect((await response.json()).details).toHaveLength(3);
  });

  test('API-06 handles a bad id, an unknown route and broken JSON', async ({ request }) => {
    expect((await request.get(`${API}/products/abc`)).status()).toBe(400);
    expect((await request.get(`${API}/nothing`)).status()).toBe(404);
    const response = await request.post(`${API}/auth/login`, {
      headers: { 'Content-Type': 'application/json' },
      data: Buffer.from('{bad')
    });
    expect((await response.json()).error).toBe('Request body is not valid JSON.');
  });

  test('API-07 limits repeated failed logins with 429 and Retry-After', async ({ request }) => {
    const attempt = () => request.post(`${API}/auth/login`, { data: { email: 'x@y.com', password: 'no' } });
    for (let i = 0; i < 5; i++) expect((await attempt()).status()).toBe(401);
    const blocked = await attempt();
    expect(blocked.status()).toBe(429);
    expect(blocked.headers()['retry-after']).toBeTruthy();
  });

  const queries = [
    { id: 'API-DDT-01', query: 'sort=price-asc', first: 'Pocket Camp Light', total: 12 },
    { id: 'API-DDT-02', query: 'sort=price-desc', first: 'Basecamp Two Tent', total: 12 },
    { id: 'API-DDT-03', query: 'category=Packs', first: 'Summit Daypack 28L', total: 2 },
    { id: 'API-DDT-04', query: 'category=Packs,Footwear&sort=name', first: 'Hilltop Hiking Pack 40L', total: 4 },
    { id: 'API-DDT-05', query: 'search=zzz', first: undefined, total: 0 }
  ];
  for (const { id, query, first, total } of queries) {
    test(`${id} GET ?${query}`, async ({ request }) => {
      const body = await (await request.get(`${API}/products?${query}`)).json();
      expect(body.meta.total).toBe(total);
      expect(body.data[0]?.name).toBe(first);
    });
  }
});
