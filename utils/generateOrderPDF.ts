import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function generateOrderPDF(order: any) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Order Invoice", 14, 22);

  doc.setFontSize(12);
  doc.text(`Order ID: ${order.orderId || order.id}`, 14, 32);
  doc.text(`Order Date: ${new Date(order.createdAt).toLocaleString()}`, 14, 40);
  doc.text(`Total Amount: BDT ${order.totalAmount}`, 14, 48);
  doc.text(`Status: ${order.status}`, 14, 56);

  if (order.products?.length > 0) {
    autoTable(doc, {
      startY: 66,
      head: [["Product", "Qty", "Price"]],
      body: order.products.map((item: any) => [
        item.name,
        item.quantity,
        `BDT ${item.price}`,
      ]),
    });
  }

  doc.save(`Order_${order.orderId || order.id}.pdf`);
}
