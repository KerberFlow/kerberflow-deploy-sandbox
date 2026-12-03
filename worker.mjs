export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' || !['/', '/health'].includes(url.pathname)) {
      return new Response('Not found', { status: 404 });
    }
    let database = false;
    try {
      const result = await env.DB.prepare('SELECT 1 AS ok').first();
      database = result?.ok === 1;
    } catch { /* Do not expose internal error details. */ }
    const secret = typeof env.KF_TEST_SECRET === 'string' && env.KF_TEST_SECRET.length > 0 && env.KF_TEST_SECRET !== 'SUBSTITUA_POR_VALOR_DE_TESTE';
    return Response.json({
      product: 'KerberFlow Deploy Test', version: '0.1.0',
      worker: true, database, test_secret_configured: secret,
      ok: database && secret
    }, { status: database && secret ? 200 : 503, headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'} });
  }
};
