"use client";

import { useState } from "react";
import { Plus, Search, Edit, Trash2, Package, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { products } from "@/data/products";
import { formatBRL } from "@/lib/format";

export default function ProdutosPage() {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<string>("all");
  const [openNew, setOpenNew] = useState(false);

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "all" || p.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <>
      <PageHeader
        title="Produtos"
        description={`${products.length} produtos cadastrados`}
        actions={
          <>
            <button onClick={() => showComingSoon("Importar produtos via CSV/Excel")} className="btn-secondary">
              <Download className="w-4 h-4" />
              Importar
            </button>
            <button onClick={() => setOpenNew(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Novo Produto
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
            placeholder="Buscar por código ou nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="input sm:w-56">
          <option value="all">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Código</th>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Un.</th>
                <th className="text-right">Custo</th>
                <th className="text-right">Preço</th>
                <th className="text-right">Margem</th>
                <th className="text-right">Estoque</th>
                <th>Status</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const margin = p.price > 0 ? ((p.price - p.cost) / p.price) * 100 : 0;
                return (
                  <tr key={p.id}>
                    <td className="font-mono text-xs text-slate-600">{p.code}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Package className="w-4 h-4 text-slate-600" />
                        </div>
                        <div className="font-medium text-slate-900">{p.name}</div>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-slate-100 text-slate-700">{p.category}</span>
                    </td>
                    <td className="uppercase text-xs font-semibold text-slate-500">{p.unit}</td>
                    <td className="text-right text-slate-600">{formatBRL(p.cost)}</td>
                    <td className="text-right font-semibold text-slate-900">{formatBRL(p.price)}</td>
                    <td className="text-right">
                      <span className={`font-medium ${margin >= 50 ? "text-emerald-600" : margin >= 30 ? "text-amber-600" : "text-red-600"}`}>
                        {margin.toFixed(1)}%
                      </span>
                    </td>
                    <td className="text-right font-medium">{p.stock === 999 ? "—" : p.stock}</td>
                    <td>
                      {p.active ? (
                        <span className="badge bg-emerald-100 text-emerald-800">Ativo</span>
                      ) : (
                        <span className="badge bg-slate-200 text-slate-700">Inativo</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => showComingSoon("Editar produto")} className="p-1.5 rounded hover:bg-slate-100 text-slate-600">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => showComingSoon("Excluir produto")} className="p-1.5 rounded hover:bg-red-50 text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Novo Produto" size="lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert("✅ Produto seria salvo no banco (Etapa 2)");
            setOpenNew(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Código</label>
              <input className="input" placeholder="DTFT-30" />
            </div>
            <div className="col-span-2">
              <label className="label">Nome do Produto</label>
              <input className="input" placeholder="Ex: Impressão DTF Têxtil 30cm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Categoria</label>
              <select className="input">
                <option>DTF Têxtil</option>
                <option>DTF UV</option>
                <option>Filme</option>
                <option>Tinta</option>
                <option>Insumos</option>
                <option>Acessório</option>
              </select>
            </div>
            <div>
              <label className="label">Unidade</label>
              <select className="input">
                <option value="m">Metro (m)</option>
                <option value="un">Unidade (un)</option>
                <option value="kg">Quilograma (kg)</option>
                <option value="L">Litro (L)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Custo (R$)</label>
              <input type="number" step="0.01" className="input" />
            </div>
            <div>
              <label className="label">Preço de Venda (R$)</label>
              <input type="number" step="0.01" className="input" />
            </div>
            <div>
              <label className="label">Estoque inicial</label>
              <input type="number" className="input" />
            </div>
          </div>
          <div>
            <label className="label">Dados Fiscais (NCM, CFOP, CEST)</label>
            <div className="grid grid-cols-3 gap-3">
              <input className="input" placeholder="NCM (ex: 4911.10.90)" />
              <input className="input" placeholder="CFOP (ex: 5102)" />
              <input className="input" placeholder="CEST (opcional)" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenNew(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Salvar Produto</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
