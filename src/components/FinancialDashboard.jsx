import React, { useState } from 'react';
import {
  DollarSign,
  Search,
  Printer,
  TrendingUp,
  Truck,
} from 'lucide-react';

const formatCurrency = (val) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val || 0);
};

const FinancialDashboard = ({
  orders = [],
  purchaseOrders = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const totalFaturadoPedidos = orders.reduce(
    (acc, o) => acc + (Number(o.total || o.totalPedido) || 0),
    0
  );
  const totalComprasMP = purchaseOrders.reduce((acc, oc) => {
    const val =
      parseFloat(String(oc.valorTotal || '0').replace(/\./g, '').replace(',', '.')) || 0;
    return acc + val;
  }, 0);
  const saldoOperacional = totalFaturadoPedidos - totalComprasMP;

  const filteredOrders = orders.filter((o) => {
    const q = searchTerm.toLowerCase();
    return (
      !q ||
      (o.cliente && o.cliente.toLowerCase().includes(q)) ||
      (o.numeroPedido && String(o.numeroPedido).toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Financeiro</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Faturamento de pedidos, carteira de clientes e controle de custos industriais
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 rounded-xl text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
        >
          <Printer size={14} className="text-slate-400" />
          <span>Imprimir Relatório</span>
        </button>
      </div>

      {/* 3 Cards de Resumo Financeiro */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Carteira de Pedidos (Vendas)</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {formatCurrency(totalFaturadoPedidos)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              {orders.length} pedido(s) registrado(s)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Compras de Matéria-Prima</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Truck size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {formatCurrency(totalComprasMP)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              {purchaseOrders.length} ordem(ns) de compra
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between h-[116px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Saldo Operacional</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <DollarSign size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 leading-none">
              {formatCurrency(saldoOperacional)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Faturamento menos custos de insumos
            </p>
          </div>
        </div>
      </div>

      {/* Tabela de Faturamento de Pedidos */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col min-h-[300px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Faturamento por Pedido de Cliente
            </h2>
            <p className="text-[11px] text-slate-400">
              Listagem financeira dos pedidos cadastrados no sistema
            </p>
          </div>

          <div className="relative sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar cliente ou Nº pedido..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>

        <div className="flex-1 overflow-x-auto mt-3">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Nº Pedido</th>
                <th className="py-3 px-4">Data Entrada</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4 text-center">Qtd. Itens</th>
                <th className="py-3 px-4 text-right">Valor Total (R$)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Nenhum pedido registrado no momento.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      #{ord.numeroPedido || ord.numPedido}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {ord.dataEntrada || ord.pedidoEm}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{ord.cliente}</td>
                    <td className="py-3 px-4 text-center">{(ord.itens || []).length}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {formatCurrency(ord.total || ord.totalPedido)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Ativo
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinancialDashboard;
