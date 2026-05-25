import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { X, Plus, Trash2, ChevronDown } from 'lucide-react';

let productIdCounter = 100;

function emptyProduct() {
  return { id: String(++productIdCounter), name: '', quantity: 1, specs: '' };
}

export default function CreateOrderModal() {
  const { setCreateModalOpen, createOrder, clients } = useApp();
  const { t } = useLang();

  const [clientMode, setClientMode] = useState('existing'); // existing | new
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [newClient, setNewClient] = useState({ companyName: '', contactPerson: '', email: '', phone: '', orgNumber: '' });
  const [products, setProducts] = useState([emptyProduct()]);
  const [manufacturer, setManufacturer] = useState('ReklamX');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const filteredClients = clients.filter(c =>
    clientSearch === '' || c.companyName.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const canSubmit = () => {
    const hasProduct = products.some(p => p.name.trim() !== '');
    if (clientMode === 'existing') return selectedClientId !== '' && hasProduct;
    return newClient.companyName.trim() !== '' && newClient.contactPerson.trim() !== '' && hasProduct;
  };

  const handleAddProduct = () => setProducts(prev => [...prev, emptyProduct()]);
  const handleRemoveProduct = (id) => {
    if (products.length === 1) return;
    setProducts(prev => prev.filter(p => p.id !== id));
  };
  const handleProductChange = (id, field, val) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, [field]: val } : p));
  };

  const handleSubmit = () => {
    const orderData = {
      products: products.filter(p => p.name.trim() !== ''),
      manufacturer,
      price: price === '' ? null : Number(price),
      notes,
    };
    if (clientMode === 'existing') {
      orderData.clientId = selectedClientId;
      orderData.isNewClient = false;
    } else {
      orderData.isNewClient = true;
      Object.assign(orderData, newClient);
    }
    createOrder(orderData);
    setCreateModalOpen(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fade-in"
        onClick={() => setCreateModalOpen(false)}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 60 }}
      />

      {/* Modal */}
      <div
        className="modal-animate"
        style={{
          position: 'fixed',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 540,
          maxWidth: 'calc(100vw - 32px)',
          maxHeight: '90vh',
          background: '#ffffff',
          borderRadius: 20,
          zIndex: 70,
          boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Modal header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '24px 28px 16px',
          borderBottom: '1px solid #f0ede8',
        }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>{t('newOrderTitle')}</h2>
          <button
            onClick={() => setCreateModalOpen(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#b0b8c4', padding: 4 }}
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', padding: '20px 28px', flex: 1 }}>

          {/* Client section */}
          <SectionLabel>{t('customerSection')}</SectionLabel>

          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {['existing', 'new'].map(mode => (
              <button
                key={mode}
                onClick={() => setClientMode(mode)}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: clientMode === mode ? '1.5px solid #6B7FD4' : '1.5px solid #e8e4df',
                  background: clientMode === mode ? '#6B7FD410' : '#ffffff',
                  color: clientMode === mode ? '#6B7FD4' : '#7a8394',
                  fontWeight: clientMode === mode ? 600 : 500,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {mode === 'existing' ? t('selectExistingClient') : t('createNewClient')}
              </button>
            ))}
          </div>

          {clientMode === 'existing' ? (
            <div>
              <input
                type="text"
                placeholder={t('searchClient')}
                value={clientSearch}
                onChange={e => setClientSearch(e.target.value)}
                style={inputStyle}
              />
              <div style={{
                maxHeight: 180,
                overflowY: 'auto',
                border: '1px solid #e8e4df',
                borderRadius: 8,
                marginTop: 6,
                background: '#ffffff',
              }}>
                {filteredClients.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setSelectedClientId(c.id); setClientSearch(''); }}
                    style={{
                      padding: '10px 14px',
                      cursor: 'pointer',
                      background: selectedClientId === c.id ? '#6B7FD410' : 'transparent',
                      borderBottom: '1px solid #f5f3f0',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => { if (selectedClientId !== c.id) e.currentTarget.style.background = '#faf9f7'; }}
                    onMouseLeave={e => { if (selectedClientId !== c.id) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e' }}>{c.companyName}</div>
                    <div style={{ fontSize: 12, color: '#7a8394' }}>{c.contactPerson}</div>
                  </div>
                ))}
              </div>
              {selectedClient && (
                <div style={{ marginTop: 12, padding: '12px 14px', background: '#faf9f7', borderRadius: 8, border: '1px solid #f0ede8' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#1a1a2e' }}>{selectedClient.companyName}</div>
                  <div style={{ fontSize: 12, color: '#7a8394' }}>{selectedClient.contactPerson} · {selectedClient.email}</div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input type="text" placeholder={t('companyNameRequired')} value={newClient.companyName} onChange={e => setNewClient(p => ({ ...p, companyName: e.target.value }))} style={inputStyle} />
              <input type="text" placeholder={t('contactPersonRequired')} value={newClient.contactPerson} onChange={e => setNewClient(p => ({ ...p, contactPerson: e.target.value }))} style={inputStyle} />
              <input type="email" placeholder={t('emailLabel')} value={newClient.email} onChange={e => setNewClient(p => ({ ...p, email: e.target.value }))} style={inputStyle} />
              <input type="tel" placeholder={t('phoneLabel')} value={newClient.phone} onChange={e => setNewClient(p => ({ ...p, phone: e.target.value }))} style={inputStyle} />
              <input type="text" placeholder={t('orgNumberLabel')} value={newClient.orgNumber} onChange={e => setNewClient(p => ({ ...p, orgNumber: e.target.value }))} style={inputStyle} />
            </div>
          )}

          <div style={{ height: 24 }} />

          {/* Products section */}
          <SectionLabel>{t('productsSection')}</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 12 }}>
            {products.map((p, idx) => (
              <div key={p.id} style={{
                padding: '14px 16px',
                background: '#faf9f7',
                border: '1px solid #f0ede8',
                borderRadius: 10,
              }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    placeholder={t('productName')}
                    value={p.name}
                    onChange={e => handleProductChange(p.id, 'name', e.target.value)}
                    style={{ ...inputStyle, flex: 1, background: '#ffffff' }}
                  />
                  <input
                    type="number"
                    min={1}
                    value={p.quantity}
                    onChange={e => handleProductChange(p.id, 'quantity', parseInt(e.target.value) || 1)}
                    style={{ ...inputStyle, width: 70, background: '#ffffff', textAlign: 'center' }}
                  />
                  {products.length > 1 && (
                    <button
                      onClick={() => handleRemoveProduct(p.id)}
                      title={t('removeProduct')}
                      style={{ padding: '0 10px', background: 'none', border: '1px solid #f0c8c8', borderRadius: 8, cursor: 'pointer', color: '#D96B6B' }}
                    >
                      <Trash2 size={14} strokeWidth={2} />
                    </button>
                  )}
                </div>
                <textarea
                  placeholder={t('specifications')}
                  value={p.specs}
                  onChange={e => handleProductChange(p.id, 'specs', e.target.value)}
                  rows={2}
                  style={{ ...inputStyle, resize: 'none', background: '#ffffff', width: '100%', display: 'block' }}
                />
              </div>
            ))}
          </div>
          <button
            onClick={handleAddProduct}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '9px 16px',
              background: 'transparent',
              border: '1.5px dashed #d4cfc9',
              borderRadius: 8,
              color: '#7a8394',
              fontSize: 13, fontWeight: 500,
              cursor: 'pointer',
              marginBottom: 24,
              width: '100%',
              justifyContent: 'center',
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            {t('addProduct')}
          </button>

          {/* Order details */}
          <SectionLabel>{t('orderDetails')}</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, color: '#7a8394', fontWeight: 500, display: 'block', marginBottom: 5 }}>
                {t('manufacturerLabel')}
              </label>
              <select
                value={manufacturer}
                onChange={e => setManufacturer(e.target.value)}
                style={inputStyle}
              >
                <option value="ReklamX">{t('reklamx')}</option>
                <option value="Externt tryckeri">{t('externalPrinter')}</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#7a8394', fontWeight: 500, display: 'block', marginBottom: 5 }}>
                {t('priceOptional')}
              </label>
              <input
                type="number"
                placeholder={t('priceHint')}
                value={price}
                onChange={e => setPrice(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#7a8394', fontWeight: 500, display: 'block', marginBottom: 5 }}>
                {t('otherNotes')}
              </label>
              <textarea
                placeholder="..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                style={{ ...inputStyle, resize: 'vertical', width: '100%', display: 'block' }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          borderTop: '1px solid #f0ede8',
          padding: '16px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          background: '#faf9f7',
          borderRadius: '0 0 20px 20px',
        }}>
          <button
            onClick={() => setCreateModalOpen(false)}
            style={{
              padding: '11px 22px',
              background: 'transparent',
              border: '1px solid #e8e4df',
              borderRadius: 10,
              fontSize: 14, fontWeight: 500,
              color: '#7a8394',
              cursor: 'pointer',
            }}
          >
            {t('cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit()}
            style={{
              padding: '11px 28px',
              background: canSubmit() ? 'linear-gradient(135deg, #6B7FD4, #9B5FD4)' : '#e2ddd7',
              border: 'none',
              borderRadius: 10,
              color: canSubmit() ? '#ffffff' : '#b0b8c4',
              fontSize: 14, fontWeight: 600,
              cursor: canSubmit() ? 'pointer' : 'not-allowed',
              transition: 'background 0.2s',
            }}
          >
            {t('createOrder')}
          </button>
        </div>
      </div>
    </>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, color: '#b0b8c4', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #e8e4df',
  borderRadius: 8,
  fontSize: 13,
  color: '#1a1a2e',
  background: '#ffffff',
};
