import type { Order } from "@/types/order";

function cleanPhoneNumber(phone: string) {
  let cleaned = phone.replace(/\D/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = `60${cleaned.slice(1)}`;
  }

  if (!cleaned.startsWith("60")) {
    cleaned = `60${cleaned}`;
  }

  return cleaned;
}

function getDesignerPhone(designer: string) {
  const designerPhones: Record<string, string> = {
    Nadiah: "01161233279",
    Idah: "01168561406",
    Rina: "01162433365",
    Wani: "01169975112",
    Aimie: "0163660372",
    Aimi: "0163660372",
  };

  return designerPhones[designer] || "";
}

function getDesignerWhatsAppLink(designer: string, invoiceNo: string) {
  const phone = getDesignerPhone(designer);

  if (!phone) {
    return "-";
  }

  const cleanPhone = cleanPhoneNumber(phone);

  return `https://www.wasap.my/+${cleanPhone}/No.tempahan-${invoiceNo}`;
}

export function getWhatsAppMessage(order: Order) {
  const invoiceNo = order.invoice_no || "-";
  const designer = order.designer_name || "-";
  const status = order.order_status || "";
  const normalizedStatus = status.trim().toLowerCase();
  const trackingNote = order.tracking_pickup_note || "";

  if (normalizedStatus === "waiting customer to respond") {
    return `Hi, Bajukita di sini

Kami telah menerima pertanyaan / detail tempahan baju anda.

No. Invoice: ${invoiceNo}

Team kami akan semak detail tempahan anda dan update anda sebentar lagi. Terima kasih!`;
  }

  if (
    normalizedStatus === "submitted to designer" ||
    normalizedStatus === "submited to designer"
  ) {
    const designerLink = getDesignerWhatsAppLink(designer, invoiceNo);

    return `Hi, Bajukita di sini

Tempahan anda telah dihantar kepada designer kami.

No. Tempahan: ${invoiceNo}
Designer: Cik ${designer}

Designer kami akan hubungi anda melalui WhatsApp group untuk proses design. Nama group akan mengikut nombor rujukan tempahan anda.

Untuk sebarang perubahan berkaitan design, boleh terus maklumkan kepada designer dalam group tersebut.

Link designer:
${designerLink}

Waktu kerja designer:
Isnin - Jumaat
8.30 pagi - 6.00 petang

Terima kasih.`;
  }

  if (normalizedStatus === "design confirm") {
    return `Hi, Bajukita di sini

Design baju anda telah disahkan.

No. Invoice: ${invoiceNo}
Designer: ${designer}

Kami akan teruskan ke proses seterusnya.`;
  }

  if (normalizedStatus === "payment made") {
    return `Hi, Bajukita di sini

Bayaran untuk tempahan anda telah diterima.

No. Invoice: ${invoiceNo}

Terima kasih! Tempahan anda akan disediakan untuk proses printing.`;
  }

  if (normalizedStatus === "submit for printing") {
    return `Hi, Bajukita di sini

Tempahan anda telah dihantar untuk proses printing.

No. Invoice: ${invoiceNo}

Kami akan update semula selepas baju siap dicetak.`;
  }

  if (normalizedStatus === "printed") {
    return `Hi, Bajukita di sini

Baju anda telah siap dicetak.

No. Invoice: ${invoiceNo}

Seterusnya, kami akan teruskan dengan proses pressing dan packing.`;
  }

  if (normalizedStatus === "ready for pressing" || normalizedStatus === "ready to be cut") {
    return `Hi, Bajukita di sini

Baju anda sudah bersedia untuk proses pressing.

No. Invoice: ${invoiceNo}

Kami akan update semula selepas tempahan siap dipack.`;
  }

  if (normalizedStatus === "packed") {
    return `Hi, Bajukita di sini

Tempahan anda telah siap dipack.

No. Invoice: ${invoiceNo}

Tempahan akan dipos / diserahkan untuk pickup tidak lama lagi.`;
  }

  if (normalizedStatus === "posted") {
    return `Hi, Bajukita di sini

Tempahan anda telah dipos.

No. Invoice: ${invoiceNo}
Tracking / Nota: ${trackingNote || "-"}

Terima kasih kerana membuat tempahan dengan Bajukita!`;
  }

  if (normalizedStatus === "delivered") {
    return `Hi, Bajukita di sini

Tempahan anda telah berjaya dihantar.

No. Invoice: ${invoiceNo}

Terima kasih kerana memilih Bajukita. Semoga anda suka dengan baju anda!`;
  }

  return `Hi, Bajukita di sini

Berikut adalah update untuk tempahan anda.

No. Invoice: ${invoiceNo}
Status: ${status}`;
}

export function getWhatsAppUrl(order: Order) {
  const phone = cleanPhoneNumber(order.customer_phone || "");
  const message = getWhatsAppMessage(order);

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
