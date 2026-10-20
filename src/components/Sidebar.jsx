import React from 'react';
import {
  LayoutGrid,
  Package,
  DollarSign,
  ShieldCheck,
  ShoppingCart,
  FileText,
  Menu,
  Bell,
  Users,
  LogOut,
  Factory,
} from 'lucide-react';

const ROLE_LABELS = {
  admin: 'Administrador',
  doctor: 'Engenharia / PCP',
  reception: 'Vendas / Estoque',
  billing: 'Financeiro',
};

const ROLE_COLORS = {
  admin: 'bg-rose-500',
  doctor: 'bg-blue-500',
  reception: 'bg-emerald-500',
  billing: 'bg-amber-500',
};

const Sidebar = ({
  activeView = 'dashboard',
  setActiveView,
  isCollapsed = false,
  setIsCollapsed,
  pvrCount = 0,
  onOpenNotifications,
  pendingAccessCount = 0,
  user = null,
  onLogout = null,
  onOpenMFASetup = null,
}) => {
  const userRole = user?.role || 'admin';

  const allNavItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutGrid,
      allowedRoles: ['admin', 'doctor', 'reception', 'billing'],
    },
    {
      id: 'pedidos',
      label: 'Pedidos de Clientes',
      icon: ShoppingCart,
      allowedRoles: ['admin', 'doctor', 'reception', 'billing'],
    },
    {
      id: 'pvr',
      label: 'Fichas PVR',
      icon: FileText,
      badge: pvrCount,
      allowedRoles: ['admin', 'doctor', 'reception', 'billing'],
    },
    {
      id: 'estoque',
      label: 'Controle de Estoque',
      icon: Package,
      allowedRoles: ['admin', 'doctor', 'reception', 'billing'],
    },
    {
      id: 'billing',
      label: 'Financeiro',
      icon: DollarSign,
      allowedRoles: ['admin', 'billing', 'reception', 'doctor'],
    },
    {
      id: 'users',
      label: 'Equipe & Acessos',
      icon: Users,
      allowedRoles: ['admin'],
    },
  ];

  const navItems = allNavItems.filter((item) => item.allowedRoles.includes(userRole));
  const firstName = (user?.name || 'Gustavo').split(' ')[0];

  return (
    <aside
      className={`h-full min-h-screen bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-300 select-none z-30 shrink-0 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Topo: Logo & Nome ViGuCorp */}
      <div>
        <div className="p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0 shadow-xs">
            <Factory size={20} />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-base font-bold text-slate-900 tracking-tight leading-tight truncate">
                ViGuCorp
              </h1>
              <p className="text-[11px] text-slate-400 truncate">Gestão Industrial</p>
            </div>
          )}
        </div>

        {/* Menu de Navegação Lateral */}
        <nav className="px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={16}
                    className={isActive ? 'text-emerald-400' : 'text-slate-400'}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && item.badge !== undefined && item.badge !== null && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-slate-800 text-emerald-400'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Rodapé: Usuário Logado, Notificações, 2FA, Recolher & Sair */}
      <div className="p-3 border-t border-slate-100 space-y-1">
        {user && (
          <div
            className={`px-3 py-2.5 mb-2 bg-slate-50/90 border border-slate-200/70 rounded-xl flex items-center gap-2.5 transition ${
              isCollapsed ? 'justify-center p-2' : 'justify-between'
            }`}
            title={`${user.name} (${ROLE_LABELS[userRole] || userRole})`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  ROLE_COLORS[userRole] || 'bg-rose-500'
                }`}
              />
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate leading-tight">
                    {firstName}
                  </div>
                  <div className="text-[11px] text-slate-400 font-normal truncate">
                    {ROLE_LABELS[userRole] || userRole}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          onClick={onOpenNotifications}
          className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer relative ${
            pendingAccessCount > 0
              ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="relative shrink-0 flex items-center justify-center">
              <Bell
                size={16}
                className={pendingAccessCount > 0 ? 'text-amber-600' : 'text-slate-400'}
              />
              {pendingAccessCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              )}
            </div>
            {!isCollapsed && <span>Notificações</span>}
          </div>

          {!isCollapsed && pendingAccessCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
              {pendingAccessCount}
            </span>
          )}
        </button>

        {onOpenMFASetup && (
          <button
            onClick={onOpenMFASetup}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck
                size={16}
                className="text-emerald-600 shrink-0"
              />
              {!isCollapsed && <span>Segurança (2FA)</span>}
            </div>
            {!isCollapsed && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                {user?.mfaEnabled ? 'Ativo' : 'Ativo'}
              </span>
            )}
          </button>
        )}

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition font-medium cursor-pointer"
        >
          <Menu size={16} className="shrink-0 text-slate-400" />
          {!isCollapsed && <span>Recolher</span>}
        </button>

        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs text-rose-600 hover:bg-rose-50 transition font-medium cursor-pointer"
          >
            <LogOut size={16} className="shrink-0 text-rose-500" />
            {!isCollapsed && <span>Sair</span>}
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;