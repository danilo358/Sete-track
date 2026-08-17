# Dashboard Web de Cruzamento e Conciliação de Alunos (SETE FNDE vs. Trackland)

Sistema web desenvolvido em **Next.js (App Router)** com **TypeScript** e **Tailwind CSS** para automatizar o cruzamento e conciliação de alunos entre o **SETE (FNDE)** e o sistema **De Olho na Rota (Trackland)** através do **CPF**.

---

## 🚀 Funcionalidades

- **Cruzamento em Alta Performance ($O(1)$):** Indexação dos CPFs normalizados do SETE FNDE em `Set`/`Map` para retorno instantâneo.
- **Processamento Concorrente em Lotes (Batches):** As solicitações do Trackland são detalhadas em requisições paralelas (10-15 por lote) com `Promise.all` e acompanhadas por uma **Barra de Progresso** em tempo real no frontend.
- **Zero Hardcoding & Segurança:** Leitura de credenciais via `.env.local` e modal de configurações em tempo de execução para alteração dinâmica de tokens expiráveis (`Authorization` do SETE e `email`/`senha` do Trackland).
- **Tabela Interativa e Filtros Rápidos:**
  - Busca instantânea por Nome ou CPF.
  - Filtro por status de conciliação (*Encontrado em Ambos* vs *Apenas no Trackland*).
  - Filtro por status do pedido no Trackland (ex: `in_review`).
  - Cópia rápida de CPF e link direto para abrir a solicitação no Trackland.
  - Paginação ajustável (10, 25, 50, 100 por página).
- **Exportação de Dados:** Download dos relatórios em **CSV** e **Excel (.xlsx)**.

---

## 🛠️ Como Executar Localmente

### 1. Clonar o repositório e instalar as dependências

```bash
cd SAJ
npm install
```

### 2. Configurar Variáveis de Ambiente (Opcional)

Crie um arquivo `.env.local` baseado no `.env.example`:

```env
SETE_AUTHORIZATION_TOKEN=b2e51d32...
TRACKLAND_EMAIL=seu.email@exemplo.com
TRACKLAND_PASSWORD=sua_senha
TRACKLAND_OPERATOR_ID=1
```

*(Obs: As credenciais também podem ser inseridas diretamente na interface web clicando no botão **"Configurar Credenciais"** no topo da página).*

### 3. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Abra o navegador em [http://localhost:3000](http://localhost:3000).

---

## 🔑 Como Obter o Token de Autorização do SETE FNDE

1. Acesse o sistema do **SETE (FNDE)** no navegador e faça login com seu usuário.
2. Abra as Ferramentas do Desenvolvedor (**F12** ou **Botão Direito -> Inspecionar**).
3. Vá para a aba **Rede (Network)** e filtre por `fetch/XHR`.
4. Realize uma busca ou navegue na lista de alunos.
5. Selecione uma requisição (ex: `https://www.fnde.gov.br/seteapi/alunos/...`).
6. Na seção **Cabeçalhos da Requisição (Request Headers)**, copie o valor do campo `authorization`.
7. Cole este token no modal **"Configurar Credenciais"** do Dashboard ou salve no seu `.env.local`.

---

## 🔒 Segurança (Repositório Público)

O arquivo `.gitignore` já está configurado para **excluir permanentemente**:
- `.env` e `.env*.local`
- `node_modules/`
- `.next/`
