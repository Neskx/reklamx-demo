import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { ClipboardList, Trash2, Activity } from 'lucide-react';

const STATUS_LEGEND = [
  { color: '#e2ddd7', border: '#ccc8c2', labelKey: 'statusNotStarted' },
  { color: '#6B7FD4', border: '#6B7FD4', labelKey: 'statusActive' },
  { color: '#4CAF88', border: '#4CAF88', labelKey: 'statusDone' },
  { color: '#E8A838', border: '#E8A838', labelKey: 'statusAttention' },
  { color: '#D96B6B', border: '#D96B6B', labelKey: 'statusDeclined' },
];

function NavItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 16px',
        borderRadius: 10,
        border: 'none',
        background: active ? '#f0ede8' : 'transparent',
        color: active ? '#1a1a2e' : '#7a8394',
        fontWeight: active ? 600 : 500,
        fontSize: 14,
        cursor: 'pointer',
        width: '100%',
        textAlign: 'left',
        transition: 'background 0.15s, color 0.15s',
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#f5f3f0'; e.currentTarget.style.color = '#1a1a2e'; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7a8394'; } }}
    >
      <Icon size={16} strokeWidth={active ? 2 : 1.75} />
      {label}
    </button>
  );
}

export default function Sidebar() {
  const { currentUser, view, setView } = useApp();
  const { t } = useLang();
  const role = currentUser.role;

  const canSeeBin = role === 'owner' || role === 'staff';
  const canSeeLog = role === 'owner' || role === 'staff';

  return (
    <aside style={{
      width: 220,
      background: '#ffffff',
      borderRight: '1px solid #f0ede8',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 12px',
      flexShrink: 0,
      overflowY: 'auto',
    }}>
      {/* Navigation */}
      <nav style={{ flex: 1 }}>
        <div style={{ marginBottom: 4 }}>
          <NavItem
            icon={ClipboardList}
            label={role === 'designer' ? t('designerView') : role === 'producer' ? t('producerView') : t('orders')}
            active={view === 'orders'}
            onClick={() => setView('orders')}
          />
          {canSeeBin && (
            <NavItem
              icon={Trash2}
              label={t('bin')}
              active={view === 'bin'}
              onClick={() => setView('bin')}
            />
          )}
          {canSeeLog && (
            <NavItem
              icon={Activity}
              label={t('activityLog')}
              active={view === 'activityLog'}
              onClick={() => setView('activityLog')}
            />
          )}
        </div>
      </nav>

      {/* Status legend */}
      <div style={{
        borderTop: '1px solid #f0ede8',
        paddingTop: 16,
        marginTop: 8,
        marginBottom: 12,
      }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: '#b0b8c4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          {t('statusColors')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {STATUS_LEGEND.map(({ color, border, labelKey }) => (
            <div key={labelKey} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%',
                background: color,
                border: `1.5px solid ${border}`,
                flexShrink: 0,
              }} />
              <span style={{ fontSize: 12, color: '#7a8394', fontWeight: 400 }}>
                {t(labelKey)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* User info */}
      <div style={{
        borderTop: '1px solid #f0ede8',
        paddingTop: 14,
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e', marginBottom: 2 }}>
          {currentUser.name}
        </div>
        <div style={{ fontSize: 11, color: '#b0b8c4' }}>
          {t('accessLevel')}: {t(`role_${currentUser.role}`)}
        </div>
      </div>
    </aside>
  );
}
