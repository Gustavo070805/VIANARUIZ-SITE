import React, { useState, useMemo } from 'react';
import {
  Save,
  Building2,
  PackagePlus,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Plus,
  CheckCircle2,
} from 'lucide-react';

const COND_PAG_OPTIONS = [
  '',
  'À VISTA',
  '14 DDL',
  '21 DDL',
  '28 DDL',
  '30 DDL',
  '30/60 DDL',
  '30/60/90 DDL',
  '45 DDL',
  '60 DDL',
];

const InsercaoPedidoView = ({
  companies = [],
  items = [],
  orders = [],
  pvrs = [],
  onSaveOrder,
  onAddCompany,
  onAddItem,
  onOpenPVR,
}) => {
  // Dados do Pedido (Estrutura exata da foto)
  const [cliente, setCliente] = useState('');
  const [numPedido, setNumPedido] = useState('');
  const [pedidoEm, setPedidoEm] = useState(() => new Date().toLocaleDateString('pt-BR'));
  const [condPag, setCondPag] = useState('');

  // Linha de edição / inserção de item na grade
  const [draftItemCod, setDraftItemCod] = useState('');
  const [draftDescricao, setDraftDescricao] = useState('');
  const [draftQuant, setDraftQuant] = useState('');
  const [draftUn, setDraftUn] = useState('PC');
  const [draftPrecoUn, setDraftPrecoUn] = useState('');
  const [draftEntregaEm, setDraftEntregaEm] = useState('');

  // Itens inseridos no pedido
  const [orderItems, setOrderItems] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(null);

  // Modais de Cadastro Auxiliar (Empresas e Item-Peça)
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    nome: '',
    razaoSocial: '',
    cnpj: '',
    condPag: '28 DDL',
  });

  const [showItemModal, setShowItemModal] = useState(false);
  const [itemForm, setItemForm] = useState({
    codigo: '',
    descricao: '',
    unidade: 'PC',
    desenho: '',
    precoReferencia: '',
  });

  const [toastMsg, setToastMsg] = useState('');

  const draftTotal = useMemo(() => {
    const q = parseFloat(String(draftQuant).replace(',', '.')) || 0;
    const p = parseFloat(String(draftPrecoUn).replace(',', '.')) || 0;
    return q * p;
  }, [draftQuant, draftPrecoUn]);

  const totalPedido = useMemo(() => {
    return orderItems.reduce((acc, it) => acc + (Number(it.total) || 0), 0);
  }, [orderItems]);

  // Cliente - Pedidos Anteriores
  const clientPreviousOrders = useMemo(() => {
    if (!cliente) return orders;
    return orders.filter((o) => (o.cliente || '').toLowerCase() === cliente.toLowerCase());
  }, [orders, cliente]);

  // Item - R$/Un Histórico
  const itemPriceHistory = useMemo(() => {
    const activeCode =
      selectedIdx !== null && orderItems[selectedIdx]
        ? orderItems[selectedIdx].codigo
        : draftItemCod;
    if (!activeCode) return [];

    const fromOrders = [];
    orders.forEach((o) => {
      (o.itens || []).forEach((it) => {
        if ((it.codigo || '').toUpperCase() === activeCode.toUpperCase()) {
          fromOrders.push({
            id: `${o.id}_${it.id}`,
            data: o.pedidoEm || o.dataEntrada || '-',
            pedido: o.numPedido || o.numeroPedido || '-',
            item: it.codigo,
            qt: it.quant ?? it.qtd ?? 0,
            precoUn: Number(it.precoUn || 0).toFixed(2).replace('.', ','),
          });
        }
      });
    });

    if (fromOrders.length > 0) return fromOrders;

    return pvrs
      .filter((p) => (p.produtoCodigo || '').toUpperCase() === activeCode.toUpperCase())
      .map((p) => ({
        id: p.numero,
        data: p.dataEntrada || '-',
        pedido: p.pedidoCliente || '-',
        item: p.produtoCodigo,
        qt: p.qtdPedida || 0,
        precoUn: p.precoUn || '0,00',
      }));
  }, [orders, pvrs, selectedIdx, orderItems, draftItemCod]);

  const handleSelectItemCode = (code) => {
    setDraftItemCod(code);
    const found = items.find((i) => i.codigo === code);
    if (found) {
      setDraftDescricao(found.descricao || '');
      setDraftUn(found.unidade || 'PC');
      if (found.precoReferencia) {
        setDraftPrecoUn(String(found.precoReferencia));
      }
    }
  };

  const handleInsertItemRow = () => {
    if (!draftItemCod.trim()) {
      alert('Selecione ou informe o código do item (Item Cod.).');
      return;
    }
    const q = parseFloat(String(draftQuant).replace(',', '.')) || 0;
    const p = parseFloat(String(draftPrecoUn).replace(',', '.')) || 0;
    if (q <= 0) {
      alert('Informe uma quantidade válida.');
      return;
    }

    const found = items.find((i) => i.codigo === draftItemCod.trim().toUpperCase());

    const newRow = {
      id: Date.now(),
      codigo: draftItemCod.trim().toUpperCase(),
      descricao: draftDescricao.trim().toUpperCase() || found?.descricao || '',
      desenho: found?.desenho || '',
      quant: q,
      un: draftUn || 'PC',
      precoUn: p,
      total: q * p,
      entregaEm: draftEntregaEm || '-',
    };

    const next = [...orderItems, newRow];
    setOrderItems(next);
    setSelectedIdx(next.length - 1);

    setDraftItemCod('');
    setDraftDescricao('');
    setDraftQuant('');
    setDraftPrecoUn('');
    setDraftEntregaEm('');
  };

  const handleMoveRow = (dir) => {
    if (selectedIdx === null) return;
    const target = dir === 'up' ? selectedIdx - 1 : selectedIdx + 1;
    if (target < 0 || target >= orderItems.length) return;
    const copy = [...orderItems];
    const tmp = copy[selectedIdx];
    copy[selectedIdx] = copy[target];
    copy[target] = tmp;
    setOrderItems(copy);
    setSelectedIdx(target);
  };

  const handleDeleteRow = () => {
    if (selectedIdx === null) return;
    setOrderItems((prev) => prev.filter((_, i) => i !== selectedIdx));
    setSelectedIdx(null);
  };

  const handleClearWithoutSaving = () => {
    setCliente('');
    setNumPedido('');
    setPedidoEm(new Date().toLocaleDateString('pt-BR'));
    setCondPag('');
    setDraftItemCod('');
    setDraftDescricao('');
    setDraftQuant('');
    setDraftPrecoUn('');
    setDraftEntregaEm('');
    setOrderItems([]);
    setSelectedIdx(null);
  };

  const handleInsertOrder = () => {
    if (!cliente.trim()) {
      alert('Selecione ou cadastre um Cliente.');
      return;
    }
    if (!numPedido.trim()) {
      alert('Informe o Nº do Pedido.');
      return;
    }
    if (orderItems.length === 0) {
      alert('Insira pelo menos 1 item na grade antes de gravar o pedido.');
      return;
    }

    const basePvr =
      pvrs.reduce((max, p) => Math.max(max, parseInt(p.numero, 10) || 0), 0) + 1;
    const compObj = companies.find(
      (c) => (c.nome || '').toUpperCase() === cliente.trim().toUpperCase()
    );

    const generatedPvrs = orderItems.map((it, idx) => ({
      numero: String(basePvr + idx),
      cliente: cliente.trim().toUpperCase(),
      clienteId: compObj?.id || idx + 1,
      pedidoCliente: numPedido.trim(),
      pedidoEm: pedidoEm || new Date().toLocaleDateString('pt-BR'),
      solicitadaPara: it.entregaEm || '-',
      dataEntrada: pedidoEm || new Date().toLocaleDateString('pt-BR'),
      dataEntrega: it.entregaEm || '-',
      entregaPlanejada: it.entregaEm || '-',
      produtoCodigo: it.codigo,
      produtoDescricao: it.descricao,
      produtoId: items.find((x) => x.codigo === it.codigo)?.id || '',
      desenho: it.desenho || '',
      qtdPedida: it.quant,
      unidade: it.un || 'PC',
      precoUn: it.precoUn.toFixed(2).replace('.', ','),
      statusAtual: 'PV1 - EM ANÁLISE',
      statusAtualizadoEm: new Date().toLocaleDateString('pt-BR'),
      estoqueMpReal: '0,00',
      estoqueMpAlocado: '0,00',
      estoqueMpTransito: '0,00',
      estoqueMpLivre: '0,00',
      estoquePcNc: '0',
      estoquePcReal: '0',
      estoquePcAlocado: String(-it.quant),
      estoquePcTransito: '0',
      estoquePcLivre: String(-it.quant),
      entreguesPc: '0',
      aEntregarPc: String(it.quant),
      opNumero: '',
      mpCodigo: '',
      mpId: '',
      mpDescricao: '',
      mpUn: 'KG',
      comprimMm: '',
      passoMm: '',
      pcPorM: '',
      mpPorPc: '',
      pesoLiqKg: '',
      numOperacoes: '0',
      operacoes: [],
      opsMesmoItem: [],
      historicoStatus: [
        {
          id: Date.now() + idx,
          dataHora: new Date().toLocaleDateString('pt-BR'),
          usuario: 'Gustavo',
          status: 'PV1 - EM ANÁLISE',
          obs: '',
        },
      ],
    }));

    const newOrder = {
      id: Date.now(),
      cliente: cliente.trim().toUpperCase(),
      numPedido: numPedido.trim(),
      numeroPedido: numPedido.trim(),
      pedidoEm,
      dataEntrada: pedidoEm,
      condPag,
      itens: orderItems,
      totalPedido,
      total: totalPedido,
    };

    onSaveOrder && onSaveOrder(newOrder, generatedPvrs);
    setToastMsg(`Pedido Nº ${numPedido} inserido com sucesso!`);
    setTimeout(() => setToastMsg(''), 4000);
    handleClearWithoutSaving();
  };

  const handleSaveCompany = (e) => {
    e.preventDefault();
    if (!companyForm.nome.trim()) return;
    const nextId = companies.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0) + 1;
    const created = {
      id: nextId,
      nome: companyForm.nome.trim().toUpperCase(),
      razaoSocial: (companyForm.razaoSocial || companyForm.nome).trim().toUpperCase(),
      cnpj: companyForm.cnpj.trim(),
      condPag: companyForm.condPag || '28 DDL',
      tipo: 'CLIENTE',
    };
    onAddCompany && onAddCompany(created);
    setCliente(created.nome);
    setCondPag(created.condPag);
    setShowCompanyModal(false);
    setCompanyForm({ nome: '', razaoSocial: '', cnpj: '', condPag: '28 DDL' });
  };

  const handleSaveNewItem = (e) => {
    e.preventDefault();
    if (!itemForm.codigo.trim() || !itemForm.descricao.trim()) return;
    const nextId = items.reduce((m, i) => Math.max(m, Number(i.id) || 0), 0) + 1;
    const created = {
      id: nextId,
      codigo: itemForm.codigo.trim().toUpperCase(),
      descricao: itemForm.descricao.trim().toUpperCase(),
      tipo: 'PEÇA',
      unidade: itemForm.unidade || 'PC',
      desenho: itemForm.desenho || '',
      precoReferencia: itemForm.precoReferencia || '',
      estoque: '0,00',
      alocado: '0,00',
      transito: '0,00',
      livre: '0,00',
    };
    onAddItem && onAddItem(created);
    setDraftItemCod(created.codigo);
    setDraftDescricao(created.descricao);
    setDraftUn(created.unidade);
    if (created.precoReferencia) setDraftPrecoUn(created.precoReferencia);
    setShowItemModal(false);
    setItemForm({
      codigo: '',
      descricao: '',
      unidade: 'PC',
      desenho: '',
      precoReferencia: '',
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto px-6 py-4 space-y-4 max-w-[1600px] w-full mx-auto">
      {/* Título Superior no Estilo da Foto 3 com Design Moderno */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 shrink-0">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            Inserção de Pedido do Cliente
          </h1>
          <p className="text-[11px] text-slate-400">
            Vendas • Cadastro de pedidos e geração de fichas PVR
          </p>
        </div>
        <div className="px-4 py-1.5 rounded-xl bg-white text-slate-900 border border-slate-200/90 text-xs font-bold tracking-wide shadow-2xs">
          Inserção de Pedido do Cliente
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ESTRUTURA EXATA DA FOTO 3: 3 Colunas (Esquerda: Dados + Grade | Meio: 4 Botões | Direita: 2 Tabelas de Histórico) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* COLUNA 1 (ESQUERDA - 7 colunas): Dados do Pedido + Operações ao selecionar um Item + Grade */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
          {/* Bloco: Dados do Pedido */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden shrink-0">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2.5 text-xs font-bold tracking-wide">
              Dados do Pedido
            </div>
            <div className="p-4 space-y-3">
              {/* Linha 1: Cliente */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 sm:w-24 shrink-0">
                  Cliente:
                </label>
                <select
                  value={cliente}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCliente(val);
                    const found = companies.find((c) => c.nome === val);
                    if (found?.condPag) setCondPag(found.condPag);
                  }}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                >
                  <option value="">Selecione um cliente...</option>
                  {companies.map((c) => (
                    <option key={c.id || c.nome} value={c.nome}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              {/* Linha 2: Nº Pedido | Pedido em | Cond. Pag. */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600 sm:w-24 shrink-0">
                    Nº Pedido:
                  </label>
                  <input
                    type="text"
                    value={numPedido}
                    onChange={(e) => setNumPedido(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600 shrink-0">
                    Pedido em:
                  </label>
                  <input
                    type="text"
                    value={pedidoEm}
                    onChange={(e) => setPedidoEm(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600 shrink-0">
                    Cond. Pag.:
                  </label>
                  <select
                    value={condPag}
                    onChange={(e) => setCondPag(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none"
                  >
                    {COND_PAG_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Bloco: Operações ao selecionar um Item >> + Grade de Itens + TOTAL PEDIDO (R$) >>> */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex-1 flex flex-col justify-between min-h-[340px]">
            <div className="space-y-3">
              {/* Barra: Operações ao selecionar um Item >> [▲] [▼] [X] [Inserir] */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-xs font-bold text-slate-700">
                  Operações ao selecionar um Item &gt; &gt;
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveRow('up')}
                    disabled={selectedIdx === null || selectedIdx === 0}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 disabled:opacity-40 cursor-pointer shadow-2xs"
                    title="Subir item"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveRow('down')}
                    disabled={selectedIdx === null || selectedIdx >= orderItems.length - 1}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 disabled:opacity-40 cursor-pointer shadow-2xs"
                    title="Descer item"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteRow}
                    disabled={selectedIdx === null}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-rose-600 disabled:opacity-40 cursor-pointer shadow-2xs"
                    title="Excluir item selecionado"
                  >
                    <X size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={handleInsertItemRow}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition cursor-pointer shadow-2xs"
                  >
                    Inserir
                  </button>
                </div>
              </div>

              {/* Tabela com Linha de Inserção no Topo (Idêntica à Foto 3) */}
              <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2 px-2 w-10 text-center">Nº</th>
                      <th className="py-2 px-2 w-32">Item Cod.</th>
                      <th className="py-2 px-2">Descrição Item</th>
                      <th className="py-2 px-2 w-20 text-right">Quant.</th>
                      <th className="py-2 px-2 w-14 text-center">/ Un</th>
                      <th className="py-2 px-2 w-24 text-right">R$/Un</th>
                      <th className="py-2 px-2 w-24 text-right">R$ Total</th>
                      <th className="py-2 px-2 w-28 text-center">Entrega em</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {/* Linha 0: Inputs para inserir novo item (igual à foto) */}
                    <tr className="bg-slate-50/60">
                      <td className="p-1.5 text-center text-slate-400 font-mono">
                        {orderItems.length + 1}
                      </td>
                      <td className="p-1.5">
                        <input
                          list="vigucorp-items-datalist"
                          type="text"
                          placeholder="Código..."
                          value={draftItemCod}
                          onChange={(e) => handleSelectItemCode(e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                        <datalist id="vigucorp-items-datalist">
                          {items.map((it) => (
                            <option key={it.id || it.codigo} value={it.codigo}>
                              {it.descricao}
                            </option>
                          ))}
                        </datalist>
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          placeholder="Descrição da peça..."
                          value={draftDescricao}
                          onChange={(e) => setDraftDescricao(e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-slate-900"
                        />
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          placeholder="0"
                          value={draftQuant}
                          onChange={(e) => setDraftQuant(e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs text-right font-bold text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          value={draftUn}
                          onChange={(e) => setDraftUn(e.target.value)}
                          className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-center text-slate-700 focus:outline-none"
                        />
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          placeholder="0,00"
                          value={draftPrecoUn}
                          onChange={(e) => setDraftPrecoUn(e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs text-right font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          readOnly
                          value={draftTotal > 0 ? draftTotal.toFixed(2).replace('.', ',') : ''}
                          className="w-full px-2 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-right font-bold text-slate-700"
                        />
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          placeholder="DD/MM/AAAA"
                          value={draftEntregaEm}
                          onChange={(e) => setDraftEntregaEm(e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs text-center text-slate-800 focus:outline-none focus:border-slate-900"
                        />
                      </td>
                    </tr>

                    {/* Linhas já adicionadas */}
                    {orderItems.map((row, idx) => (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedIdx(idx)}
                        className={`cursor-pointer transition ${
                          selectedIdx === idx
                            ? 'bg-slate-900/5 font-semibold'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2 px-2 text-center font-mono text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-2 font-mono font-bold text-slate-900">
                          {row.codigo}
                        </td>
                        <td className="py-2 px-2 text-slate-700">{row.descricao}</td>
                        <td className="py-2 px-2 text-right font-bold">{row.quant}</td>
                        <td className="py-2 px-2 text-center text-slate-500">{row.un}</td>
                        <td className="py-2 px-2 text-right">
                          {row.precoUn.toFixed(2).replace('.', ',')}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-slate-900">
                          {row.total.toFixed(2).replace('.', ',')}
                        </td>
                        <td className="py-2 px-2 text-center text-slate-600">{row.entregaEm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rodapé da Grade: TOTAL PEDIDO (R$) > > > [ valor ] */}
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <span className="text-xs font-extrabold text-slate-700 tracking-wide">
                TOTAL PEDIDO (R$) &gt; &gt; &gt;
              </span>
              <input
                type="text"
                readOnly
                value={totalPedido.toFixed(2).replace('.', ',')}
                className="w-36 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-right text-sm font-extrabold text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* COLUNA 2 (MEIO - 2 colunas): Barra Vertical de 4 Botões (Inserir Pedido | Cadastro Empresas | Cadastro Item-Peça | Limpar Sem Salvar) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-3.5 flex flex-col justify-between">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleInsertOrder}
              className="w-full p-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2.5 shadow-xs cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-white/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Save size={16} />
              </div>
              <span className="leading-tight">Inserir Pedido</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCompanyModal(true)}
              className="w-full p-3 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200/90 rounded-xl text-xs font-bold transition flex items-center gap-2.5 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                <Building2 size={16} />
              </div>
              <span className="leading-tight">Cadastro Empresas</span>
            </button>

            <button
              type="button"
              onClick={() => setShowItemModal(true)}
              className="w-full p-3 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200/90 rounded-xl text-xs font-bold transition flex items-center gap-2.5 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                <PackagePlus size={16} />
              </div>
              <span className="leading-tight">Cadastro Item-Peça</span>
            </button>
          </div>

          <div className="pt-6">
            <button
              type="button"
              onClick={handleClearWithoutSaving}
              className="w-full p-3 bg-rose-50/70 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center gap-2.5 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 size={16} />
              </div>
              <span className="leading-tight">Limpar Sem Salvar</span>
            </button>
          </div>
        </div>

        {/* COLUNA 3 (DIREITA - 3 colunas): Cliente - Pedidos Anteriores & Item - R$/Un Histórico */}
        <div className="lg:col-span-3 flex flex-col gap-4 min-h-0">
          {/* Tabela Superior: Cliente - Pedidos Anteriores */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex-1 flex flex-col min-h-[210px]">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2.5 text-xs font-bold flex items-center justify-between">
              <span>Cliente - Pedidos Anteriores</span>
              <span className="text-[10px] text-slate-400">&lt;&lt;&lt;</span>
            </div>
            <div className="p-3 flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                    <th className="py-1.5 px-2">Data</th>
                    <th className="py-1.5 px-2">Nº Pedido.</th>
                    <th className="py-1.5 px-2 text-center">Itens</th>
                    <th className="py-1.5 px-2 text-right">R$ Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clientPreviousOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400 text-[11px]">
                        Sem pedidos anteriores
                      </td>
                    </tr>
                  ) : (
                    clientPreviousOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="py-1.5 px-2 text-slate-600">
                          {o.pedidoEm || o.dataEntrada}
                        </td>
                        <td className="py-1.5 px-2 font-bold text-slate-900">
                          {o.numPedido || o.numeroPedido}
                        </td>
                        <td className="py-1.5 px-2 text-center">{(o.itens || []).length}</td>
                        <td className="py-1.5 px-2 text-right font-semibold">
                          {Number(o.totalPedido || o.total || 0)
                            .toFixed(2)
                            .replace('.', ',')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tabela Inferior: Item - R$/Un Histórico */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex-1 flex flex-col min-h-[210px]">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2.5 text-xs font-bold">
              Item - R$/Un Histórico
            </div>
            <div className="p-3 flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                    <th className="py-1.5 px-2">Data</th>
                    <th className="py-1.5 px-2">Pedido</th>
                    <th className="py-1.5 px-2">Item</th>
                    <th className="py-1.5 px-2 text-right">Qt.</th>
                    <th className="py-1.5 px-2 text-right">R$/Un</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemPriceHistory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 text-[11px]">
                        Sem histórico para o item
                      </td>
                    </tr>
                  ) : (
                    itemPriceHistory.map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50">
                        <td className="py-1.5 px-2 text-slate-600">{h.data}</td>
                        <td className="py-1.5 px-2 font-bold text-slate-900">{h.pedido}</td>
                        <td className="py-1.5 px-2 font-mono">{h.item}</td>
                        <td className="py-1.5 px-2 text-right">{h.qt}</td>
                        <td className="py-1.5 px-2 text-right font-bold text-emerald-700">
                          {h.precoUn}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Cadastro Empresas */}
      {showCompanyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Cadastro Empresas</h3>
              <button
                onClick={() => setShowCompanyModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveCompany} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Nome do Cliente / Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={companyForm.nome}
                  onChange={(e) => setCompanyForm({ ...companyForm, nome: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Razão Social
                </label>
                <input
                  type="text"
                  value={companyForm.razaoSocial}
                  onChange={(e) => setCompanyForm({ ...companyForm, razaoSocial: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                    CNPJ
                  </label>
                  <input
                    type="text"
                    value={companyForm.cnpj}
                    onChange={(e) => setCompanyForm({ ...companyForm, cnpj: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                    Cond. Pag.
                  </label>
                  <input
                    type="text"
                    value={companyForm.condPag}
                    onChange={(e) => setCompanyForm({ ...companyForm, condPag: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCompanyModal(false)}
                  className="px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Salvar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Cadastro Item-Peça */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Cadastro Item-Peça</h3>
              <button
                onClick={() => setShowItemModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveNewItem} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                    Item Cod. *
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.codigo}
                    onChange={(e) => setItemForm({ ...itemForm, codigo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                    Nº Desenho
                  </label>
                  <input
                    type="text"
                    value={itemForm.desenho}
                    onChange={(e) => setItemForm({ ...itemForm, desenho: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Descrição Item *
                </label>
                <input
                  type="text"
                  required
                  value={itemForm.descricao}
                  onChange={(e) => setItemForm({ ...itemForm, descricao: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                    Unidade
                  </label>
                  <input
                    type="text"
                    value={itemForm.unidade}
                    onChange={(e) => setItemForm({ ...itemForm, unidade: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                    R$/Un Padrão
                  </label>
                  <input
                    type="text"
                    value={itemForm.precoReferencia}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, precoReferencia: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Salvar Item-Peça
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsercaoPedidoView;