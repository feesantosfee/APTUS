"use client";

import { useState } from "react";
import { Plus, FileText, Download, AlertCircle, Eye, X } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { KpiCard } from "@/components/ui/KpiCard";
import { invoices } from "@/data/dashboard";
import { formatBRL, formatDate } from "@/lib/format";

export default function NotasFiscaisPage() {
  const [openCfg, setOpenCfg] = useState(false);
  const [openView, setOpenView] = useState<number | null>(null);

  const emitidas = invoices.filter((i) => i.status === "emitida").length;
  const pendentes = invoices.filter((i) => i.status === "pendente").length;
  const totalEmitido = invoices.filter((i) => i.status === "emitida").reduce((acc, i) => acc + i.total, 0);

  const viewing = openView ? invoices.find((i) => i.id === openView) : null;

  return (
    <>
      <PageHeader
        title="Notas Fiscais"
        description="Emissão e gestão de NF-e"
        actions={
          <>
            <button onClick={() => setOpenCfg(true)} className="btn-secondary">
              Configurações Fiscais
            </button>
            <button onClick={() => showComingSoon("Emitir NF-e (integração com Focus NFe / SEFAZ na Etapa 7)")} className="btn-primary">
              <Plus className="w-4 h-4" />
              Emitir Nova NF-e
            </button>
          </>
        }
      />

      {/* Banner */}
      <div className="card p-4 mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-amber-900 text-sm">Integração Fiscal — Etapa 7</p>
          <p className="text-amber-800 text-sm mt-1">
            A estrutura completa de NF-e está pronta. A emissão real será habilitada na Etapa 7 com integração via <strong>Focus NFe</strong> ou <strong>NFe.io</strong>, em ambiente de homologação SEFAZ.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <KpiCard label="NF-e Emitidas (mês)" value={String(emitidas)} icon={FileText} iconColor="bg-emerald-100 text-emerald-700" />
        <KpiCard label="Pendentes" value={String(pendentes)} icon={AlertCircle} iconColor="bg-amber-100 text-amber-700" />
        <KpiCard label="Valor Total Emitido" value={formatBRL(totalEmitido)} icon={Download} iconColor="bg-brand-100 text-brand-700" />
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Nº NF-e</th>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Data</th>
                <th className="text-right">Valor</th>
                <th>Status</th>
                <th>XML/PDF</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((nf) => (
                <tr key={nf.id}>
                  <td className="font-mono font-semibold">{nf.number}</td>
                  <td className="font-mono text-brand-700 font-medium">{nf.orderNumber}</td>
                  <td>{nf.customerName}</td>
                  <td>{formatDate(nf.date)}</td>
                  <td className="text-right font-semibold">{formatBRL(nf.total)}</td>
                  <td>
                    {nf.status === "emitida" && <span className="badge bg-emerald-100 text-emerald-800">Emitida</span>}
                    {nf.status === "pendente" && <span className="badge bg-amber-100 text-amber-800">Pendente</span>}
                    {nf.status === "rejeitada" && <span className="badge bg-red-100 text-red-800">Rejeitada</span>}
                    {nf.status === "cancelada" && <span className="badge bg-slate-200 text-slate-700">Cancelada</span>}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      {nf.hasXml && (
                        <button onClick={() => showComingSoon("Baixar XML da NF-e")} className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-semibold">XML</button>
                      )}
                      {nf.hasPdf && (
                        <button onClick={() => showComingSoon("Baixar DANFE em PDF")} className="px-2 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold">PDF</button>
                      )}
                      {!nf.hasXml && !nf.hasPdf && <span className="text-xs text-slate-400 italic">—</span>}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setOpenView(nf.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600">
                        <Eye className="w-4 h-4" />
                      </button>
                      {nf.status === "emitida" && (
                        <button onClick={() => showComingSoon("Cancelar NF-e (até 24h após emissão)")} className="p-1.5 rounded hover:bg-red-50 text-red-600">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Visualizar */}
      <Modal open={!!viewing} onClose={() => setOpenView(null)} title={`NF-e ${viewing?.number || ""}`} size="md">
        {viewing && (
          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs text-slate-500 uppercase">Cliente</div>
              <div className="font-medium">{viewing.customerName}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 uppercase">Pedido</div>
                <div className="font-mono font-medium text-brand-700">{viewing.orderNumber}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase">Data Emissão</div>
                <div className="font-medium">{formatDate(viewing.date)}</div>
              </div>
            </div>
            {viewing.accessKey && (
              <div>
                <div className="text-xs text-slate-500 uppercase">Chave de Acesso</div>
                <div className="font-mono text-xs bg-slate-100 p-2 rounded break-all mt-1">{viewing.accessKey}</div>
              </div>
            )}
            <div className="bg-emerald-50 rounded-lg p-3 flex justify-between items-center">
              <span className="font-semibold">Valor Total</span>
              <span className="text-xl font-bold text-emerald-700">{formatBRL(viewing.total)}</span>
            </div>
            {viewing.hasXml && (
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => showComingSoon("Download XML")} className="btn-secondary">
                  <Download className="w-4 h-4" /> XML
                </button>
                <button onClick={() => showComingSoon("Download DANFE PDF")} className="btn-secondary">
                  <Download className="w-4 h-4" /> DANFE PDF
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Configurações Fiscais */}
      <Modal open={openCfg} onClose={() => setOpenCfg(false)} title="Configurações Fiscais" description="Dados da empresa para emissão de NF-e" size="lg">
        <form onSubmit={(e) => { e.preventDefault(); alert("✅ Configurações salvas (Etapa 7)"); setOpenCfg(false); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">CNPJ</label>
              <input className="input" placeholder="00.000.000/0000-00" />
            </div>
            <div>
              <label className="label">Inscrição Estadual</label>
              <input className="input" />
            </div>
          </div>
          <div>
            <label className="label">Razão Social</label>
            <input className="input" placeholder="APTUS Comércio e Confecções LTDA" />
          </div>
          <div>
            <label className="label">Nome Fantasia</label>
            <input className="input" placeholder="APTUS Confecções" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Regime Tributário</label>
              <select className="input">
                <option>Simples Nacional</option>
                <option>Lucro Presumido</option>
                <option>Lucro Real</option>
                <option>MEI</option>
              </select>
            </div>
            <div>
              <label className="label">Ambiente</label>
              <select className="input">
                <option value="homologacao">Homologação (testes)</option>
                <option value="producao">Produção (real)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Provedor de NF-e</label>
            <select className="input">
              <option>Focus NFe</option>
              <option>NFe.io</option>
              <option>PlugNotas</option>
            </select>
          </div>
          <div>
            <label className="label">Token da API</label>
            <input type="password" className="input" placeholder="Insira o token do provedor" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenCfg(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Salvar Configurações</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
