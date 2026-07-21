export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // Stored as number in client for easy calculations
  unit: string;  // e.g. "kg", "pack", "gram", "pcs"
  imageUrl: string;
  isAvailable: boolean;
  updatedAt?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface AdminUser {
  id: string;
  email: string;
}

export interface OrderDetails {
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  notes?: string;
}
