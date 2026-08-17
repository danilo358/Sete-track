import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const authHeader = body.seteToken || request.headers.get('authorization') || process.env.SETE_AUTHORIZATION_TOKEN;

    if (!authHeader) {
      return NextResponse.json(
        { error: 'Token de Autorização do SETE não informado.' },
        { status: 400 }
      );
    }

    const response = await fetch('https://www.fnde.gov.br/seteapi/authenticator/sete', {
      method: 'GET',
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Authorization': authHeader,
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Referer': 'https://www.fnde.gov.br/sete/src/renderer/dashboard.html',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
      },
    });

    const data = await response.json();

    if (!response.ok || !data.result) {
      return NextResponse.json(
        { success: false, error: 'Token inválido ou sessão expirada no SETE FNDE.' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      usuario: data.data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao conectar à API do SETE FNDE' },
      { status: 500 }
    );
  }
}
