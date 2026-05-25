import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import PipelineDots from './PipelineDots.jsx';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatPrice(price, t) {
  if (price === null || price === undefined) return (
    <span style={{ color: '#E8A838', fontWeight: 600, fontSize: 12 }}>{t('noPrice')}</span>
  );
  return (
    <span style={{ fontWeight: 600, color: '#1a1a2e', fontVariantNumeric: 'tabular-nums' }}>
      {price.toLocaleString('sv-SE')} {t('kr')}
    </span>
  );
}

export default function OrderTable({ orders }) {
  const { setSelectedOrderId, getClient } = useApp();
  const { t } = useLang();

  if (orders.length === 0) {
    return (
      <div style={{
        background: '#ffffff',
        borderRadius: 16,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        padding: '60px 32px',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 15, fontWeight: 500, color: '#b0b8c4' }}>{t('noOrders')}</div>
        <div style={{ fontSize: 13, color: '#b0b8c4', marginTop: 6 }}>{t('noOrdersDesc')}</div>
      </div>
    );
  }

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: 16,
      boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
      overflow: 'hidden',
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #f0ede8' }}>
            {[
              { key: 'orderId', width: 100 },
              { key: 'client', width: 170 },
              { key: 'product', width: 'auto' },
              { key: 'pipeline', width: 340 },
              { key: 'price', width: 120 },
              { key: 'created', width: 110 },
            ].map(({ key, width }) => (
              <th key={key} style={{
                padding: '14px 20px',
                textAlign: 'left',
                fontSize: 11,
                fontWeight: 600,
                color: '#b0b8c4',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                width: width !== 'auto' ? width : undefined,
                whiteSpace: 'nowrap',
              }}>
                {t(key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => {
            const client = getClient(order.clientId);
            const productNames = order.products.map(p => p.name).join(', ');
            const isLast = idx === orders.length - 1;

            return (
              <tr
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                style={{
                  borderBottom: isLast ? 'none' : '1px solid #f5f3f0',
                  cursor: 'pointer',
                  transition: 'background 0.12s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#faf9f7'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 600, color: '#6B7FD4', whiteSpace: 'nowrap' }}>
                  {order.id}
                </td>
                <td style={{ padding: '14px 20px', fontSize: 13, color: '#1a1a2e', maxWidth: 170 }}>
                  <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {client?.companyName || '—'}
                  </div>
                </td>
                <td style={{ padding: '14px 20px', fontSize: 13, color: '#7a8394', minWidth: 120 }}>
                  <div style={{
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    maxWidth: 200,
                  }}>
                    {productNames}
                  </div>
                </td>
                <td style={{ padding: '10px 20px' }} onClick={e => e.stopPropagation()}>
                  <PipelineDots order={order} />
                </td>
                <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                  {formatPrice(order.price, t)}
                </td>
                <td style={{ padding: '14px 20px', fontSize: 12, color: '#7a8394', whiteSpace: 'nowrap' }}>
                  {formatDate(order.createdAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
