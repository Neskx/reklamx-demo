import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { X } from 'lucide-react';

const FILTERS = [
  { id: 'waitingDesign', labelKey: 'waitingDesign' },
  { id: 'waitingProduction', labelKey: 'waitingProduction' },
  { id: 'waitingPrice', labelKey: 'waitingPriceFilter' },
  { id: 'notInvoiced', labelKey: 'notInvoiced' },
  { id: 'unpaidInvoice', labelKey: 'unpaidInvoice' },
  { id: 'needsAttention', labelKey: 'needsAttentionFilter' },
];

export default function FilterBar() {
  const { activeFilters, toggleFilter, clearFilters } = useApp();
  const { t } = useLang();

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
      {FILTERS.map(({ id, labelKey }) => {
        const isActive = activeFilters.has(id);
        return (
          <button
            key={id}
            onClick={() => toggleFilter(id)}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              border: isActive ? '1.5px solid #6B7FD4' : '1.5px solid #e8e4df',
              background: isActive ? '#6B7FD414' : '#ffffff',
              color: isActive ? '#6B7FD4' : '#7a8394',
              fontWeight: isActive ? 600 : 500,
              fontSize: 13,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {t(labelKey)}
          </button>
        );
      })}

      {activeFilters.size > 0 && (
        <button
          onClick={clearFilters}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '6px 12px',
            borderRadius: 20,
            border: '1.5px solid #e8e4df',
            background: 'transparent',
            color: '#7a8394',
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          <X size={12} strokeWidth={2} />
          {t('clearFilters')}
        </button>
      )}
    </div>
  );
}
