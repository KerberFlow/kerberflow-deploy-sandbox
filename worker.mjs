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
    const value = env.KF_TEST_SECRET;
    const diagnostic = typeof value !== 'string' ? 'ausente_ou_tipo_invalido'
      : value.trim() === '' ? 'vazio'
      : value.trim() === 'SUBSTITUA_POR_VALOR_DE_TESTE' ? 'valor_padrao'
      : value === 'KERBERFLOW-TESTE-001' ? 'valor_de_teste_correto'
      : 'valor_diferente';
    const secret = diagnostic === 'valor_de_teste_correto';
    return Response.json({
      product: 'KerberFlow Deploy Test', version: '0.1.1',
      worker: true, database, test_secret_configured: secret, secret_diagnostic: diagnostic,
      ok: database && secret
    }, { status: database && secret ? 200 : 503, headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'} });
  }
};
