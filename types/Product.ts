export interface ProductResponse {
  success: boolean;
  message: string;
  data: Product[];
}

export interface Product {
  id: number;
  title: string;
  price: string;
  link: string | null;
  imageUrl1: string | null;
  imageUrl2: string | null;
  imageUrl3: string | null;
  videoUrl: string | null;
  description: string | null; // allow null as per API
  division: string | null;
  district: string | null;
  thana: string | null;
  latitude: number;
  longitude: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  category: Category;
  store: Store;
}

export type EnrichedProduct = Product & {
  distance: number | null;
  area: string;
};

export interface Category {
  id: number;
  name: string;
  imageUrl: string;
  price: string;
  unit: string;
  description: string;
  tag: string;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: number;
  name: string;
  ownerId: number;
  ownerType: string;
  latitude: number;
  longitude: number;
  link: string | null;
  image: string | null;
  createdAt: string;
  updatedAt: string;
  owner?: Owner; // Optional if you fetch owner separately, else remove from here
}

// Optional Owner interface if you fetch owner separately
export interface Owner {
  id: number;
  type: string;
  full_name?: string;
  password?: string;
  email?: string;
  phone_no?: string;
  account_number?: string;
  accepted_terms?: boolean;
  accepted_terms_time?: string | null;
  city?: string | null;
  country?: string | null;
  state?: string | null;
  zip_code?: string | null;
  latitude?: number;
  longitude?: number;
  institution_name?: string | null;
  birth_date?: string | null;
  address?: string;
  total_prize_money_received?: string;
  total_withdrawal?: string;
  total_spent?: string;
  deviceToken?: string | null;
  image?: string | null;
  nid_card_front_pic_url?: string | null;
  nid_card_back_pic_url?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
