// ============================================================================
// APTUS ERP - Seed inicial
// ============================================================================
// Roda automaticamente após `prisma migrate dev` ou manualmente via:
// npm run db:seed
// ============================================================================

import { PrismaClient, Role, FinancialType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed da APTUS ERP...\n");

  // ============================================================
  // 1. USUÁRIO ADMINISTRADOR INICIAL
  // ============================================================
  const adminEmail = process.env.ADMIN_EMAIL || "admin@aptus.com.br";
  const adminPassword = process.env.ADMIN_PASSWORD || "Aptus@2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrador APTUS",
      email: adminEmail,
      password: passwordHash,
      role: Role.ADMIN,
      active: true,
    },
  });
  console.log(`✅ Usuário admin criado: ${admin.email}`);
  console.log(`   Senha inicial: ${adminPassword}`);
  console.log(`   ⚠️  TROQUE A SENHA NO PRIMEIRO ACESSO!\n`);

  // ============================================================
  // 2. TRANSPORTADORAS
  // ============================================================
  const carriers = [
    { name: "Retirada na Loja", type: "retirada", active: true },
    {
      name: "Correios - Sedex",
      type: "correios",
      trackingUrl: "https://rastreamento.correios.com.br/app/index.php",
      active: true,
    },
    {
      name: "Correios - PAC",
      type: "correios",
      trackingUrl: "https://rastreamento.correios.com.br/app/index.php",
      active: true,
    },
    {
      name: "Loggi",
      type: "loggi",
      trackingUrl: "https://www.loggi.com/rastreador/",
      active: true,
    },
  ];

  for (const c of carriers) {
    await prisma.carrier.upsert({
      where: { name: c.name } as any,
      update: {},
      create: c,
    }).catch(async () => {
      // Se name não tem unique, busca manual
      const existing = await prisma.carrier.findFirst({ where: { name: c.name } });
      if (!existing) await prisma.carrier.create({ data: c });
    });
  }
  console.log(`✅ ${carriers.length} transportadoras cadastradas`);

  // ============================================================
  // 3. FORMAS DE PAGAMENTO
  // ============================================================
  const methods = [
    { name: "PIX", order: 1 },
    { name: "Cartão Crédito", order: 2 },
    { name: "Cartão Débito", order: 3 },
    { name: "Boleto", order: 4 },
    { name: "Dinheiro", order: 5 },
    { name: "Transferência Bancária", order: 6 },
    { name: "Cheque", order: 7 },
  ];

  for (const m of methods) {
    await prisma.paymentMethod.upsert({
      where: { name: m.name },
      update: {},
      create: { name: m.name, order: m.order, active: true },
    });
  }
  console.log(`✅ ${methods.length} formas de pagamento cadastradas`);

  // ============================================================
  // 4. CATEGORIAS FINANCEIRAS
  // ============================================================
  const categories = [
    // Receitas
    { name: "Venda DTF Têxtil", type: FinancialType.RECEITA },
    { name: "Venda DTF UV", type: FinancialType.RECEITA },
    { name: "Venda Insumos", type: FinancialType.RECEITA },
    { name: "Outras Receitas", type: FinancialType.RECEITA },

    // Despesas
    { name: "Insumos Produção", type: FinancialType.DESPESA },
    { name: "Despesa Fixa", type: FinancialType.DESPESA },
    { name: "Folha de Pagamento", type: FinancialType.DESPESA },
    { name: "Logística e Frete", type: FinancialType.DESPESA },
    { name: "Impostos", type: FinancialType.DESPESA },
    { name: "Marketing", type: FinancialType.DESPESA },
    { name: "Manutenção Equipamentos", type: FinancialType.DESPESA },
    { name: "Outras Despesas", type: FinancialType.DESPESA },
  ];

  for (const c of categories) {
    await prisma.financialCategory.upsert({
      where: { name_type: { name: c.name, type: c.type } },
      update: {},
      create: { name: c.name, type: c.type, active: true },
    });
  }
  console.log(`✅ ${categories.length} categorias financeiras cadastradas`);

  // ============================================================
  // 5. TEMPLATES WHATSAPP
  // ============================================================
  const templates = [
    {
      trigger: "criado",
      triggerLabel: "Pedido Criado",
      message: "Olá {{cliente}}! 👋\n\nRecebemos seu pedido {{numero}} no valor de {{total}}.\nEm breve daremos início à produção.\n\nAPTUS Confecções 🖨️",
    },
    {
      trigger: "em_producao",
      triggerLabel: "Em Produção",
      message: "Oi {{cliente}}! 🎨\n\nSeu pedido {{numero}} entrou em produção e logo estará pronto!\n\nAPTUS Confecções 🖨️",
    },
    {
      trigger: "finalizado_retirada",
      triggerLabel: "Pronto para Retirada",
      message: "Boa notícia, {{cliente}}! 🎉\n\nSeu pedido {{numero}} está pronto para retirada na nossa loja.\n\nHorário: Seg a Sex, 9h às 18h\n\nAPTUS Confecções 🖨️",
    },
    {
      trigger: "enviado",
      triggerLabel: "Pedido Enviado",
      message: "Seu pedido foi enviado, {{cliente}}! 📦\n\nPedido: {{numero}}\nTransportadora: {{transportadora}}\nRastreio: {{rastreio}}\n{{link_rastreio}}\n\nAPTUS Confecções 🖨️",
    },
  ];

  for (const t of templates) {
    await prisma.messageTemplate.upsert({
      where: { trigger: t.trigger },
      update: {},
      create: { ...t, active: true },
    });
  }
  console.log(`✅ ${templates.length} templates de WhatsApp cadastrados`);

  // ============================================================
  // 6. CONFIGURAÇÕES INICIAIS DA EMPRESA
  // ============================================================
  const settings = [
    { key: "company_name", value: "APTUS Comércio e Confecções", category: "general" },
    { key: "company_fantasy_name", value: "APTUS", category: "general" },
    { key: "company_cnpj", value: "", category: "fiscal" },
    { key: "company_ie", value: "", category: "fiscal" },
    { key: "company_email", value: "contato@aptusconfeccoes.com.br", category: "general" },
    { key: "company_phone", value: "", category: "general" },
    { key: "company_website", value: "https://www.aptusconfeccoes.com.br", category: "general" },
    { key: "tax_regime", value: "simples_nacional", category: "fiscal" },
    { key: "nfe_environment", value: "homologacao", category: "fiscal" },
    { key: "whatsapp_provider", value: "evolution", category: "whatsapp" },
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
  console.log(`✅ ${settings.length} configurações iniciais salvas`);

  // ============================================================
  // 7. PRODUTOS PADRÃO (DTF Têxtil, DTF UV)
  // ============================================================
  const products = [
    { code: "DTFT-30", name: "Impressão DTF Têxtil 30cm (metro)", category: "DTF_TEXTIL" as const, unit: "M" as const, cost: 18.00, price: 45.00, stock: 999 },
    { code: "DTFT-60", name: "Impressão DTF Têxtil 60cm (metro)", category: "DTF_TEXTIL" as const, unit: "M" as const, cost: 32.00, price: 85.00, stock: 999 },
    { code: "DTFUV-A4", name: "Impressão DTF UV - Folha A4", category: "DTF_UV" as const, unit: "UN" as const, cost: 12.50, price: 30.90, stock: 999 },
    { code: "DTFUV-A3", name: "Impressão DTF UV - Folha A3", category: "DTF_UV" as const, unit: "UN" as const, cost: 24.00, price: 58.00, stock: 999 },
    { code: "DTFT-RTRB", name: "Retrabalho DTF Têxtil 30cm", category: "DTF_TEXTIL" as const, unit: "M" as const, cost: 18.00, price: 0, stock: 999 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { code: p.code },
      update: {},
      create: { ...p, active: true },
    });
  }
  console.log(`✅ ${products.length} produtos padrão cadastrados`);

  console.log("\n🎉 Seed concluído com sucesso!\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  ACESSO INICIAL:");
  console.log(`  📧 E-mail: ${adminEmail}`);
  console.log(`  🔑 Senha:  ${adminPassword}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Erro no seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
