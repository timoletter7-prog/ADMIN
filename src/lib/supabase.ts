import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface User {
  id: number;
  minecraft_username: string;
  username?: string;
  email: string | null;
  balance: number | null;
  role: string;
  permissions?: string[];
  skin_url: string | null;
  created_at: string;
  updated_at: string | null;
  last_login: string | null;
  is_banned: boolean;
  ban_reason: string | null;
  total_purchases: number;
}

export interface Purchase {
  id: number;
  server_id: string;
  player: string;
  item: string;
  executed: boolean;
  created_at: string;
  payment: string;
}

export interface UserPurchase {
  id: number;
  user_id: number;
  item_name: string;
  item_type: string;
  created_at: string;
  price: string; // numeric as string
  metadata: any; // jsonb
}

export interface Event {
  id: number;
  created_at: string;
  name: string;
  informatie: string;
  event_date: string;
  prize: string | null;
  max_participants: number;
  is_active: boolean;
  icon: string | null;
  image_url: string | null;
  time: string | null;
}

export interface EventParticipant {
  id: number;
  event_name: string;
  username: string;
  created_at: string;
}

export interface Giftcard {
  id: number;
  code: string;
  remaining: string; // numeric as string
  created_at: string;
  event: boolean;
  used: boolean;
  used_at: string | null;
  percentage_discount: string | null; // numeric as string
  unlimited_use: boolean;
}

export interface OnlinePlayer {
  id: number;
  timestamp: string;
  server_id: number;
  count: number;
  gamemodes: string; // text, probably JSON string
}

export interface RecentSupporter {
  id: number;
  name: string;
  item: string;
  created_at: string;
}

export interface AdminGebruiker {
  id: number;
  username: string;
  email: string | null;
  role: string;
  last_login: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface BackupPurchase {
  id: number;
  created_at: string;
  server_id: string;
  player: string;
  item: string;
  executed: boolean;
  payment: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number | null;
  image_url: string | null;
  created_at: string;
}

// Shop functions
export const fetchShopItems = async (): Promise<ShopItem[]> => {
  const { data, error } = await supabase
    .from('shop')
    .select('*')
    .order('category', { ascending: true });

  if (error) throw error;
  return data || [];
};

export const createShopItem = async (item: Omit<ShopItem, 'id' | 'created_at'>): Promise<ShopItem> => {
  const { data, error } = await supabase
    .from('shop')
    .insert(item)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateShopItem = async (id: string, updates: Partial<Omit<ShopItem, 'id' | 'created_at'>>): Promise<ShopItem> => {
  const { data, error } = await supabase
    .from('shop')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteShopItem = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('shop')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

// Gift card functions
export const fetchGiftCards = async (): Promise<Giftcard[]> => {
  const { data, error } = await supabase
    .from('giftcard')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const createGiftCard = async (giftcard: Omit<Giftcard, 'id' | 'created_at'>): Promise<Giftcard> => {
  const { data, error } = await supabase
    .from('giftcard')
    .insert(giftcard)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateGiftCard = async (id: number, updates: Partial<Omit<Giftcard, 'id' | 'created_at'>>): Promise<Giftcard> => {
  const { data, error } = await supabase
    .from('giftcard')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteGiftCard = async (id: number): Promise<void> => {
  const { error } = await supabase
    .from('giftcard')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

// User management functions
export const fetchUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const updateUser = async (id: number, updates: Partial<Omit<User, 'id' | 'created_at'>>): Promise<User> => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Admin gebruikers functions
export const fetchAdminGebruikers = async (): Promise<AdminGebruiker[]> => {
  const { data, error } = await supabase
    .from('admin_gebruikers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const createAdminGebruiker = async (gebruiker: Omit<AdminGebruiker, 'id' | 'created_at' | 'updated_at' | 'password_hash'>): Promise<AdminGebruiker> => {
  const { data, error } = await supabase
    .from('admin_gebruikers')
    .insert(gebruiker)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const authenticateAdmin = async (email: string, password: string): Promise<AdminGebruiker | null> => {
  const { data, error } = await supabase
    .from('admin_gebruikers')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !data) return null;

  // Simple password check (in production, use proper hashing)
  if (data.password_hash === password) {
    // Update last_login
    await supabase
      .from('admin_gebruikers')
      .update({ last_login: new Date().toISOString() })
      .eq('id', data.id);

    return data;
  }

  return null;
};

export const updateAdminGebruiker = async (id: number, updates: Partial<Omit<AdminGebruiker, 'id' | 'created_at'>>): Promise<AdminGebruiker> => {
  const { data, error } = await supabase
    .from('admin_gebruikers')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteAdminGebruiker = async (id: number): Promise<void> => {
  const { error } = await supabase
    .from('admin_gebruikers')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const deleteUser = async (id: number): Promise<void> => {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const fetchUserPurchases = async (userId: number): Promise<UserPurchase[]> => {
  const { data, error } = await supabase
    .from('user_purchases')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const fetchBackupPurchases = async (): Promise<BackupPurchase[]> => {
  const { data, error } = await supabase
    .from('backup_purchases')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const updateAdminPassword = async (id: number, currentPassword: string, newPassword: string): Promise<void> => {
  // First, verify current password
  const { data, error } = await supabase
    .from('admin_gebruikers')
    .select('password_hash')
    .eq('id', id)
    .single();

  if (error || !data || data.password_hash !== currentPassword) {
    throw new Error('Current password is incorrect');
  }

  // Update to new password
  const { error: updateError } = await supabase
    .from('admin_gebruikers')
    .update({ password_hash: newPassword })
    .eq('id', id);

  if (updateError) throw updateError;
};

export const fetchBackupPurchasesByItem = async (item: string): Promise<BackupPurchase[]> => {
  const { data, error } = await supabase
    .from('backup_purchases')
    .select('*')
    .eq('item', item)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};
