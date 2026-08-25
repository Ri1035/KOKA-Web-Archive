export const onRequest: PagesFunction = async (context) => {
  // R2 未启用时的占位提示（启用后自动可用）
  if (!context.env.MEDIA) {
    return new Response('R2 not enabled', { status: 503 })
  }
  const key = (context.params.route as string[]).join('/')
  const obj = await context.env.MEDIA.get(key)
  if (!obj) {
    return new Response('Not Found', { status: 404 })
  }
  const headers = new Headers()
  obj.writeHttpMetadata(headers)
  headers.set('etag', obj.httpEtag)
  headers.set('cache-control', 'public, max-age=31536000, immutable')
  return new Response(obj.body, { headers })
}
