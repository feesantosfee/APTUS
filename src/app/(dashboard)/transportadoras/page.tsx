"use client";

import { useState } from "react";
import { Plus, Truck, ExternalLink, MessageCircle, Edit, Power } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { carriers } from "@/data/dashboard";
import { orders, statusLabels, statusColors, shippingLabels } from "@/data/orders";
import { formatDate } from "@/lib/format";

export default function TransportadorasPage() {
  const [openNew, setOpenNew] = useState(false);

  const ordersWithTracking = orders.filter((o) => o.trackingCode);

  return (
    <>
      <PageHeader
        title="Transportadoras"
        description="Gerencie transportadoras e acompanhe os rastreios ativos"
        actions={
          <button onClick={() => setOpenNew(true)} className="btn-primary">
            <Plus className="w-4 h-4" />
            Nova Transportadora
          </button>
        }
      />

      {/* Cards transportadoras */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {carriers.map((c) => (
          <div key={c.id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                c.type === "correios" ? "bg-yellow-100 text-yellow-700" :
                c.type === "loggi" ? "bg-orange-100 text-orange-700" :
                "bg-slate-100 text-slate-700"
              }`}>
                <Truck className="w-5 h-5" />
              </div>
              {c.active ? (
                <span className="badge bg-emerald-100 text-emerald-800">Ativa</span>
              ) : (
                <span className="badge bg-slate-200 text-slate-700">Inativa</span>
              )}
            </div>
            <h3 className="font-semibold text-slate-900">{c.name}</h3>
            {c.contractNumber && <p className="text-xs text-slate-500 mt-1">Contrato: {c.contractNumber}</p>}
            <div className="flex gap-1 mt-3">
              <button onClick={() => showComingSoon("Editar transportadora")} className="btn-secondary text-xs flex-1">
                <Edit className="w-3.5 h-3.5" />
                Editar
              </button>
              <button onClick={() => showComingSoon(c.active ? "Desativar" : "Ativar")} className="btn-secondary text-xs">
                <Power className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Banner integrações */}
      <div className="card p-5 mb-6 bg-gradient-to-r from-brand-50 to-blue-50 border-brand-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-brand-600 text-white flex items-center justify-center flex-shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">Integrações de Logística</h3>
            <p className="text-sm text-slate-600 mt-1">
              Calcule fretes automaticamente, gere etiquetas e atualize rastreios direto pela API dos Correios e Loggi.
            </p>
            <div className="flex gap-2 mt-3">
              <button onClick={() => showComingSoon("Configurar API dos Correios (login + contrato)")} className="btn-primary text-xs">
                Configurar Correios
              </button>
              <button onClick={() => showComingSoon("Configurar API Loggi")} className="btn-secondary text-xs">
                Configurar Loggi
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rastreios ativos */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Envios em andamento</h3>
          <p className="text-sm text-slate-500 mt-0.5">{ordersWithTracking.length} pedidos com código de rastreio</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Transportadora</th>
                <th>Rastreio</th>
                <th>Data</th>
                <th>Status</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {ordersWithTracking.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono font-semibold text-brand-700">{o.number}</td>
                  <td>{o.customerName}</td>
                  <td>{shippingLabels[o.shippingMethod]}</td>
                  <td className="font-mono text-xs">{o.trackingCode}</td>
                  <td>{formatDate(o.date)}</td>
                  <td>
                    <span className={`badge ${statusColors[o.status]}`}>{statusLabels[o.status]}</span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => showComingSoon(`Abrir rastreio externo: ${o.trackingCode}`)} className="p-1.5 rounded hover:bg-blue-50 text-blue-600" title="Ver na transportadora">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Reenviar rastreio via WhatsApp")} className="p-1.5 rounded hover:bg-emerald-50 text-emerald-600" title="WhatsApp">
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Nova Transportadora" size="md">
        <form onSubmit={(e) => { e.preventDefault(); alert("✅ Transportadora seria salva (Etapa 7)"); setOpenNew(false); }} className="space-y-4">
          <div>
            <label className="label">Nome</label>
            <input className="input" placeholder="Ex: Jadlog" />
          </div>
          <div>
            <label className="label">Tipo</label>
            <select className="input">
              <option value="correios">Correios</option>
              <option value="loggi">Loggi</option>
              <option value="retirada">Retirada</option>
              <option value="outra">Outra Transportadora</option>
            </select>
          </div>
          <div>
            <label className="label">URL de Rastreamento</label>
            <input className="input" placeholder="https://..." />
          </div>
          <div>
            <label className="label">Número do Contrato (opcional)</label>
            <input className="input" placeholder="Ex: 9912345678" />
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
