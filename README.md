# 🚀 APTUS ERP — Sistema de Gestão Web

Sistema ERP completo para a APTUS, especializada em impressão DTF Têxtil, DTF UV e venda de insumos.

> **Versão atual:** v0.2.0 — Etapa 2 (Banco de Dados Real + Autenticação) ✅

---

## ✨ O que tem na Etapa 2

✅ **PostgreSQL via Neon** — Banco de dados real e serverless
✅ **Prisma ORM** — Type-safe, migrations versionadas, Studio GUI
✅ **NextAuth.js** — Autenticação real com bcrypt e sessões JWT
✅ **Recuperação de senha por e-mail** — Via Resend (3.000 e-mails/mês grátis)
✅ **Middleware de proteção** — Rotas privadas bloqueadas para não-autenticados
✅ **Logs de auditoria** — Toda ação importante fica registrada
✅ **20+ tabelas modeladas** — Cobrindo todo o ERP (clientes, pedidos, financeiro, NF-e, WhatsApp)
✅ **Seed automático** — Cria roles, transportadoras, formas de pagamento, templates WhatsApp e usuário admin

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14 (App Router) |
| Linguagem | TypeScript |
| UI | Tailwind CSS + shadcn pattern + Lucide Icons |
| Gráficos | Recharts |
| Banco | PostgreSQL (Neon) |
| ORM | Prisma 5 |
| Auth | NextAuth.js v4 + bcrypt |
| E-mail | Resend |
| Validação | Zod |
| Deploy | Vercel |

---

## ▶️ Como rodar localmente (passo a passo)

### Pré-requisitos

- **Node.js 18.17+** ([baixar](https://nodejs.org/))
- **Conta no Neon** ([criar](https://neon.tech)) — banco PostgreSQL gratuito
- **Conta no Resend** ([criar](https://resend.com)) — opcional, só para recuperação de senha

### 1️⃣ Clone e instale dependências

```bash
# Descompacte o zip e entre na pasta:
cd aptus-erp

# Instale as dependências (~2 min na primeira vez):
npm install
```

### 2️⃣ Configure as variáveis de ambiente

```bash
# Copie o arquivo de exemplo:
cp .env.example .env.local
```

Abra `.env.local` no seu editor (VS Code, etc) e preencha:

#### **DATABASE_URL** (obrigatório)
1. Acesse seu projeto no Neon: https://console.neon.tech
2. Vá em **aptus-erp-db** → aba **Prisma** (ou **Connection Details**)
3. Clique em **Show secret** → **Copy snippet**
4. Cole o valor em `DATABASE_URL`

#### **NEXTAUTH_SECRET** (obrigatório)
Gere um secret aleatório:

```bash
# No Mac/Linux:
openssl rand -base64 32

# No Windows (PowerShell):
[Convert]::ToBase64String((1..32 | ForEach-Object {Get-Random -Maximum 256}))
```

Ou use online: https://generate-secret.vercel.app/32

Cole em `NEXTAUTH_SECRET`.

#### **NEXTAUTH_URL** (obrigatório)
Para dev: `http://localhost:3000`
Para produção: a URL da sua Vercel (ex: `https://aptus.vercel.app`)

#### **ADMIN_EMAIL e ADMIN_PASSWORD** (opcional)
Define o usuário administrador inicial. Padrão: `admin@aptus.com.br` / `Aptus@2026`.

#### **RESEND_API_KEY** (opcional, só para recuperação de senha)
1. Cadastre em https://resend.com
2. Crie uma API Key
3. Cole em `RESEND_API_KEY`

> ℹ️ **Se você não configurar o Resend**, a recuperação de senha vai funcionar mas o e-mail só aparece no console do servidor (modo simulado). Você ainda consegue testar o fluxo todo.

### 3️⃣ Crie as tabelas no banco

```bash
# Cria todas as tabelas do schema no Neon:
npx prisma migrate dev --name init
```

Quando rodar pela primeira vez, o Prisma vai:
- ✅ Conectar no Neon
- ✅ Criar todas as 20+ tabelas
- ✅ Salvar a migration em `prisma/migrations/`

### 4️⃣ Popule o banco com dados iniciais

```bash
npm run db:seed
```

Isso cria:
- 👤 1 usuário admin (`admin@aptus.com.br` / `Aptus@2026`)
- 🚚 4 transportadoras (Retirada, Sedex, PAC, Loggi)
- 💳 7 formas de pagamento
- 📊 12 categorias financeiras
- 📦 5 produtos padrão (DTF Têxtil 30/60cm, DTF UV A4/A3, Retrabalho)
- 💬 4 templates WhatsApp
- ⚙️ 10 configurações da empresa

### 5️⃣ Rode o sistema

```bash
npm run dev
```

Abra **http://localhost:3000** e faça login com:

```
📧 admin@aptus.com.br
🔑 Aptus@2026
```

⚠️ **Troque a senha no primeiro acesso!**

---

## 🛠️ Comandos úteis

```bash
npm run dev              # Roda em desenvolvimento
npm run build            # Build de produção
npm run start            # Roda build de produção

npm run db:migrate       # Cria nova migration (após alterar schema.prisma)
npm run db:deploy        # Aplica migrations em produção
npm run db:seed          # Popula banco com dados iniciais
npm run db:studio        # Abre GUI visual do banco (em http://localhost:5555)
npm run db:reset         # ⚠️ APAGA TUDO e refaz banco do zero
```

### Prisma Studio — GUI do banco

Quer ver os dados visualmente sem precisar de SQL?

```bash
npm run db:studio
```

Abre uma interface moderna onde você pode:
- Ver todas as tabelas e registros
- Editar dados manualmente
- Criar/deletar linhas
- Filtrar e buscar

---

## 🚀 Deploy na Vercel

### Configuração das variáveis de ambiente

A Vercel **já tem `DATABASE_URL` configurado automaticamente** porque você usou a integração nativa Neon.

Você precisa adicionar manualmente:

1. Acesse seu projeto na Vercel → **Settings** → **Environment Variables**
2. Adicione:
   - `NEXTAUTH_SECRET` — mesmo valor do `.env.local`
   - `NEXTAUTH_URL` — URL da sua Vercel (ex: `https://aptus.vercel.app`)
   - `RESEND_API_KEY` — se for usar
   - `EMAIL_FROM` — se for usar

### Comando de build

A Vercel **já roda o `prisma generate` automaticamente** porque está no `postinstall` do `package.json`.

### Migration em produção

⚠️ **Importante:** a Vercel não roda migrations automaticamente.

Para aplicar as migrations no banco de produção pela primeira vez:

```bash
# No seu computador, com .env.local apontando para o banco de produção:
npx prisma migrate deploy
npm run db:seed
```

Ou, mais simples: rode pelo Neon Console diretamente.

---

## 📁 Estrutura do Projeto

```
aptus-erp/
├── prisma/
│   ├── schema.prisma         ← Modelo do banco (20+ tabelas)
│   ├── migrations/           ← Histórico de mudanças no banco
│   └── seed.ts               ← Dados iniciais
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/                ← Login real
│   │   │   ├── forgot-password/      ← Esqueci a senha
│   │   │   └── reset-password/       ← Redefinir senha
│   │   ├── (dashboard)/              ← Sistema autenticado
│   │   │   ├── dashboard/
│   │   │   ├── clientes/
│   │   │   ├── produtos/
│   │   │   ├── usuarios/
│   │   │   ├── pedidos/
│   │   │   ├── financeiro/
│   │   │   ├── transportadoras/
│   │   │   ├── notas-fiscais/
│   │   │   ├── relatorios/
│   │   │   └── configuracoes/
│   │   └── api/
│   │       └── auth/
│   │           ├── [...nextauth]/    ← NextAuth handler
│   │           ├── forgot-password/  ← Solicita reset
│   │           └── reset-password/   ← Aplica reset
│   │
│   ├── components/
│   │   ├── layout/           ← Sidebar, Topbar, PageHeader
│   │   ├── ui/               ← Modal, KpiCard, ComingSoon
│   │   └── providers/        ← AuthProvider
│   │
│   ├── lib/
│   │   ├── prisma.ts         ← Cliente Prisma singleton
│   │   ├── auth.ts           ← Configuração NextAuth
│   │   ├── email.ts          ← Envio via Resend
│   │   ├── format.ts         ← Helpers BRL, CPF/CNPJ, datas
│   │   └── cn.ts             ← Helper Tailwind
│   │
│   ├── data/                 ← Mock data (será removido na Etapa 3)
│   ├── types/                ← TypeScript types
│   └── middleware.ts         ← Proteção de rotas
│
├── .env.example              ← Template de variáveis
├── .env.local                ← ⚠️ Suas variáveis (NÃO COMMITAR)
└── package.json
```

---

## 🔒 Segurança

- ✅ Senhas armazenadas com **bcrypt** (12 rounds)
- ✅ Sessões via **JWT em cookie HTTP-only**
- ✅ Tokens de reset com **expiração de 1 hora**
- ✅ Tokens de reset **invalidados após uso**
- ✅ Mensagens de erro **genéricas** (não vazam se email existe)
- ✅ **Logs de auditoria** para login, reset, ações sensíveis
- ✅ **Rotas protegidas** via middleware
- ✅ **CSRF protection** nativo do NextAuth

---

## 🗺️ Roadmap

- [x] **Etapa 1** — Arquitetura + Protótipo navegável
- [x] **Etapa 2** — PostgreSQL/Neon + Prisma + Autenticação real
- [ ] **Etapa 3** — Dashboard com dados reais do banco
- [ ] **Etapa 4** — CRUDs reais (Clientes, Produtos, Usuários)
- [ ] **Etapa 5** — Pedidos com regras completas
- [ ] **Etapa 6** — Status + WhatsApp automático
- [ ] **Etapa 7** — Financeiro + NF-e + Correios/Loggi

---

## 🐛 Problemas comuns

### "Can't reach database server"
- Verifique se `DATABASE_URL` está correta no `.env.local`
- Confirme que o banco está ativo no Neon (não pausado)

### "PrismaClient is not configured to run in this browser"
- Você está tentando importar Prisma em código client. Use apenas em `'use server'` ou API routes.

### "NEXTAUTH_SECRET is not set"
- Adicione `NEXTAUTH_SECRET` no `.env.local`
- Reinicie `npm run dev`

### Migration falha com "shadow database"
- Use `npx prisma db push` em vez de `migrate dev` para banco serverless

---

## 📞 Contato

APTUS Comércio e Confecções
🌐 https://www.aptusconfeccoes.com.br
