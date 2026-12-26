/**
 * Host half of the conversation workbench. It registers authenticated routes
 * on Connection for listing one Session's files, streaming proved items, and
 * handing workspace files to the Host desktop.
 */
import { createWorkbenchService, ASSET_PATH, LIST_PATH, OPEN_PATH } from './lib/host.js'

export const name = 'conversation-workbench'
export const inject = ['connection', 'sessionQuery']

/**
 * @param {any} ctx Host Cordis context.
 */
export function apply(ctx) {
  const service = createWorkbenchService(ctx)
  ctx.effect(() => {
    const offList = ctx.connection.fetch.register({
      path: LIST_PATH, methods: ['GET'], requestBody: 'buffered', fetch: request => service.handleList(request),
    })
    const offAsset = ctx.connection.fetch.register({
      path: ASSET_PATH, methods: ['GET'], requestBody: 'buffered', fetch: request => service.handleAsset(request),
    })
    const offOpen = ctx.connection.fetch.register({
      path: OPEN_PATH, methods: ['POST'], requestBody: 'buffered', fetch: request => service.handleOpen(request),
    })
    return () => {
      offOpen?.()
      offAsset?.()
      offList?.()
      service.clearCache()
    }
  }, 'conversation-workbench: authenticated routes')
}
