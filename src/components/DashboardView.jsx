import React from 'react';
import {
  ShoppingCart,
  CheckCircle2,
  Activity,
  AlertCircle,
  FolderOpen,
  Plus,
  FileText,
  Package,
  Printer,
  Clock,
} from 'lucide-react';

const DashboardView = ({
  currentUser = null,
  pvrs = [],
  items = [],
  orders = [],
  stockMovements = [],
  onNavigate,
  onOpenPVR,
}) => {
  const firstName = (currentUser?.name || 'Gustavo').split(' ')[0];

  const lowStockCount = items.filter((it) => {
    const est = parseFloat(String(it.estoque || 0).replace(',', '.')) || 0;
    const res = parseFloat(String(it.reserva || 0).replace(',', '.')) || 0;
    const min = parseFloat(String(it.estoqueMin || 0).replace(',', '.')) || 0;
    return est < res || (min > 0 && est < min);
  }).length;

  // Montar atividades recentes reais a partir de pedidos, PVRs e movimentos de estoque
  const recentActivities = [
    ...orders.slice(0, 3).map((o) => ({
      id: `ord_${o.id}`,
      type: 'order',
      title: 'Novo pedido registrado',
      subtitle: `${o.cliente} (Pedido Nº ${o.numeroPedido})`,
      date: o.dataEntrada || 'Recente',
    })),
    ...pvrs.slice(0, 3).map((p) => ({
      id: `pvr_${p.numero}`,
      type: 'pvr',
      title: 'Ficha PVR registrada',
      subtitle: `PVR Nº ${p.numero} - ${p.cliente}`,
      date: p.dataEntrada || 'Recente',
    })),
    ...stockMovements.slice(0, 3).map((m) => ({
      id: `mov_${m.id}`,
      type: 'stock',
      title: 'Movimento de estoque documentado',
      subtitle: `Item ${m.itemCodigo} (${m.qtdMov} un)`,
      date: m.dataHora || 'Recente',
    })),
  ].slice(0, 5);

  const getInitials = (name) => {
    if (!name) return 'VG';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto px-6 py-5 space-y-5 max-w-[1600px] w-full mx-auto">
      {/* Cabeçalho */}
      <div className="shrink-0">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-xs text-slate-400 mt-0.5">Bem-vindo(a), {firstName}</p>
      </div>

      {/* 4 Cards de Métricas Superiores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total de Pedidos</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingCart size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {orders.length}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">Cadastrados na ViGuCorp</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Fichas PVR Registradas</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {pvrs.length}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">Ordens e fichas de produção</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Itens em Estoque</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Activity size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {items.length}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">Matérias-primas e peças</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pendências de Estoque</span>
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
              <AlertCircle size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {lowStockCount}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">Itens com saldo abaixo da reserva</p>
          </div>
        </div>
      </div>

      {/* Área Central: Fichas PVR em Acompanhamento (Esquerda) + Atividades Recentes (Direita) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-[340px]">
        {/* Coluna Esquerda (2/3) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-900">Fichas PVR em Acompanhamento</h2>
              <p className="text-[11px] text-slate-400">
                Exibindo pedidos e fichas técnicas cadastrados na fábrica
              </p>
            </div>

            {pvrs.length === 0 ? (
              <div className="py-14 text-center border border-dashed border-slate-200/80 rounded-2xl bg-slate-50/40">
                <FileText size={28} className="mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">
                  Nenhuma Ficha PVR cadastrada no momento
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Insira um novo pedido ou cadastre uma Ficha PVR para acompanhar aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pvrs.slice(0, 6).map((pvr) => (
                  <div
                    key={pvr.numero}
                    onClick={() => onOpenPVR && onOpenPVR(pvr.numero)}
                    className="p-3.5 rounded-xl border border-slate-200/70 hover:border-slate-300 hover:bg-slate-50/60 transition flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {getInitials(pvr.cliente)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-900 truncate">
                          {pvr.cliente || 'Cliente'}
                        </h3>
                        <p className="text-[11px] text-slate-400 truncate">
                          {pvr.produtoCodigo
                            ? `${pvr.produtoCodigo} - ${pvr.produtoDescricao || ''}`
                            : 'Sem peça vinculada'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-slate-400 font-mono">
                        PVR #{pvr.numero}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200/80">
                        {pvr.statusAtual || 'Novo'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('pvr')}
            className="mt-4 w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <FolderOpen size={14} className="text-slate-400" />
            <span>Ver Todas as Fichas PVR ({pvrs.length})</span>
          </button>
        </div>

        {/* Coluna Direita: Atividades Recentes (1/3) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">Atividades Recentes</h2>
            <p className="text-[11px] text-slate-400">Movimentações reais do sistema</p>
          </div>

          {recentActivities.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
              <Clock size={26} className="text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-500">Sem movimentações recentes</p>
              <p className="text-[11px] text-slate-400 mt-0.5 max-w-[200px]">
                Os novos pedidos, fichas PVR e lançamentos de estoque aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      act.type === 'order'
                        ? 'bg-blue-50 text-blue-600'
                        : act.type === 'pvr'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {act.type === 'order' ? (
                      <ShoppingCart size={13} />
                    ) : act.type === 'pvr' ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <Package size={13} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 leading-tight">{act.title}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{act.subtitle}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                      <Clock size={10} />
                      <span>{act.date}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rodapé: Ações Rápidas */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs shrink-0">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Ações Rápidas</h2>
          <p className="text-[11px] text-slate-400">
            Atalhos práticos para o seu dia a dia industrial
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3.5">
          <button
            onClick={() => onNavigate('pedidos')}
            className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Plus size={15} className="text-emerald-400" />
            <span>Novo Pedido</span>
          </button>

          <button
            onClick={() => onNavigate('pvr')}
            className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileText size={14} className="text-slate-500" />
            <span>Fichas PVR</span>
          </button>

          <button
            onClick={() => onNavigate('estoque')}
            className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Package size={14} className="text-slate-500" />
            <span>Controle de Estoque</span>
          </button>

          <button
            onClick={() => window.print()}
            className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer size={14} className="text-slate-500" />
            <span>Imprimir Relatório</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
