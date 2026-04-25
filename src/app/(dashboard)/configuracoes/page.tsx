"use client";

import { useState } from "react";
import { MessageCircle, Truck, FileText, Building2, Plug, Bell, Edit2, Save, History, Check, X } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { messageTemplates, whatsappLogs } from "@/data/dashboard";
import { formatDateTime } from "@/lib/format";

type Tab = "empresa" | "whatsapp" | "transportadoras" | "fiscal" | "integracoes" | "notificacoes";

export default function ConfiguracoesPage() {
  const [tab, setTab] = useState<Tab>("whatsapp");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  function startEdit(id: number, current: string) {
    setEditingId(id);
    setEditText(current);
  }

  function saveEdit() {
    alert("✅ Template seria salvo no banco (Etapa 6)");
    setEditingId(null);
  }

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Gerencie integrações, templates e dados da empresa"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sidebar de abas */}
        <div className="card p-2 h-fit lg:sticky lg:top-20">
          {[
            { id: "empresa" as const, label: "Dados da Empresa", icon: Building2 },
            { id: "whatsapp" as const, label: "WhatsApp", icon: MessageCircle },
            { id: "transportadoras" as const, label: "Transportadoras", icon: Truck },
            { id: "fiscal" as const, label: "Fiscal / NF-e", icon: FileText },
            { id: "integracoes" as const, label: "Integrações", icon: Plug },
            { id: "notificacoes" as const, label: "Notificações", icon: Bell },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  tab === t.id ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Conteúdo */}
        <div className="lg:col-span-3 space-y-4">
          {tab === "empresa" && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Dados da Empresa</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Razão Social</label><input className="input" defaultValue="APTUS Comércio e Confecções LTDA" /></div>
                  <div><label className="label">Nome Fantasia</label><input className="input" defaultValue="APTUS" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">CNPJ</label><input className="input" placeholder="00.000.000/0000-00" /></div>
                  <div><label className="label">Inscrição Estadual</label><input className="input" /></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2"><label className="label">Endereço</label><input className="input" /></div>
                  <div><label className="label">CEP</label><input className="input" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Telefone Principal</label><input className="input" /></div>
                  <div><label className="label">E-mail Comercial</label><input type="email" className="input" defaultValue="contato@aptusconfeccoes.com.br" /></div>
                </div>
                <div>
                  <label className="label">Site</label>
                  <input className="input" defaultValue="https://www.aptusconfeccoes.com.br" />
                </div>
                <button onClick={() => alert("✅ Dados da empresa salvos (Etapa 2)")} className="btn-primary">
                  <Save className="w-4 h-4" /> Salvar Alterações
                </button>
              </div>
            </div>
          )}

          {tab === "whatsapp" && (
            <>
              <div className="card p-5">
                <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-emerald-600" />
                  Provedor WhatsApp
                </h3>
                <p className="text-sm text-slate-600 mb-4">
                  Escolha qual API será usada para enviar mensagens automáticas aos clientes.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {["Evolution API", "Z-API", "Data Crazy", "Umbler", "Zap Responder", "Outra"].map((p, i) => (
                    <button
                      key={p}
                      onClick={() => showComingSoon(`Configurar ${p}`)}
                      className={`p-3 rounded-lg border-2 text-sm font-medium ${i === 0 ? "border-emerald-500 bg-emerald-50 text-emerald-900" : "border-slate-200 hover:border-slate-300"}`}
                    >
                      {p}
                      {i === 0 && <div className="text-xs text-emerald-700 mt-0.5">✓ Configurado</div>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-semibold text-slate-900 mb-2">Templates de Mensagens</h3>
                <p className="text-sm text-slate-600 mb-4">
                  As variáveis <code className="px-1 bg-slate-100 rounded text-xs">{"{{cliente}}"}</code>, <code className="px-1 bg-slate-100 rounded text-xs">{"{{numero}}"}</code>, <code className="px-1 bg-slate-100 rounded text-xs">{"{{total}}"}</code>, <code className="px-1 bg-slate-100 rounded text-xs">{"{{transportadora}}"}</code>, <code className="px-1 bg-slate-100 rounded text-xs">{"{{rastreio}}"}</code> e <code className="px-1 bg-slate-100 rounded text-xs">{"{{link_rastreio}}"}</code> serão substituídas automaticamente.
                </p>
                <div className="space-y-3">
                  {messageTemplates.map((tpl) => (
                    <div key={tpl.id} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="badge bg-emerald-100 text-emerald-800">{tpl.triggerLabel}</span>
                          {tpl.active ? (
                            <span className="text-xs text-emerald-700 flex items-center gap-1"><Check className="w-3 h-3" /> Ativo</span>
                          ) : (
                            <span className="text-xs text-slate-500">Inativo</span>
                          )}
                        </div>
                        {editingId !== tpl.id && (
                          <button onClick={() => startEdit(tpl.id, tpl.message)} className="btn-ghost text-sm">
                            <Edit2 className="w-3.5 h-3.5" />
                            Editar
                          </button>
                        )}
                      </div>
                      {editingId === tpl.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="input min-h-[140px] font-mono text-sm"
                          />
                          <div className="flex gap-2">
                            <button onClick={saveEdit} className="btn-primary text-sm">
                              <Save className="w-3.5 h-3.5" />
                              Salvar
                            </button>
                            <button onClick={() => setEditingId(null)} className="btn-secondary text-sm">
                              <X className="w-3.5 h-3.5" />
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <pre className="bg-slate-50 p-3 rounded text-sm whitespace-pre-wrap font-sans border border-slate-100">{tpl.message}</pre>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Histórico de Mensagens
                </h3>
                <div className="overflow-x-auto">
                  <table className="table-modern">
                    <thead>
                      <tr><th>Pedido</th><th>Cliente</th><th>Telefone</th><th>Tipo</th><th>Status</th><th>Data</th></tr>
                    </thead>
                    <tbody>
                      {whatsappLogs.map((l) => (
                        <tr key={l.id}>
                          <td className="font-mono text-brand-700 font-medium">{l.orderNumber}</td>
                          <td>{l.customerName}</td>
                          <td className="text-slate-600">{l.phone}</td>
                          <td className="text-xs">{l.trigger}</td>
                          <td>
                            {l.status === "lida" && <span className="badge bg-emerald-100 text-emerald-800">✓✓ Lida</span>}
                            {l.status === "enviada" && <span className="badge bg-blue-100 text-blue-800">✓ Enviada</span>}
                            {l.status === "falhou" && <span className="badge bg-red-100 text-red-800">✕ Falhou</span>}
                          </td>
                          <td className="text-xs text-slate-500">{l.sentAt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === "transportadoras" && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Configuração de Transportadoras</h3>
              <p className="text-sm text-slate-600 mb-4">Configure as credenciais para cálculo de frete e rastreamento automático.</p>
              <div className="space-y-4">
                <div className="border border-slate-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">📦 Correios</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="label">Usuário</label><input className="input" placeholder="Login Correios" /></div>
                    <div><label className="label">Senha</label><input type="password" className="input" /></div>
                    <div><label className="label">Nº Contrato</label><input className="input" /></div>
                    <div><label className="label">Cartão de Postagem</label><input className="input" /></div>
                  </div>
                </div>
                <div className="border border-slate-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">🚚 Loggi</h4>
                  <div><label className="label">API Key</label><input type="password" className="input" placeholder="Sua chave API Loggi" /></div>
                </div>
                <button onClick={() => showComingSoon("Salvar configurações de transportadoras")} className="btn-primary">
                  <Save className="w-4 h-4" /> Salvar Credenciais
                </button>
              </div>
            </div>
          )}

          {tab === "fiscal" && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-2">Configuração Fiscal</h3>
              <p className="text-sm text-slate-600 mb-4">A integração fiscal estará completa na Etapa 7. Veja a tela <strong>Notas Fiscais</strong> para mais detalhes.</p>
              <button onClick={() => window.location.assign("/notas-fiscais")} className="btn-primary">
                Ir para Notas Fiscais
              </button>
            </div>
          )}

          {tab === "integracoes" && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Integrações</h3>
              <div className="space-y-3">
                {[
                  { name: "WhatsApp (Evolution API)", desc: "Mensagens automáticas para clientes", status: "active" },
                  { name: "Correios", desc: "Cálculo de frete e rastreamento", status: "pending" },
                  { name: "Loggi", desc: "Envios via Loggi", status: "pending" },
                  { name: "Focus NFe", desc: "Emissão de NF-e", status: "pending" },
                  { name: "Mercado Pago / PIX", desc: "Pagamentos e conciliação automática", status: "future" },
                  { name: "Open Finance", desc: "Conciliação bancária automática", status: "future" },
                ].map((i, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                    <div>
                      <div className="font-medium">{i.name}</div>
                      <div className="text-xs text-slate-500">{i.desc}</div>
                    </div>
                    <div>
                      {i.status === "active" && <span className="badge bg-emerald-100 text-emerald-800">Ativa</span>}
                      {i.status === "pending" && <span className="badge bg-amber-100 text-amber-800">A configurar</span>}
                      {i.status === "future" && <span className="badge bg-slate-200 text-slate-700">Futuro</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "notificacoes" && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-4">Preferências de Notificação</h3>
              <div className="space-y-3">
                {[
                  "Novo pedido recebido",
                  "Pedido finalizado pela produção",
                  "Pagamento confirmado",
                  "Conta a vencer (3 dias antes)",
                  "Pedido sem atualização há mais de 48h",
                  "NF-e rejeitada pela SEFAZ",
                ].map((label, i) => (
                  <label key={i} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                    <span className="text-sm">{label}</span>
                    <input type="checkbox" defaultChecked className="w-5 h-5 accent-brand-600" />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
