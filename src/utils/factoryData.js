// Estrutura de dados limpa para o sistema ViGuCorp (sem dados copiados das imagens)

export const INITIAL_COMPANIES = [];
export const INITIAL_ITEMS = [];
export const INITIAL_STOCK_MOVEMENTS = [];
export const INITIAL_PVRS = [];
export const INITIAL_ORDERS = [];
export const INITIAL_CQS = [];
export const INITIAL_PURCHASE_ORDERS = [];

export const INITIAL_FACTORY_DATA = {
  companies: INITIAL_COMPANIES,
  items: INITIAL_ITEMS,
  stockMovements: INITIAL_STOCK_MOVEMENTS,
  pvrs: INITIAL_PVRS,
  orders: INITIAL_ORDERS,
  cqs: INITIAL_CQS,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
};

const FACTORY_STORAGE_KEY = 'vigucorp_sgv_clean_v2';

export function loadFactoryData() {
  try {
    // Limpar chaves antigas que continham dados copiados das fotos
    localStorage.removeItem('vigucorp_sgv_data_v1');
    localStorage.removeItem('sgv_vigucorp_data_v1');

    const raw = localStorage.getItem(FACTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        companies: Array.isArray(parsed.companies) ? parsed.companies : [],
        items: Array.isArray(parsed.items) ? parsed.items : [],
        stockMovements: Array.isArray(parsed.stockMovements) ? parsed.stockMovements : [],
        pvrs: Array.isArray(parsed.pvrs) ? parsed.pvrs : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        cqs: Array.isArray(parsed.cqs) ? parsed.cqs : [],
        purchaseOrders: Array.isArray(parsed.purchaseOrders) ? parsed.purchaseOrders : [],
      };
    }
  } catch (e) {
    console.warn('Erro ao carregar dados locais da ViGuCorp:', e);
  }
  return INITIAL_FACTORY_DATA;
}

export function saveFactoryData(data) {
  try {
    localStorage.setItem(FACTORY_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Erro ao salvar dados locais da ViGuCorp:', e);
  }
}
