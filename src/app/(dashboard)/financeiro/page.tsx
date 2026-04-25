"use client";

import { useState } from "react";
import { Plus, TrendingUp, TrendingDown, Wallet, AlertCircle, Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { KpiCard } from "@/components/ui/KpiCard";
import { financialEntries } from "@/data/dashboard";
import { formatBRL, formatDate } from "@/lib/format";

type Tab = "receber" | "pagar" | "fluxo" | "dre" | "bancos";

const fluxoCaixa = [
  { mes: "Nov/25", entradas: 38500, saidas: 22300 },
  { mes: "Dez/25", entradas: 52800, saidas: 29400 },
  { mes: "Jan/26", entradas: 41200, saidas: 25600 },
  { mes: "Fev/26", entradas: 47900, saidas: 27800 },
  { mes: "Mar/26", entradas: 51300, saidas: 28100 },
  { mes: "Abr/26", entradas: 48720, saidas: 29230 },
];

export default function FinanceiroPage() {
  const [tab, setTab] = useState<Tab>("receber");
  const [openNew, setOpenNew] = useState(false);

  const receitas = financialEntries.filter((f) => f.type === "receita");
  const despesas = financialEntries.filter((f) => f.type === "despesa");

  const totalReceber = receitas.filter((r) => r.status === "pendente").reduce((acc, r) => acc + r.amount, 0);
  const totalPagar = despesas.filter((d) => d.status === "pendente").reduce((acc, d) => acc + d.amount, 0);
  const totalRecebido = receitas.filter((r) => r.status === "pago").reduce((acc, r) => acc + r.amount, 0);
  const totalPago = despesas.filter((d) => d.status === "pago").reduce((acc, d) => acc + d.amount, 0);

  return (
    <>
      <PageHeader
        title="Financeiro"
        description="Contas a receber, pagar, fluxo de caixa e DRE"
        actions={
          <>
            <button onClick={() => showComingSoon("Conciliação bancária via OFX/Open Finance")} className="btn-secondary">
              <Wallet className="w-4 h-4" />
              Conciliação Bancária
            </button>
            <button onClick={() => setOpenNew(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Novo Lançamento
            </button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard label="A Receber" value={formatBRL(totalReceber)} icon={TrendingUp} iconColor="bg-emerald-100 text-emerald-700" />
        <KpiCard label="A Pagar" value={formatBRL(totalPagar)} icon={TrendingDown} iconColor="bg-red-100 text-red-700" />
        <KpiCard label="Recebido (mês)" value={formatBRL(totalRecebido)} icon={Wallet} iconColor="bg-brand-100 text-brand-700" />
        <KpiCard label="Saldo Projetado" value={formatBRL(totalRecebido + totalReceber - totalPago - totalPagar)} icon={AlertCircle} iconColor="bg-amber-100 text-amber-700" />
      </div>

      {/* Abas */}
      <div className="card overflow-hidden">
        <div className="flex border-b border-slate-200 overflow-x-auto">
          {[
            { id: "receber" as const, label: "Contas a Receber", count: receitas.length },
            { id: "pagar" as const, label: "Contas a Pagar", count: despesas.length },
            { id: "fluxo" as const, label: "Fluxo de Caixa" },
            { id: "dre" as const, label: "DRE" },
            { id: "bancos" as const, label: "Bancos" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                tab === t.id ? "text-brand-600 border-brand-600" : "text-slate-600 border-transparent hover:text-slate-900"
              }`}
            >
              {t.label} {t.count !== undefined && <span className="text-xs text-slate-400">({t.count})</span>}
            </button>
          ))}
        </div>

        <div className="p-5">
          {(tab === "receber" || tab === "pagar") && (
            <div className="overflow-x-auto">
              <table className="table-modern">
                <thead>
                  <tr>
                    <th>Descrição</th>
                    <th>Categoria</th>
                    <th>Vencimento</th>
                    <th className="text-right">Valor</th>
                    <th>Status</th>
                    <th>Banco</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {(tab === "receber" ? receitas : despesas).map((f) => (
                    <tr key={f.id}>
                      <td className="font-medium">{f.description}</td>
                      <td><span className="badge bg-slate-100 text-slate-700">{f.category}</span></td>
                      <td>{formatDate(f.dueDate)}</td>
                      <td className={`text-right font-semibold ${f.type === "receita" ? "text-emerald-700" : "text-red-700"}`}>
                        {f.type === "despesa" && "- "}{formatBRL(f.amount)}
                      </td>
                      <td>
                        {f.status === "pago" && <span className="badge bg-emerald-100 text-emerald-800">Pago</span>}
                        {f.status === "pendente" && <span className="badge bg-amber-100 text-amber-800">Pendente</span>}
                        {f.status === "atrasado" && <span className="badge bg-red-100 text-red-800">Atrasado</span>}
                      </td>
                      <td className="text-slate-600 text-sm">{f.bank || "—"}</td>
                      <td className="text-right">
                        {f.status === "pendente" && (
                          <button onClick={() => showComingSoon(f.type === "receita" ? "Marcar como recebido" : "Marcar como pago")} className="btn-secondary text-xs">
                            {f.type === "receita" ? "Receber" : "Pagar"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "fluxo" && (
            <div>
              <h3 className="font-semibold mb-4 text-slate-900">Fluxo de Caixa — Últimos 6 meses</h3>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={fluxoCaixa}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="mes" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `R$ ${v / 1000}k`} />
                  <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 8 }} />
                  <Legend />
                  <Bar dataKey="entradas" fill="#10b981" radius={[6, 6, 0, 0]} name="Entradas" />
                  <Bar dataKey="saidas" fill="#ef4444" radius={[6, 6, 0, 0]} name="Saídas" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {tab === "dre" && (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900">Demonstrativo de Resultado — Abril/2026</h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { label: "(+) Receita Bruta", value: 48720.85, bold: true },
                  { label: "(−) Impostos sobre vendas", value: -3897.67 },
                  { label: "(=) Receita Líquida", value: 44823.18, bold: true, highlight: "blue" },
                  { label: "(−) Custos dos produtos vendidos", value: -18540.00 },
                  { label: "(=) Lucro Bruto", value: 26283.18, bold: true, highlight: "emerald" },
                  { label: "(−) Despesas Operacionais (Aluguel)", value: -4500.00 },
                  { label: "(−) Despesas Operacionais (Salários)", value: -18500.00 },
                  { label: "(−) Despesas Operacionais (Energia/Logística)", value: -2230.00 },
                  { label: "(=) Resultado Líquido", value: 1053.18, bold: true, highlight: "emerald" },
                ].map((row, i) => (
                  <div key={i} className={`flex justify-between py-2 px-3 rounded ${row.highlight === "blue" ? "bg-brand-50" : row.highlight === "emerald" ? "bg-emerald-50" : ""} ${row.bold ? "font-bold" : ""}`}>
                    <span className="text-slate-700">{row.label}</span>
                    <span className={row.value < 0 ? "text-red-600" : "text-slate-900"}>{formatBRL(row.value)}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => showComingSoon("Exportar DRE em PDF/Excel")} className="btn-secondary mt-4">
                <Download className="w-4 h-4" /> Exportar DRE
              </button>
            </div>
          )}

          {tab === "bancos" && (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900">Contas Bancárias</h3>
              {[
                { name: "Itaú — CC 12345-6", balance: 24850.30, color: "bg-orange-100" },
                { name: "Nubank — CC 87654-3", balance: 8240.50, color: "bg-purple-100" },
                { name: "Mercado Pago", balance: 3120.85, color: "bg-blue-100" },
                { name: "Caixa Físico", balance: 580.00, color: "bg-slate-100" },
              ].map((bank, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${bank.color} flex items-center justify-center`}>
                      <Wallet className="w-5 h-5 text-slate-700" />
                    </div>
                    <div>
                      <div className="font-medium">{bank.name}</div>
                      <div className="text-xs text-slate-500">Saldo atualizado em tempo real</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Saldo</div>
                    <div className="text-lg font-bold text-emerald-700">{formatBRL(bank.balance)}</div>
                  </div>
                </div>
              ))}
              <button onClick={() => showComingSoon("Adicionar nova conta bancária")} className="btn-secondary w-full mt-3">
                <Plus className="w-4 h-4" /> Adicionar Conta
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Novo Lançamento Financeiro" size="md">
        <form onSubmit={(e) => { e.preventDefault(); alert("✅ Lançamento seria salvo (Etapa 7)"); setOpenNew(false); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Tipo</label>
              <select className="input">
                <option value="receita">Receita</option>
                <option value="despesa">Despesa</option>
              </select>
            </div>
            <div>
              <label className="label">Valor (R$)</label>
              <input type="number" step="0.01" className="input" />
            </div>
          </div>
          <div>
            <label className="label">Descrição</label>
            <input className="input" placeholder="Ex: Compra de tinta" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Categoria</label>
              <select className="input">
                <option>Venda DTF Têxtil</option>
                <option>Venda DTF UV</option>
                <option>Venda Insumos</option>
                <option>Insumos Produção</option>
                <option>Despesa Fixa</option>
                <option>Folha</option>
                <option>Logística</option>
                <option>Impostos</option>
              </select>
            </div>
            <div>
              <label className="label">Vencimento</label>
              <input type="date" className="input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenNew(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Salvar</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
