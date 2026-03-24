export interface OrderItem {
  product_id: number;
  quantity: number;
  price_at_time: number;
  product_name?: string;
}

export interface Order {
  id: number;
  user_id: number;
  total: number;
  items: OrderItem[];
  created_at: Date;
}

export interface CreateOrderDTO {
  items: Array<{
    product_id: number;
    quantity: number;
  }>;
}