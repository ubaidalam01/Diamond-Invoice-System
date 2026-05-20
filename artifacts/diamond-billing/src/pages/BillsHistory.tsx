import React, { useState } from 'react';
import { Bill } from '../types';
import { billCode, formatPKR } from '../lib/storage';
import { generatePDF } from '../lib/pdf';
import InvoiceModal from '../components/InvoiceModal';

interface Props {
  bills: Bill[];
  onNewBill: () => void;
  onEditBill: (bill: Bill) => void;
  onDeleteBill: (id: number) => void;
}

export default function BillsHistory({ bills, onNewBill, onEditBill, onDeleteBill }: Props) {
  const [search, setSearch] = useState('');
  const [viewBill, setViewBill] = useState<Bill | null>(null);

  const filtered = [...bills].reverse().filter((b) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.customer.toLowerCase().includes(q) ||
      (b.phone || '').includes(q) ||
      billCode(b.id).toLowerCase().includes(q) ||
      (b.date || '').includes(q)
    );
  });

  function handleDelete(b: Bill) {
    if (window.confirm(`Delete bill ${billCode(b.id)} for ${b.customer}? This cannot be undone.`)) {
      onDeleteBill(b.id);
    }
  }

  return (
    <div className="page-content">
      <div className="topbar">
        <h2 className="topbar-title">Bills History</h2>
        <button className="btn-primary" onClick={onNewBill}>✚ New Bill</button>
      </div>

      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          type="search"
          value={search}
          placeholder="Search by customer, phone, bill number, or date…"
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')}>✕</button>
        )}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {search ? `No bills matching "${search}".` : 'No bills yet. Create your first invoice!'}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bill #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Advance</th>
                  <th>Remaining</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const total = b.lines.reduce((s, l) => s + l.qty * l.rate, 0);
                  const rem = total - (b.advance || 0);
                  return (
                    <tr key={b.id}>
                      <td><span className="bill-id">{billCode(b.id)}</span></td>
                      <td>
                        <div className="cust-name">{b.customer}</div>
                        {b.phone && <div className="cust-phone">{b.phone}</div>}
                      </td>
                      <td>{b.date || '—'}</td>
                      <td className="center">{b.lines.length}</td>
                      <td className="amount">{formatPKR(total)}</td>
                      <td className="amount green">{formatPKR(b.advance || 0)}</td>
                      <td>
                        {rem <= 0
                          ? <span className="badge-paid">✓ Paid</span>
                          : <span className="badge-due">{formatPKR(rem)}</span>}
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-view" onClick={() => setViewBill(b)}>View</button>
                          <button className="btn-edit" onClick={() => onEditBill(b)}>✏</button>
                          <button className="btn-pdf" onClick={() => generatePDF(b)}>PDF</button>
                          <button className="btn-del" onClick={() => handleDelete(b)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewBill && (
        <InvoiceModal
          bill={viewBill}
          onClose={() => setViewBill(null)}
          onEdit={(b) => { setViewBill(null); onEditBill(b); }}
        />
      )}
    </div>
  );
}
