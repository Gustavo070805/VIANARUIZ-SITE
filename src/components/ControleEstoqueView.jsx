import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  FileSpreadsheet,
  FolderPlus,
  FileText,
  Layers,
  RefreshCw,
  ShoppingCart,
  FileCheck,
  CheckCircle2,
  X,
} from 'lucide-react';

const ACOES_GERADORAS = [
  'MP - RECEBIDO DO FORNECEDOR',
  'MP - ENVIADO À PRODUÇÃO',
  'RECONCILIAÇÃO POSITIVA',
  'RECONCILIAÇÃO NEGATIVA',
  'PC - ENTRADA PRODUÇÃO',
  'PC - EXPEDIÇÃO CLIENTE',
  'AJUSTE DE ESTOQUE',
];

const ControleEstoqueView = ({
  items = [],
  stockMovements = [],
  pvrs = [],
  orders = [],
  cqs = [],
  purchaseOrders = [],
  initialItemCode = '',
  currentUser = null,
  onUpdateItems,
  onUpdateMovements,
  onUpdateCqs,
  onOpenPVR,
}) => {
  const todayStr = new Date().toLocaleDateString('pt-BR');

  const [selectedCode, setSelectedCode] = useState(initialItemCode || (items[0]?.codigo ?? ''));
  const [activeTab, setActiveTab] = useState('estoque'); // 'estoque' | 'pvrs' | 'ordens' | 'certificados' | 'oc'

  // Dados editáveis do Item selecionado no painel central "Dados do Item"
  const [itemData, setItemData] = useState({
    id: '',
    codigo: '',
    descricao: '',
    tipo: 'MATÉRIA-PRIMA',
    unidade: 'M',
    estoqueReal: '0,00',
    estoqueAlocado: '0,00',
    estoqueTransito: '0,00',
    estoqueLivre: '0,00',
    amostragem: '',
    pesoAmostra: '',
    qtEmbalagem: '',
    armazenagem: 'EXPED',
  });

  // Inclusão de Movimento de Estoque
  const [movForm, setMovForm] = useState({
    acaoGeradora: '',
    data: todayStr,
    quantidade: '',
    tipoMovimento: 'REAL',
    pvr: '',
    ordem: '',
    oc: '',
    nf: '',
    numCq: '',
    cqId: '',
    obs: '',
  });

  // Modais dos botões laterais
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCadastroAuxiliarModal, setShowCadastroAuxiliarModal] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    codigo: '',
    descricao: '',
    tipo: 'MATÉRIA-PRIMA',
    unidade: 'M',
    estoqueReal: '0,00',
    estoqueAlocado: '0,00',
    estoqueTransito: '0,00',
    amostragem: '',
    pesoAmostra: '',
    qtEmbalagem: '',
    armazenagem: 'EXPED',
  });

  const [showCqModal, setShowCqModal] = useState(false);
  const [cqForm, setCqForm] = useState({
    numero: '',
    fornecedor: '',
    corrida: '',
    nf: '',
    status: 'APROVADO',
  });

  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    if (initialItemCode && items.some((i) => i.codigo === initialItemCode)) {
      setSelectedCode(initialItemCode);
    } else if (!selectedCode && items.length > 0) {
      setSelectedCode(items[0].codigo);
    }
  }, [initialItemCode, items, selectedCode]);

  const selectedItem = useMemo(() => {
    return items.find((i) => i.codigo === selectedCode) || null;
  }, [items, selectedCode]);

  useEffect(() => {
    if (selectedItem) {
      const real = parseFloat(String(selectedItem.estoque ?? selectedItem.estoqueReal ?? 0).replace(',', '.')) || 0;
      const aloc = parseFloat(String(selectedItem.reserva ?? selectedItem.estoqueAlocado ?? 0).replace(',', '.')) || 0;
      const trans = parseFloat(String(selectedItem.estoqueTransito ?? 0).replace(',', '.')) || 0;
      const livre = (real - aloc + trans).toFixed(2).replace('.', ',');

      setItemData({
        id: selectedItem.id || '',
        codigo: selectedItem.codigo || '',
        descricao: selectedItem.descricao || '',
        tipo: selectedItem.tipo || 'MATÉRIA-PRIMA',
        unidade: (selectedItem.unidade || 'M').toUpperCase(),
        estoqueReal: String(selectedItem.estoque ?? selectedItem.estoqueReal ?? '0,00'),
        estoqueAlocado: String(selectedItem.reserva ?? selectedItem.estoqueAlocado ?? '0,00'),
        estoqueTransito: String(selectedItem.estoqueTransito ?? '0,00'),
        estoqueLivre: livre,
        amostragem: selectedItem.amostragem || '',
        pesoAmostra: selectedItem.pesoAmostra || '',
        qtEmbalagem: selectedItem.qtEmbalagem || '',
        armazenagem: selectedItem.armazenagem || selectedItem.localizacao || 'EXPED',
      });
    } else {
      setItemData({
        id: '',
        codigo: selectedCode || '',
        descricao: '',
        tipo: '',
        unidade: '',
        estoqueReal: '0,00',
        estoqueAlocado: '0,00',
        estoqueTransito: '0,00',
        estoqueLivre: '0,00',
        amostragem: '',
        pesoAmostra: '',
        qtEmbalagem: '',
        armazenagem: '',
      });
    }
  }, [selectedItem, selectedCode]);

  const itemMovements = useMemo(() => {
    if (!selectedItem) return stockMovements;
    return stockMovements.filter((m) => m.itemCodigo === selectedItem.codigo);
  }, [stockMovements, selectedItem]);

  const itemPvrs = useMemo(() => {
    if (!selectedItem) return pvrs;
    return pvrs.filter(
      (p) => p.produtoCodigo === selectedItem.codigo || p.mpCodigo === selectedItem.codigo
    );
  }, [pvrs, selectedItem]);

  const itemCqs = useMemo(() => {
    if (!selectedItem) return cqs;
    return cqs.filter((c) => c.itemCodigo === selectedItem.codigo);
  }, [cqs, selectedItem]);

  const itemOCs = useMemo(() => {
    if (!selectedItem) return purchaseOrders;
    return purchaseOrders.filter((oc) => oc.itemCodigo === selectedItem.codigo);
  }, [purchaseOrders, selectedItem]);

  const handleSaveCurrentItemChanges = () => {
    if (!itemData.codigo.trim()) return;
    if (selectedItem) {
      const updated = items.map((it) =>
        it.id === selectedItem.id
          ? {
              ...it,
              codigo: itemData.codigo.trim().toUpperCase(),
              descricao: itemData.descricao.trim().toUpperCase(),
              tipo: itemData.tipo.trim().toUpperCase(),
              unidade: itemData.unidade.trim().toUpperCase(),
              estoque: itemData.estoqueReal,
              estoqueReal: itemData.estoqueReal,
              reserva: itemData.estoqueAlocado,
              estoqueAlocado: itemData.estoqueAlocado,
              estoqueTransito: itemData.estoqueTransito,
              amostragem: itemData.amostragem,
              pesoAmostra: itemData.pesoAmostra,
              qtEmbalagem: itemData.qtEmbalagem,
              armazenagem: itemData.armazenagem,
            }
          : it
      );
      onUpdateItems && onUpdateItems(updated);
      notify(`Dados do item ${itemData.codigo} atualizados!`);
    } else {
      const nextId = items.reduce((m, i) => Math.max(m, Number(i.id) || 0), 0) + 1;
      const created = {
        id: nextId,
        codigo: itemData.codigo.trim().toUpperCase(),
        descricao: (itemData.descricao || 'NOVO ITEM').trim().toUpperCase(),
        tipo: itemData.tipo || 'MATÉRIA-PRIMA',
        unidade: itemData.unidade || 'M',
        estoque: itemData.estoqueReal || '0,00',
        estoqueReal: itemData.estoqueReal || '0,00',
        reserva: itemData.estoqueAlocado || '0,00',
        estoqueAlocado: itemData.estoqueAlocado || '0,00',
        estoqueTransito: itemData.estoqueTransito || '0,00',
        amostragem: itemData.amostragem || '',
        pesoAmostra: itemData.pesoAmostra || '',
        qtEmbalagem: itemData.qtEmbalagem || '',
        armazenagem: itemData.armazenagem || 'EXPED',
      };
      onUpdateItems && onUpdateItems([created, ...items]);
      setSelectedCode(created.codigo);
      notify(`Item ${created.codigo} cadastrado com sucesso!`);
    }
  };

  const handleIncludeMovement = (e) => {
    e.preventDefault();
    const targetCode = selectedItem?.codigo || itemData.codigo.trim().toUpperCase();
    if (!targetCode) {
      alert('Selecione ou cadastre um item antes de incluir um movimento de estoque.');
      return;
    }
    const delta = parseFloat(String(movForm.quantidade).replace(',', '.'));
    if (isNaN(delta) || delta === 0) {
      alert('Informe uma quantidade válida (ex: 6,00 ou -1,50).');
      return;
    }

    let currentItemObj = selectedItem;
    let updatedItemsList = [...items];

    if (!currentItemObj) {
      const nextId = items.reduce((m, i) => Math.max(m, Number(i.id) || 0), 0) + 1;
      currentItemObj = {
        id: nextId,
        codigo: targetCode,
        descricao: itemData.descricao || targetCode,
        tipo: itemData.tipo || 'MATÉRIA-PRIMA',
        unidade: itemData.unidade || 'M',
        estoque: '0,00',
        reserva: '0,00',
        armazenagem: itemData.armazenagem || 'EXPED',
      };
      updatedItemsList = [currentItemObj, ...updatedItemsList];
    }

    const currReal = parseFloat(String(currentItemObj.estoque || 0).replace(',', '.')) || 0;
    const currAloc = parseFloat(String(currentItemObj.reserva || 0).replace(',', '.')) || 0;

    const newReal = movForm.tipoMovimento === 'REAL' ? +(currReal + delta).toFixed(2) : currReal;
    const newAloc = movForm.tipoMovimento === 'ALOCADO' ? +(currAloc + delta).toFixed(2) : currAloc;

    const newMov = {
      id: Math.floor(100000 + Math.random() * 900000),
      pvr: movForm.pvr || '',
      op: movForm.ordem || '',
      oc: movForm.oc || '',
      nf: movForm.nf || '',
      dataHora: movForm.data || todayStr,
      usuario: currentUser?.name || 'Admin',
      itemCodigo: currentItemObj.codigo,
      qtdMov: delta.toFixed(2).replace('.', ','),
      unidade: (currentItemObj.unidade || 'M').toUpperCase(),
      realAloc: movForm.tipoMovimento || 'REAL',
      motivo: movForm.acaoGeradora || 'RECONCILIAÇÃO POSITIVA',
      cqId: movForm.cqId || '',
      cq: movForm.numCq || '',
      obs: movForm.obs.toUpperCase() || '',
      qtdEstoque: newReal.toFixed(2).replace('.', ','),
    };

    updatedItemsList = updatedItemsList.map((it) =>
      it.codigo === currentItemObj.codigo
        ? {
            ...it,
            estoque: newReal.toFixed(2).replace('.', ','),
            estoqueReal: newReal.toFixed(2).replace('.', ','),
            reserva: newAloc.toFixed(2).replace('.', ','),
            estoqueAlocado: newAloc.toFixed(2).replace('.', ','),
          }
        : it
    );

    onUpdateItems && onUpdateItems(updatedItemsList);
    onUpdateMovements && onUpdateMovements([newMov, ...stockMovements]);
    setSelectedCode(currentItemObj.codigo);

    setMovForm({
      acaoGeradora: '',
      data: todayStr,
      quantidade: '',
      tipoMovimento: 'REAL',
      pvr: '',
      ordem: '',
      oc: '',
      nf: '',
      numCq: '',
      cqId: '',
      obs: '',
    });
    notify('Movimento de estoque incluído com sucesso!');
  };

  const handleSaveNewItemModal = (e) => {
    e.preventDefault();
    if (!newItemForm.codigo.trim() || !newItemForm.descricao.trim()) return;
    const nextId = items.reduce((m, i) => Math.max(m, Number(i.id) || 0), 0) + 1;
    const created = {
      id: nextId,
      codigo: newItemForm.codigo.trim().toUpperCase(),
      descricao: newItemForm.descricao.trim().toUpperCase(),
      tipo: newItemForm.tipo.trim().toUpperCase(),
      unidade: newItemForm.unidade.trim().toUpperCase(),
      estoque: newItemForm.estoqueReal || '0,00',
      estoqueReal: newItemForm.estoqueReal || '0,00',
      reserva: newItemForm.estoqueAlocado || '0,00',
      estoqueAlocado: newItemForm.estoqueAlocado || '0,00',
      estoqueTransito: newItemForm.estoqueTransito || '0,00',
      amostragem: newItemForm.amostragem,
      pesoAmostra: newItemForm.pesoAmostra,
      qtEmbalagem: newItemForm.qtEmbalagem,
      armazenagem: newItemForm.armazenagem || 'EXPED',
    };
    onUpdateItems && onUpdateItems([created, ...items]);
    setSelectedCode(created.codigo);
    setShowCadastroAuxiliarModal(false);
    setNewItemForm({
      codigo: '',
      descricao: '',
      tipo: 'MATÉRIA-PRIMA',
      unidade: 'M',
      estoqueReal: '0,00',
      estoqueAlocado: '0,00',
      estoqueTransito: '0,00',
      amostragem: '',
      pesoAmostra: '',
      qtEmbalagem: '',
      armazenagem: 'EXPED',
    });
    notify(`Item ${created.codigo} cadastrado!`);
  };

  const handleSaveCq = (e) => {
    e.preventDefault();
    if (!cqForm.numero.trim()) return;
    const newCq = {
      id: Math.floor(1000 + Math.random() * 9000),
      numero: cqForm.numero.trim(),
      data: todayStr,
      itemCodigo: selectedItem?.codigo || itemData.codigo || '-',
      fornecedor: cqForm.fornecedor.toUpperCase() || '-',
      corrida: cqForm.corrida.toUpperCase() || '-',
      nf: cqForm.nf || '-',
      status: cqForm.status || 'APROVADO',
    };
    onUpdateCqs && onUpdateCqs([newCq, ...cqs]);
    setShowCqModal(false);
    setCqForm({ numero: '', fornecedor: '', corrida: '', nf: '', status: 'APROVADO' });
    notify(`Certificado CQ Nº ${newCq.numero} cadastrado!`);
  };

  const handleExportCsv = (title = 'movimentos') => {
    const headers = ['ID', 'PVR', 'OP', 'OC', 'NF', 'Data', 'Usuario', 'Item', 'Quant', 'Un', 'Real/Aloc', 'Acao Geradora', 'CQID', 'CQ N', 'Observacoes'];
    const rows = itemMovements.map((m) => [
      m.id,
      m.pvr || '',
      m.op || '',
      m.oc || '',
      m.nf || '',
      m.dataHora || '',
      `"${m.usuario || ''}"`,
      `"${m.itemCodigo || ''}"`,
      m.qtdMov || '',
      m.unidade || 'M',
      m.realAloc || 'REAL',
      `"${m.motivo || ''}"`,
      m.cqId || '',
      m.cq || '',
      `"${m.obs || ''}"`,
    ]);
    const csv = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sgv-${title}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#F8FAFC] px-5 py-4 space-y-4 w-full">
      {/* Banner de Título superior igual à estrutura da foto */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white text-slate-900 border border-slate-200/90 px-5 py-2 rounded-xl text-sm font-bold tracking-wide shadow-2xs">
            SGV - Controle de Estoque
          </div>
          {toast && (
            <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </div>

      {/* PARTE SUPERIOR: 3 Colunas idênticas à foto (Seletor de Código | Dados do Item | Painel de 10 Botões) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch shrink-0">
        {/* Coluna 1 (Esquerda): Digite o código abaixo ou procure o item */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex flex-col justify-center space-y-3">
          <p className="text-[11px] font-semibold text-slate-600 text-center leading-relaxed">
            Digite o código abaixo ou procure o item utilizando &quot;Item Código&quot; ao lado.
          </p>
          <div className="space-y-2">
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="w-full px-3 py-2 bg-amber-50/70 border border-amber-300/90 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="">-- Selecionar Item --</option>
              {items.map((it) => (
                <option key={it.id || it.codigo} value={it.codigo}>
                  {it.codigo}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Ou digite o código..."
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Coluna 2 (Centro): Dados do Item */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col">
          <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2.5 text-xs font-bold tracking-wide flex items-center justify-between">
            <span>Dados do Item</span>
            <button
              type="button"
              onClick={handleSaveCurrentItemChanges}
              className="text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-lg transition cursor-pointer"
            >
              Salvar Dados do Item
            </button>
          </div>

          <div className="p-3.5 space-y-2 text-xs flex-1 flex flex-col justify-center">
            {/* Linha 1: Item código | Id. */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Item código:
              </label>
              <div className="col-span-5">
                <input
                  type="text"
                  value={itemData.codigo}
                  onChange={(e) => setItemData({ ...itemData, codigo: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                Id.:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.id}
                  readOnly
                  className="w-full px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-center font-mono text-slate-600"
                />
              </div>
            </div>

            {/* Linha 2: Item descrição */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Item descrição:
              </label>
              <div className="col-span-9">
                <input
                  type="text"
                  value={itemData.descricao}
                  onChange={(e) => setItemData({ ...itemData, descricao: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Linha 3: Item tipo | Un. */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Item tipo:
              </label>
              <div className="col-span-5">
                <input
                  type="text"
                  value={itemData.tipo}
                  onChange={(e) => setItemData({ ...itemData, tipo: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                Un.:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.unidade}
                  onChange={(e) => setItemData({ ...itemData, unidade: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-bold text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Linha 4: Estoque - Real | Estoque - Alocado */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Estoque - Real:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.estoqueReal}
                  onChange={(e) => setItemData({ ...itemData, estoqueReal: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right font-bold text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Estoque - Alocado:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.estoqueAlocado}
                  onChange={(e) => setItemData({ ...itemData, estoqueAlocado: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right font-bold text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Linha 5: Estoque - Em trânsito | Estoque - Livre/Falta */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Estoque - Em trânsito:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.estoqueTransito}
                  onChange={(e) => setItemData({ ...itemData, estoqueTransito: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Estoque - Livre/Falta:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.estoqueLivre}
                  readOnly
                  className="w-full px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-right font-bold text-slate-800"
                />
              </div>
            </div>

            {/* Linha 6: Amostragem | Peso Amostra */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Amostragem:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.amostragem}
                  onChange={(e) => setItemData({ ...itemData, amostragem: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Peso Amostra:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.pesoAmostra}
                  onChange={(e) => setItemData({ ...itemData, pesoAmostra: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Linha 7: Qt. p/ Embalagem | Armazenagem */}
            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Qt. p/ Embalagem:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.qtEmbalagem}
                  onChange={(e) => setItemData({ ...itemData, qtEmbalagem: e.target.value })}
                  className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                Armazenagem:
              </label>
              <div className="col-span-3">
                <input
                  type="text"
                  value={itemData.armazenagem}
                  onChange={(e) => setItemData({ ...itemData, armazenagem: e.target.value })}
                  className="w-full px-2.5 py-1 bg-amber-50/70 border border-amber-300/80 rounded-lg text-xs text-center font-bold text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Coluna 3 (Direita): Painel com os 10 botões distribuídos em 3 sub-colunas (4 + 4 + 2) */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex items-center">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
            {/* Sub-coluna 1 (4 botões) */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Search size={14} />
                </div>
                <span className="leading-tight">Procurar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('estoque');
                  handleExportCsv('movimentos-estoque');
                }}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet size={14} />
                </div>
                <span className="leading-tight">Movimentos de Estoque</span>
              </button>

              <button
                type="button"
                onClick={() => handleExportCsv('estoque-consolidado')}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet size={14} />
                </div>
                <span className="leading-tight">Estoque Consolidado</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCadastroAuxiliarModal(true)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
                  <FolderPlus size={14} />
                </div>
                <span className="leading-tight">Cadastro Auxiliar</span>
              </button>
            </div>

            {/* Sub-coluna 2 (4 botões) */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setActiveTab('pvrs')}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <FileText size={14} />
                </div>
                <span className="leading-tight">PVRs Abertos</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ordens')}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <Layers size={14} />
                </div>
                <span className="leading-tight">Ordens Abertas</span>
              </button>

              <button
                type="button"
                onClick={() => notify('Função Substitui MP em OP selecionada.')}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <RefreshCw size={14} />
                </div>
                <span className="leading-tight">Substitui MP em OP</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('oc')}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <ShoppingCart size={14} />
                </div>
                <span className="leading-tight">OC por Fornecedor</span>
              </button>
            </div>

            {/* Sub-coluna 3 (2 botões) */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowCqModal(true)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileCheck size={14} />
                </div>
                <span className="leading-tight">Incluir CQ de MP</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('certificados')}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 flex items-center gap-2.5 transition cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <FileCheck size={14} />
                </div>
                <span className="leading-tight">CQs por NF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PARTE INFERIOR: Abas (Estoque | PVRs | Ordens | Certificados | Ordem de Compra) */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Barra de Abas estilo Fichário */}
        <div className="flex items-center gap-1 px-1">
          {[
            { id: 'estoque', label: 'Estoque' },
            { id: 'pvrs', label: 'PVRs' },
            { id: 'ordens', label: 'Ordens' },
            { id: 'certificados', label: 'Certificados' },
            { id: 'oc', label: 'Ordem de Compra' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-t-xl text-xs font-bold border-t border-x transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 border-slate-200/90 -mb-px z-10'
                  : 'bg-slate-100 text-slate-500 border-transparent hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Container do Conteúdo da Aba */}
        <div className="flex-1 bg-white rounded-b-2xl rounded-tr-2xl border border-slate-200/80 shadow-2xs p-4 space-y-4 flex flex-col min-h-[380px]">
          {activeTab === 'estoque' && (
            <>
              {/* Painel: Inclusão de Movimento de Estoque */}
              <div className="border border-slate-200/80 rounded-xl overflow-hidden max-w-4xl">
                <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                  Inclusão de Movimento de Estoque
                </div>
                <form
                  onSubmit={handleIncludeMovement}
                  className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch text-xs"
                >
                  <div className="md:col-span-10 space-y-2">
                    {/* Linha 1: Ação Geradora | Data */}
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                        Ação Geradora:
                      </label>
                      <div className="col-span-6">
                        <select
                          value={movForm.acaoGeradora}
                          onChange={(e) => setMovForm({ ...movForm, acaoGeradora: e.target.value })}
                          className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        >
                          <option value="">-- Selecione --</option>
                          {ACOES_GERADORAS.map((ac) => (
                            <option key={ac} value={ac}>
                              {ac}
                            </option>
                          ))}
                        </select>
                      </div>
                      <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                        Data:
                      </label>
                      <div className="col-span-3">
                        <input
                          type="text"
                          value={movForm.data}
                          onChange={(e) => setMovForm({ ...movForm, data: e.target.value })}
                          className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Linha 2: Quantidade | Tipo Movimento */}
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                        Quantidade:
                      </label>
                      <div className="col-span-3">
                        <input
                          type="text"
                          placeholder="0,00"
                          value={movForm.quantidade}
                          onChange={(e) => setMovForm({ ...movForm, quantidade: e.target.value })}
                          className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <label className="col-span-3 text-right font-semibold text-slate-600 text-[11px]">
                        Tipo Movimento:
                      </label>
                      <div className="col-span-4">
                        <select
                          value={movForm.tipoMovimento}
                          onChange={(e) =>
                            setMovForm({ ...movForm, tipoMovimento: e.target.value })
                          }
                          className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        >
                          <option value="REAL">REAL</option>
                          <option value="ALOCADO">ALOCADO</option>
                          <option value="EM TRÂNSITO">EM TRÂNSITO</option>
                        </select>
                      </div>
                    </div>

                    {/* Linha 3: PVR | Ordem | OC | NF */}
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                        PVR:
                      </label>
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={movForm.pvr}
                          onChange={(e) => setMovForm({ ...movForm, pvr: e.target.value })}
                          className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                        Ordem:
                      </label>
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={movForm.ordem}
                          onChange={(e) => setMovForm({ ...movForm, ordem: e.target.value })}
                          className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                        OC:
                      </label>
                      <div className="col-span-1">
                        <input
                          type="text"
                          value={movForm.oc}
                          onChange={(e) => setMovForm({ ...movForm, oc: e.target.value })}
                          className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                        NF:
                      </label>
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={movForm.nf}
                          onChange={(e) => setMovForm({ ...movForm, nf: e.target.value })}
                          className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Linha 4: Nº CQ | ID | Obs */}
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <label className="col-span-2 text-right font-semibold text-slate-600 text-[11px]">
                        Nº CQ:
                      </label>
                      <div className="col-span-3">
                        <select
                          value={movForm.numCq}
                          onChange={(e) => {
                            const found = cqs.find((c) => c.numero === e.target.value);
                            setMovForm({
                              ...movForm,
                              numCq: e.target.value,
                              cqId: found ? String(found.id) : movForm.cqId,
                            });
                          }}
                          className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        >
                          <option value="">-- CQ --</option>
                          {cqs.map((c) => (
                            <option key={c.id} value={c.numero}>
                              {c.numero}
                            </option>
                          ))}
                        </select>
                      </div>
                      <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                        ID:
                      </label>
                      <div className="col-span-1">
                        <input
                          type="text"
                          value={movForm.cqId}
                          onChange={(e) => setMovForm({ ...movForm, cqId: e.target.value })}
                          className="w-full px-2 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-600"
                        />
                      </div>
                      <label className="col-span-1 text-right font-semibold text-slate-600 text-[11px]">
                        Obs:
                      </label>
                      <div className="col-span-4">
                        <input
                          type="text"
                          value={movForm.obs}
                          onChange={(e) => setMovForm({ ...movForm, obs: e.target.value })}
                          className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Botão alto à direita: Incluir Movimento de Estoque */}
                  <div className="md:col-span-2 flex">
                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold p-3 flex items-center justify-center text-center leading-snug shadow-xs transition cursor-pointer"
                    >
                      Incluir Movimento de Estoque
                    </button>
                  </div>
                </form>
              </div>

              {/* Painel: Histórico de Movimentos de Estoque */}
              <div className="flex-1 border border-slate-200/80 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                  Histórico de Movimentos de Estoque
                </div>
                <div className="flex-1 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                        <th className="py-2 px-2.5 border-r border-slate-200">ID</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">PVR</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">OP</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">OC</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">NF</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">Data</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">Usuário</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">Item</th>
                        <th className="py-2 px-2.5 border-r border-slate-200 text-right">Quant. / Un</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">Real/Aloc.</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">Ação Geradora</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">CQID</th>
                        <th className="py-2 px-2.5 border-r border-slate-200">CQ Nº</th>
                        <th className="py-2 px-2.5">Observações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {itemMovements.length === 0 ? (
                        <tr>
                          <td colSpan={14} className="py-10 text-center text-slate-400">
                            Nenhum movimento de estoque registrado.
                          </td>
                        </tr>
                      ) : (
                        itemMovements.map((m) => {
                          const isNeg = String(m.qtdMov || '').startsWith('-');
                          return (
                            <tr key={m.id} className="hover:bg-slate-50">
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-mono text-slate-600">
                                {m.id}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-mono">
                                {m.pvr && m.pvr !== '-' ? m.pvr : ''}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-mono underline text-slate-700">
                                {m.op && m.op !== '-' ? m.op : ''}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-mono">
                                {m.oc && m.oc !== '-' ? m.oc : ''}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-mono">
                                {m.nf && m.nf !== '-' ? m.nf : ''}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100">
                                {m.dataHora}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100">
                                {m.usuario}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-mono font-semibold text-slate-900">
                                {m.itemCodigo}
                              </td>
                              <td
                                className={`py-1.5 px-2.5 border-r border-slate-100 text-right font-bold ${
                                  isNeg ? 'text-rose-600' : 'text-slate-900'
                                }`}
                              >
                                {m.qtdMov} {m.unidade || itemData.unidade || 'M'}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 font-semibold">
                                {m.realAloc || 'REAL'}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100">
                                {m.motivo}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100 underline">
                                {m.cqId || ''}
                              </td>
                              <td className="py-1.5 px-2.5 border-r border-slate-100">
                                {m.cq && m.cq !== '-' ? m.cq : ''}
                              </td>
                              <td className="py-1.5 px-2.5 text-slate-700">{m.obs || ''}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'pvrs' && (
            <div className="border border-slate-200/80 rounded-xl overflow-hidden flex-1">
              <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                PVRs Abertos / Vinculados
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                    <th className="py-2 px-3">PVR Nº</th>
                    <th className="py-2 px-3">Cliente</th>
                    <th className="py-2 px-3">Nº Pedido</th>
                    <th className="py-2 px-3">Produto</th>
                    <th className="py-2 px-3 text-right">Quant.</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemPvrs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        Nenhuma PVR encontrada.
                      </td>
                    </tr>
                  ) : (
                    itemPvrs.map((p) => (
                      <tr key={p.numero} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-bold">{p.numero}</td>
                        <td className="py-2 px-3">{p.cliente}</td>
                        <td className="py-2 px-3">{p.pedidoCliente}</td>
                        <td className="py-2 px-3 font-mono">{p.produtoCodigo}</td>
                        <td className="py-2 px-3 text-right font-bold">{p.qtdPedida}</td>
                        <td className="py-2 px-3">{p.statusAtual}</td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => onOpenPVR && onOpenPVR(p.numero)}
                            className="text-slate-900 font-bold hover:underline cursor-pointer"
                          >
                            Abrir PVR
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'ordens' && (
            <div className="border border-slate-200/80 rounded-xl overflow-hidden flex-1">
              <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                Ordens de Produção (OPs)
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                    <th className="py-2 px-3">OP Nº</th>
                    <th className="py-2 px-3">PVR</th>
                    <th className="py-2 px-3">Produto</th>
                    <th className="py-2 px-3 text-right">Quantidade</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pvrs.filter((p) => p.opNumero).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        Nenhuma Ordem de Produção aberta.
                      </td>
                    </tr>
                  ) : (
                    pvrs
                      .filter((p) => p.opNumero)
                      .map((p) => (
                        <tr key={p.numero} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-bold">{p.opNumero}</td>
                          <td className="py-2 px-3">{p.numero}</td>
                          <td className="py-2 px-3 font-mono">{p.produtoCodigo}</td>
                          <td className="py-2 px-3 text-right font-bold">{p.qtdPedida}</td>
                          <td className="py-2 px-3">{p.statusAtual}</td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'certificados' && (
            <div className="border border-slate-200/80 rounded-xl overflow-hidden flex-1">
              <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                Certificados de Qualidade (CQs)
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                    <th className="py-2 px-3">CQID</th>
                    <th className="py-2 px-3">CQ Nº</th>
                    <th className="py-2 px-3">Data</th>
                    <th className="py-2 px-3">Item</th>
                    <th className="py-2 px-3">Fornecedor</th>
                    <th className="py-2 px-3">NF</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemCqs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        Nenhum Certificado de Qualidade (CQ) registrado.
                      </td>
                    </tr>
                  ) : (
                    itemCqs.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono">{c.id}</td>
                        <td className="py-2 px-3 font-bold">{c.numero}</td>
                        <td className="py-2 px-3">{c.data}</td>
                        <td className="py-2 px-3 font-mono">{c.itemCodigo}</td>
                        <td className="py-2 px-3">{c.fornecedor}</td>
                        <td className="py-2 px-3">{c.nf}</td>
                        <td className="py-2 px-3 font-semibold text-emerald-700">{c.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'oc' && (
            <div className="border border-slate-200/80 rounded-xl overflow-hidden flex-1">
              <div className="bg-white border-b border-slate-100 text-slate-900 px-4 py-2 text-xs font-bold">
                Ordens de Compra por Fornecedor
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                    <th className="py-2 px-3">OC Nº</th>
                    <th className="py-2 px-3">Fornecedor</th>
                    <th className="py-2 px-3">Item</th>
                    <th className="py-2 px-3 text-right">Quant.</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemOCs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        Nenhuma Ordem de Compra registrada.
                      </td>
                    </tr>
                  ) : (
                    itemOCs.map((oc) => (
                      <tr key={oc.id || oc.numero} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-bold">{oc.numero}</td>
                        <td className="py-2 px-3">{oc.fornecedor}</td>
                        <td className="py-2 px-3 font-mono">{oc.itemCodigo}</td>
                        <td className="py-2 px-3 text-right">{oc.quantidade}</td>
                        <td className="py-2 px-3">{oc.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Procurar Item */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold">Procurar Item no Estoque</h3>
              <button
                type="button"
                onClick={() => setShowSearchModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <input
                type="text"
                placeholder="Digite código ou descrição..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {items
                  .filter(
                    (it) =>
                      !searchQuery.trim() ||
                      (it.codigo || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                      (it.descricao || '').toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((it) => (
                    <button
                      key={it.id || it.codigo}
                      type="button"
                      onClick={() => {
                        setSelectedCode(it.codigo);
                        setShowSearchModal(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                    >
                      <div>
                        <span className="font-mono font-bold text-slate-900">{it.codigo}</span>
                        <span className="ml-2 text-slate-600">{it.descricao}</span>
                      </div>
                      <span className="font-bold text-emerald-700">
                        {it.estoque || '0,00'} {it.unidade || 'M'}
                      </span>
                    </button>
                  ))}
                {items.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Nenhum item cadastrado. Use &quot;Cadastro Auxiliar&quot; para incluir itens.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Cadastro Auxiliar (Novo Item) */}
      {showCadastroAuxiliarModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold">Cadastro Auxiliar — Novo Item</h3>
              <button
                type="button"
                onClick={() => setShowCadastroAuxiliarModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveNewItemModal} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Item Código *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 00AG.00.00300"
                    value={newItemForm.codigo}
                    onChange={(e) => setNewItemForm({ ...newItemForm, codigo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Tipo / Un.</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newItemForm.tipo}
                      onChange={(e) => setNewItemForm({ ...newItemForm, tipo: e.target.value })}
                      className="w-2/3 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      value={newItemForm.unidade}
                      onChange={(e) => setNewItemForm({ ...newItemForm, unidade: e.target.value })}
                      className="w-1/3 px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-center font-bold"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Item Descrição *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: AÇO PRATA Ø 3,0 MM"
                  value={newItemForm.descricao}
                  onChange={(e) => setNewItemForm({ ...newItemForm, descricao: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Estoque - Real</label>
                  <input
                    type="text"
                    value={newItemForm.estoqueReal}
                    onChange={(e) =>
                      setNewItemForm({ ...newItemForm, estoqueReal: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Armazenagem</label>
                  <input
                    type="text"
                    value={newItemForm.armazenagem}
                    onChange={(e) =>
                      setNewItemForm({ ...newItemForm, armazenagem: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCadastroAuxiliarModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer"
                >
                  Salvar Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Incluir CQ de MP */}
      {showCqModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-white border-b border-slate-100 text-slate-900 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold">Incluir CQ de MP</h3>
              <button
                type="button"
                onClick={() => setShowCqModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveCq} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nº CQ *</label>
                <input
                  type="text"
                  required
                  value={cqForm.numero}
                  onChange={(e) => setCqForm({ ...cqForm, numero: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Fornecedor</label>
                <input
                  type="text"
                  value={cqForm.fornecedor}
                  onChange={(e) => setCqForm({ ...cqForm, fornecedor: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nota Fiscal (NF)</label>
                  <input
                    type="text"
                    value={cqForm.nf}
                    onChange={(e) => setCqForm({ ...cqForm, nf: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Corrida / Lote</label>
                  <input
                    type="text"
                    value={cqForm.corrida}
                    onChange={(e) => setCqForm({ ...cqForm, corrida: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCqModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer"
                >
                  Incluir CQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControleEstoqueView;