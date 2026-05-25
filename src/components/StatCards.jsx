import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { TrendingUp, LayoutList, Clock, Archive } from 'lucide-react';

function StatCard({ label, value, icon: Icon, iconColor, iconBg }) {
  return (
    <div style={{
      background: '#ffffff',
      borderRadius: 16,
      boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
      padding: '24px 28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flex: 1,
    }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 500, color: '#7a8394', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#1a1a2e', lineHeight: 1 }}>
          {value}
        </div>
      </div>
      <div style={{
        width: 44, height: 44,
        borderRadius: 12,
        background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={20} color={iconColor} strokeWidth={1.75} />
      </div>
    </div>
  );
}

export default function StatCards() {
  const { orders } = useApp();
  const { t } = useLang();

  const activeOrders = orders.filter(o => !o.deletedAt && !o.paid);
  const totalInProgress = activeOrders
    .filter(o => o.price !== null)
    .reduce((sum, o) => sum + o.price, 0);
  const activeCount = orders.filter(o => !o.deletedAt).length;
  const waitingPrice = orders.filter(o => !o.deletedAt && o.price === null).length;
  const totalCount = orders.length;

  const fmt = (n) => n.toLocaleString('sv-SE') + ' kr';

  return (
    <div style={{ display: 'flex', gap: 20, marginBottom: 32 }}>
      <StatCard
        label={t('totalInProgress')}
        value={fmt(totalInProgress)}
        icon={TrendingUp}
        iconColor="#6B7FD4"
        iconBg="#6B7FD418"
      />
      <StatCard
        label={t('activeOrders')}
        value={activeCount}
        icon={LayoutList}
        iconColor="#4CAF88"
        iconBg="#4CAF8818"
      />
      <StatCard
        label={t('waitingPriceCard')}
        value={waitingPrice}
        icon={Clock}
        iconColor="#E8A838"
        iconBg="#E8A83818"
      />
      <StatCard
        label={t('totalOrders')}
        value={totalCount}
        icon={Archive}
        iconColor="#7a8394"
        iconBg="#7a839418"
      />
    </div>
  );
}
