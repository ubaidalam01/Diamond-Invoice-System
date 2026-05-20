import React, { useState } from 'react';
import { Bill } from '../types';
import { billCode, formatPKR } from '../lib/storage';
import InvoiceModal from '../components/InvoiceModal';

interface Props {
  bills: Bill[];
  onNewBill: () => void;
  onEditBill: (bill: Bill) => void;
}

export default function Dashboard({ bills, onNewBill, onEditBill }: Props) {
  const [viewBill, setViewBill] = useState<Bill | null>(null);

  const totalRevenue = bills.reduce((s, b) => s + b.lines.reduce((a, l) => a + l.qty * l.rate, 0), 0);
  const totalAdvance = bills.reduce((s, b) => s + (b.advance || 0), 0);
  const totalPending = totalRevenue - totalAdvance;
  const recent = [...bills].reverse().slice(0, 5);

  return (
    <div className="page-content">
      <div className="topbar">
        <h2 className="topbar-title">Dashboard</h2>
        <button className="btn-primary" onClick={onNewBill}>✚ New Bill</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-body">
            <div className="stat-label">Total Bills</div>
            <div className="stat-value">{bills.length}</div>
          </div>
        </div>
        <div className="stat-card gold">
          <div className="stat-icon">💰</div>
          <div className="stat-body">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">{formatPKR(totalRevenue)}</div>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">✓</div>
          <div className="stat-body">
            <div className="stat-label">Advance Received</div>
            <div className="stat-value">{formatPKR(totalAdvance)}</div>
          </div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">⏳</div>
          <div className="stat-body">
            <div className="stat-label">Pending Amount</div>
            <div className="stat-value">{formatPKR(totalPending)}</div>
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <div className="card-header">
          <h3>Recent Bills</h3>
          <span className="badge-count">{Math.min(5, bills.length)} of {bills.length}</span>
        </div>
        {recent.length === 0 ? (
          <div className="empty-state">
            <p>No bills yet. Create your first invoice!</p>
            <button className="btn-primary mt-3" onClick={onNewBill}>✚ New Bill</button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bill #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Advance</th>
                  <th>Remaining</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => {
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
