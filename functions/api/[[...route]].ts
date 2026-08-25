import app from '../../server/app'

export const onRequest: PagesFunction = async (context) => {
  return app.fetch(context.request, context.env)
}
