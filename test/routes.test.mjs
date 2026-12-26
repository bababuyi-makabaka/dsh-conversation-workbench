import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, inject } from '../index.js'

test('Host entry registers the three authenticated workbench routes and disposes them', async () => {
  assert.deepEqual([...inject], ['connection', 'sessionQuery'])
  const routes = new Map()
  let effectCleanup = null
  const ctx = {
    effect(fn) { effectCleanup = fn() },
    connection: {
      fetch: {
        register(route) {
          assert.equal(route.requestBody, 'buffered')
          routes.set(route.path, route)
          return () => { routes.delete(route.path) }
        },
      },
    },
    sessionQuery: {
      async readSession(id) {
        if (id !== 'route-session') throw new Error('Session not found')
        return { session: { id, cwd: 'C:\\work' }, inheritedEventCount: 0, events: [] }
      },
    },
  }
  apply(ctx)
  assert.deepEqual([...routes.keys()].sort(), ['/api/workbench.asset', '/api/workbench.list', '/api/workbench.open'])
  assert.deepEqual([...routes.get('/api/workbench.list').methods], ['GET'])
  assert.deepEqual([...routes.get('/api/workbench.asset').methods], ['GET'])
  assert.deepEqual([...routes.get('/api/workbench.open').methods], ['POST'])
  assert.equal(typeof routes.get('/api/workbench.list').fetch, 'function')
  assert.equal(typeof routes.get('/api/workbench.asset').fetch, 'function')
  assert.equal(typeof routes.get('/api/workbench.open').fetch, 'function')

  const response = await routes.get('/api/workbench.list').fetch(new Request('http://127.0.0.1/api/workbench.list?sessionId=route-session'))
  assert.equal(response.status, 200)
  const payload = await response.json()
  assert.equal(payload.total, 0)
  assert.deepEqual(payload.groups, [])

  assert.equal(typeof effectCleanup, 'function')
  effectCleanup()
  assert.equal(routes.size, 0)
})
