import { createContext, useContext, useState } from 'react';
import { INITIAL_ORDERS, INITIAL_ACTIVITY_LOG, CLIENTS, USERS } from '../data/seed.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [clients, setClients] = useState(CLIENTS);
  const [activityLog, setActivityLog] = useState(INITIAL_ACTIVITY_LOG);
  const [view, setView] = useState('orders');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [activeFilters, setActiveFilters] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || null;

  const getClient = (clientId) => clients.find(c => c.id === clientId);

  const addActivityEntry = (entry, orderId) => {
    setActivityLog(prev => [{ ...entry, orderId, clientId: '' }, ...prev]);
  };

  const login = (userId) => {
    const user = USERS.find(u => u.id === userId);
    setCurrentUser(user);
    setView('orders');
    setSelectedOrderId(null);
    setActiveFilters(new Set());
    setSearchQuery('');
  };

  const logout = () => {
    setCurrentUser(null);
    setView('orders');
    setSelectedOrderId(null);
  };

  const updateOrder = (orderId, changes, logEntry) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      const updated = { ...o, ...changes, updatedAt: new Date().toISOString() };
      if (logEntry) {
        updated.changeLog = [
          { action: logEntry, user: currentUser?.name || 'System', timestamp: new Date().toISOString() },
          ...o.changeLog,
        ];
      }
      return updated;
    }));
    if (logEntry) {
      setActivityLog(prev => [{
        action: logEntry,
        user: currentUser?.name || 'System',
        timestamp: new Date().toISOString(),
        orderId,
        clientId: orders.find(o => o.id === orderId)?.clientId || '',
      }, ...prev]);
    }
  };

  const updatePipelineStage = (orderId, stage, status, notes) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      const updatedPipeline = {
        ...o.pipeline,
        [stage]: {
          ...o.pipeline[stage],
          status,
          notes: notes !== undefined ? notes : o.pipeline[stage].notes,
          updatedAt: new Date().toISOString(),
        },
      };
      const logEntry = { action: `${stage}: status ändrad till ${status}`, user: currentUser?.name || 'System', timestamp: new Date().toISOString() };
      return {
        ...o,
        pipeline: updatedPipeline,
        updatedAt: new Date().toISOString(),
        changeLog: [logEntry, ...o.changeLog],
      };
    }));
    const order = orders.find(o => o.id === orderId);
    setActivityLog(prev => [{
      action: `${stage}: status ändrad till ${status}`,
      user: currentUser?.name || 'System',
      timestamp: new Date().toISOString(),
      orderId,
      clientId: order?.clientId || '',
    }, ...prev]);
  };

  const softDeleteOrder = (orderId) => {
    setOrders(prev => prev.map(o =>
      o.id === orderId
        ? { ...o, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
            changeLog: [{ action: 'Order flyttad till papperskorg', user: currentUser?.name || 'System', timestamp: new Date().toISOString() }, ...o.changeLog] }
        : o
    ));
    setActivityLog(prev => [{
      action: 'Order flyttad till papperskorg',
      user: currentUser?.name || 'System',
      timestamp: new Date().toISOString(),
      orderId,
      clientId: orders.find(o => o.id === orderId)?.clientId || '',
    }, ...prev]);
    setSelectedOrderId(null);
  };

  const restoreOrder = (orderId) => {
    setOrders(prev => prev.map(o =>
      o.id === orderId
        ? { ...o, deletedAt: null, updatedAt: new Date().toISOString(),
            changeLog: [{ action: 'Order återställd från papperskorg', user: currentUser?.name || 'System', timestamp: new Date().toISOString() }, ...o.changeLog] }
        : o
    ));
    setActivityLog(prev => [{
      action: 'Order återställd från papperskorg',
      user: currentUser?.name || 'System',
      timestamp: new Date().toISOString(),
      orderId,
      clientId: orders.find(o => o.id === orderId)?.clientId || '',
    }, ...prev]);
  };

  const createOrder = (data) => {
    const newId = `ORX-${String(orders.length + 1).padStart(3, '0')}`;
    let clientId = data.clientId;

    if (data.isNewClient) {
      const newClient = {
        id: `C${String(clients.length + 1).padStart(3, '0')}`,
        companyName: data.companyName,
        contactPerson: data.contactPerson,
        email: data.email || '',
        phone: data.phone || '',
        orgNumber: data.orgNumber || '',
        totalSpent: 0,
      };
      setClients(prev => [...prev, newClient]);
      clientId = newClient.id;
    }

    const now = new Date().toISOString();
    const newOrder = {
      id: newId,
      clientId,
      products: data.products,
      manufacturer: data.manufacturer,
      price: data.price || null,
      invoiceSent: false,
      paid: false,
      notes: data.notes || '',
      attachments: [],
      pipeline: {
        brief: { status: 'active', updatedAt: now, notes: '' },
        forhandling: { status: 'not_started', updatedAt: null, notes: '' },
        design: { status: 'not_started', updatedAt: null, notes: '' },
        produktion: { status: 'not_started', updatedAt: null, notes: '' },
        leverans: { status: 'not_started', updatedAt: null, notes: '', deliveryMethod: null, montering: false },
        faktura: { status: 'not_started', updatedAt: null, notes: '' },
        betald: { status: 'not_started', updatedAt: null, notes: '' },
      },
      needsAttention: false,
      needsAttentionNote: '',
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      changeLog: [{ action: 'Order skapad', user: currentUser?.name || 'System', timestamp: now }],
    };

    setOrders(prev => [newOrder, ...prev]);
    setActivityLog(prev => [{
      action: 'Order skapad',
      user: currentUser?.name || 'System',
      timestamp: now,
      orderId: newId,
      clientId,
    }, ...prev]);
  };

  const toggleFilter = (filter) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(filter)) next.delete(filter);
      else next.add(filter);
      return next;
    });
  };

  const clearFilters = () => setActiveFilters(new Set());

  const getFilteredOrders = () => {
    let result = orders.filter(o => !o.deletedAt);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(o => {
        const client = getClient(o.clientId);
        return (
          o.id.toLowerCase().includes(q) ||
          (client?.companyName || '').toLowerCase().includes(q) ||
          o.products.some(p => p.name.toLowerCase().includes(q))
        );
      });
    }

    if (activeFilters.size > 0) {
      result = result.filter(o => {
        if (activeFilters.has('waitingDesign') && o.pipeline.design.status !== 'not_started') return false;
        if (activeFilters.has('waitingProduction') && o.pipeline.produktion.status !== 'not_started') return false;
        if (activeFilters.has('waitingPrice') && o.price !== null) return false;
        if (activeFilters.has('notInvoiced') && (o.invoiceSent || o.price === null)) return false;
        if (activeFilters.has('unpaidInvoice') && (!o.invoiceSent || o.paid)) return false;
        if (activeFilters.has('needsAttention') && !o.needsAttention) return false;
        return true;
      });
    }

    return result;
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      orders, clients, getClient, activityLog,
      view, setView,
      selectedOrderId, setSelectedOrderId, selectedOrder,
      activeFilters, toggleFilter, clearFilters,
      searchQuery, setSearchQuery,
      createModalOpen, setCreateModalOpen,
      updateOrder, updatePipelineStage,
      softDeleteOrder, restoreOrder, createOrder,
      getFilteredOrders,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
