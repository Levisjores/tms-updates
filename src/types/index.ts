export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  // In API responses, role may be a string or an object with id/name
  role?: 'Super Admin' | 'Admin' | 'Chief' | 'Hostess' | 'Handling' | 'Accountant' | { id: number; name: string; description?: string };
  role_id?: number;
  status?: 'active' | 'inactive' | 'blocked';
  last_login?: string | null;
  last_login_at?: string | null;
  first_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  name: string;
  first_name?: string;
  email?: string | null;
  nic_number?: string;
  nic_type?: 'None' | 'NIC' | 'Recipe' | 'Passeport';
  phone?: string;
  full_name?: string;
  status?: 'active' | 'inactive';
  total_reservations?: number;
  created_at: string;
  updated_at: string;
}

export interface Destination {
  id: number;
  code: string;
  city: string;
  phone?: string;
  phone_2?: string;
  po_box?: number;
  classic_price: number;
  vip_price: number;
  toll?: number;
  home?: boolean;
  pending_reservations?: number;
  pending_handling?: number;
  created_at: string;
  updated_at: string;
}

export interface Vehicle {
  id: number;
  name: string;
  seats?: number;
  reg_number: string;
  seat_count: number;
  class_code: 'VIP' | 'CLS';
  has_left_tunnel?: boolean;
  full_name?: string;
  tunnel_status?: string;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: number;
  name: string;
  first_name: string;
  license_number?: string;
  full_name?: string;
  created_at: string;
  updated_at: string;
}

export interface FidelityTicket {
  id: number;
  customer_id: number;
  travel_id: number;
  remaining_amount?: number;
  status?: string;
  customer?: Customer;
  travel?: Travel;
  created_at: string;
  updated_at: string;
}

export interface BonusTicket {
  id: number;
  customer_id: number;
  travel_id: number;
  bonus_amount?: number;
  status?: string;
  customer?: Customer;
  travel?: Travel;
  created_at: string;
  updated_at: string;
}

export interface HandlingPackage {
  designation: string;
  quantity: number;
}

export interface HandlingPackages {
  items: HandlingPackage[];
  count?: number;
}

export interface Handling {
  id: number;
  number: number; // Auto-généré par l'API
  packages: string; // JSON string contenant HandlingPackages
  amount: number;
  type: 'ACC' | 'NAC'; // ACC = Accompagné, NAC = Non Accompagné
  travel_id?: number | null; // Peut être null pour les manutentions sans voyage
  sender_id?: number;
  receiver_id?: number;
  reservation_id?: number;
  handler_id: number;
  // Relations
  travel?: Travel;
  sender?: Customer;
  receiver?: Customer;
  reservation?: Reservation;
  handler?: User;
  created_at: string;
  updated_at: string;
}

export interface Travel {
  id: number;
  number: number;
  departure_at: string;
  destination_id: number;
  vehicle_id: number;
  driver_id: number;
  released?: boolean;
  released_at?: string | null;
  destination?: Destination;
  vehicle?: Vehicle;
  driver?: Driver;
  reservations?: Reservation[];
  handling?: Handling[];
  reservation_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Reservation {
  id: number;
  number: number;
  seat_number: number;
  remaining: number;
  type: 'Normal' | 'Fidelity' | 'Bonus';
  status?: 'Active' | 'Delayed' | 'Cancelled' | 'Expired' | string | number;
  refund_status?: string;
  customer_id: number;
  travel_id: number;
  hostess_id: number;
  customer?: Customer;
  hostess?: User;
  travel?: Travel;
  // Computed properties from API
  customer_name?: string;
  customer_phone?: string;
  travel_number?: number | string;
  total_price?: number;
  created_at: string;
  updated_at: string;
}

// Interface pour la création d'une manutention
export interface HandlingCreateData {
  packages: string; // JSON string
  amount: number;
  type: 'ACC' | 'NAC';
  travel_id?: number; // Maintenant optionnel
  sender_id?: number;
  receiver_id?: number;
  reservation_id?: number;
  handler_id: number;
  // Pour les données de formulaire (clients à créer)
  sender?: Partial<Customer>;
  receiver?: Partial<Customer>;
  // Flag pour indiquer si c'est sans voyage
  withoutTravel?: boolean;
}

// Interface pour la mise à jour d'une manutention
export interface HandlingUpdateData extends Partial<HandlingCreateData> {
  id: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface FilterOption {
  value: string | number;
  label: string;
}

export interface DashboardStats {
  today_travels: number;
  active_reservations: number;
  pending_handling: number;
  revenue_today: number;
}