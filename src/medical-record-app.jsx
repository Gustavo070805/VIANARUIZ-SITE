import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import AuthPage from './components/AuthPage';
import FinancialDashboard from './components/FinancialDashboard';
import NotificationModal from './components/NotificationModal';
import UsersManagementView from './components/UsersManagementView';
import MFASetupModal from './components/MFASetupModal';
import InsercaoPedidoView from './components/InsercaoPedidoView';
import FichaPVRView from './components/FichaPVRView';
import ControleEstoqueView from './components/ControleEstoqueView';
import { loadFactoryData, saveFactoryData } from './utils/factoryData';

const AUTH_STORAGE_KEY = 'medical_records_auth_user';

export const ROLE_ALLOWED_VIEWS = {
  admin: ['dashboard', 'pedidos', 'pvr', 'estoque', 'billing', 'users'],
  doctor: ['dashboard', 'pedidos', 'pvr', 'estoque'],
  reception: ['dashboard', 'pedidos', 'pvr', 'estoque'],
  billing: ['dashboard', 'billing', 'pedidos', 'pvr'],
};

const MedicalRecordApp = () => {
  // Estado do Usuário Autenticado
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(AUTH_STORAGE_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      console.error('Erro ao ler usuário salvo:', e);
      return null;
    }
  });

  const handleLogout = (confirm = true) => {
    if (!confirm || window.confirm('Deseja realmente sair da sua conta?')) {
      setCurrentUser(null);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  // Base de Dados Industrial (ViGuCorp) sincronizada com Redis Cloud
  const [factoryState, setFactoryState] = useState(() => loadFactoryData());
  const [syncStatus, setSyncStatus] = useState('synced');

  const syncFactoryToRedis = async (dataToSave) => {
    setSyncStatus('saving');
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/factory', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          data: dataToSave,
          userId: currentUser?.id || 'gustavo',
          userName: currentUser?.name || currentUser?.email || 'gustavo',
        }),
      });
      if (res.ok) {
        setSyncStatus('synced');
      } else {
        setSyncStatus('offline');
      }
    } catch (err) {
      console.warn('Falha ao sincronizar com Redis Cloud:', err);
      setSyncStatus('offline');
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function loadFromRedis() {
      try {
        const headers = currentUser?.token
          ? { Authorization: `Bearer ${currentUser.token}` }
          : {};
        const res = await fetch('/api/factory', { headers });
        if (res.ok) {
          const json = await res.json();
          if (json?.data && Array.isArray(json.data.items)) {
            if (isMounted) {
              setFactoryState(json.data);
              saveFactoryData(json.data);
              setSyncStatus('synced');
            }
          }
        } else {
          if (isMounted) setSyncStatus('offline');
        }
      } catch (err) {
        console.warn('Redis remoto indisponível, usando cache local:', err);
        if (isMounted) setSyncStatus('offline');
      }
    }
    loadFromRedis();
    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const updateFactoryData = (updater) => {
    setFactoryState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveFactoryData(next);
      syncFactoryToRedis(next);
      return next;
    });
  };

  // Navegação Lateral Exclusiva
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedPvrNumber, setSelectedPvrNumber] = useState('');
  const [selectedItemCode, setSelectedItemCode] = useState('');

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isMFAModalOpen, setIsMFAModalOpen] = useState(false);
  const [accessRequests, setAccessRequests] = useState([]);
  const [allClinicUsers, setAllClinicUsers] = useState([]);

  const handleNavigate = (view) => {
    setActiveView(view);
  };

  // Buscar solicitações de acesso e usuários do sistema (somente admin)
  const fetchAccessRequests = async () => {
    if (currentUser?.role !== 'admin') {
      setAccessRequests([]);
      setAllClinicUsers([]);
      return;
    }

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'get_access_requests' }),
      });

      if (res.status === 401) {
        handleLogout(false);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        const pending = data.requests || [];
        const allUsers = data.allUsers || [];
        setAccessRequests(pending);
        setAllClinicUsers(allUsers);

        if (currentUser) {
          const fresh = allUsers.find(
            (u) => u.id === currentUser.id || (u.email && u.email.toLowerCase() === currentUser.email?.toLowerCase())
          );
          if (fresh && (fresh.role !== currentUser.role || fresh.status !== currentUser.status)) {
            const updatedUser = { ...currentUser, role: fresh.role, status: fresh.status };
            setCurrentUser(updatedUser);
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
          }
        }
      }
    } catch (err) {
      console.warn('Falha ao consultar solicitações de acesso:', err);
    }
  };

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      setAccessRequests([]);
      setAllClinicUsers([]);
      return;
    }
    fetchAccessRequests();
    const interval = setInterval(fetchAccessRequests, 20000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const handleApproveAccess = async (targetUserId, assignedRole = 'doctor') => {
    const headers = {
      'Content-Type': 'application/json',
      ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
    };
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'approve_access',
        targetUserId,
        assignedRole,
        reviewerName: currentUser?.name || 'Administrador Autorizado',
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Erro ao aprovar acesso.');
    }
    await fetchAccessRequests();
  };

  const handleRejectAccess = async (targetUserId) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
    };
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'reject_access',
        targetUserId,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Erro ao recusar acesso.');
    }
    await fetchAccessRequests();
  };

  const handleUpdateUser = async (targetUserId, { newName, newRole, newStatus }) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'update_user',
          targetUserId,
          requesterUserId: currentUser?.id,
          newName,
          newRole,
          newStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Falha ao atualizar dados do usuário.' };
      }

      await fetchAccessRequests();

      if (currentUser && currentUser.id === targetUserId && data.user) {
        const updated = {
          ...currentUser,
          name: data.user.name,
          role: data.user.role,
          status: data.user.status,
        };
        setCurrentUser(updated);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      }

      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message || 'Erro ao atualizar usuário.' };
    }
  };

  const handleDeleteUser = async (targetUserId) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'delete_user',
          targetUserId,
          requesterUserId: currentUser?.id,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Falha ao excluir usuário do banco.' };
      }

      await fetchAccessRequests();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Erro ao excluir usuário.' };
    }
  };

  const handleAdminResetPassword = async (targetUserId, newPassword) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'admin_reset_user_password',
          targetUserId,
          requesterUserId: currentUser?.id,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Falha ao redefinir senha do usuário.' };
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Erro de conexão ao redefinir senha.' };
    }
  };

  const handleAdminResetMFA = async (targetUserId) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'admin_reset_user_mfa',
          targetUserId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Falha ao desativar 2FA do usuário.' };
      }
      await fetchAccessRequests();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Erro ao desativar 2FA.' };
    }
  };

  const handleFetchAuditLogs = async () => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {}),
      };
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'get_audit_logs',
          requesterUserId: currentUser?.id,
        }),
      });

      const data = await res.json();
      if (res.ok && data.logs) {
        return data.logs;
      }
      return [];
    } catch (err) {
      console.error('Erro ao buscar logs de auditoria:', err);
      return [];
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  };

  if (!currentUser) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="h-screen overflow-hidden bg-[#F8FAFC] flex font-sans text-slate-900">
      {/* Menu Lateral Único (Estilo Limpo e Moderno) */}
      <Sidebar
        activeView={activeView}
        setActiveView={(v) => handleNavigate(v)}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        pvrCount={(factoryState.pvrs || []).length}
        user={currentUser}
        syncStatus={syncStatus}
        onLogout={handleLogout}
        pendingAccessCount={
          currentUser?.role === 'admin'
            ? accessRequests.filter((r) => r.status === 'pending').length
            : 0
        }
        onOpenNotifications={() => setIsNotificationModalOpen(true)}
        onOpenMFASetup={() => setIsMFAModalOpen(true)}
      />

      {/* Área Principal Limpa (Sem barra superior duplicada) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[#F8FAFC]">
          {/* 1. DASHBOARD */}
          {activeView === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              pvrs={factoryState.pvrs}
              items={factoryState.items}
              orders={factoryState.orders}
              stockMovements={factoryState.stockMovements}
              onNavigate={(target) => handleNavigate(target)}
              onOpenPVR={(pvrNum) => {
                setSelectedPvrNumber(String(pvrNum));
                setActiveView('pvr');
              }}
            />
          )}

          {/* 2. CONTROLE DE ESTOQUE */}
          {activeView === 'estoque' && (
            <ControleEstoqueView
              items={factoryState.items}
              stockMovements={factoryState.stockMovements}
              pvrs={factoryState.pvrs}
              orders={factoryState.orders}
              cqs={factoryState.cqs}
              purchaseOrders={factoryState.purchaseOrders}
              initialItemCode={selectedItemCode}
              currentUser={currentUser}
              onUpdateItems={(newItems) => updateFactoryData({ items: newItems })}
              onUpdateMovements={(newMovements) =>
                updateFactoryData({ stockMovements: newMovements })
              }
              onUpdateCqs={(newCqs) => updateFactoryData({ cqs: newCqs })}
              onOpenPVR={(pvrNum) => {
                setSelectedPvrNumber(String(pvrNum));
                setActiveView('pvr');
              }}
            />
          )}

          {/* 3. INSERÇÃO DE PEDIDOS */}
          {activeView === 'pedidos' && (
            <InsercaoPedidoView
              companies={factoryState.companies}
              items={factoryState.items}
              orders={factoryState.orders}
              pvrs={factoryState.pvrs}
              currentUser={currentUser}
              onSaveOrder={(newOrder, generatedPvrs) => {
                updateFactoryData((prev) => ({
                  ...prev,
                  orders: [newOrder, ...(prev.orders || [])],
                  pvrs: [...(generatedPvrs || []), ...(prev.pvrs || [])],
                }));
              }}
              onAddCompany={(newComp) => {
                updateFactoryData((prev) => ({
                  ...prev,
                  companies: [...(prev.companies || []), newComp],
                }));
              }}
              onAddItem={(newItem) => {
                updateFactoryData((prev) => ({
                  ...prev,
                  items: [...(prev.items || []), newItem],
                }));
              }}
              onOpenPVR={(pvrNum) => {
                setSelectedPvrNumber(String(pvrNum));
                setActiveView('pvr');
              }}
            />
          )}

          {/* 4. FICHAS PVR */}
          {activeView === 'pvr' && (
            <FichaPVRView
              pvrs={factoryState.pvrs}
              items={factoryState.items}
              stockMovements={factoryState.stockMovements}
              cqs={factoryState.cqs}
              initialPvrNumber={selectedPvrNumber}
              currentUser={currentUser}
              onUpdatePvrs={(newPvrs) => updateFactoryData({ pvrs: newPvrs })}
              onUpdateItems={(newItems) => updateFactoryData({ items: newItems })}
              onOpenEstoqueItem={(codigo) => {
                setSelectedItemCode(codigo);
                setActiveView('estoque');
              }}
            />
          )}

          {/* 5. FINANCEIRO */}
          {activeView === 'billing' && (
            <div className="px-6 py-5 flex-1 flex flex-col min-h-0 max-w-[1600px] w-full mx-auto">
              <FinancialDashboard
                orders={factoryState.orders}
                pvrs={factoryState.pvrs}
                items={factoryState.items}
              />
            </div>
          )}

          {/* 6. EQUIPE & ACESSOS */}
          {activeView === 'users' && (
            <div className="px-6 py-5 flex-1 flex flex-col min-h-0 max-w-[1600px] w-full mx-auto">
              <UsersManagementView
                users={allClinicUsers}
                currentUser={currentUser}
                onRefreshUsers={fetchAccessRequests}
                onUpdateUser={handleUpdateUser}
                onDeleteUser={handleDeleteUser}
                onAdminResetPassword={handleAdminResetPassword}
                onAdminResetMFA={handleAdminResetMFA}
                onFetchAuditLogs={handleFetchAuditLogs}
              />
            </div>
          )}
        </main>
      </div>

      {/* Modal Central de Notificações e Aprovação de Acessos */}
      <NotificationModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        requests={accessRequests}
        allUsers={allClinicUsers}
        onApprove={handleApproveAccess}
        onReject={handleRejectAccess}
        onOpenUsers={() => handleNavigate('users')}
        currentUser={currentUser}
      />

      {/* Modal de Configuração de Autenticação de Dois Fatores (2FA TOTP) */}
      <MFASetupModal
        isOpen={isMFAModalOpen}
        onClose={() => setIsMFAModalOpen(false)}
        currentUser={currentUser}
        onMFAStatusChanged={(enabled) => {
          const updated = { ...currentUser, mfaEnabled: enabled };
          setCurrentUser(updated);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
        }}
      />
    </div>
  );
};

export default MedicalRecordApp;
