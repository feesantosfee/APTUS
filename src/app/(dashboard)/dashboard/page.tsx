"use client";

import {
  DollarSign,
  ShoppingCart,
  Ruler,
  Users,
  TrendingUp,
  Clock,
  Factory,
  Receipt,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import {
  dashboardKpis,
  faturamentoUltimos7Dias,
  vendasPorProduto,
  vendasPorDesigner,
} from "@/data/dashboard";
import { formatBRL, formatNumber } from "@/lib/format";

const PIE_COLORS = ["#2563eb", "#7c3aed", "#0891b2", "#ea580c", "#16a34a"];

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Visão geral do desempenho da APTUS — Sexta-feira, 25 de Abril de 2026"
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Faturamento do Dia"
          value={formatBRL(dashboardKpis.faturamentoDia)}
          delta="vs ontem"
          positive
          icon={DollarSign}
          iconColor="bg-emerald-100 text-emerald-700"
        />
        <KpiCard
          label="Faturamento do Mês"
          value={formatBRL(dashboardKpis.faturamentoMes)}
          delta="12.4% vs mês anterior"
          positive
          icon={TrendingUp}
          iconColor="bg-brand-100 text-brand-700"
        />
        <KpiCard
          label="Vendas do Mês"
          value={`${dashboardKpis.vendasMes} pedidos`}
          delta="8.1% vs mês anterior"
          positive
          icon={ShoppingCart}
          iconColor="bg-purple-100 text-purple-700"
        />
        <KpiCard
          label="Metros Vendidos"
          value={`${formatNumber(dashboardKpis.metrosVendidosMes)} m`}
          delta="DTF Têxtil neste mês"
          positive
          icon={Ruler}
          iconColor="bg-amber-100 text-amber-700"
        />
      </div>

      {/* KPIs secundários */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Ticket Médio" value={formatBRL(dashboardKpis.ticketMedio)} icon={Receipt} iconColor="bg-cyan-100 text-cyan-700" />
        <KpiCard label="Pedidos Pendentes" value={String(dashboardKpis.pedidosPendentes)} icon={Clock} iconColor="bg-orange-100 text-orange-700" />
        <KpiCard label="Em Produção" value={String(dashboardKpis.pedidosEmProducao)} icon={Factory} iconColor="bg-pink-100 text-pink-700" />
        <KpiCard label="Vendas Hoje" value={String(dashboardKpis.vendasDia)} icon={Users} iconColor="bg-indigo-100 text-indigo-700" />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Faturamento últimos 7 dias */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Faturamento — Últimos 7 dias</h3>
            <span className="text-xs text-slate-500">em R$</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={faturamentoUltimos7Dias}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="dia" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `R$ ${v / 1000}k`} />
              <Tooltip
                formatter={(v: number) => formatBRL(v)}
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
              />
              <Area type="monotone" dataKey="valor" stroke="#2563eb" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Vendas por produto */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Vendas por Categoria</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={vendasPorProduto} dataKey="valor" nameKey="categoria" innerRadius={50} outerRadius={90} paddingAngle={2}>
                {vendasPorProduto.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {vendasPorProduto.map((p, i) => (
              <div key={p.categoria} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }}></span>
                  <span className="text-slate-700">{p.categoria}</span>
                </div>
                <span className="text-slate-500 font-medium">{formatBRL(p.valor)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vendas por designer */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Desempenho por Designer (Mês)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={vendasPorDesigner} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" stroke="#64748b" fontSize={12} />
              <YAxis dataKey="designer" type="category" stroke="#64748b" fontSize={12} width={100} />
              <Tooltip
                formatter={(v: number, name) => (name === "valor" ? formatBRL(v) : v)}
                contentStyle={{ borderRadius: 8 }}
              />
              <Bar dataKey="valor" fill="#2563eb" radius={[0, 6, 6, 0]} name="Valor" />
            </BarChart>
          </ResponsiveContainer>

          <div className="space-y-3">
            {vendasPorDesigner.map((d) => (
              <div key={d.designer} className="p-3 rounded-lg border border-slate-200">
                <div className="font-medium text-slate-900">{d.designer}</div>
                <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                  <div>
                    <div className="text-lg font-bold text-brand-700">{d.quantidade}</div>
                    <div className="text-[11px] text-slate-500 uppercase">Pedidos</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-emerald-600">{formatBRL(d.valor)}</div>
                    <div className="text-[11px] text-slate-500 uppercase">Faturado</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-amber-600">{d.metros}m</div>
                    <div className="text-[11px] text-slate-500 uppercase">Metros</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
