import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import StatCards from './StatCards.jsx';
import FilterBar from './FilterBar.jsx';
import OrderTable from './OrderTable.jsx';
import DesignerView from './DesignerView.jsx';
import ProducerView from './ProducerView.jsx';
import { Search, Plus } from 'lucide-react';

export default function OrdersPage() {
  const { currentUser, searchQuery, setSearchQuery, setCreateModalOpen, getFilteredOrders } = useApp();
  const { t } = useLang();
  const role = currentUser.role;

  if (role === 'designer') return <DesignerView />;
  if (role === 'producer') return <ProducerView />;

  const isOwner = role === 'owner';
  const filteredOrders = getFilteredOrders();

  return (
    <div>
      {/* Heading + New order */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: 30,
          color: '#1a1a2e',
        }}>
          {t('orders_heading')}
        </h1>
        <button
          onClick={() => setCreateModalOpen(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '13px 28px',
            background: 'linear-gradient(135deg, #6B7FD4, #9B5FD4)',
            border: 'none',
            borderRadius: 10,
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(107,127,212,0.3)',
            transition: 'opacity 0.15s, transform 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.92'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          <Plus size={16} strokeWidth={2.5} />
          {t('newOrder')}
        </button>
      </div>

      {/* Stat cards */}
      <StatCards />

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: isOwner ? 12 : 20 }}>
        <Search size={15} strokeWidth={2} color="#b0b8c4" style={{
          position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
        }} />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder={t('searchOrders')}
          style={{
            width: '100%',
            padding: '11px 14px 11px 40px',
            border: '1px solid #e8e4df',
            borderRadius: 10,
            fontSize: 14,
            color: '#1a1a2e',
            background: '#ffffff',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        />
      </div>

      {/* Owner filter bar */}
      {isOwner && <FilterBar />}

      {/* Table */}
      <OrderTable orders={filteredOrders} />
    </div>
  );
}
