import { useApp } from '../context/AppContext.jsx';
import { useLang } from '../context/LanguageContext.jsx';
import { ShieldCheck, Headset, Paintbrush, Factory } from 'lucide-react';

const ROLES = [
  { id: 'owner', icon: ShieldCheck, descKey: 'ownerDesc' },
  { id: 'staff', icon: Headset, descKey: 'staffDesc' },
  { id: 'designer', icon: Paintbrush, descKey: 'designerDesc' },
  { id: 'producer', icon: Factory, descKey: 'producerDesc' },
];

export default function LoginScreen() {
  const { login } = useApp();
  const { t } = useLang();

  return (
    <div style={{
      minHeight: '100vh',
      background: '#ede8e3',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
    }}>
      <div style={{ marginBottom: 48, textAlign: 'center' }}>
        <img
          src="/ReklamX_Logo.png"
          alt="ReklamX"
          style={{ height: 44, marginBottom: 32 }}
        />
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: 36,
          color: '#1a1a2e',
          marginBottom: 10,
          lineHeight: 1.2,
        }}>
          {t('loginTitle')}
        </h1>
        <p style={{ color: '#7a8394', fontSize: 15, fontWeight: 400 }}>
          {t('loginSubtitle')}
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 20,
        width: '100%',
        maxWidth: 600,
      }}>
        {ROLES.map(({ id, icon: Icon, descKey }) => (
          <button
            key={id}
            onClick={() => login(id)}
            style={{
              background: '#ffffff',
              border: '1px solid #f0ede8',
              borderRadius: 16,
              padding: '32px 28px',
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s ease, transform 0.15s ease',
              boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.13)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#f5f3f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}>
              <Icon size={22} color="#7a8394" strokeWidth={1.5} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, color: '#1a1a2e', marginBottom: 6 }}>
              {t(id)}
            </div>
            <div style={{ fontSize: 13, color: '#7a8394', lineHeight: 1.5 }}>
              {t(descKey)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
