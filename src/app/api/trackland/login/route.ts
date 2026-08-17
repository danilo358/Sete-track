import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = process.env.TRACKLAND_EMAIL || body.email;
    const password = process.env.TRACKLAND_PASSWORD || body.password;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Credenciais do Trackland (TRACKLAND_EMAIL e TRACKLAND_PASSWORD) não foram encontradas no arquivo .env.local.' },
        { status: 400 }
      );
    }

    const loginUrl = 'https://deolhonarota.trackland.com.br/api/auth/login';

    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Erro na Autenticação do Trackland (${response.status}): ${errText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const accessToken = data.accessToken || data.token || data.access_token;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'A resposta do Trackland não continha o accessToken esperado.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      accessToken,
      user: data.user || null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao conectar à API de Login do Trackland' },
      { status: 500 }
    );
  }
}
