import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('sv-SE', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ActivityLogPage() {
  const { activityLog } = useApp();
  const { t } = useLang();

  return (
    <div>
      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontStyle: 'italic',
        fontWeight: 700,
        fontSize: 30,
        color: '#1a1a2e',
        marginBottom: 28,
      }}>
        {t('activityLogTitle')}
      </h1>

      <div style={{
        background: '#ffffff',
        borderRadius: 16,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        overflow: 'hidden',
      }}>
        {activityLog.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#b0b8c4', fontSize: 14 }}>
            {t('noActivity')}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f0ede8' }}>
                {['who', 'action', 'order', 'time'].map(key => (
                  <th key={key} style={{
                    padding: '13px 20px',
                    textAlign: 'left',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#b0b8c4',
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    whiteSpace: 'nowrap',
                  }}>
                    {t(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activityLog.map((entry, i) => (
                <tr key={i} style={{
                  borderBottom: i === activityLog.length - 1 ? 'none' : '1px solid #f5f3f0',
                }}>
                  <td style={{ padding: '12px 20px', fontSize: 13, fontWeight: 600, color: '#1a1a2e', whiteSpace: 'nowrap' }}>
                    {entry.user}
                  </td>
                  <td style={{ padding: '12px 20px', fontSize: 13, color: '#7a8394', lineHeight: 1.5 }}>
                    {entry.action}
                  </td>
                  <td style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
                    {entry.orderId ? (
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#6B7FD4', background: '#6B7FD410', padding: '2px 9px', borderRadius: 6 }}>
                        {entry.orderId}
                      </span>
                    ) : '—'}
                  </td>
                  <td style={{ padding: '12px 20px', fontSize: 12, color: '#b0b8c4', whiteSpace: 'nowrap' }}>
                    {formatDateTime(entry.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
