"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Eye, Edit, MessageCircle, Truck, Filter, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { orders, statusLabels, statusColors, shippingLabels, OrderStatus } from "@/data/orders";
import { customers } from "@/data/customers";
import { products } from "@/data/products";
import { users } from "@/data/users";
import { formatBRL, formatDate } from "@/lib/format";

export default function PedidosPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | OrderStatus>("all");
  const [openNew, setOpenNew] = useState(false);
  const [openView, setOpenView] = useState<number | null>(null);

  // Estado do modal novo pedido
  const [orderType, setOrderType] = useState<"venda_nova" | "retrabalho">("venda_nova");
  const [refOrder, setRefOrder] = useState<string>("");
  const [items, setItems] = useState<{ productId: number; qty: number; price: number }[]>([]);
  const [discount, setDiscount] = useState(0);
  const [addition, setAddition] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [shippingMethod, setShippingMethod] = useState("retirada");
  const [payments, setPayments] = useState<{ method: string; amount: number }[]>([{ method: "PIX", amount: 0 }]);

  const designers = users.filter((u) => u.role === "designer");

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.number.includes(search) ||
      o.customerName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const viewing = openView ? orders.find((o) => o.id === openView) : null;

  const subtotal = items.reduce((acc, i) => acc + i.qty * i.price, 0);
  const total = subtotal - discount + addition + shipping;

  function addItem() {
    setItems([...items, { productId: products[0].id, qty: 1, price: products[0].price }]);
  }

  function removeItem(idx: number) {
    setItems(items.filter((_, i) => i !== idx));
  }

  function updateItem(idx: number, field: string, value: any) {
    const newItems = [...items];
    if (field === "productId") {
      const product = products.find((p) => p.id === Number(value));
      newItems[idx] = { ...newItems[idx], productId: Number(value), price: product?.price || 0 };
    } else {
      (newItems[idx] as any)[field] = value;
    }
    setItems(newItems);
  }

  function addPayment() {
    setPayments([...payments, { method: "PIX", amount: 0 }]);
  }

  function removePayment(idx: number) {
    setPayments(payments.filter((_, i) => i !== idx));
  }

  function updatePayment(idx: number, field: string, value: any) {
    const newP = [...payments];
    (newP[idx] as any)[field] = value;
    setPayments(newP);
  }

  return (
    <>
      <PageHeader
        title="Pedidos"
        description={`${orders.length} pedidos no total`}
        actions={
          <>
            <button onClick={() => showComingSoon("Exportar pedidos para Excel/PDF")} className="btn-secondary">
              <Download className="w-4 h-4" />
              Exportar
            </button>
            <button onClick={() => setOpenNew(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Novo Pedido
            </button>
          </>
        }
      />

      {/* Cards status */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
        {(Object.keys(statusLabels) as OrderStatus[]).map((status) => {
          const count = orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setFilterStatus(filterStatus === status ? "all" : status)}
              className={`card p-3 text-left transition-all ${filterStatus === status ? "ring-2 ring-brand-500" : "hover:border-slate-300"}`}
            >
              <div className={`badge ${statusColors[status]} mb-1.5`}>{statusLabels[status]}</div>
              <div className="text-xl font-bold">{count}</div>
            </button>
          );
        })}
      </div>

      {/* Filtros */}
      <div className="card p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Buscar por nº pedido ou cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
        <button onClick={() => showComingSoon("Filtros avançados (período, vendedor, valor, etc.)")} className="btn-secondary">
          <Filter className="w-4 h-4" />
          Mais filtros
        </button>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Nº Pedido</th>
                <th>Tipo</th>
                <th>Cliente</th>
                <th>Designer</th>
                <th>Data</th>
                <th>Envio</th>
                <th>Status</th>
                <th className="text-right">Total</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono font-semibold text-brand-700">{o.number}</td>
                  <td>
                    {o.type === "retrabalho" ? (
                      <span className="badge bg-orange-100 text-orange-800">Retrabalho</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-700">Venda</span>
                    )}
                  </td>
                  <td className="font-medium">{o.customerName}</td>
                  <td className="text-slate-600">{o.designerName}</td>
                  <td className="text-slate-600">{formatDate(o.date)}</td>
                  <td className="text-xs text-slate-600">{shippingLabels[o.shippingMethod]}</td>
                  <td>
                    <span className={`badge ${statusColors[o.status]}`}>{statusLabels[o.status]}</span>
                  </td>
                  <td className="text-right font-semibold">{formatBRL(o.total)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setOpenView(o.id)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Ver detalhes">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Editar pedido")} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Editar">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Reenviar mensagem WhatsApp para o cliente")} className="p-1.5 rounded hover:bg-emerald-50 text-emerald-600" title="WhatsApp">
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

      {/* Modal Novo Pedido */}
      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Novo Pedido" description="Digite um pedido novo ou registre um retrabalho" size="xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert(`✅ Pedido seria salvo!\n\nTipo: ${orderType}\nItens: ${items.length}\nTotal: ${formatBRL(total)}\n\nNa Etapa 5, ao salvar, será enviada mensagem WhatsApp automática ao cliente.`);
            setOpenNew(false);
            setItems([]);
          }}
          className="space-y-5"
        >
          {/* Tipo de pedido */}
          <div>
            <label className="label">Tipo de Pedido</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOrderType("venda_nova")}
                className={`p-3 rounded-lg border-2 text-left transition-all ${orderType === "venda_nova" ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}
              >
                <div className="font-semibold">🆕 Venda Nova</div>
                <div className="text-xs text-slate-600 mt-0.5">Pedido novo do cliente</div>
              </button>
              <button
                type="button"
                onClick={() => setOrderType("retrabalho")}
                className={`p-3 rounded-lg border-2 text-left transition-all ${orderType === "retrabalho" ? "border-orange-600 bg-orange-50" : "border-slate-200"}`}
              >
                <div className="font-semibold">🔄 Retrabalho</div>
                <div className="text-xs text-slate-600 mt-0.5">Refazer pedido anterior</div>
              </button>
            </div>
          </div>

          {orderType === "retrabalho" && (
            <div>
              <label className="label">Pedido de referência</label>
              <select className="input" value={refOrder} onChange={(e) => setRefOrder(e.target.value)}>
                <option value="">Selecione o pedido a refazer...</option>
                {orders.filter((o) => o.status === "finalizado" || o.status === "enviado" || o.status === "retirado").map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.number} — {o.customerName} ({formatDate(o.date)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Cliente + Designer */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Cliente</label>
              <select className="input" required>
                <option value="">Selecione...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Designer / Vendedor</label>
              <select className="input" required>
                <option value="">Selecione...</option>
                {designers.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Itens */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Itens do Pedido</label>
              <button type="button" onClick={addItem} className="text-sm text-brand-600 font-medium hover:underline">
                + Adicionar item
              </button>
            </div>
            {items.length === 0 ? (
              <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-lg text-sm text-slate-500">
                Nenhum item adicionado. Clique em "+ Adicionar item" acima.
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end p-2 bg-slate-50 rounded-lg">
                    <div className="col-span-6">
                      <label className="text-xs text-slate-500">Produto</label>
                      <select className="input" value={item.productId} onChange={(e) => updateItem(idx, "productId", e.target.value)}>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs text-slate-500">Qtd</label>
                      <input type="number" min="1" className="input" value={item.qty} onChange={(e) => updateItem(idx, "qty", Number(e.target.value))} />
                    </div>
                    <div className="col-span-3">
                      <label className="text-xs text-slate-500">Preço Unit.</label>
                      <input type="number" step="0.01" className="input" value={item.price} onChange={(e) => updateItem(idx, "price", Number(e.target.value))} />
                    </div>
                    <div className="col-span-1">
                      <button type="button" onClick={() => removeItem(idx)} className="btn-ghost text-red-600 w-full">×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Frete + Descontos */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Desconto (R$)</label>
              <input type="number" step="0.01" className="input" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Acréscimo (R$)</label>
              <input type="number" step="0.01" className="input" value={addition} onChange={(e) => setAddition(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Frete (R$)</label>
              <input type="number" step="0.01" className="input" value={shipping} onChange={(e) => setShipping(Number(e.target.value))} />
            </div>
          </div>

          {/* Transportadora */}
          <div>
            <label className="label">Forma de Envio</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { v: "retirada", l: "🏬 Retirada" },
                { v: "sedex", l: "📦 Sedex" },
                { v: "pac", l: "📦 PAC" },
                { v: "loggi", l: "🚚 Loggi" },
              ].map((s) => (
                <button
                  type="button"
                  key={s.v}
                  onClick={() => setShippingMethod(s.v)}
                  className={`p-2 rounded-lg border-2 text-sm font-medium transition-all ${shippingMethod === s.v ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}
                >
                  {s.l}
                </button>
              ))}
            </div>
          </div>

          {/* Pagamentos múltiplos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Formas de Pagamento</label>
              <button type="button" onClick={addPayment} className="text-sm text-brand-600 font-medium hover:underline">
                + Adicionar forma
              </button>
            </div>
            <div className="space-y-2">
              {payments.map((p, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 p-2 bg-slate-50 rounded-lg">
                  <div className="col-span-7">
                    <select className="input" value={p.method} onChange={(e) => updatePayment(idx, "method", e.target.value)}>
                      <option>PIX</option>
                      <option>Cartão Crédito</option>
                      <option>Cartão Débito</option>
                      <option>Boleto</option>
                      <option>Dinheiro</option>
                      <option>Transferência</option>
                    </select>
                  </div>
                  <div className="col-span-4">
                    <input type="number" step="0.01" className="input" placeholder="Valor" value={p.amount} onChange={(e) => updatePayment(idx, "amount", Number(e.target.value))} />
                  </div>
                  <div className="col-span-1">
                    <button type="button" onClick={() => removePayment(idx)} className="btn-ghost text-red-600 w-full">×</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="label">Observações</label>
            <textarea className="input min-h-[80px]" placeholder="Ex: Cliente solicitou cores em CMYK..."></textarea>
          </div>

          {/* Resumo */}
          <div className="bg-slate-50 rounded-lg p-4 space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">Subtotal:</span><span className="font-medium">{formatBRL(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Desconto:</span><span className="font-medium text-red-600">- {formatBRL(discount)}</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Acréscimo:</span><span className="font-medium">+ {formatBRL(addition)}</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Frete:</span><span className="font-medium">+ {formatBRL(shipping)}</span></div>
            <div className="border-t border-slate-300 pt-1.5 mt-1.5 flex justify-between text-base font-bold">
              <span>TOTAL:</span><span className="text-brand-700">{formatBRL(total)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenNew(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Salvar Pedido</button>
          </div>
        </form>
      </Modal>

      {/* Modal Visualizar Pedido */}
      <Modal open={!!viewing} onClose={() => setOpenView(null)} title={`Pedido ${viewing?.number || ""}`} description={viewing?.customerName} size="xl">
        {viewing && (
          <div className="space-y-5">
            {/* Status atual */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <div>
                <div className="text-xs text-slate-500 uppercase">Status atual</div>
                <span className={`badge ${statusColors[viewing.status]} mt-1`}>{statusLabels[viewing.status]}</span>
              </div>
              <div>
                <button onClick={() => showComingSoon("Alterar status do pedido (dispara WhatsApp automático)")} className="btn-primary">
                  Alterar status
                </button>
              </div>
            </div>

            {/* Dados gerais */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div><div className="text-xs text-slate-500 uppercase">Tipo</div><div className="font-medium">{viewing.type === "retrabalho" ? "Retrabalho" : "Venda Nova"}</div></div>
              <div><div className="text-xs text-slate-500 uppercase">Designer</div><div className="font-medium">{viewing.designerName}</div></div>
              <div><div className="text-xs text-slate-500 uppercase">Data</div><div className="font-medium">{formatDate(viewing.date)}</div></div>
              <div><div className="text-xs text-slate-500 uppercase">Envio</div><div className="font-medium">{shippingLabels[viewing.shippingMethod]}</div></div>
            </div>

            {viewing.trackingCode && (
              <div className="p-3 rounded-lg border border-blue-200 bg-blue-50 flex items-center gap-3">
                <Truck className="w-5 h-5 text-blue-700" />
                <div className="flex-1">
                  <div className="text-xs text-blue-700 uppercase">Rastreio</div>
                  <div className="font-mono font-semibold text-blue-900">{viewing.trackingCode}</div>
                </div>
                <Link href="/transportadoras" className="btn-secondary text-xs">Ver na transportadora</Link>
              </div>
            )}

            {/* Itens */}
            <div>
              <h4 className="font-semibold text-sm text-slate-900 mb-2">Itens</h4>
              <table className="table-modern text-sm">
                <thead>
                  <tr><th>Produto</th><th className="text-right">Qtd</th><th className="text-right">Unit.</th><th className="text-right">Total</th></tr>
                </thead>
                <tbody>
                  {viewing.items.map((it, i) => (
                    <tr key={i}>
                      <td>{it.productName}</td>
                      <td className="text-right">{it.quantity}</td>
                      <td className="text-right">{formatBRL(it.unitPrice)}</td>
                      <td className="text-right font-semibold">{formatBRL(it.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagamentos */}
            <div>
              <h4 className="font-semibold text-sm text-slate-900 mb-2">Pagamentos</h4>
              {viewing.payments.length === 0 ? (
                <div className="text-sm text-slate-500 italic">Sem pagamentos registrados.</div>
              ) : (
                <div className="space-y-2">
                  {viewing.payments.map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span>{p.method}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{formatBRL(p.amount)}</span>
                        {p.paid ? (
                          <span className="badge bg-emerald-100 text-emerald-800">Pago</span>
                        ) : (
                          <span className="badge bg-amber-100 text-amber-800">Pendente</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Total */}
            <div className="bg-brand-50 rounded-lg p-4 flex justify-between items-center">
              <span className="font-semibold text-slate-700">Total do Pedido</span>
              <span className="text-2xl font-bold text-brand-700">{formatBRL(viewing.total)}</span>
            </div>

            {viewing.observations && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm">
                <div className="font-semibold text-amber-900">Observações</div>
                <div className="text-amber-800 mt-1">{viewing.observations}</div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
