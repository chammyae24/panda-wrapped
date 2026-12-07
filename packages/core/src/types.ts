export type OrderItem = { name: string; quantity: number; totalPrice: number };

export type Order = {
  code: string;
  /** "YYYY-MM-DD HH:mm:ss", local wall clock (Asia/Yangon) */
  orderedAt: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  priorityFee: number;
  serviceFee: number;
  containerFee: number;
  riderTip: number;
  /** Positive number: discounts + vouchers applied to this order */
  savings: number;
  expedition: string;
  canceled: boolean;
  vendor: { code: string; name: string; logo?: string; image?: string; vertical?: string };
  items: OrderItem[];
};

export type WrappedData = {
  schemaVersion: 1;
  fetchedAt: string;
  country: "mm";
  currency: "MMK";
  orders: Order[];
};
