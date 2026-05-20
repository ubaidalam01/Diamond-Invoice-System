import React, { useState, useEffect } from 'react';
import { Bill, BillLine } from '../types';
import { billCode, formatPKR } from '../lib/storage';

interface Props {
  editingBill: Bill | null;
  nextId: number;
  onSave: (bill: Bill) => void;
  onCancel: () => void;
}

function genLineId() {
  return Math.random().toString(36).slice(2, 10);
}

const emptyBill = (id: number): Bill => ({
  id,
  customer: '',
  phone: '',
  date: new Date().toISOString().slice(0, 10),
  lines: [],
  advance: 0,
  createdAt: new Date().toISOString(),
});

export default function NewBill({ editingBill, nextId, onSave, onCancel }: Props) {
  const [bill, setBill] = useState<Bill>(() =>
    editingBill ? JSON.parse(JSON.stringify(editingBill)) : emptyBill(nextId)
  );
  const [error, setError] = useState('');

  useEffect(() => {
    setBill(editingBill ? JSON.parse(JSON.stringify(editingBill)) : emptyBill(nextId));
    setError('');
  }, [editingBill, nextId]);

  const grandTotal = bill.lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const remaining = grandTotal - (bill.advance || 0);

  function updateField(field: keyof Bill, value: string | number) {
    setBill((b) => ({ ...b, [field]: value }));
  }

  function addLine() {
    const newLine: BillLine = { id: genLineId(), description: '', qty: 1, rate: 0 };
    setBill((b) => ({ ...b, lines: [...b.lines, newLine] }));
  }

  function updateLine(id: string, field: keyof BillLine, value: string | number) {
    setBill((b) => ({
      ...b,
      lines: b.lines.map((l) =>
        l.id === id ? { ...l, [field]: field === 'description' ? value : Number(value) } : l
      ),
    }));
  }

  function removeLine(id: string) {
    setBill((b) => ({ ...b, lines: b.lines.filter((l) => l.id !== id) }));
  }

  function handleSave() {
    if (!bill.customer.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (bill.lines.length === 0) {
      setError('Add at least one item to the bill.');
      return;
    }
    for (const l of bill.lines) {
      if (!l.description.trim()) {
        setError('All items must have a description.');
        return;
      }
      if (l.qty < 1) {
        setError('Quantity must be at least 1.');
        return;
      }
    }
    setError('');
    onSave(bill);
  }

  const isEditing = !!editingBill;

  return (
    <div className="page-content">
      <div className="topbar">
        <h2 className="topbar-title">{isEditing ? `Edit Bill — ${billCode(bill.id)}` : 'New Bill'}</h2>
        <button className="btn-outline" onClick={onCancel}>✕ Cancel</button>
      </div>

      {isEditing && (
        <div className="edit-banner">
          ✏ Editing {billCode(bill.id)} — make your changes and click Update Bill.
        </div>
      )}

      {error && <div className="error-banner">{error}</div>}

      <div className="bill-grid">
        {/* Left column */}
        <div className="bill-left">
          {/* Customer Info */}
          <div className="card">
            <div className="card-header"><h3>Customer Information</h3></div>
            <div className="form-grid">
              <div className="form-group">
                <label>Customer / M/s. <span className="required">*</span></label>
                <input
                  type="text"
                  value={bill.customer}
                  placeholder="Enter customer name"
                  onChange={(e) => updateField('customer', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={bill.phone}
                  placeholder="e.g. 0321-1234567"
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={bill.date}
                  onChange={(e) => updateField('date', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Bill Lines */}
          <div className="card mt-4">
            <div className="card-header">
              <h3>Bill Items</h3>
              <button className="btn-primary btn-sm" onClick={addLine}>✚ Add Item</button>
            </div>

            {bill.lines.length === 0 ? (
              <div className="empty-state-sm">
                No items added yet. Click "✚ Add Item" to begin.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="bill-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Description</th>
                      <th>Qty</th>
                      <th>Rate (Rs.)</th>
                      <th>Amount</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {bill.lines.map((line, i) => (
                      <tr key={line.id}>
                        <td className="center text-sm text-muted">{i + 1}</td>
                        <td>
                          <input
                            type="text"
                            className="line-input"
                            value={line.description}
                            placeholder="Item description"
                            onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="line-input qty-input"
                            value={line.qty}
                            min={1}
                            onChange={(e) => updateLine(line.id, 'qty', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="line-input rate-input"
                            value={line.rate}
                            min={0}
                            onChange={(e) => updateLine(line.id, 'rate', e.target.value)}
                          />
                        </td>
                        <td className="amount-cell">{formatPKR(line.qty * line.rate)}</td>
                        <td>
                          <button className="btn-remove" onClick={() => removeLine(line.id)} title="Remove">✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right column — summary */}
        <div className="bill-right">
          <div className="summary-card">
            <h3 className="summary-title">Bill Summary</h3>
            <div className="summary-row">
              <span>Sub Total</span>
              <span>{formatPKR(grandTotal)}</span>
            </div>
            {bill.advance > 0 && (
              <div className="summary-row green">
                <span>✓ Advance</span>
                <span>− {formatPKR(bill.advance)}</span>
              </div>
            )}
            <div className="summary-divider" />
            <div className="summary-row grand">
              <span>Grand Total</span>
              <span>{formatPKR(grandTotal)}</span>
            </div>
            {bill.advance > 0 && (
              <div className="summary-row red">
                <span>Remaining</span>
                <span>{formatPKR(remaining)}</span>
              </div>
            )}

            <div className="form-group mt-4">
              <label>Advance Payment (Rs.)</label>
              <input
                type="number"
                value={bill.advance || ''}
                min={0}
                placeholder="0"
                onChange={(e) => updateField('advance', Number(e.target.value) || 0)}
              />
            </div>

            <button className="btn-save" onClick={handleSave}>
              {isEditing ? '✔ Update Bill' : '✔ Save Bill'}
            </button>
            <button className="btn-clear" onClick={onCancel}>✕ Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
