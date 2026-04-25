"use client";

import { Download, FileText, Users, ShoppingCart, TrendingUp, Package, Clock, Truck, Calendar } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { showComingSoon } from "@/components/ui/ComingSoon";

const reports = [
  { id: "pedidos-periodo", title: "Pedidos por Período", desc: "Listagem completa de pedidos em um intervalo de datas", icon: Calendar, color: "bg-blue-100 text-blue-700" },
  { id: "pedidos-cliente", title: "Pedidos por Cliente", desc: "Histórico de pedidos agrupado por cliente", icon: Users, color: "bg-purple-100 text-purple-700" },
  { id: "pedidos-vendedor", title: "Pedidos por Vendedor/Designer", desc: "Performance individual por designer", icon: ShoppingCart, color: "bg-pink-100 text-pink-700" },
  { id: "faturamento", title: "Faturamento por Período", desc: "Total faturado, ticket médio, comparativos", icon: TrendingUp, color: "bg-emerald-100 text-emerald-700" },
  { id: "produtos-vendidos", title: "Produtos Mais Vendidos", desc: "Ranking de produtos por quantidade e valor", icon: Package, color: "bg-amber-100 text-amber-700" },
  { id: "pedidos-status", title: "Pedidos por Status", desc: "Distribuição atual dos pedidos no funil", icon: FileText, color: "bg-slate-100 text-slate-700" },
  { id: "pedidos-enviados", title: "Pedidos Enviados", desc: "Detalhe de envios, transportadora e rastreio", icon: Truck, color: "bg-indigo-100 text-indigo-700" },
  { id: "pedidos-pendentes", title: "Pedidos Pendentes", desc: "Pedidos abertos com previsão de entrega", icon: Clock, color: "bg-orange-100 text-orange-700" },
];

export default function RelatoriosPage() {
  return (
    <>
      <PageHeader
        title="Relatórios"
        description="Análises gerenciais e exportações"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r) => {
          const Icon = r.icon;
          return (
            <div key={r.id} className="card p-5 hover:shadow-lg transition-shadow">
              <div className={`w-11 h-11 rounded-lg ${r.color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900">{r.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{r.desc}</p>
              <div className="flex gap-2 mt-4">
                <button onClick={() => showComingSoon(`Visualizar relatório: ${r.title}`)} className="btn-primary text-xs flex-1">
                  <FileText className="w-3.5 h-3.5" />
                  Visualizar
                </button>
                <button onClick={() => showComingSoon(`Exportar relatório: ${r.title} (Excel/PDF)`)} className="btn-secondary text-xs">
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 card p-5 bg-gradient-to-r from-brand-50 to-blue-50 border-brand-200">
        <h3 className="font-semibold text-slate-900">📊 Relatório Customizado</h3>
        <p className="text-sm text-slate-600 mt-1">
          Crie relatórios personalizados combinando filtros de período, cliente, designer, status, transportadora e produto.
        </p>
        <button onClick={() => showComingSoon("Construtor de relatórios customizados")} className="btn-primary mt-3">
          Criar relatório customizado
        </button>
      </div>
    </>
  );
}
