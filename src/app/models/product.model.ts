export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  image: string;
  availabilityStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  warrantyInformation: string;
  shippingInformation: string;
  source: 'DummyJSON' | 'FakeStore';
  reviews: Review[];
}

export interface Review {
  rating: number;
  comment: string;
  reviewerName: string;
  date?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
