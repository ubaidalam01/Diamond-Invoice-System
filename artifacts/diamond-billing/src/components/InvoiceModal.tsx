import React, { useRef } from 'react';
import { Bill } from '../types';
import { billCode, formatPKR } from '../lib/storage';
import { generatePDF } from '../lib/pdf';
import logoUrl from '/logo.png';

interface Props {
  bill: Bill;
  onClose: () => void;
  onEdit: (bill: Bill) => void;
}

const COMPANY = {
  name: 'DIAMOND TRADERS',
  tagline: 'Quality is our Priority',
  address: 'Suite # 34, 9th Floor, Central Plaza, Marston Road, Karachi.',
  cell1: '0333-3290582',
  cell2: '0323-7746147',
  email: 'diamondtraderspk@yahoo.com',
};

export default function InvoiceModal({ bill, onClose, onEdit }: Props) {
  const printRef = useRef<HTMLDivElement>(null);
  const grandTotal = bill.lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const remaining = grandTotal - (bill.advance || 0);

  function handlePrint() {
    window.print();
  }

  function handleDownload() {
    generatePDF(bill);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body-scroll">
          {/* Printable invoice */}
          <div ref={printRef} className="invoice-print">
            {/* Invoice Header */}
            <div className="invoice-header">
              <div className="invoice-header-left">
                <img src={logoUrl} alt="Diamond Traders" className="invoice-logo" />
                <div>
                  <h1 className="invoice-company-name">{COMPANY.name}</h1>
                  <p className="invoice-tagline">{COMPANY.tagline}</p>
                  <p className="invoice-address">{COMPANY.address}</p>
                  <p className="invoice-contact">
                    Cell: {COMPANY.cell1} &nbsp;|&nbsp; {COMPANY.cell2}
                  </p>
                  <p className="invoice-contact">Email: {COMPANY.email}</p>
                </div>
              </div>
              <div className="invoice-header-right">
                <div className="invoice-label">INVOICE</div>
                <p className="invoice-meta">
                  <span className="meta-key">Invoice No:</span>
                  <span className="meta-val">{billCode(bill.id)}</span>
                </p>
                <p className="invoice-meta">
                  <span className="meta-key">Date:</span>
                  <span className="meta-val">{bill.date || '—'}</span>
                </p>
              </div>
            </div>

            {/* Customer Info */}
            <div className="invoice-customer">
              <div className="customer-col">
                <span className="customer-label">M/S. (CUSTOMER)</span>
                <span className="customer-value">{bill.customer}</span>
                {bill.phone && <span className="customer-phone">{bill.phone}</span>}
              </div>
              <div className="customer-divider" />
              <div className="customer-col">
                <span className="customer-label">DATE</span>
                <span className="customer-value">{bill.date || '—'}</span>
              </div>
            </div>

            {/* Items Table */}
            <table className="invoice-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.lines.map((line, i) => (
                  <tr key={line.id} className={i % 2 === 1 ? 'alt-row' : ''}>
                    <td className="center">{i + 1}</td>
                    <td>{line.description}</td>
                    <td className="center">{line.qty}</td>
                    <td className="right">{formatPKR(line.rate)}</td>
                    <td className="right bold">{formatPKR(line.qty * line.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="invoice-totals">
              <div className="totals-row">
                <span>Sub Total:</span>
                <span>{formatPKR(grandTotal)}</span>
              </div>
              {bill.advance > 0 && (
                <div className="totals-row green">
                  <span>Advance Paid:</span>
                  <span>- {formatPKR(bill.advance)}</span>
                </div>
              )}
              <div className="totals-divider" />
              <div className="totals-row grand">
                <span>{bill.advance > 0 ? 'Total:' : 'Grand Total:'}</span>
                <span>{formatPKR(grandTotal)}</span>
              </div>
              {bill.advance > 0 && (
                <div className="totals-row red">
                  <span>Remaining:</span>
                  <span>{formatPKR(remaining)}</span>
                </div>
              )}
            </div>

            {/* Bank Details */}
            <div className="invoice-bank">
              <div className="bank-title">PAYMENT DETAILS</div>
              <div className="bank-grid">
                <div>
                  <span className="bank-label">Bank:</span>
                  <span className="bank-value">Meezan Bank</span>
                </div>
                <div>
                  <span className="bank-label">A/c No:</span>
                  <span className="bank-value">1042-0111079138</span>
                </div>
                <div>
                  <span className="bank-label">Account Title:</span>
                  <span className="bank-value">Dayyan Nasim</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="invoice-footer">
              <p>Thank you for your business with Diamond Traders!</p>
              <p>{COMPANY.address}</p>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="modal-actions no-print">
          <button className="btn-modal-close" onClick={onClose}>✕ Close</button>
          <button className="btn-modal-edit" onClick={() => { onClose(); onEdit(bill); }}>✏ Edit</button>
          <button className="btn-modal-print" onClick={handlePrint}>🖨 Print</button>
          <button className="btn-modal-pdf" onClick={handleDownload}>⬇ Download PDF</button>
        </div>
      </div>
    </div>
  );
}
