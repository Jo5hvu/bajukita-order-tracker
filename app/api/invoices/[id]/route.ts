import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import path from "path";
import { supabase } from "@/lib/supabase";
import { normalizeOrderItems } from "@/lib/orderItems";
import type { Order } from "@/types/order";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;

  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: error?.message || "Order not found" },
      { status: 404 }
    );
  }

  const workbook = new ExcelJS.Workbook();

  const templatePath = path.join(
    process.cwd(),
    "public",
    "templates",
    "stickerkita_invoice_template.xlsx"
  );

  await workbook.xlsx.readFile(templatePath);
  workbook.calcProperties.fullCalcOnLoad = true;

  const sheet = workbook.getWorksheet("STICKER");

  if (!sheet) {
    return NextResponse.json(
      { error: "STICKER sheet not found in template" },
      { status: 500 }
    );
  }

  const invoiceNo = order.invoice_no || "";
  const phone = order.customer_phone || "";
  const designer = order.designer_name || "";
  const orderItems = normalizeOrderItems(order as Order).slice(0, 6);
  const totalAmount = orderItems.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0
  );

  const invoiceDate = order.order_date
    ? new Date(order.order_date)
    : new Date();

  const dueDate = new Date(invoiceDate);
  dueDate.setDate(dueDate.getDate() + 10);

  const folderName =
    order.folder_name ||
    `${invoiceNo} ${phone} - BAJU - ${designer}`.trim();

  // Header / folder reference
  sheet.getCell("D3").value = folderName;

  // Invoice info
  sheet.getCell("I6").value = invoiceNo;
  sheet.getCell("I7").value = invoiceDate;
  sheet.getCell("I8").value = dueDate;

  // Bill to section is left unchanged from the Excel template
  // sheet.getCell("D6").value = `BILL TO\n${phone}`;

  // Item rows. The template has six usable rows before the summary section.
  for (let index = 0; index < 6; index += 1) {
    const rowNumber = 15 + index;
    const item = orderItems[index];
    const lineTotalFormula = `IFERROR(VALUE(SUBSTITUTE(G${rowNumber},"pcs",""))*H${rowNumber},IFERROR(G${rowNumber}*H${rowNumber},""))`;

    sheet.getCell(`A${rowNumber}`).value = item ? index + 1 : "";
    sheet.getCell(`B${rowNumber}`).value = item
      ? [
          `Jenis Baju : ${item.material}`,
          `Saiz : ${item.size}`,
          `Jenis Production : ${order.cutting_type || "Print baju"}`,
        ].join("\n")
      : "";
    sheet.getCell(`G${rowNumber}`).value = item ? `${item.quantity}pcs` : "";
    sheet.getCell(`H${rowNumber}`).value = item ? Number(item.unit_price || 0) : "";
    sheet.getCell(`I${rowNumber}`).value = {
      formula: lineTotalFormula,
      result: item ? Number(item.total_amount || 0) : 0,
    };
    sheet.getCell(`B${rowNumber}`).alignment = { wrapText: true, vertical: "top" };
    if (item) {
      sheet.getRow(rowNumber).height = 54;
    }
  }

  // Summary
  sheet.getCell("I21").value = {
    formula: "SUM(I15:I20)",
    result: totalAmount,
  };
  sheet.getCell("I22").value = 0;
  sheet.getCell("I23").value = 0;
  sheet.getCell("I24").value = {
    formula: "I21+I23-I22",
    result: totalAmount,
  };

  // Number formats
  sheet.getCell("I7").numFmt = "dd/mm/yyyy";
  sheet.getCell("I8").numFmt = "dd/mm/yyyy";
  for (let rowNumber = 15; rowNumber <= 20; rowNumber += 1) {
    sheet.getCell(`H${rowNumber}`).numFmt = '"RM" #,##0.00';
    sheet.getCell(`I${rowNumber}`).numFmt = '"RM" #,##0.00';
  }
  sheet.getCell("I21").numFmt = '"RM" #,##0.00';
  sheet.getCell("I22").numFmt = '"RM" #,##0.00';
  sheet.getCell("I23").numFmt = '"RM" #,##0.00';
  sheet.getCell("I24").numFmt = '"RM" #,##0.00';

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${invoiceNo || "invoice"}.xlsx"`,
    },
  });
}
