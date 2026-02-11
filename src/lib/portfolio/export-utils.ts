// Portfolio export utilities for generating Word and Excel documents
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, BorderStyle } from "docx";
import * as XLSX from "xlsx";

// Types
export interface PortfolioAssetForExport {
  symbol: string;
  name: string;
  type: "crypto" | "stock" | "etf";
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercent: number;
  sector?: string;
}

export interface TransactionForExport {
  id: string;
  symbol: string;
  type: "buy" | "sell" | "deposit" | "withdrawal";
  quantity: number;
  price: number;
  total: number;
  date: string;
  status: string;
  exchange?: string;
  fee?: number;
}

export interface FiscalReportData {
  year: number;
  valuationDate: Date;
  totalValue: number;
  totalCost: number;
  totalPnl: number;
  totalPnlPercent: number;
  assets: PortfolioAssetForExport[];
}

// Generate Word document for fiscal report
export async function generateFiscalWordDocument(data: FiscalReportData): Promise<Blob> {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        // Title
        new Paragraph({
          children: [
            new TextRun({
              text: "End of Year Portfolio Valuation Report",
              bold: true,
              size: 36,
            }),
          ],
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
        
        // Subtitle
        new Paragraph({
          children: [
            new TextRun({
              text: `Fiscal Year ${data.year}`,
              bold: true,
              size: 28,
            }),
          ],
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        }),
        
        // Valuation Date
        new Paragraph({
          children: [
            new TextRun({
              text: `Valuation Date: December 31, ${data.year}`,
              size: 24,
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
        
        // Summary Section
        new Paragraph({
          children: [
            new TextRun({
              text: "Portfolio Summary",
              bold: true,
              size: 28,
            }),
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 200 },
        }),
        
        // Summary Table
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                createTableCell("Total Portfolio Value", true),
                createTableCell(formatCurrency(data.totalValue)),
              ],
            }),
            new TableRow({
              children: [
                createTableCell("Total Cost Basis", true),
                createTableCell(formatCurrency(data.totalCost)),
              ],
            }),
            new TableRow({
              children: [
                createTableCell("Unrealized P&L", true),
                createTableCell(formatCurrency(data.totalPnl)),
              ],
            }),
            new TableRow({
              children: [
                createTableCell("P&L Percentage", true),
                createTableCell(`${data.totalPnlPercent.toFixed(2)}%`),
              ],
            }),
            new TableRow({
              children: [
                createTableCell("Number of Holdings", true),
                createTableCell(data.assets.length.toString()),
              ],
            }),
          ],
        }),
        
        // Individual Holdings Section
        new Paragraph({
          children: [
            new TextRun({
              text: "Individual Holdings",
              bold: true,
              size: 28,
            }),
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
        
        // Holdings Table
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                createTableCell("Symbol", true),
                createTableCell("Name", true),
                createTableCell("Type", true),
                createTableCell("Quantity", true),
                createTableCell("Avg Price", true),
                createTableCell("Current Price", true),
                createTableCell("Value", true),
                createTableCell("P&L", true),
                createTableCell("P&L %", true),
              ],
            }),
            ...data.assets.map(asset => new TableRow({
              children: [
                createTableCell(asset.symbol),
                createTableCell(asset.name),
                createTableCell(asset.type.toUpperCase()),
                createTableCell(asset.quantity.toString()),
                createTableCell(formatCurrency(asset.avgBuyPrice)),
                createTableCell(formatCurrency(asset.currentPrice)),
                createTableCell(formatCurrency(asset.value)),
                createTableCell(formatCurrency(asset.pnl)),
                createTableCell(`${asset.pnlPercent.toFixed(2)}%`),
              ],
            })),
          ],
        }),
        
        // Footer
        new Paragraph({
          children: [
            new TextRun({
              text: "\n\nThis report was generated for tax and record-keeping purposes.",
              italics: true,
              size: 20,
            }),
          ],
          spacing: { before: 400 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Generated on: ${new Date().toLocaleDateString()}`,
              italics: true,
              size: 20,
            }),
          ],
        }),
      ],
    }],
  });
  
  return await Packer.toBlob(doc);
}

// Helper function to create table cells
function createTableCell(text: string, bold: boolean = false): TableCell {
  return new TableCell({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text: text,
            bold: bold,
            size: 22,
          }),
        ],
      }),
    ],
    width: { size: 100 / 9, type: WidthType.PERCENTAGE },
  });
}

// Generate Excel workbook for fiscal report
export function generateFiscalExcelDocument(data: FiscalReportData): Blob {
  const workbook = XLSX.utils.book_new();
  
  // Summary Sheet
  const summaryData = [
    ["End of Year Portfolio Valuation Report"],
    [`Fiscal Year ${data.year}`],
    [`Valuation Date: December 31, ${data.year}`],
    [""],
    ["Portfolio Summary"],
    ["Metric", "Value"],
    ["Total Portfolio Value", data.totalValue],
    ["Total Cost Basis", data.totalCost],
    ["Unrealized P&L", data.totalPnl],
    ["P&L Percentage", `${data.totalPnlPercent.toFixed(2)}%`],
    ["Number of Holdings", data.assets.length],
    [""],
    ["Report Generated", new Date().toLocaleDateString()],
  ];
  
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");
  
  // Holdings Sheet
  const holdingsData = [
    ["Symbol", "Name", "Type", "Sector", "Quantity", "Avg Buy Price", "Current Price", "Value", "P&L", "P&L %"],
    ...data.assets.map(asset => [
      asset.symbol,
      asset.name,
      asset.type.toUpperCase(),
      asset.sector || "N/A",
      asset.quantity,
      asset.avgBuyPrice,
      asset.currentPrice,
      asset.value,
      asset.pnl,
      asset.pnlPercent,
    ]),
  ];
  
  const holdingsSheet = XLSX.utils.aoa_to_sheet(holdingsData);
  
  // Set column widths
  holdingsSheet["!cols"] = [
    { wch: 10 }, // Symbol
    { wch: 25 }, // Name
    { wch: 10 }, // Type
    { wch: 20 }, // Sector
    { wch: 12 }, // Quantity
    { wch: 15 }, // Avg Buy Price
    { wch: 15 }, // Current Price
    { wch: 15 }, // Value
    { wch: 15 }, // P&L
    { wch: 10 }, // P&L %
  ];
  
  XLSX.utils.book_append_sheet(workbook, holdingsSheet, "Holdings");
  
  // Generate buffer and create blob
  const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  return new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// Generate transaction history export (CSV/Excel)
export function generateTransactionExport(
  transactions: TransactionForExport[],
  format: "csv" | "excel" = "excel"
): Blob {
  const data = [
    ["ID", "Date", "Symbol", "Type", "Quantity", "Price", "Total", "Fee", "Exchange", "Status"],
    ...transactions.map(tx => [
      tx.id,
      new Date(tx.date).toLocaleDateString(),
      tx.symbol,
      tx.type.toUpperCase(),
      tx.quantity,
      tx.price,
      tx.total,
      tx.fee || 0,
      tx.exchange || "N/A",
      tx.status,
    ]),
  ];
  
  if (format === "csv") {
    const csvContent = data.map(row => row.join(",")).join("\n");
    return new Blob([csvContent], { type: "text/csv" });
  }
  
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet(data);
  
  sheet["!cols"] = [
    { wch: 12 }, // ID
    { wch: 12 }, // Date
    { wch: 10 }, // Symbol
    { wch: 12 }, // Type
    { wch: 12 }, // Quantity
    { wch: 12 }, // Price
    { wch: 15 }, // Total
    { wch: 10 }, // Fee
    { wch: 15 }, // Exchange
    { wch: 10 }, // Status
  ];
  
  XLSX.utils.book_append_sheet(workbook, sheet, "Transactions");
  
  const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  return new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// Format currency helper
function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Download blob helper
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
