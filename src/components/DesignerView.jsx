import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { AlertTriangle, CheckCircle2, Paperclip } from 'lucide-react';

export default function DesignerView() {
  const { orders, updatePipelineStage, updateOrder } = useApp();
  const { t } = useLang();

  const [attentionInputs, setAttentionInputs] = useState({});

  const myOrders = orders.filter(o =>
    !o.deletedAt &&
    o.pipeline.design.status !== 'not_started'
  );

  const handleFlagAttention = (orderId) => {
    const note = attentionInputs[orderId] || '';
    updateOrder(orderId, { needsAttention: true, needsAttentionNote: note }, `Design flaggad: behöver åtgärd`);
    updatePipelineStage(orderId, 'design', 'behover_atgard', note);
  };

  const handleMarkDone = (orderId) => {
    updateOrder(orderId, { needsAttention: false, needsAttentionNote: '' }, 'Design klar');
    updatePipelineStage(orderId, 'design', 'done', '');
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
        {t('designerView')}
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {myOrders.map(order => {
          const status = order.pipeline.design.status;
          return (
            <div key={order.id} style={{
              background: '#ffffff',
              borderRadius: 16,
              boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
              padding: '28px 32px',
              borderLeft: status === 'behover_atgard' ? '4px solid #E8A838' : status === 'done' ? '4px solid #4CAF88' : '4px solid #6B7FD4',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#b0b8c4', fontWeight: 600, marginBottom: 4 }}>{order.id}</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: '#1a1a2e' }}>
                    {order.products.map(p => p.name).join(' + ')}
                  </div>
                </div>
                <div style={{
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 12, fontWeight: 600,
                  background: status === 'done' ? '#4CAF8818' : status === 'behover_atgard' ? '#E8A83818' : '#6B7FD418',
                  color: status === 'done' ? '#4CAF88' : status === 'behover_atgard' ? '#E8A838' : '#6B7FD4',
                }}>
                  {t(`status_${status}`)}
                </div>
              </div>

              {/* Products */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                {order.products.map(p => (
                  <div key={p.id} style={{ padding: '12px 16px', background: '#faf9f7', borderRadius: 10, border: '1px solid #f0ede8' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e', marginBottom: 4 }}>
                      {p.name} <span style={{ color: '#b0b8c4', fontWeight: 400 }}>× {p.quantity}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#7a8394', lineHeight: 1.6 }}>{p.specs}</div>
                  </div>
                ))}
              </div>

              {/* Notes */}
              {order.notes && (
                <div style={{ fontSize: 13, color: '#7a8394', marginBottom: 14, fontStyle: 'italic' }}>
                  {order.notes}
                </div>
              )}

              {/* Attachments */}
              {order.attachments.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                  {order.attachments.map(f => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', background: '#f0ede8', borderRadius: 6 }}>
                      <Paperclip size={12} color="#7a8394" strokeWidth={2} />
                      <span style={{ fontSize: 12, color: '#7a8394' }}>{f}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Attention note if flagged */}
              {order.needsAttention && (
                <div style={{ padding: '10px 14px', background: '#E8A83810', border: '1px solid #E8A83830', borderRadius: 8, marginBottom: 14, fontSize: 13, color: '#c47d1a' }}>
                  <AlertTriangle size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 6 }} />
                  {order.needsAttentionNote}
                </div>
              )}

              {/* Actions */}
              {status !== 'done' && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <textarea
                      placeholder={t('attentionNote')}
                      value={attentionInputs[order.id] || ''}
                      onChange={e => setAttentionInputs(prev => ({ ...prev, [order.id]: e.target.value }))}
                      rows={2}
                      style={{
                        width: '100%', padding: '8px 12px', border: '1px solid #e8e4df', borderRadius: 8, fontSize: 13,
                        color: '#1a1a2e', background: '#faf9f7', resize: 'none',
                      }}
                    />
                  </div>
                  <button
                    onClick={() => handleFlagAttention(order.id)}
                    style={{
                      padding: '10px 16px', background: '#faf9f7', border: '1px solid #E8A838',
                      borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#E8A838', cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <AlertTriangle size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 5 }} />
                    {t('flagAttention')}
                  </button>
                  <button
                    onClick={() => handleMarkDone(order.id)}
                    style={{
                      padding: '10px 16px',
                      background: 'linear-gradient(135deg, #6B7FD4, #9B5FD4)',
                      border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600,
                      color: '#ffffff', cursor: 'pointer', whiteSpace: 'nowrap',
                    }}
                  >
                    <CheckCircle2 size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 5 }} />
                    {t('markDesignDone')}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
