
export interface User {
  id: string;
  email: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
}

export interface GiftBox {
  items: Product[];
  totalPrice: number;
}

export interface Order {
  id: string;
  items: Product[];
  totalPrice: number;
  createdAt: string;
  status: string;
}
