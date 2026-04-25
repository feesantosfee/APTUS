"use client";

import { useState } from "react";
import { Plus, Edit, Trash2, Shield, Mail } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { showComingSoon } from "@/components/ui/ComingSoon";
import { users, roleLabels, roleColors, Role } from "@/data/users";
import { formatDateTime } from "@/lib/format";

export default function UsuariosPage() {
  const [openNew, setOpenNew] = useState(false);

  return (
    <>
      <PageHeader
        title="Usuários e Permissões"
        description={`${users.length} usuários ativos no sistema`}
        actions={
          <button onClick={() => setOpenNew(true)} className="btn-primary">
            <Plus className="w-4 h-4" />
            Novo Usuário
          </button>
        }
      />

      {/* Cards perfis */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {(Object.keys(roleLabels) as Role[]).map((role) => {
          const count = users.filter((u) => u.role === role).length;
          return (
            <div key={role} className="card p-4">
              <div className={`badge ${roleColors[role]} mb-2`}>{roleLabels[role]}</div>
              <div className="text-2xl font-bold">{count}</div>
              <div className="text-xs text-slate-500">usuário{count !== 1 ? "s" : ""}</div>
            </div>
          );
        })}
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Usuário</th>
                <th>Perfil</th>
                <th>Último acesso</th>
                <th>Status</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-semibold">
                        {u.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{u.name}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${roleColors[u.role]}`}>{roleLabels[u.role]}</span>
                  </td>
                  <td className="text-slate-600 text-xs">{formatDateTime(u.lastLogin)}</td>
                  <td>
                    {u.active ? (
                      <span className="badge bg-emerald-100 text-emerald-800">Ativo</span>
                    ) : (
                      <span className="badge bg-slate-200 text-slate-700">Inativo</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => showComingSoon("Gerenciar permissões granulares (CRUD por módulo)")} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Permissões">
                        <Shield className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Editar usuário")} className="p-1.5 rounded hover:bg-slate-100 text-slate-600">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => showComingSoon("Desativar usuário")} className="p-1.5 rounded hover:bg-red-50 text-red-600">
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

      {/* Modal Novo */}
      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Novo Usuário" size="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert("✅ Usuário seria criado e receberia e-mail de boas-vindas (Etapa 2)");
            setOpenNew(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="label">Nome completo</label>
            <input className="input" placeholder="Ex: Maria Silva" />
          </div>
          <div>
            <label className="label">E-mail</label>
            <input type="email" className="input" placeholder="maria@aptus.com.br" />
          </div>
          <div>
            <label className="label">Perfil de acesso</label>
            <select className="input">
              <option value="admin">Administrador — acesso total</option>
              <option value="designer">Designer — pedidos e produção</option>
              <option value="atendimento">Atendimento — clientes e pedidos</option>
              <option value="administrativo">Administrativo — financeiro e relatórios</option>
              <option value="expedicao">Expedição — envios e rastreio</option>
            </select>
          </div>
          <div>
            <label className="label">Senha temporária</label>
            <input type="password" className="input" placeholder="Mínimo 8 caracteres" />
            <p className="text-xs text-slate-500 mt-1">O usuário será solicitado a trocar a senha no primeiro acesso.</p>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenNew(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Criar Usuário</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
