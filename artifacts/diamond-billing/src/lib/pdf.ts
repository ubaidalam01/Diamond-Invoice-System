import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Bill } from '../types';
import { billCode, formatPKR } from './storage';
import logoUrl from '/logo.png';

async function getLogoDataUrl(): Promise<string> {
  const res = await fetch(logoUrl);
  const blob = await res.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

const COMPANY = {
  name: 'DIAMOND TRADERS',
  tagline: 'Quality is our Priority',
  address: 'Suite # 34, 9th Floor, Central Plaza, Marston Road, Karachi.',
  cell1: '0333-3290582',
  cell2: '0323-7746147',
  email: 'diamondtraderspk@yahoo.com',
};

const BANK = {
  acNo: '1042-0111079138',
  title: 'Dayyan Nasim',
  bank: 'Meezan Bank',
};

const DARK: [number, number, number] = [15, 25, 35];
const GOLD: [number, number, number] = [185, 148, 35];
const GOLD_LIGHT: [number, number, number] = [250, 245, 220];
const WHITE: [number, number, number] = [255, 255, 255];
const LIGHT_BG: [number, number, number] = [249, 249, 249];
const BORDER_COLOR: [number, number, number] = [210, 210, 200];
const GREEN: [number, number, number] = [39, 120, 60];
const RED: [number, number, number] = [180, 40, 40];
const MUTED: [number, number, number] = [120, 120, 120];

export async function generatePDF(bill: Bill): Promise<void> {
  const logoData = await getLogoDataUrl();

  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const W = 210;
  const MG = 14;
  const BW = W - MG * 2;

  // --- HEADER ---
  doc.setFillColor(DARK[0], DARK[1], DARK[2]);
  doc.rect(0, 0, W, 60, 'F');

  // Gold accent line
  doc.setFillColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.rect(0, 60, W, 2.5, 'F');

  // Logo image (left side)
  const logoSize = 28;
  doc.addImage(logoData, 'PNG', MG, 7, logoSize, logoSize);

  // Company name (offset right of logo)
  const textX = MG + logoSize + 5;
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(COMPANY.name, textX, 16);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(200, 200, 200);
  doc.text(COMPANY.tagline, textX, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(160, 160, 160);
  doc.text(COMPANY.address, textX, 29);
  doc.text(`Cell: ${COMPANY.cell1}  |  ${COMPANY.cell2}`, textX, 34.5);
  doc.text(`Email: ${COMPANY.email}`, textX, 40);

  // INVOICE label right side
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(255, 255, 255);
  doc.text('INVOICE', W - MG, 22, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.text(`Invoice No: ${billCode(bill.id)}`, W - MG, 32, { align: 'right' });

  doc.setTextColor(160, 160, 160);
  doc.text(`Date: ${bill.date || 'N/A'}`, W - MG, 37.5, { align: 'right' });

  // --- CUSTOMER BOX ---
  const cboxY = 63;
  const cboxH = 30;
  doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.roundedRect(MG, cboxY, BW, cboxH, 2, 2, 'FD');

  // Left column
  doc.setFontSize(7.5);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('M/S. (CUSTOMER)', MG + 5, cboxY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(DARK[0], DARK[1], DARK[2]);
  doc.text(bill.customer || 'N/A', MG + 5, cboxY + 16);

  if (bill.phone) {
    doc.setFontSize(8);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text(`Phone: ${bill.phone}`, MG + 5, cboxY + 22);
  }

  // Right column
  const half = BW / 2 + MG;
  doc.setFontSize(7.5);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('DATE', half + 5, cboxY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(DARK[0], DARK[1], DARK[2]);
  doc.text(bill.date || 'N/A', half + 5, cboxY + 16);

  // Divider line in customer box
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.line(half, cboxY + 2, half, cboxY + cboxH - 2);

  // --- ITEMS TABLE ---
  const tableBody = bill.lines.map((l, i) => [
    String(i + 1),
    l.description,
    String(l.qty),
    formatPKR(l.rate),
    formatPKR(l.qty * l.rate),
  ]);

  autoTable(doc, {
    startY: cboxY + cboxH + 6,
    head: [['S.No.', 'Description', 'Qty', 'Rate', 'Amount']],
    body: tableBody,
    margin: { left: MG, right: MG },
    styles: { fontSize: 9, cellPadding: 3.5 },
    headStyles: {
      fillColor: [DARK[0], DARK[1], DARK[2]],
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: GOLD_LIGHT,
    },
    columnStyles: {
      0: { cellWidth: 14, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 32, halign: 'right' },
      4: { cellWidth: 36, halign: 'right', fontStyle: 'bold' },
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable.finalY + 6;

  // --- TOTALS BOX ---
  const grandTotal = bill.lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const remaining = grandTotal - (bill.advance || 0);
  const boxH = bill.advance > 0 ? 52 : 38;

  doc.setFillColor(LIGHT_BG[0], LIGHT_BG[1], LIGHT_BG[2]);
  doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
  doc.rect(MG, finalY, BW, boxH, 'FD');

  const lx = MG + 6;
  const rx = MG + BW - 6;

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  doc.text('Sub Total:', lx, finalY + 11);
  doc.text(formatPKR(grandTotal), rx, finalY + 11, { align: 'right' });

  if (bill.advance > 0) {
    doc.setTextColor(GREEN[0], GREEN[1], GREEN[2]);
    doc.text('Advance Paid:', lx, finalY + 22);
    doc.text(`- ${formatPKR(bill.advance)}`, rx, finalY + 22, { align: 'right' });
    doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
    doc.line(lx, finalY + 28, rx, finalY + 28);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(DARK[0], DARK[1], DARK[2]);
    doc.text('TOTAL:', lx, finalY + 37);
    doc.text(formatPKR(grandTotal), rx, finalY + 37, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(RED[0], RED[1], RED[2]);
    doc.text('Remaining:', lx, finalY + 48);
    doc.text(formatPKR(remaining), rx, finalY + 48, { align: 'right' });
  } else {
    doc.setDrawColor(BORDER_COLOR[0], BORDER_COLOR[1], BORDER_COLOR[2]);
    doc.line(lx, finalY + 18, rx, finalY + 18);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(DARK[0], DARK[1], DARK[2]);
    doc.text('GRAND TOTAL:', lx, finalY + 27);
    doc.text(formatPKR(grandTotal), rx, finalY + 27, { align: 'right' });
  }

  // --- BANK DETAILS ---
  const bankY = finalY + boxH + 6;
  doc.setFillColor(GOLD_LIGHT[0], GOLD_LIGHT[1], GOLD_LIGHT[2]);
  doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.roundedRect(MG, bankY, BW, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(DARK[0], DARK[1], DARK[2]);
  doc.text('PAYMENT DETAILS', lx, bankY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(60, 60, 60);
  doc.text(`Bank: ${BANK.bank}`, lx, bankY + 13);
  doc.text(`Account Title: ${BANK.title}`, lx, bankY + 18.5);
  doc.text(`A/c No: ${BANK.acNo}`, MG + BW / 2, bankY + 13);

  // --- FOOTER ---
  const pageH = 297;
  doc.setFillColor(DARK[0], DARK[1], DARK[2]);
  doc.rect(0, pageH - 18, W, 18, 'F');
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
  doc.text('Thank you for your business!', W / 2, pageH - 10, { align: 'center' });
  doc.setTextColor(160, 160, 160);
  doc.setFontSize(7.5);
  doc.text(COMPANY.address, W / 2, pageH - 5, { align: 'center' });

  const filename = `Invoice-${billCode(bill.id)}-${bill.customer.replace(/\s+/g, '-')}.pdf`;
  doc.save(filename);
}
