import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { token, operatorId, idList } = await request.json();

    let authToken = token || request.headers.get('authorization');
    const opId = operatorId || request.headers.get('x-operator-id') || process.env.TRACKLAND_OPERATOR_ID || '1';

    if (!authToken) {
      const email = process.env.TRACKLAND_EMAIL;
      const password = process.env.TRACKLAND_PASSWORD;
      if (email && password) {
        const loginRes = await fetch('https://deolhonarota.trackland.com.br/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (loginRes.ok) {
          const loginData = await loginRes.json();
          authToken = loginData.accessToken || loginData.token || loginData.access_token;
        }
      }
    }

    if (!authToken) {
      return NextResponse.json({ error: 'Token de autenticação do Trackland ausente.' }, { status: 401 });
    }

    const cleanToken = authToken.replace(/^Bearer\s+/i, '');

    // Se idList não for enviado, busca a listagem geral das solicitações paginando até obter todas
    if (!idList || !Array.isArray(idList)) {
      let allRows: any[] = [];
      let total = 0;
      let offset = 0;
      const limit = 200; // O Trackland permite no máximo limit=200 por requisição

      do {
        const listUrl = `https://deolhonarota.trackland.com.br/api/school/solicitacoes?limit=${limit}&offset=${offset}`;
        const listRes = await fetch(listUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${cleanToken}`,
            'x-operator-id': String(opId),
            'Accept': 'application/json',
          },
        });

        if (!listRes.ok) {
          const errText = await listRes.text();
          return NextResponse.json(
            { error: `Erro ao buscar lista de solicitações do Trackland (${listRes.status}): ${errText}` },
            { status: listRes.status }
          );
        }

        const listData = await listRes.json();
        const rows = listData.rows || listData.data || (Array.isArray(listData) ? listData : []);
        total = typeof listData.total === 'number' ? listData.total : rows.length;

        allRows = allRows.concat(rows);
        offset += rows.length;

        // Se a API não retornar mais registros ou se já alcançamos o total informado, encerra o loop
        if (rows.length === 0 || allRows.length >= total) {
          break;
        }
      } while (allRows.length < total);

      return NextResponse.json({
        success: true,
        total: total,
        count: allRows.length,
        rows: allRows,
      });
    }

    // Se idList for fornecido, realiza a busca detalhada dos IDs informados em concorrência controlada
    const fetchDetail = async (id: number | string) => {
      try {
        const detailUrl = `https://deolhonarota.trackland.com.br/api/school/solicitacoes/${id}`;
        const res = await fetch(detailUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${cleanToken}`,
            'x-operator-id': String(opId),
            'Accept': 'application/json',
          },
        });

        if (!res.ok) {
          return { id, error: true, statusText: res.statusText };
        }
        const data = await res.json();
        return { id, error: false, ...data };
      } catch (err: any) {
        return { id, error: true, message: err.message };
      }
    };

    const results = await Promise.all(idList.map((id: number | string) => fetchDetail(id)));

    return NextResponse.json({
      success: true,
      count: results.length,
      details: results,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro interno na rota de solicitações do Trackland' },
      { status: 500 }
    );
  }
}
