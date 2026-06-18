export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl?: string;
  available?: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface RestaurantData {
  name: string;
  description: string;
  logoUrl: string;
  coverUrl: string;
  menuUrl: string;
  orderUrl: string;
  phone: string;
  whatsapp: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  telegram: string;
  youtube: string;
  address: string;
  workingHours: string;
  gallery: string[];
  theme: 'light' | 'dark';
  socialVisibility?: Record<string, boolean>;
  menuCategories?: MenuCategory[];
}
