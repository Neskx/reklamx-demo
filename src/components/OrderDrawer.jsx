import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { X, Check, Trash2, Paperclip, ChevronDown } from 'lucide-react';
import { getStatusColor } from './PipelineDots.jsx';

const STAGES = ['brief', 'forhandling', 'design', 'produktion', 'leverans', 'faktura', 'betald'];
const STAGE_OPTIONS = {
  brief: ['not_started', 'active', 'done'],
  forhandling: ['not_started', 'under_forhandling', 'pris_godkant'],
  design: ['not_started', 'active', 'behover_atgard', 'done'],
  produktion: ['not_started', 'active', 'done'],
  leverans: ['not_started', 'hamtas_av_kund', 'frakt', 'done'],
  faktura: ['not_started', 'skickad', 'done'],
  betald: ['not_started', 'done'],
};

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('sv-SE', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, color: '#b0b8c4', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 11, color: '#b0b8c4', fontWeight: 500, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 14, color: '#1a1a2e', fontWeight: 400 }}>{children}</div>
    </div>
  );
}

export default function OrderDrawer() {
  const { selectedOrder, setSelectedOrderId, getClient, currentUser, updateOrder, updatePipelineStage, softDeleteOrder } = useApp();
  const { t } = useLang();
  const [tab, setTab] = useState('details');
  const [saveState, setSaveState] = useState('idle'); // idle | saved

  const role = currentUser.role;
  const canSeeFinancials = role === 'owner' || role === 'staff';
  const canEdit = role === 'owner' || role === 'staff';

  const [price, setPrice] = useState(selectedOrder?.price ?? '');
  const [invoiceSent, setInvoiceSent] = useState(selectedOrder?.invoiceSent ?? false);
  const [paid, setPaid] = useState(selectedOrder?.paid ?? false);
  const [notes, setNotes] = useState(selectedOrder?.notes ?? '');

  const client = getClient(selectedOrder?.clientId);

  const handleSave = () => {
    const changes = { notes };
    if (canSeeFinancials) {
      changes.price = price === '' ? null : Number(price);
      changes.invoiceSent = invoiceSent;
      changes.paid = paid;
    }
    const logParts = [];
    if (canSeeFinancials && price !== '' && Number(price) !== selectedOrder.price) logParts.push(`Pris ändrat till ${price} kr`);
    if (notes !== selectedOrder.notes) logParts.push('Anteckningar uppdaterade');
    updateOrder(selectedOrder.id, changes, logParts.length ? logParts.join(', ') : null);
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2000);
  };

  const handleClose = () => setSelectedOrderId(null);

  if (!selectedOrder) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fade-in"
        onClick={handleClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 40,
        }}
      />

      {/* Drawer */}
      <div
        className="drawer-animate"
        style={{
          position: 'fixed',
          bottom: 0, left: 0, right: 0,
          height: '90vh',
          background: '#faf9f7',
          borderRadius: '20px 20px 0 0',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.12)',
        }}
      >
        {/* Drag handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 8px' }}>
          <div style={{ width: 40, height: 4, background: '#d4cfc9', borderRadius: 2 }} />
        </div>

        {/* Drawer header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 36px 0',
          borderBottom: '1px solid #f0ede8',
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#6B7FD4' }}>{selectedOrder.id}</span>
            <span style={{ fontSize: 15, fontWeight: 500, color: '#1a1a2e' }}>
              {client?.companyName || '—'}
            </span>
            {selectedOrder.needsAttention && (
              <span style={{
                fontSize: 11, fontWeight: 600, color: '#E8A838',
                background: '#E8A83815', padding: '3px 10px', borderRadius: 10,
              }}>
                {t('needsAttention')}
              </span>
            )}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4 }}>
            {['details', 'statusPipeline', 'changeLog'].map(tabKey => (
              <button
                key={tabKey}
                onClick={() => setTab(tabKey)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: tab === tabKey ? '#ffffff' : 'transparent',
                  color: tab === tabKey ? '#1a1a2e' : '#7a8394',
                  fontWeight: tab === tabKey ? 600 : 500,
                  fontSize: 13,
                  cursor: 'pointer',
                  boxShadow: tab === tabKey ? '0 2px 8px rgba(0,0,0,0.07)' : 'none',
                  transition: 'all 0.15s',
                }}
              >
                {t(tabKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '28px 36px' }}>
          {tab === 'details' && (
            <DetailsTab
              order={selectedOrder}
              client={client}
              canSeeFinancials={canSeeFinancials}
              canEdit={canEdit}
              price={price} setPrice={setPrice}
              invoiceSent={invoiceSent} setInvoiceSent={setInvoiceSent}
              paid={paid} setPaid={setPaid}
              notes={notes} setNotes={setNotes}
              t={t}
            />
          )}
          {tab === 'statusPipeline' && (
            <PipelineTab
              order={selectedOrder}
              canEdit={canEdit}
              updatePipelineStage={updatePipelineStage}
              t={t}
            />
          )}
          {tab === 'changeLog' && (
            <ChangelogTab order={selectedOrder} t={t} />
          )}
        </div>

        {/* Footer */}
        <div style={{
          borderTop: '1px solid #f0ede8',
          padding: '16px 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#ffffff',
          borderRadius: '0 0 0 0',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {canEdit && (
              <button
                onClick={() => softDeleteOrder(selectedOrder.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '9px 16px',
                  background: 'transparent',
                  border: '1px solid #f0c8c8',
                  borderRadius: 8,
                  color: '#D96B6B',
                  fontSize: 13, fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#fff0f0'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Trash2 size={14} strokeWidth={1.75} />
                {t('moveToBin')}
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 12, color: '#b0b8c4' }}>
              {t('lastUpdated')}: {formatDate(selectedOrder.updatedAt)}
            </span>
            <button
              onClick={handleClose}
              style={{
                padding: '9px 18px',
                background: 'transparent',
                border: '1px solid #e8e4df',
                borderRadius: 8,
                fontSize: 13, fontWeight: 500,
                color: '#7a8394',
                cursor: 'pointer',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f5f3f0'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {t('close')}
            </button>
            {canEdit && (
              <button
                onClick={handleSave}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '9px 24px',
                  background: saveState === 'saved'
                    ? '#4CAF88'
                    : 'linear-gradient(135deg, #6B7FD4, #9B5FD4)',
                  border: 'none',
                  borderRadius: 10,
                  color: '#ffffff',
                  fontSize: 13, fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                  minWidth: 140,
                  justifyContent: 'center',
                }}
              >
                {saveState === 'saved' ? (
                  <><Check size={15} strokeWidth={2.5} /> {t('saved')}</>
                ) : (
                  t('saveChanges')
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---- Details Tab ---- */
function DetailsTab({ order, client, canSeeFinancials, canEdit, price, setPrice, invoiceSent, setInvoiceSent, paid, setPaid, notes, setNotes, t }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, maxWidth: 900 }}>
      {/* Left column */}
      <div>
        {/* Client section — owner/staff only */}
        {canSeeFinancials && client && (
          <div style={{ marginBottom: 28 }}>
            <SectionLabel>{t('clientSection')}</SectionLabel>
            <div style={{
              background: '#ffffff',
              borderRadius: 12,
              border: '1px solid #f0ede8',
              padding: '16px 20px',
            }}>
              <Field label={t('companyName')}>{client.companyName}</Field>
              <Field label={t('contactPerson')}>{client.contactPerson}</Field>
              <Field label={t('email')}>{client.email}</Field>
              <Field label={t('phone')}>{client.phone}</Field>
              <Field label={t('orgNumber')}>{client.orgNumber}</Field>
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f5f3f0' }}>
                <div style={{ fontSize: 11, color: '#b0b8c4', fontWeight: 500, marginBottom: 4 }}>
                  {t('clientTotalSpent')}
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#4CAF88', fontVariantNumeric: 'tabular-nums' }}>
                  {(client.totalSpent || 0).toLocaleString('sv-SE')} {t('kr')}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notes */}
        <div style={{ marginBottom: 20 }}>
          <SectionLabel>{t('notes')}</SectionLabel>
          {canEdit ? (
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={5}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #e8e4df',
                borderRadius: 10,
                fontSize: 14,
                color: '#1a1a2e',
                background: '#ffffff',
                resize: 'vertical',
                lineHeight: 1.6,
              }}
              placeholder="..."
            />
          ) : (
            <div style={{ fontSize: 14, color: '#7a8394', lineHeight: 1.6 }}>
              {notes || <span style={{ color: '#b0b8c4', fontStyle: 'italic' }}>{t('noNotes')}</span>}
            </div>
          )}
        </div>

        {/* Attachments */}
        <div>
          <SectionLabel>{t('attachments')}</SectionLabel>
          {order.attachments.length === 0 ? (
            <div style={{ fontSize: 13, color: '#b0b8c4', fontStyle: 'italic' }}>{t('noAttachments')}</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {order.attachments.map(f => (
                <div key={f} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 12px',
                  background: '#ffffff',
                  border: '1px solid #f0ede8',
                  borderRadius: 8,
                  fontSize: 13, color: '#7a8394',
                }}>
                  <Paperclip size={13} color="#b0b8c4" strokeWidth={2} />
                  {f}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right column */}
      <div>
        {/* Products */}
        <div style={{ marginBottom: 28 }}>
          <SectionLabel>{t('productSection')}</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {order.products.map(p => (
              <div key={p.id} style={{
                background: '#ffffff',
                borderRadius: 12,
                border: '1px solid #f0ede8',
                padding: '16px 20px',
              }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e', marginBottom: 6 }}>
                  {p.name}
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#b0b8c4', marginLeft: 8 }}>
                    × {p.quantity} {t('quantityShort')}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: '#7a8394', lineHeight: 1.6 }}>{p.specs}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Price section — financials only */}
        {canSeeFinancials && (
          <div>
            <SectionLabel>{t('priceSection')}</SectionLabel>
            <div style={{
              background: '#ffffff',
              borderRadius: 12,
              border: '1px solid #f0ede8',
              padding: '16px 20px',
            }}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 11, color: '#b0b8c4', fontWeight: 500, marginBottom: 5 }}>
                  {t('priceLabel')}
                </label>
                {canEdit ? (
                  <input
                    type="number"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder={t('priceHint')}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #e8e4df',
                      borderRadius: 8,
                      fontSize: 15,
                      fontWeight: 600,
                      color: '#1a1a2e',
                      background: '#faf9f7',
                    }}
                  />
                ) : (
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#1a1a2e' }}>
                    {order.price !== null ? `${order.price.toLocaleString('sv-SE')} kr` : <span style={{ color: '#E8A838' }}>{t('noPrice')}</span>}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <ToggleField
                  label={t('invoiceSent')}
                  value={invoiceSent}
                  onChange={setInvoiceSent}
                  disabled={!canEdit}
                />
                <ToggleField
                  label={t('paid')}
                  value={paid}
                  onChange={setPaid}
                  disabled={!canEdit}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ToggleField({ label, value, onChange, disabled }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 13, color: '#1a1a2e', fontWeight: 500 }}>{label}</span>
      <button
        onClick={() => !disabled && onChange(!value)}
        style={{
          width: 42, height: 24,
          borderRadius: 12,
          background: value ? '#4CAF88' : '#e2ddd7',
          border: 'none',
          cursor: disabled ? 'default' : 'pointer',
          position: 'relative',
          transition: 'background 0.2s',
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <div style={{
          position: 'absolute',
          top: 3,
          left: value ? 20 : 3,
          width: 18, height: 18,
          borderRadius: '50%',
          background: '#ffffff',
          boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
          transition: 'left 0.2s',
        }} />
      </button>
    </div>
  );
}

/* ---- Pipeline Tab ---- */
function PipelineTab({ order, canEdit, updatePipelineStage, t }) {
  const [stageEdits, setStageEdits] = useState({});

  const getEdit = (stage) => stageEdits[stage] || {
    status: order.pipeline[stage]?.status || 'not_started',
    notes: order.pipeline[stage]?.notes || '',
  };

  const setEdit = (stage, field, val) => {
    setStageEdits(prev => ({
      ...prev,
      [stage]: { ...getEdit(stage), [field]: val },
    }));
  };

  const handleSaveStage = (stage) => {
    const edit = getEdit(stage);
    updatePipelineStage(order.id, stage, edit.status, edit.notes);
  };

  return (
    <div style={{ maxWidth: 600 }}>
      {STAGES.map(stage => {
        const stageData = order.pipeline[stage];
        const edit = getEdit(stage);
        const color = getStatusColor(edit.status);

        return (
          <div key={stage} style={{
            display: 'flex',
            gap: 16,
            marginBottom: 0,
            paddingBottom: 20,
            paddingTop: 20,
            borderBottom: stage === 'betald' ? 'none' : '1px solid #f0ede8',
          }}>
            {/* Timeline dot */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
              <div style={{
                width: 14, height: 14,
                borderRadius: '50%',
                background: color,
                border: `2px solid ${color === '#e2ddd7' ? '#ccc8c2' : color}`,
                flexShrink: 0,
                marginTop: 2,
              }} />
              {stage !== 'betald' && (
                <div style={{ width: 2, flex: 1, minHeight: 20, background: '#f0ede8' }} />
              )}
            </div>

            {/* Stage content */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e' }}>
                  {t(`stage_${stage}`)}
                </span>
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  padding: '2px 9px', borderRadius: 10,
                  background: `${color}18`,
                  color: color === '#e2ddd7' ? '#7a8394' : color,
                }}>
                  {t(`status_${edit.status}`)}
                </span>
                {stageData?.updatedAt && (
                  <span style={{ fontSize: 11, color: '#b0b8c4' }}>
                    {formatDateTime(stageData.updatedAt)}
                  </span>
                )}
              </div>

              {canEdit && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <select
                    value={edit.status}
                    onChange={e => setEdit(stage, 'status', e.target.value)}
                    style={{
                      padding: '7px 10px',
                      border: '1px solid #e8e4df',
                      borderRadius: 8,
                      fontSize: 12,
                      color: '#1a1a2e',
                      background: '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    {STAGE_OPTIONS[stage].map(opt => (
                      <option key={opt} value={opt}>{t(`status_${opt}`)}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={edit.notes}
                    onChange={e => setEdit(stage, 'notes', e.target.value)}
                    placeholder={t('stageNotes')}
                    style={{
                      flex: 1, minWidth: 140,
                      padding: '7px 10px',
                      border: '1px solid #e8e4df',
                      borderRadius: 8,
                      fontSize: 12,
                      color: '#1a1a2e',
                      background: '#ffffff',
                    }}
                  />
                  <button
                    onClick={() => handleSaveStage(stage)}
                    style={{
                      padding: '7px 14px',
                      background: 'linear-gradient(135deg, #6B7FD4, #9B5FD4)',
                      border: 'none',
                      borderRadius: 8,
                      color: '#ffffff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {t('save')}
                  </button>
                </div>
              )}

              {!canEdit && stageData?.notes && (
                <div style={{ fontSize: 12, color: '#7a8394', fontStyle: 'italic' }}>
                  {stageData.notes}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---- Changelog Tab ---- */
function ChangelogTab({ order, t }) {
  return (
    <div style={{ maxWidth: 620 }}>
      {order.changeLog.length === 0 ? (
        <div style={{ color: '#b0b8c4', fontSize: 14 }}>{t('noActivity')}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {order.changeLog.map((entry, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: 14,
              paddingBottom: 16,
              paddingTop: i === 0 ? 0 : 16,
              borderBottom: i === order.changeLog.length - 1 ? 'none' : '1px solid #f0ede8',
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: '#6B7FD4', flexShrink: 0, marginTop: 5,
              }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e', marginBottom: 3 }}>
                  {entry.action}
                </div>
                <div style={{ fontSize: 12, color: '#7a8394' }}>
                  {entry.user} · {formatDateTime(entry.timestamp)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

