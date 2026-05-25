import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { CheckCircle2 } from 'lucide-react';

export default function ProducerView() {
  const { orders, updatePipelineStage } = useApp();
  const { t } = useLang();

  const myOrders = orders.filter(o =>
    !o.deletedAt &&
    o.manufacturer === 'ReklamX' &&
    o.pipeline.produktion.status !== 'not_started'
  );

  const handleMarkDone = (orderId) => {
    updatePipelineStage(orderId, 'produktion', 'done', '');
  };

  if (myOrders.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 32px', color: '#b0b8c4' }}>
        <div style={{ fontSize: 15, fontWeight: 500 }}>{t('noOrders')}</div>
      </div>
    );
  }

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
        {t('producerView')}
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {myOrders.map(order => {
          const status = order.pipeline.produktion.status;
          return (
            <div key={order.id} style={{
              background: '#ffffff',
              borderRadius: 16,
              boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
              padding: '28px 32px',
              borderLeft: status === 'done' ? '4px solid #4CAF88' : '4px solid #6B7FD4',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#b0b8c4', fontWeight: 600, marginBottom: 4 }}>{order.id}</div>
                </div>
                <div style={{
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 12, fontWeight: 600,
                  background: status === 'done' ? '#4CAF8818' : '#6B7FD418',
                  color: status === 'done' ? '#4CAF88' : '#6B7FD4',
                }}>
                  {t(`status_${status}`)}
                </div>
              </div>

              {/* Products — limited fields for producer */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                {order.products.map(p => (
                  <div key={p.id} style={{ padding: '12px 16px', background: '#faf9f7', borderRadius: 10, border: '1px solid #f0ede8' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e', marginBottom: 4 }}>
                      {p.name} <span style={{ color: '#b0b8c4', fontWeight: 400, fontSize: 13 }}>× {p.quantity} {t('pcs')}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#7a8394', lineHeight: 1.6 }}>{p.specs}</div>
                  </div>
                ))}
              </div>

              {/* Production notes */}
              {order.pipeline.produktion.notes && (
                <div style={{ fontSize: 13, color: '#7a8394', fontStyle: 'italic', marginBottom: 16 }}>
                  {order.pipeline.produktion.notes}
                </div>
              )}

              {status !== 'done' && (
                <button
                  onClick={() => handleMarkDone(order.id)}
                  style={{
                    padding: '11px 22px',
                    background: 'linear-gradient(135deg, #6B7FD4, #9B5FD4)',
                    border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600,
                    color: '#ffffff', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 7,
                  }}
                >
                  <CheckCircle2 size={15} strokeWidth={2} />
                  {t('markProductionDone')}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
