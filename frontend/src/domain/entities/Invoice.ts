export interface InvoiceItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Invoice {
  id: string;
  client_id?: string;
  client_name: string;
  client?: { id: string; name: string; email?: string };
  total: number;
  status: "pending" | "paid" | "cancelled";
  items: InvoiceItem[];
  created_at: string;
}

export interface CreateInvoiceItem {
  product_id: string;
  quantity: number;
}
