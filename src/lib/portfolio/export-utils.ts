// Portfolio export utilities for generating Word and Excel documents
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel } from "docx";
import ExcelJS from "exceljs";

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

// Generate Excel workbook for fiscal report using ExcelJS
export async function generateFiscalExcelDocument(data: FiscalReportData): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Trading Platform";
  workbook.created = new Date();
  
  // Summary Sheet
  const summarySheet = workbook.addWorksheet("Summary");
  
  // Title
  summarySheet.mergeCells("A1:B1");
  const titleCell = summarySheet.getCell("A1");
  titleCell.value = "End of Year Portfolio Valuation Report";
  titleCell.font = { bold: true, size: 16 };
  titleCell.alignment = { horizontal: "center" };
  
  summarySheet.mergeCells("A2:B2");
  const subtitleCell = summarySheet.getCell("A2");
  subtitleCell.value = `Fiscal Year ${data.year}`;
  subtitleCell.font = { bold: true, size: 14 };
  subtitleCell.alignment = { horizontal: "center" };
  
  summarySheet.mergeCells("A3:B3");
  const dateCell = summarySheet.getCell("A3");
  dateCell.value = `Valuation Date: December 31, ${data.year}`;
  dateCell.alignment = { horizontal: "center" };
  
  // Summary section
  summarySheet.getCell("A5").value = "Portfolio Summary";
  summarySheet.getCell("A5").font = { bold: true, size: 12 };
  
  summarySheet.getCell("A6").value = "Metric";
  summarySheet.getCell("B6").value = "Value";
  summarySheet.getCell("A6").font = { bold: true };
  summarySheet.getCell("B6").font = { bold: true };
  
  summarySheet.getCell("A7").value = "Total Portfolio Value";
  summarySheet.getCell("B7").value = data.totalValue;
  summarySheet.getCell("B7").numFmt = "$#,##0.00";
  
  summarySheet.getCell("A8").value = "Total Cost Basis";
  summarySheet.getCell("B8").value = data.totalCost;
  summarySheet.getCell("B8").numFmt = "$#,##0.00";
  
  summarySheet.getCell("A9").value = "Unrealized P&L";
  summarySheet.getCell("B9").value = data.totalPnl;
  summarySheet.getCell("B9").numFmt = "$#,##0.00";
  
  summarySheet.getCell("A10").value = "P&L Percentage";
  summarySheet.getCell("B10").value = data.totalPnlPercent / 100;
  summarySheet.getCell("B10").numFmt = "0.00%";
  
  summarySheet.getCell("A11").value = "Number of Holdings";
  summarySheet.getCell("B11").value = data.assets.length;
  
  summarySheet.getCell("A13").value = "Report Generated";
  summarySheet.getCell("B13").value = new Date().toLocaleDateString();
  
  // Set column widths
  summarySheet.getColumn(1).width = 25;
  summarySheet.getColumn(2).width = 20;
  
  // Holdings Sheet
  const holdingsSheet = workbook.addWorksheet("Holdings");
  
  // Headers
  const headers = ["Symbol", "Name", "Type", "Sector", "Quantity", "Avg Buy Price", "Current Price", "Value", "P&L", "P&L %"];
  holdingsSheet.addRow(headers);
  
  // Style header row
  const headerRow = holdingsSheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE0E0E0" },
  };
  
  // Add data rows
  data.assets.forEach(asset => {
    holdingsSheet.addRow([
      asset.symbol,
      asset.name,
      asset.type.toUpperCase(),
      asset.sector || "N/A",
      asset.quantity,
      asset.avgBuyPrice,
      asset.currentPrice,
      asset.value,
      asset.pnl,
      asset.pnlPercent / 100,
    ]);
  });
  
  // Format numeric columns
  holdingsSheet.columns.forEach((column, index) => {
    if (index >= 4 && index <= 8) {
      column.numFmt = "$#,##0.00";
    } else if (index === 9) {
      column.numFmt = "0.00%";
    }
  });
  
  // Set column widths
  const colWidths = [10, 25, 10, 20, 12, 15, 15, 15, 15, 10];
  holdingsSheet.columns.forEach((column, index) => {
    column.width = colWidths[index];
  });
  
  // Generate buffer and create blob
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// Generate transaction history export (CSV/Excel)
export async function generateTransactionExport(
  transactions: TransactionForExport[],
  format: "csv" | "excel" = "excel"
): Promise<Blob> {
  if (format === "csv") {
    const headers = ["ID", "Date", "Symbol", "Type", "Quantity", "Price", "Total", "Fee", "Exchange", "Status"];
    const rows = transactions.map(tx => [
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
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
    return new Blob([csvContent], { type: "text/csv" });
  }
  
  // Excel format using ExcelJS
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Trading Platform";
  workbook.created = new Date();
  
  const sheet = workbook.addWorksheet("Transactions");
  
  // Headers
  const headers = ["ID", "Date", "Symbol", "Type", "Quantity", "Price", "Total", "Fee", "Exchange", "Status"];
  sheet.addRow(headers);
  
  // Style header row
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE0E0E0" },
  };
  
  // Add data rows
  transactions.forEach(tx => {
    sheet.addRow([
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
    ]);
  });
  
  // Format numeric columns
  sheet.columns.forEach((column, index) => {
    if (index >= 4 && index <= 6) {
      column.numFmt = "$#,##0.00";
    }
  });
  
  // Set column widths
  const colWidths = [12, 12, 10, 12, 12, 12, 15, 10, 15, 10];
  sheet.columns.forEach((column, index) => {
    column.width = colWidths[index];
  });
  
  const buffer = await workbook.xlsx.writeBuffer();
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
