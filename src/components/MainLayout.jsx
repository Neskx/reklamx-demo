import { useApp } from '../context/AppContext.jsx';
import TopBar from './TopBar.jsx';
import Sidebar from './Sidebar.jsx';
import OrdersPage from './OrdersPage.jsx';
import BinView from './BinView.jsx';
import ActivityLogPage from './ActivityLogPage.jsx';
import ActivityPanel from './ActivityPanel.jsx';
import OrderDrawer from './OrderDrawer.jsx';
import CreateOrderModal from './CreateOrderModal.jsx';

export default function MainLayout() {
  const { currentUser, view, selectedOrderId, createModalOpen } = useApp();
  const isOwner = currentUser.role === 'owner';

  const renderView = () => {
    switch (view) {
      case 'bin': return <BinView />;
      case 'activityLog': return <ActivityLogPage />;
      default: return <OrdersPage />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#ede8e3' }}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar />
        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '40px 44px',
        }}>
          {renderView()}
        </main>
      </div>

      {/* Owner right activity panel */}
      {isOwner && <ActivityPanel />}

      {/* Order drawer */}
      {selectedOrderId && <OrderDrawer />}

      {/* Create order modal */}
      {createModalOpen && <CreateOrderModal />}
    </div>
  );
}
