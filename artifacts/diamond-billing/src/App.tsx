import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import NewBill from './pages/NewBill';
import BillsHistory from './pages/BillsHistory';
import { Bill, Page } from './types';
import { loadBills, saveBills, loadNextId, saveNextId } from './lib/storage';

function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [bills, setBills] = useState<Bill[]>(() => loadBills());
  const [nextId, setNextId] = useState<number>(() => loadNextId());
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  const handleSaveBill = useCallback((bill: Bill) => {
    setBills((prev) => {
      let updated: Bill[];
      const exists = prev.find((b) => b.id === bill.id);
      if (exists) {
        updated = prev.map((b) => (b.id === bill.id ? bill : b));
      } else {
        updated = [...prev, bill];
        const newNextId = nextId + 1;
        setNextId(newNextId);
        saveNextId(newNextId);
      }
      saveBills(updated);
      return updated;
    });
    setEditingBill(null);
    setPage('bills');
  }, [nextId]);

  const handleEditBill = useCallback((bill: Bill) => {
    setEditingBill(JSON.parse(JSON.stringify(bill)));
    setPage('new-bill');
  }, []);

  const handleDeleteBill = useCallback((id: number) => {
    setBills((prev) => {
      const updated = prev.filter((b) => b.id !== id);
      saveBills(updated);
      return updated;
    });
  }, []);

  const handleNewBill = useCallback(() => {
    setEditingBill(null);
    setPage('new-bill');
  }, []);

  const handleNavigate = useCallback((p: Page) => {
    if (p !== 'new-bill') setEditingBill(null);
    setPage(p);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar current={page} onNavigate={handleNavigate} />
      <div className="main-area">
        {page === 'dashboard' && (
          <Dashboard
            bills={bills}
            onNewBill={handleNewBill}
            onEditBill={handleEditBill}
          />
        )}
        {page === 'new-bill' && (
          <NewBill
            editingBill={editingBill}
            nextId={nextId}
            onSave={handleSaveBill}
            onCancel={() => setPage(editingBill ? 'bills' : 'dashboard')}
          />
        )}
        {page === 'bills' && (
          <BillsHistory
            bills={bills}
            onNewBill={handleNewBill}
            onEditBill={handleEditBill}
            onDeleteBill={handleDeleteBill}
          />
        )}
      </div>
    </div>
  );
}

export default App;
