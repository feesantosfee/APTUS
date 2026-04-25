"use client";

import { useState } from "react";
import { Plus, Search, Edit, Trash2, Eye, Download, Building2, User } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { customers } from "@/data/customers";
import { formatBRL } from "@/lib/format";

export default function ClientesPage() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "PF" | "PJ">("all");
  const [openNew, setOpenNew] = useState(false);
  const [openView, setOpenView] = useState<number | null>(null);

  const filtered = customers.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.document.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || c.type === filterType;
    return matchSearch && matchType;
  });

  const viewing = openView ? customers.find((c) => c.id === openView) : null;

  return (
    <>
      <PageHeader
        title="Clientes"
        description={`${customers.length} clientes cadastrados`}
        actions={
          <>
            <button onClick={() => showComingSoon("Exportar lista de clientes para Excel")} className="btn-secondary">
              <Download className="w-4 h-4" />
              Exportar
            </button>
            <button onClick={() => setOpenNew(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Novo Cliente
            </button>
          </>
        }
      />

      {/* Filtros */}
      <div className="card p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Buscar por nome, CPF/CNPJ ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value as any)} className="input sm:w-48">
          <option value="all">Todos os tipos</option>
          <option value="PJ">Pessoa Jurídica</option>
          <option value="PF">Pessoa Física</option>
        </select>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Documento</th>
                <th>Cidade/UF</th>
                <th>Contato</th>
                <th className="text-right">Pedidos</th>
                <th className="text-right">Total Gasto</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    Nenhum cliente encontrado
                  </td>
                </tr>
              )}
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${c.type === "PJ" ? "bg-brand-100 text-brand-700" : "bg-purple-100 text-purple-700"}`}>
                        {c.type === "PJ" ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-600">{c.document}</td>
                  <td className="text-slate-600">{c.city}/{c.state}</td>
                  <td className="text-slate-600">{c.phone}</td>
                  <td className="text-right font-medium">{c.totalOrders}</td>
                  <td className="text-right font-medium text-emerald-700">{formatBRL(c.totalSpent)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setOpenView(c.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Ver detalhes">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Editar cliente")} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Editar">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Excluir cliente (com confirmação)")} className="p-1.5 rounded hover:bg-red-50 text-red-600" title="Excluir">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Cliente */}
      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Novo Cliente" description="Cadastre um novo cliente PF ou PJ" size="lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert("✅ Cliente seria salvo no banco (Etapa 2 - PostgreSQL)");
            setOpenNew(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Tipo</label>
              <select className="input">
                <option>Pessoa Jurídica (PJ)</option>
                <option>Pessoa Física (PF)</option>
              </select>
            </div>
            <div>
              <label className="label">CPF/CNPJ</label>
              <input className="input" placeholder="00.000.000/0000-00" />
            </div>
          </div>
          <div>
            <label className="label">Razão Social / Nome Completo</label>
            <input className="input" placeholder="Ex: Estamparia Cores Vivas Ltda" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">E-mail</label>
              <input type="email" className="input" placeholder="contato@empresa.com.br" />
            </div>
            <div>
              <label className="label">Telefone / WhatsApp</label>
              <input className="input" placeholder="(11) 98765-4321" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="label">Endereço</label>
              <input className="input" placeholder="Rua, número, complemento" />
            </div>
            <div>
              <label className="label">CEP</label>
              <input className="input" placeholder="00000-000" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Bairro</label>
              <input className="input" />
            </div>
            <div>
              <label className="label">Cidade</label>
              <input className="input" />
            </div>
            <div>
              <label className="label">UF</label>
              <input className="input" maxLength={2} />
            </div>
          </div>
          <div>
            <label className="label">Inscrição Estadual (opcional)</label>
            <input className="input" placeholder="ISENTO ou número" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenNew(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Salvar Cliente</button>
          </div>
        </form>
      </Modal>

      {/* Modal Visualizar */}
      <Modal open={!!viewing} onClose={() => setOpenView(null)} title={viewing?.name || ""} description={viewing?.document} size="lg">
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-slate-500 text-xs uppercase">E-mail</div>
                <div className="font-medium">{viewing.email}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs uppercase">Telefone</div>
                <div className="font-medium">{viewing.phone}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs uppercase">Cidade</div>
                <div className="font-medium">{viewing.city}/{viewing.state}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs uppercase">Cadastro</div>
                <div className="font-medium">{new Date(viewing.createdAt).toLocaleDateString("pt-BR")}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-4 bg-emerald-50 border-emerald-200">
                <div className="text-xs text-emerald-700 uppercase font-semibold">Total de Pedidos</div>
                <div className="text-2xl font-bold text-emerald-900 mt-1">{viewing.totalOrders}</div>
              </div>
              <div className="card p-4 bg-brand-50 border-brand-200">
                <div className="text-xs text-brand-700 uppercase font-semibold">Total Gasto</div>
                <div className="text-2xl font-bold text-brand-900 mt-1">{formatBRL(viewing.totalSpent)}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
