import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bizuisciubfennuqmgcb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpenVpc2NpdWJmZW5udXFtZ2NiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzc5NzI4MDYsImV4cCI6MjA1MzU0ODgwNn0.iWWzFNjGnWFLJWyPrKmWGhZLRBmTkpnJJWCxkzDFGhU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  available_days: string[];
  available_times: string;
  created_at: string;
}

export interface Tool {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  price: number;
  sale_price: number;
  listing_type: 'rent' | 'sell';
  location: string;
  coordinates?: string;
  image_url?: string;
  available: boolean;
  rating: number;
  power_type?: 'manual' | 'electric' | 'battery' | 'gas' | 'air';
  created_at: string;
  owner_profile?: UserProfile;
}

export interface Transaction {
  id: string;
  tool_id: string;
  borrower_id: string;
  owner_id: string;
  transaction_type: 'rent' | 'purchase';
  status: 'pending' | 'approved' | 'completed' | 'cancelled';
  start_date?: string;
  end_date?: string;
  total_amount: number;
  service_fee: number;
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  tool_id?: string;
  content: string;
  created_at: string;
}