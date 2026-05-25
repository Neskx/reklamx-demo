import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { LogOut } from 'lucide-react';

function Badge({ label, count, color }) {
  if (count === 0) return null;
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '5px 12px',
      background: `${color}18`,
      borderRadius: 20,
      border: `1px solid ${color}30`,
    }}>
      <span style={{
        width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0,
      }} />
      <span style={{ fontSize: 12, fontWeight: 500, color: '#1a1a2e' }}>{label}</span>
      <span style={{
        fontSize: 12, fontWeight: 700, color,
        background: `${color}22`, borderRadius: 10,
        padding: '1px 7px',
      }}>{count}</span>
    </div>
  );
}

export default function TopBar() {
  const { currentUser, logout, orders } = useApp();
  const { lang, toggle, t } = useLang();

  const activeOrders = orders.filter(o => !o.deletedAt);
  const waitingPriceCount = activeOrders.filter(o => o.price === null).length;
  const needsAttentionCount = activeOrders.filter(o => o.needsAttention).length;
  const activeProductionCount = activeOrders.filter(o =>
    o.pipeline.produktion.status === 'active'
  ).length;

  const showBadges = currentUser.role === 'owner' || currentUser.role === 'staff';

  return (
    <header style={{
      height: 64,
      background: '#ffffff',
      borderBottom: '1px solid #f0ede8',
      display: 'flex',
      alignItems: 'center',
      padding: '0 28px',
      gap: 16,
      flexShrink: 0,
      zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ flexShrink: 0 }}>
        <img src="/ReklamX_Logo.png" alt="ReklamX" style={{ height: 36, display: 'block' }} />
      </div>

      {/* Center badges */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        {showBadges && (
          <>
            <Badge label={t('waitingPrice')} count={waitingPriceCount} color="#E8A838" />
            <Badge label={t('needsAttention')} count={needsAttentionCount} color="#D96B6B" />
            <Badge label={t('activeProduction')} count={activeProductionCount} color="#6B7FD4" />
          </>
        )}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        {/* Language toggle */}
        <button
          onClick={toggle}
          aria-label="Toggle language"
          style={{
            padding: '6px 12px',
            background: '#faf9f7',
            border: '1px solid #e8e4df',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            color: '#7a8394',
            cursor: 'pointer',
            letterSpacing: '0.05em',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#f0ede8'}
          onMouseLeave={e => e.currentTarget.style.background = '#faf9f7'}
        >
          {lang === 'sv' ? 'EN' : 'SV'}
        </button>

        {/* User avatar + info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34,
            borderRadius: '50%',
            background: '#e8e4df',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: '#5a6070',
            flexShrink: 0,
          }}>
            {currentUser.initials}
          </div>
          <div style={{ lineHeight: 1.3 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e' }}>
              {currentUser.name}
            </div>
            <div style={{ fontSize: 11, color: '#7a8394' }}>
              {t(`role_${currentUser.role}`)}
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          title={t('logout')}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 13px',
            background: 'transparent',
            border: '1px solid #e8e4df',
            borderRadius: 8,
            fontSize: 13, fontWeight: 500,
            color: '#7a8394',
            cursor: 'pointer',
            transition: 'background 0.15s, color 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fff0f0'; e.currentTarget.style.color = '#D96B6B'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7a8394'; }}
        >
          <LogOut size={14} strokeWidth={2} />
          <span>{t('logout')}</span>
        </button>
      </div>
    </header>
  );
}
