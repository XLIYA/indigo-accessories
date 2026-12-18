import { test } from 'node:test'
import assert from 'node:assert/strict'
import catalog from '../api/catalog.js'

test('the public catalog combines fixed anonymous queries only', async (t) => {
  process.env.VITE_SUPABASE_URL = 'https://test.invalid'
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'test-key'
  const response = {
    setHeader(name, value) {
      assert.equal(name, 'Cache-Control')
      assert.equal(value, 'no-store')
    },
    status(code) {
      this.code = code
      return this
    },
    json(value) {
      this.body = value
    },
    end() {},
  }
  const read = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url.origin, 'https://test.invalid')
    assert.deepEqual(init.headers, { apikey: 'test-key' })
    return Response.json([url.pathname])
  })
  await catalog({ method: 'POST' }, response)
  assert.equal(response.code, 405)
  assert.equal(read.mock.callCount(), 0)
  await catalog({ method: 'GET', headers: { authorization: 'Bearer visitor' } }, response)
  assert.equal(response.code, 200)
  assert.equal(read.mock.callCount(), 5)
  assert.deepEqual(response.body, {
    categories: ['/rest/v1/categories'],
    products: ['/rest/v1/products'],
    links: ['/rest/v1/product_categories'],
    images: ['/rest/v1/product_images'],
    reviews: ['/rest/v1/reviews'],
  })
  read.mock.mockImplementation(async () => new Response(null, { status: 500 }))
  await catalog({ method: 'GET' }, response)
  assert.equal(response.code, 502)
})
