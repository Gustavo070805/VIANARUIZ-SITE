import React, { useState, useMemo, useEffect } from 'react';
import {
  Save,
  FolderPlus,
  FileCheck,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  X,
} from 'lucide-react';

const STATUS_OPTIONS = [
  'PV1 - EM ANÁLISE',
  'PV2 - ACEITO',
  'PV3 - EM PRODUÇÃO',
  'PV4 - TERCEIRIZAÇÃO',
  'PV5 - PRONTO EXPEDIÇÃO',
  'PV6 - FATURADO / ENTREGUE',
  'CANCELADO',
];

const FichaPVRView = ({
  pvrs = [],
  items = [],
  stockMovements = [],
  cqs = [],
  initialPvrNumber = '',
  currentUser = null,
  onUpdatePvrs,
}) => {
  const todayStr = new Date().toLocaleDateString('pt-BR');

  const [selectedPvrNum, setSelectedPvrNum] = useState(
    initialPvrNumber || (pvrs[0]?.numero ?? '')
  );
  const [activeTab, setActiveTab] = useState('status'); // 'status' | 'estoque' | 'pvrs' | 'ops' | 'desenhos' | 'operacoes'

  // Dados editáveis da Ficha PVR selecionada (ou nova em branco)
  const [form, setForm] = useState({
    numero: '',
    cliente: '',
    clienteId: '',
    pedidoCliente: '',
    dataEntrada: todayStr,
    solicitadaPara: '',
    produtoCodigo: '',
    produtoDescricao: '',
    produtoId: '',
    desenho: '',
    qtdPedida: '',
    unidade: 'PC',
    precoUn: '',
    statusAtual: 'PV1 - EM ANÁLISE',
    statusAtualizadoEm: todayStr,
    mpReal: '0,00',
    mpAlocado: '0,00',
    mpTransito: '0,00',
    mpLivre: '0,00',
    pcNc: '0',
    pcReal: '0',
    pcAlocado: '0',
    pcTransito: '0',
    pcLivre: '0',
    entregues: '0',
    aEntregar: '0',
    entregaPlanejada: '',
    // Peça - Detalhes
    mpCodigo: '',
    mpId: '',
    mpDescricao: '',
    mpUn: 'KG',
    comprimMm: '',
    passoMm: '',
    pcPorMetro: '',
    mpPorPc: '',
    pesoLiqKg: '',
    numOperacoes: '0',
  });

  // Status - Pedido e Ordem Produção (aba PVR - Status)
  const [novoStatus, setNovoStatus] = useState('');
  const [dataStatus, setDataStatus] = useState(todayStr);
  const [obsNovoStatus, setObsNovoStatus] = useState('');
  const [opMode, setOpMode] = useState('nova'); // 'nao_criar' | 'alterar' | 'nova'
  const [tipoOp, setTipoOp] = useState('PRODUÇÃO');
  const [numOp, setNumOp] = useState('');
  const [qtAdicional, setQtAdicional] = useState('');

  // Linha de inclusão de operação em "Peça - Operações"
  const [newOpRow, setNewOpRow] = useState({
    oper: '',
    maquina: 'CNC',
    descricao: '',
    setup: '60',
    pcsHora: '10',
  });

  // Modais
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCqsModal, setShowCqsModal] = useState(false);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    if (initialPvrNumber && pvrs.some((p) => String(p.numero) === String(initialPvrNumber))) {
      setSelectedPvrNum(initialPvrNumber);
    } else if (!selectedPvrNum && pvrs.length > 0) {
      setSelectedPvrNum(pvrs[0].numero);
    }
  }, [initialPvrNumber, pvrs, selectedPvrNum]);

  const currentPvr = useMemo(() => {
    return pvrs.find((p) => String(p.numero) === String(selectedPvrNum)) || null;
  }, [pvrs, selectedPvrNum]);

  useEffect(() => {
    if (currentPvr) {
      const qtd = Number(currentPvr.qtdPedida) || 0;
      const entr = Number(currentPvr.qtdEntregue) || 0;
      const aEntr = Math.max(0, qtd - entr);

      setForm({
        numero: currentPvr.numero || '',
        cliente: currentPvr.cliente || '',
        clienteId: currentPvr.clienteId || '',
        pedidoCliente: currentPvr.pedidoCliente || '',
        dataEntrada: currentPvr.dataEntrada || todayStr,
        solicitadaPara: currentPvr.dataEntrega || currentPvr.solicitadaPara || '',
        produtoCodigo: currentPvr.produtoCodigo || '',
        produtoDescricao: currentPvr.produtoDescricao || '',
        produtoId: currentPvr.produtoId || '',
        desenho: currentPvr.desenho || '',
        qtdPedida: String(currentPvr.qtdPedida ?? ''),
        unidade: currentPvr.unidade || 'PC',
        precoUn: currentPvr.precoUn || '',
        statusAtual: currentPvr.statusAtual || 'PV1 - EM ANÁLISE',
        statusAtualizadoEm: currentPvr.statusAtualizadoEm || currentPvr.dataEntrada || todayStr,
        mpReal: currentPvr.mpReal || '0,00',
        mpAlocado: currentPvr.mpAlocado || '0,00',
        mpTransito: currentPvr.mpTransito || '0,00',
        mpLivre: currentPvr.mpLivre || '0,00',
        pcNc: currentPvr.pcNc || '0',
        pcReal: currentPvr.pcReal || '0',
        pcAlocado: currentPvr.pcAlocado || String(-aEntr),
        pcTransito: currentPvr.pcTransito || '0',
        pcLivre: currentPvr.pcLivre || String(-aEntr),
        entregues: String(entr),
        aEntregar: String(aEntr),
        entregaPlanejada: currentPvr.entregaPlanejada || currentPvr.dataEntrega || '',
        mpCodigo: currentPvr.mpCodigo || '',
        mpId: currentPvr.mpId || '',
        mpDescricao: currentPvr.mpDescricao || '',
        mpUn: currentPvr.mpUn || 'KG',
        comprimMm: currentPvr.comprimMm || '',
        passoMm: currentPvr.passoMm || '',
        pcPorMetro: currentPvr.pcPorMetro || '',
        mpPorPc: currentPvr.mpPorPc || '',
        pesoLiqKg: currentPvr.pesoLiqKg || '',
        numOperacoes: String((currentPvr.operacoes || []).length),
      });
      setNumOp(currentPvr.opNumero || '');
    } else {
      setForm((prev) => ({
        ...prev,
        numero: selectedPvrNum || '',
      }));
    }
  }, [currentPvr, selectedPvrNum, todayStr]);

  const handleSelectMp = (mpCode) => {
    const found = items.find((i) => i.codigo === mpCode);
    setForm((prev) => ({
      ...prev,
      mpCodigo: mpCode,
      mpId: found ? String(found.id || '') : prev.mpId,
      mpDescricao: found ? found.descricao : prev.mpDescricao,
      mpUn: found ? (found.unidade || 'KG').toUpperCase() : prev.mpUn,
      mpReal: found ? String(found.estoque || '0,00') : prev.mpReal,
    }));
  };

  const handleSavePvr = () => {
    const targetNum =
      form.numero.trim() ||
      String(pvrs.reduce((m, p) => Math.max(m, parseInt(p.numero, 10) || 0), 38970) + 1);

    const existing = pvrs.find((p) => String(p.numero) === String(targetNum));
    const pvrObj = {
      ...(existing || {}),
      numero: targetNum,
      cliente: form.cliente.toUpperCase(),
      clienteId: form.clienteId,
      pedidoCliente: form.pedidoCliente,
      dataEntrada: form.dataEntrada,
      dataEntrega: form.solicitadaPara,
      solicitadaPara: form.solicitadaPara,
      produtoCodigo: form.produtoCodigo.toUpperCase(),
      produtoDescricao: form.produtoDescricao.toUpperCase(),
      produtoId: form.produtoId,
      desenho: form.desenho,
      qtdPedida: Number(form.qtdPedida) || 0,
      qtdEntregue: Number(form.entregues) || 0,
      qtdSaldo: Number(form.aEntregar) || 0,
      unidade: form.unidade || 'PC',
      precoUn: form.precoUn,
      statusAtual: form.statusAtual,
      statusAtualizadoEm: form.statusAtualizadoEm,
      mpReal: form.mpReal,
      mpAlocado: form.mpAlocado,
      mpTransito: form.mpTransito,
      mpLivre: form.mpLivre,
      pcNc: form.pcNc,
      pcReal: form.pcReal,
      pcAlocado: form.pcAlocado,
      pcTransito: form.pcTransito,
      pcLivre: form.pcLivre,
      entregaPlanejada: form.entregaPlanejada,
      mpCodigo: form.mpCodigo,
      mpId: form.mpId,
      mpDescricao: form.mpDescricao,
      mpUn: form.mpUn,
      comprimMm: form.comprimMm,
      passoMm: form.passoMm,
      pcPorMetro: form.pcPorMetro,
      mpPorPc: form.mpPorPc,
      pesoLiqKg: form.pesoLiqKg,
      operacoes: existing?.operacoes || [],
      historicoStatus: existing?.historicoStatus || [
        {
          id: Date.now(),
          dataHora: todayStr,
          usuario: currentUser?.name || 'Admin',
          status: form.statusAtual || 'PV1 - EM ANÁLISE',
          obs: '',
        },
      ],
    };

    const nextList = existing
      ? pvrs.map((p) => (String(p.numero) === String(targetNum) ? pvrObj : p))
      : [pvrObj, ...pvrs];

    onUpdatePvrs && onUpdatePvrs(nextList);
    setSelectedPvrNum(targetNum);
    notify(`Ficha PVR Nº ${targetNum} salva com sucesso!`);
  };

  const handleGravarNovoStatus = () => {
    const statusToApply = novoStatus || form.statusAtual || 'PV2 - ACEITO';
    const targetNum =
      form.numero.trim() ||
      String(pvrs.reduce((m, p) => Math.max(m, parseInt(p.numero, 10) || 0), 38970) + 1);

    const generatedOp =
      opMode === 'nova' && !numOp.trim()
        ? String(Math.floor(27600 + Math.random() * 399))
        : opMode === 'nao_criar'
          ? ''
          : numOp.trim();

    const newHistEntry = {
      id: Date.now(),
      dataHora: dataStatus || todayStr,
      usuario: currentUser?.name || 'Admin',
      status: statusToApply,
      obs: obsNovoStatus,
    };

    const existing = pvrs.find((p) => String(p.numero) === String(targetNum));
    const updatedObj = {
      ...(existing || {}),
      ...form,
      numero: targetNum,
      statusAtual: statusToApply,
      statusAtualizadoEm: dataStatus || todayStr,
      opNumero: generatedOp,
      tipoOp: tipoOp || 'PRODUÇÃO',
      qtAdicional,
      operacoes: existing?.operacoes || [],
      historicoStatus: [newHistEntry, ...(existing?.historicoStatus || [])],
    };

    const nextList = existing
      ? pvrs.map((p) => (String(p.numero) === String(targetNum) ? updatedObj : p))
      : [updatedObj, ...pvrs];

    onUpdatePvrs && onUpdatePvrs(nextList);
    setSelectedPvrNum(targetNum);
    setObsNovoStatus('');
    notify(`Novo status "${statusToApply}" gravado na PVR Nº ${targetNum}!`);
  };

  const handleAddOperation = (e) => {
    e.preventDefault();
    if (!newOpRow.descricao.trim()) return;

    const targetNum =
      form.numero.trim() ||
      String(pvrs.reduce((m, p) => Math.max(m, parseInt(p.numero, 10) || 0), 38970) + 1);
    const existing = pvrs.find((p) => String(p.numero) === String(targetNum));
    const currentOps = existing?.operacoes || [];
    const nextOperNum = newOpRow.oper || String(currentOps.length + 1);

    const opItem = {
      id: Date.now(),
      ativo: true,
      seq: nextOperNum,
      setor: newOpRow.maquina.toUpperCase(),
      descricao: newOpRow.descricao.toUpperCase(),
      setup: newOpRow.setup || '0',
      pcsHora: newOpRow.pcsHora || '0',
    };

    const updatedObj = {
      ...(existing || form),
      numero: targetNum,
      operacoes: [...currentOps, opItem],
    };

    const nextList = existing
      ? pvrs.map((p) => (String(p.numero) === String(targetNum) ? updatedObj : p))
      : [updatedObj, ...pvrs];

    onUpdatePvrs && onUpdatePvrs(nextList);
    setSelectedPvrNum(targetNum);
    setNewOpRow({ oper: '', maquina: 'CNC', descricao: '', setup: '60', pcsHora: '10' });
  };

  const handleRemoveOperation = (opId) => {
    if (!currentPvr) return;
    const nextOps = (currentPvr.operacoes || []).filter((o) => o.id !== opId);
    const nextList = pvrs.map((p) =>
      String(p.numero) === String(currentPvr.numero) ? { ...p, operacoes: nextOps } : p
    );
    onUpdatePvrs && onUpdatePvrs(nextList);
  };

  const handleNewBlankPvr = () => {
    const nextNum = String(
      pvrs.reduce((m, p) => Math.max(m, parseInt(p.numero, 10) || 0), 38977) + 1
    );
    setSelectedPvrNum(nextNum);
    setForm({
      numero: nextNum,
      cliente: '',
      clienteId: '',
      pedidoCliente: '',
      dataEntrada: todayStr,
      solicitadaPara: '',
      produtoCodigo: '',
      produtoDescricao: '',
      produtoId: '',
      desenho: '',
      qtdPedida: '',
      unidade: 'PC',
      precoUn: '',
      statusAtual: 'PV1 - EM ANÁLISE',
      statusAtualizadoEm: todayStr,
      mpReal: '0,00',
      mpAlocado: '0,00',
      mpTransito: '0,00',
      mpLivre: '0,00',
      pcNc: '0',
      pcReal: '0',
      pcAlocado: '0',
      pcTransito: '0',
      pcLivre: '0',
      entregues: '0',
      aEntregar: '0',
      entregaPlanejada: '',
      mpCodigo: '',
      mpId: '',
      mpDescricao: '',
      mpUn: 'KG',
      comprimMm: '',
      passoMm: '',
      pcPorMetro: '',
      mpPorPc: '',
      pesoLiqKg: '',
      numOperacoes: '0',
    });
  };

  const opsMesmoItem = useMemo(() => {
    if (!form.produtoCodigo) return pvrs.filter((p) => p.opNumero);
    return pvrs.filter(
      (p) => p.opNumero && p.produtoCodigo === form.produtoCodigo
    );
  }, [pvrs, form.produtoCodigo]);

  const movsDoItem = useMemo(() => {
    if (!form.produtoCodigo && !form.mpCodigo) return stockMovements;
    return stockMovements.filter(
      (m) =>
        m.itemCodigo === form.produtoCodigo ||
        m.itemCodigo === form.mpCodigo ||
        String(m.pvr) === String(form.numero)
    );
  }, [stockMovements, form.produtoCodigo, form.mpCodigo, form.numero]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#F8FAFC] px-5 py-4 space-y-3 w-full">
      {/* BARRA SUPERIOR: PVR Nº + Banner "> Ficha PVR - Status: TODOS" */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs">
            <span className="text-sm font-extrabold text-slate-900">PVR Nº</span>
            <select
              value={selectedPvrNum}
              onChange={(e) => setSelectedPvrNum(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm font-extrabold text-slate-900 focus:outline-none"
            >
              <option value="">-- Nova / Selecionar --</option>
              {pvrs.map((p) => (
                <option key={p.numero} value={p.numero}>
                  {p.numero}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Nº PVR"
              value={form.numero}
              onChange={(e) => {
                setForm({ ...form, numero: e.target.value });
                setSelectedPvrNum(e.target.value);
              }}
              className="w-24 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleNewBlankPvr}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
          >
            <Plus size={14} className="text-emerald-600" />
            <span>Nova PVR</span>
          </button>
        </div>

        <div className="bg-white text-slate-900 border border-slate-200/90 px-6 py-2 rounded-xl text-sm font-bold tracking-wide shadow-2xs">
          &gt; Ficha PVR - Status: TODOS
        </div>

        {toast && (
          <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* CORPO PRINCIPAL EM 2 GRANDES COLUNAS (Esquerda: Pedido + Resumo + Abas | Direita: Desenho + Detalhes + Operações) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* ==================== COLUNA ESQUERDA (7/12) ==================== */}
        <div className="xl:col-span-7 flex flex-col gap-3">
          {/* Topo Esquerdo: (Dados do Pedido + PVR Resumo Posição Atual) + Coluna Vertical de 4 Botões */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Pilha com Dados do Pedido + PVR Resumo Posição Atual (10 cols) */}
            <div className="lg:col-span-9 flex flex-col gap-3">
              {/* Box 1: Dados do Pedido */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                  Dados do Pedido
                </div>
                <div className="p-3 space-y-2 text-xs">
                  {/* Linha 1: Cliente | ID */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      Cliente:
                    </label>
                    <div className="col-span-7">
                      <input
                        type="text"
                        value={form.cliente}
                        onChange={(e) => setForm({ ...form, cliente: e.target.value })}
                        className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                      ID:
                    </label>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={form.clienteId}
                        onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-mono underline text-slate-700"
                      />
                    </div>
                  </div>

                  {/* Linha 2: * Nº Pedido | Pedido em | Solicitada para */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      * Nº Pedido:
                    </label>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={form.pedidoCliente}
                        onChange={(e) => setForm({ ...form, pedidoCliente: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-center text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      Pedido em:
                    </label>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={form.dataEntrada}
                        onChange={(e) => setForm({ ...form, dataEntrada: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center text-slate-800 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      Solicitada para:
                    </label>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={form.solicitadaPara}
                        onChange={(e) => setForm({ ...form, solicitadaPara: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center text-slate-800 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Linha 3: Produto (código + descrição) | ID | Des. */}
                  <div className="grid grid-cols-12 gap-1.5 items-center">
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      Produto:
                    </label>
                    <div className="col-span-3">
                      <input
                        type="text"
                        placeholder="Código"
                        value={form.produtoCodigo}
                        onChange={(e) => setForm({ ...form, produtoCodigo: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 text-slate-900 border border-slate-200 rounded-lg text-xs font-mono font-bold focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="text"
                        placeholder="Descrição"
                        value={form.produtoDescricao}
                        onChange={(e) => setForm({ ...form, produtoDescricao: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="col-span-3 flex items-center gap-1">
                      <span className="text-[10px] font-semibold text-slate-500">ID:</span>
                      <input
                        type="text"
                        value={form.produtoId}
                        onChange={(e) => setForm({ ...form, produtoId: e.target.value })}
                        className="w-1/2 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center underline"
                      />
                      <span className="text-[10px] font-semibold text-slate-500">Des.:</span>
                      <input
                        type="text"
                        value={form.desenho}
                        onChange={(e) => setForm({ ...form, desenho: e.target.value })}
                        className="w-1/2 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center underline"
                      />
                    </div>
                  </div>

                  {/* Linha 4: Quantidade | PC | Preço/Un (R$) */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      Quantidade:
                    </label>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={form.qtdPedida}
                        onChange={(e) => setForm({ ...form, qtdPedida: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-bold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="col-span-1">
                      <input
                        type="text"
                        value={form.unidade}
                        onChange={(e) => setForm({ ...form, unidade: e.target.value })}
                        className="w-full px-1 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-center font-bold text-slate-700"
                      />
                    </div>
                    <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                      Preço/Un (R$):
                    </label>
                    <div className="col-span-3">
                      <input
                        type="text"
                        value={form.precoUn}
                        onChange={(e) => setForm({ ...form, precoUn: e.target.value })}
                        className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-bold text-slate-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Box 2: PVR - Resumo Posição Atual */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                  PVR - Resumo Posição Atual
                </div>
                <div className="p-3 space-y-2 text-xs">
                  {/* Linha 1: Status | Status Atualizado em */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                      Status:
                    </label>
                    <div className="col-span-5">
                      <input
                        type="text"
                        value={form.statusAtual}
                        onChange={(e) => setForm({ ...form, statusAtual: e.target.value })}
                        className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-900"
                      />
                    </div>
                    <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                      Status Atualizado em:
                    </label>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={form.statusAtualizadoEm}
                        onChange={(e) => setForm({ ...form, statusAtualizadoEm: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Linha 2: Estoque MP: Real | Alocado | Em trânsito | Livre */}
                  <div className="grid grid-cols-12 gap-1.5 items-center">
                    <span className="col-span-2 text-right font-bold text-slate-700 text-[11px]">
                      Estoque MP:
                    </span>
                    <div className="col-span-10 grid grid-cols-4 gap-1.5">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Real:</span>
                        <input
                          type="text"
                          value={form.mpReal}
                          onChange={(e) => setForm({ ...form, mpReal: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Alocado:</span>
                        <input
                          type="text"
                          value={form.mpAlocado}
                          onChange={(e) => setForm({ ...form, mpAlocado: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Trânsito:</span>
                        <input
                          type="text"
                          value={form.mpTransito}
                          onChange={(e) => setForm({ ...form, mpTransito: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Livre:</span>
                        <input
                          type="text"
                          value={form.mpLivre}
                          onChange={(e) => setForm({ ...form, mpLivre: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Linha 3: Estoque PC: NC | Real | Alocado | Em trânsito | Livre */}
                  <div className="grid grid-cols-12 gap-1.5 items-center">
                    <span className="col-span-2 text-right font-bold text-slate-700 text-[11px]">
                      Estoque PC:
                    </span>
                    <div className="col-span-10 grid grid-cols-5 gap-1.5">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">NC:</span>
                        <input
                          type="text"
                          value={form.pcNc}
                          onChange={(e) => setForm({ ...form, pcNc: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Real:</span>
                        <input
                          type="text"
                          value={form.pcReal}
                          onChange={(e) => setForm({ ...form, pcReal: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Aloc.:</span>
                        <input
                          type="text"
                          value={form.pcAlocado}
                          onChange={(e) => setForm({ ...form, pcAlocado: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Trâns.:</span>
                        <input
                          type="text"
                          value={form.pcTransito}
                          onChange={(e) => setForm({ ...form, pcTransito: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-500">Livre:</span>
                        <input
                          type="text"
                          value={form.pcLivre}
                          onChange={(e) => setForm({ ...form, pcLivre: e.target.value })}
                          className="w-full px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-center"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Linha 4: Entrega PC: Entregues | A entregar | *Entrega planejada para */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <span className="col-span-2 text-right font-bold text-slate-700 text-[11px]">
                      Entrega PC:
                    </span>
                    <div className="col-span-3 flex items-center gap-1">
                      <span className="text-[10px] text-slate-500">Entregues:</span>
                      <input
                        type="text"
                        value={form.entregues}
                        onChange={(e) => setForm({ ...form, entregues: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center"
                      />
                    </div>
                    <div className="col-span-3 flex items-center gap-1">
                      <span className="text-[10px] text-slate-500">A entregar:</span>
                      <input
                        type="text"
                        value={form.aEntregar}
                        onChange={(e) => setForm({ ...form, aEntregar: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-bold"
                      />
                    </div>
                    <div className="col-span-4 flex items-center gap-1">
                      <span className="text-[10px] text-slate-600 font-semibold whitespace-nowrap">
                        *Planejada:
                      </span>
                      <input
                        type="text"
                        value={form.entregaPlanejada}
                        onChange={(e) => setForm({ ...form, entregaPlanejada: e.target.value })}
                        className="w-full px-2 py-1 bg-amber-50/80 border border-amber-300 rounded-lg text-xs text-center font-bold text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna Vertical de 4 Botões (Salvar | Cadastro Auxiliar | CQs por NF | Procurar) */}
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-3 flex flex-col justify-between gap-2">
              <button
                type="button"
                onClick={handleSavePvr}
                className="flex-1 w-full px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2.5 transition cursor-pointer shadow-2xs"
              >
                <div className="w-7 h-7 rounded-lg bg-white/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Save size={15} />
                </div>
                <span>Salvar</span>
              </button>

              <button
                type="button"
                onClick={handleNewBlankPvr}
                className="flex-1 w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <FolderPlus size={14} />
                </div>
                <span className="leading-tight">Cadastro Auxiliar</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCqsModal(true)}
                className="flex-1 w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileCheck size={14} />
                </div>
                <span className="leading-tight">CQs por NF</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="flex-1 w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Search size={14} />
                </div>
                <span className="leading-tight">Procurar</span>
              </button>
            </div>
          </div>

          {/* Parte Inferior Esquerda: Abas (PVR - Status | Item - Movimentos de Estoque | Item - PVRs | Item - OPs | Item - Desenhos | Item - Operações) */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center gap-1 px-1 overflow-x-auto">
              {[
                { id: 'status', label: 'PVR - Status' },
                { id: 'estoque', label: 'Item - Movimentos de Estoque' },
                { id: 'pvrs', label: 'Item - PVRs' },
                { id: 'ops', label: 'Item - OPs' },
                { id: 'desenhos', label: 'Item - Desenhos' },
                { id: 'operacoes', label: 'Item - Operações' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1.5 rounded-t-xl text-[11px] font-bold border-t border-x transition cursor-pointer whitespace-nowrap ${
                    activeTab === t.id
                      ? 'bg-white text-slate-900 border-slate-200/90 -mb-px z-10'
                      : 'bg-slate-100 text-slate-500 border-transparent hover:text-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 bg-white rounded-b-2xl rounded-tr-2xl border border-slate-200/80 shadow-2xs p-3.5 flex flex-col">
              {activeTab === 'status' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
                  {/* Lado Esquerdo da aba Status: Status - Pedido + OPs do Mesmo Item (8 cols) */}
                  <div className="lg:col-span-8 flex flex-col gap-3">
                    {/* Sub-box 1: Status - Pedido */}
                    <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                      <div className="bg-white border-b border-slate-100 text-slate-900 px-3 py-1.5 text-xs font-bold">
                        Status - Pedido
                      </div>
                      <div className="p-2.5 space-y-2 text-xs">
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <label className="col-span-4 font-semibold text-slate-600 text-[11px]">
                            Novo status do pedido:
                          </label>
                          <div className="col-span-4">
                            <select
                              value={novoStatus}
                              onChange={(e) => setNovoStatus(e.target.value)}
                              className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                            >
                              <option value="">-- Selecione --</option>
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                            Data status:
                          </label>
                          <div className="col-span-2">
                            <input
                              type="text"
                              value={dataStatus}
                              onChange={(e) => setDataStatus(e.target.value)}
                              className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-12 gap-2 items-center">
                          <label className="col-span-4 font-semibold text-slate-600 text-[11px]">
                            Observações novo status:
                          </label>
                          <div className="col-span-8">
                            <input
                              type="text"
                              value={obsNovoStatus}
                              onChange={(e) => setObsNovoStatus(e.target.value)}
                              className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                        </div>

                        {/* Tabela de histórico de status */}
                        <div className="border border-slate-200 rounded-lg overflow-hidden max-h-28 overflow-y-auto">
                          <table className="w-full text-left border-collapse text-[11px]">
                            <thead>
                              <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                                <th className="py-1 px-2 border-r border-slate-200">Data</th>
                                <th className="py-1 px-2 border-r border-slate-200">Usuário</th>
                                <th className="py-1 px-2 border-r border-slate-200">Status</th>
                                <th className="py-1 px-2">Observações</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {(currentPvr?.historicoStatus || []).length === 0 ? (
                                <tr>
                                  <td colSpan={4} className="py-3 text-center text-slate-400">
                                    Sem histórico de status.
                                  </td>
                                </tr>
                              ) : (
                                (currentPvr?.historicoStatus || []).map((h) => (
                                  <tr key={h.id} className="hover:bg-slate-50">
                                    <td className="py-1 px-2 border-r border-slate-100">
                                      {h.dataHora}
                                    </td>
                                    <td className="py-1 px-2 border-r border-slate-100">
                                      {h.usuario}
                                    </td>
                                    <td className="py-1 px-2 border-r border-slate-100 font-semibold">
                                      {h.status}
                                    </td>
                                    <td className="py-1 px-2">{h.obs}</td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* Sub-box 2: OPs do Mesmo Item */}
                    <div className="border border-slate-200/80 rounded-xl overflow-hidden flex-1">
                      <div className="bg-white border-b border-slate-100 text-slate-900 px-3 py-1.5 text-xs font-bold">
                        OPs do Mesmo Item
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                              <th className="py-1 px-2 border-r border-slate-200">Tipo</th>
                              <th className="py-1 px-2 border-r border-slate-200">Status</th>
                              <th className="py-1 px-2 border-r border-slate-200">Data Plan.</th>
                              <th className="py-1 px-2 border-r border-slate-200">OP</th>
                              <th className="py-1 px-2 border-r border-slate-200 text-right">Quant.</th>
                              <th className="py-1 px-2 border-r border-slate-200 text-right">Produz.</th>
                              <th className="py-1 px-2 text-right">Estoque</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {opsMesmoItem.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-4 text-center text-slate-400">
                                  Nenhuma OP registrada para este item.
                                </td>
                              </tr>
                            ) : (
                              opsMesmoItem.map((opItem) => (
                                <tr key={opItem.numero} className="hover:bg-slate-50">
                                  <td className="py-1 px-2 border-r border-slate-100">
                                    {opItem.tipoOp || 'PRODUÇÃO'}
                                  </td>
                                  <td className="py-1 px-2 border-r border-slate-100">
                                    {opItem.statusAtual}
                                  </td>
                                  <td className="py-1 px-2 border-r border-slate-100">
                                    {opItem.entregaPlanejada || opItem.dataEntrada}
                                  </td>
                                  <td className="py-1 px-2 border-r border-slate-100 font-mono underline font-bold">
                                    {opItem.opNumero}
                                  </td>
                                  <td className="py-1 px-2 border-r border-slate-100 text-right font-bold">
                                    {opItem.qtdPedida}
                                  </td>
                                  <td className="py-1 px-2 border-r border-slate-100 text-right">
                                    {opItem.qtdEntregue || ''}
                                  </td>
                                  <td className="py-1 px-2 text-right">{opItem.pcReal || ''}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Lado Direito da aba Status: Ordem Produção (4 cols) */}
                  <div className="lg:col-span-4 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between bg-slate-50/40 text-xs">
                    <div className="space-y-2.5">
                      <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">
                        Ordem Produção
                      </span>

                      <div className="space-y-1.5 bg-white p-2.5 rounded-xl border border-slate-200/80">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={opMode === 'nao_criar'}
                            onChange={() => setOpMode('nao_criar')}
                          />
                          <span>Não criar OP</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={opMode === 'alterar'}
                            onChange={() => setOpMode('alterar')}
                          />
                          <span>Alterar OP existente</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-900">
                          <input
                            type="radio"
                            checked={opMode === 'nova'}
                            onChange={() => setOpMode('nova')}
                          />
                          <span>Nova OP</span>
                        </label>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-600">
                            Tipo OP:
                          </label>
                          <select
                            value={tipoOp}
                            onChange={(e) => setTipoOp(e.target.value)}
                            className="w-32 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                          >
                            <option value="PRODUÇÃO">PRODUÇÃO</option>
                            <option value="RETRABALHO">RETRABALHO</option>
                            <option value="BENEFICIAMENTO">BENEFICIAMENTO</option>
                          </select>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-600">
                            Nº OP:
                          </label>
                          <input
                            type="text"
                            value={numOp}
                            onChange={(e) => setNumOp(e.target.value)}
                            className="w-32 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-600">
                            Qt. Adicional:
                          </label>
                          <input
                            type="text"
                            value={qtAdicional}
                            onChange={(e) => setQtAdicional(e.target.value)}
                            className="w-32 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGravarNovoStatus}
                      className="mt-3 w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs"
                    >
                      Gravar Novo Status
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'estoque' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                        <th className="py-2 px-3">Data</th>
                        <th className="py-2 px-3">Usuário</th>
                        <th className="py-2 px-3">Item</th>
                        <th className="py-2 px-3 text-right">Quant.</th>
                        <th className="py-2 px-3">Ação Geradora</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {movsDoItem.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">
                            Nenhum movimento de estoque para este item.
                          </td>
                        </tr>
                      ) : (
                        movsDoItem.map((m) => (
                          <tr key={m.id} className="hover:bg-slate-50">
                            <td className="py-1.5 px-3">{m.dataHora}</td>
                            <td className="py-1.5 px-3">{m.usuario}</td>
                            <td className="py-1.5 px-3 font-mono font-bold">{m.itemCodigo}</td>
                            <td className="py-1.5 px-3 text-right font-bold">{m.qtdMov}</td>
                            <td className="py-1.5 px-3">{m.motivo}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'pvrs' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                        <th className="py-2 px-3">PVR Nº</th>
                        <th className="py-2 px-3">Cliente</th>
                        <th className="py-2 px-3">Produto</th>
                        <th className="py-2 px-3 text-right">Quant.</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pvrs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">
                            Nenhuma PVR cadastrada.
                          </td>
                        </tr>
                      ) : (
                        pvrs.map((p) => (
                          <tr
                            key={p.numero}
                            onClick={() => setSelectedPvrNum(p.numero)}
                            className="hover:bg-slate-50 cursor-pointer"
                          >
                            <td className="py-1.5 px-3 font-bold">{p.numero}</td>
                            <td className="py-1.5 px-3">{p.cliente}</td>
                            <td className="py-1.5 px-3 font-mono">{p.produtoCodigo}</td>
                            <td className="py-1.5 px-3 text-right font-bold">{p.qtdPedida}</td>
                            <td className="py-1.5 px-3">{p.statusAtual}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {(activeTab === 'ops' || activeTab === 'desenhos' || activeTab === 'operacoes') && (
                <div className="py-6 text-center text-xs text-slate-500">
                  {activeTab === 'ops' &&
                    `OP vinculada: ${form.numero ? numOp || 'Nenhuma OP vinculada' : '-'}`}
                  {activeTab === 'desenhos' &&
                    `Desenho Técnico: ${form.desenho || 'Sem número de desenho informado'} (visualização ao lado direito)`}
                  {activeTab === 'operacoes' &&
                    `Total de ${(currentPvr?.operacoes || []).length} operação(ões) configurada(s) no painel "Peça - Operações" à direita.`}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ==================== COLUNA DIREITA (5/12) ==================== */}
        <div className="xl:col-span-5 flex flex-col gap-3">
          {/* Box 1 (Topo Direito): Desenho Técnico / Blueprint da Peça */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex flex-col items-center justify-center relative min-h-[195px]">
            <svg
              viewBox="0 0 420 170"
              className="w-full max-w-[390px] h-[160px] text-slate-800"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Linhas de cota e vista em corte técnica estilo CAD */}
              <line x1="20" y1="85" x2="250" y2="85" stroke="#94a3b8" strokeWidth="1" strokeDasharray="6 3" />
              <rect x="65" y="40" width="110" height="90" stroke="#0f172a" strokeWidth="1.8" />
              <rect x="85" y="55" width="70" height="60" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="65" y1="40" x2="85" y2="55" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="175" y1="40" x2="155" y2="55" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="65" y1="130" x2="85" y2="115" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="175" y1="130" x2="155" y2="115" stroke="#0f172a" strokeWidth="1.2" />

              {/* Vista lateral sextavada / circular à direita */}
              <circle cx="315" cy="78" r="36" stroke="#0f172a" strokeWidth="1.8" />
              <circle cx="315" cy="78" r="24" stroke="#0f172a" strokeWidth="1.2" strokeDasharray="4 2" />
              <line x1="270" y1="78" x2="360" y2="78" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 2" />
              <line x1="315" y1="33" x2="315" y2="123" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 2" />

              {/* Textos dinâmicos do Desenho Técnico */}
              <text x="120" y="28" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="bold">
                {form.produtoDescricao || 'ESPECIFICAÇÃO TÉCNICA DA PEÇA'}
              </text>
              <text x="245" y="138" fill="#0f172a" fontSize="10" fontWeight="bold">
                A-A (1:1)
              </text>
              <text x="315" y="138" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold" fontFamily="monospace">
                {form.produtoCodigo || 'CÓDIGO PEÇA'}
              </text>
              <text x="275" y="155" textAnchor="middle" fill="#64748b" fontSize="8">
                Desenho Nº: {form.desenho || '-'}
              </text>
            </svg>
          </div>

          {/* Box 2 (Meio Direito): Peça - Detalhes (* Preenchimento obrigatório p/ OP) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold flex items-center justify-between">
              <span>Peça - Detalhes</span>
              <span className="text-[10px] font-normal text-slate-400">
                * Preenchimento obrigatório p/ OP
              </span>
            </div>

            <div className="p-3 space-y-2 text-xs">
              {/* Linha 1: *Matéria-prima | ID */}
              <div className="grid grid-cols-12 gap-2 items-center">
                <label className="col-span-3 text-right font-bold text-slate-700 text-[11px]">
                  *Matéria-prima:
                </label>
                <div className="col-span-6">
                  <select
                    value={form.mpCodigo}
                    onChange={(e) => handleSelectMp(e.target.value)}
                    className="w-full px-2 py-1 bg-amber-50/80 border border-amber-300 rounded-lg text-xs font-mono font-bold text-slate-900"
                  >
                    <option value="">-- Selecionar MP --</option>
                    {items.map((it) => (
                      <option key={it.id || it.codigo} value={it.codigo}>
                        {it.codigo}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                  ID:
                </label>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={form.mpId}
                    onChange={(e) => setForm({ ...form, mpId: e.target.value })}
                    className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center underline"
                  />
                </div>
              </div>

              {/* Linha 2: MP - Desc. | Un. */}
              <div className="grid grid-cols-12 gap-2 items-center">
                <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                  MP - Desc.:
                </label>
                <div className="col-span-6">
                  <input
                    type="text"
                    value={form.mpDescricao}
                    onChange={(e) => setForm({ ...form, mpDescricao: e.target.value })}
                    className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                  />
                </div>
                <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                  Un.:
                </label>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={form.mpUn}
                    onChange={(e) => setForm({ ...form, mpUn: e.target.value })}
                    className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-bold"
                  />
                </div>
              </div>

              {/* Linha 3: Comprim. (mm) | Passo (mm) | Pç/m */}
              <div className="grid grid-cols-12 gap-1.5 items-center">
                <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                  Comprim. (mm):
                </label>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={form.comprimMm}
                    onChange={(e) => setForm({ ...form, comprimMm: e.target.value })}
                    className="w-full px-1.5 py-1 bg-amber-50/70 border border-amber-300 rounded-lg text-xs text-center font-bold"
                  />
                </div>
                <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                  Passo (mm):
                </label>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={form.passoMm}
                    onChange={(e) => setForm({ ...form, passoMm: e.target.value })}
                    className="w-full px-1.5 py-1 bg-amber-50/70 border border-amber-300 rounded-lg text-xs text-center font-bold"
                  />
                </div>
                <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                  Pç/m:
                </label>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={form.pcPorMetro}
                    onChange={(e) => setForm({ ...form, pcPorMetro: e.target.value })}
                    className="w-full px-1.5 py-1 bg-amber-50/70 border border-amber-300 rounded-lg text-xs text-center font-bold"
                  />
                </div>
              </div>

              {/* Linha 4: *MP/PC | Peso Liq. (Kg) */}
              <div className="grid grid-cols-12 gap-2 items-center">
                <label className="col-span-3 text-right font-bold text-slate-700 text-[11px]">
                  *MP/PC:
                </label>
                <div className="col-span-3">
                  <input
                    type="text"
                    value={form.mpPorPc}
                    onChange={(e) => setForm({ ...form, mpPorPc: e.target.value })}
                    className="w-full px-2 py-1 bg-amber-50/70 border border-amber-300 rounded-lg text-xs text-center font-bold"
                  />
                </div>
                <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                  Peso Liq. (Kg):
                </label>
                <div className="col-span-3">
                  <input
                    type="text"
                    value={form.pesoLiqKg}
                    onChange={(e) => setForm({ ...form, pesoLiqKg: e.target.value })}
                    className="w-full px-2 py-1 bg-amber-50/70 border border-amber-300 rounded-lg text-xs text-center"
                  />
                </div>
              </div>

              {/* Linha 5: Nº Operações | Desenho */}
              <div className="grid grid-cols-12 gap-2 items-center">
                <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                  Nº Operações:
                </label>
                <div className="col-span-3">
                  <input
                    type="text"
                    value={(currentPvr?.operacoes || []).length}
                    readOnly
                    className="w-full px-2 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-center font-bold"
                  />
                </div>
                <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                  Desenho:
                </label>
                <div className="col-span-3">
                  <input
                    type="text"
                    value={form.desenho}
                    onChange={(e) => setForm({ ...form, desenho: e.target.value })}
                    className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center underline"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Box 3 (Base Direita): Peça - Operações */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex-1 flex flex-col">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
              Peça - Operações
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                      <th className="py-1.5 px-2 w-7 text-center">✓</th>
                      <th className="py-1.5 px-2 border-r border-slate-200 w-12">Oper.</th>
                      <th className="py-1.5 px-2 border-r border-slate-200 w-20">Máquina</th>
                      <th className="py-1.5 px-2 border-r border-slate-200">Descrição</th>
                      <th className="py-1.5 px-2 border-r border-slate-200 w-14 text-center">
                        Setup
                      </th>
                      <th className="py-1.5 px-2 w-14 text-center">Pçs/h</th>
                      <th className="py-1.5 px-2 w-8"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(currentPvr?.operacoes || []).map((op, idx) => (
                      <tr key={op.id || idx} className="hover:bg-slate-50">
                        <td className="py-1 px-2 text-center">
                          <input type="checkbox" defaultChecked className="rounded" />
                        </td>
                        <td className="py-1 px-2 border-r border-slate-100 text-center font-mono font-bold">
                          {op.seq || idx + 1}
                        </td>
                        <td className="py-1 px-2 border-r border-slate-100 font-semibold text-slate-800">
                          {op.setor}
                        </td>
                        <td className="py-1 px-2 border-r border-slate-100 text-slate-700">
                          {op.descricao}
                        </td>
                        <td className="py-1 px-2 border-r border-slate-100 text-center">
                          {op.setup ?? 60}
                        </td>
                        <td className="py-1 px-2 text-center">{op.pcsHora ?? 15}</td>
                        <td className="py-1 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveOperation(op.id)}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {/* Linha rápida para adicionar nova operação */}
                    <tr className="bg-slate-50/90">
                      <td className="py-1 px-1 text-center">+</td>
                      <td className="py-1 px-1">
                        <input
                          type="text"
                          placeholder="#"
                          value={newOpRow.oper}
                          onChange={(e) => setNewOpRow({ ...newOpRow, oper: e.target.value })}
                          className="w-full px-1 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-center"
                        />
                      </td>
                      <td className="py-1 px-1">
                        <input
                          type="text"
                          placeholder="CNC"
                          value={newOpRow.maquina}
                          onChange={(e) => setNewOpRow({ ...newOpRow, maquina: e.target.value })}
                          className="w-full px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1">
                        <input
                          type="text"
                          placeholder="Descrição da operação..."
                          value={newOpRow.descricao}
                          onChange={(e) => setNewOpRow({ ...newOpRow, descricao: e.target.value })}
                          className="w-full px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1">
                        <input
                          type="text"
                          value={newOpRow.setup}
                          onChange={(e) => setNewOpRow({ ...newOpRow, setup: e.target.value })}
                          className="w-full px-1 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-center"
                        />
                      </td>
                      <td className="py-1 px-1">
                        <input
                          type="text"
                          value={newOpRow.pcsHora}
                          onChange={(e) => setNewOpRow({ ...newOpRow, pcsHora: e.target.value })}
                          className="w-full px-1 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-center"
                        />
                      </td>
                      <td className="py-1 px-1 text-center">
                        <button
                          type="button"
                          onClick={handleAddOperation}
                          className="px-1.5 py-0.5 bg-slate-900 text-white rounded text-[10px] font-bold cursor-pointer"
                          title="Incluir Operação"
                        >
                          OK
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Procurar PVR */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold">Procurar Ficha PVR</h3>
              <button
                type="button"
                onClick={() => setShowSearchModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <input
                type="text"
                placeholder="Pesquisar por Nº PVR, Cliente ou Produto..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {pvrs
                  .filter(
                    (p) =>
                      !searchQuery.trim() ||
                      String(p.numero).includes(searchQuery) ||
                      (p.cliente || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                      (p.produtoCodigo || '').toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((p) => (
                    <button
                      key={p.numero}
                      type="button"
                      onClick={() => {
                        setSelectedPvrNum(p.numero);
                        setShowSearchModal(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                    >
                      <div>
                        <span className="font-bold text-slate-900">PVR {p.numero}</span>
                        <span className="ml-2 text-slate-600">{p.cliente}</span>
                      </div>
                      <span className="font-mono text-slate-500">{p.produtoCodigo}</span>
                    </button>
                  ))}
                {pvrs.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Nenhuma PVR cadastrada no momento.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal CQs por NF */}
      {showCqsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold">Certificados de Qualidade (CQs por NF)</h3>
              <button
                type="button"
                onClick={() => setShowCqsModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5">
              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                      <th className="py-2 px-3">CQ Nº</th>
                      <th className="py-2 px-3">NF</th>
                      <th className="py-2 px-3">Item</th>
                      <th className="py-2 px-3">Fornecedor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cqs.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          Nenhum CQ registrado.
                        </td>
                      </tr>
                    ) : (
                      cqs.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2 px-3 font-bold">{c.numero}</td>
                          <td className="py-2 px-3">{c.nf}</td>
                          <td className="py-2 px-3 font-mono">{c.itemCodigo}</td>
                          <td className="py-2 px-3">{c.fornecedor}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FichaPVRView;