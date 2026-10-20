import { getRedis } from './redisClient.js';
import { getAuthFromReq } from './auth.js';
import { recordAuditLog } from './securityUtils.js';
import { INITIAL_FACTORY_DATA } from '../src/utils/factoryData.js';

export const FACTORY_REDIS_KEY = 'sgv_vigucorp_factory_data';

export default async function handler(req, res) {
  const origin = req.headers?.origin || '*';
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Auth-Token');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const redis = getRedis();
  if (!redis) {
    return res.status(500).json({
      error: 'Conexão com o banco Redis indisponível.',
    });
  }

  const auth = getAuthFromReq(req);
  const ip =
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.socket?.remoteAddress ||
    'unknown';

  try {
    // ==========================================
    // GET: Carregar dados do SGV - ViGuCorp do Redis
    // ==========================================
    if (req.method === 'GET') {
      let data = await redis.get(FACTORY_REDIS_KEY);

      // Se o banco ainda não possuir os dados iniciais do SGV, semeia automaticamente
      if (!data || typeof data !== 'object' || !Array.isArray(data.items)) {
        data = INITIAL_FACTORY_DATA;
        await redis.set(FACTORY_REDIS_KEY, data);
      }

      return res.status(200).json({
        success: true,
        data,
      });
    }

    // ==========================================
    // POST: Salvar / Sincronizar dados do SGV - ViGuCorp no Redis
    // ==========================================
    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch {
          body = {};
        }
      }

      const payload = body?.data || body;
      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({
          error: 'Payload inválido para atualização dos dados industriais.',
        });
      }

      const existing = (await redis.get(FACTORY_REDIS_KEY)) || INITIAL_FACTORY_DATA;

      const updatedData = {
        companies: Array.isArray(payload.companies) ? payload.companies : existing.companies || [],
        items: Array.isArray(payload.items) ? payload.items : existing.items || [],
        stockMovements: Array.isArray(payload.stockMovements)
          ? payload.stockMovements
          : existing.stockMovements || [],
        pvrs: Array.isArray(payload.pvrs) ? payload.pvrs : existing.pvrs || [],
        orders: Array.isArray(payload.orders) ? payload.orders : existing.orders || [],
        cqs: Array.isArray(payload.cqs) ? payload.cqs : existing.cqs || [],
        purchaseOrders: Array.isArray(payload.purchaseOrders)
          ? payload.purchaseOrders
          : existing.purchaseOrders || [],
        updatedAt: new Date().toISOString(),
      };

      await redis.set(FACTORY_REDIS_KEY, updatedData);

      await recordAuditLog(redis, {
        userId: auth?.id || body?.userId || 'victor',
        userName: auth?.email || body?.userName || 'victor',
        userRole: auth?.role || 'admin',
        action: 'UPDATE_PATIENTS',
        details: `Dados SGV sincronizados no Redis (${updatedData.items.length} itens, ${updatedData.pvrs.length} PVRs, ${updatedData.stockMovements.length} mov. estoque)`,
        ip,
      });

      return res.status(200).json({
        success: true,
        updatedAt: updatedData.updatedAt,
      });
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (error) {
    console.error('Erro na API /api/factory Redis:', error);
    return res.status(500).json({
      error: 'Erro ao comunicar com o banco de dados Redis: ' + (error.message || ''),
    });
  }
}
