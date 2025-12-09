import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Opportunity = {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  status: 'new' | 'analyzing' | 'pursue' | 'pass' | 'archived';
  address: string;
  sqft: number;
  beds: number;
  baths: number;
  year_built: number | null;
  cover_image_url: string | null;
  purchase_price: number;
  arv_low: number;
  arv_mid: number;
  arv_high: number;
  renovation_level: 'light' | 'mid' | 'full' | 'custom';
  renovation_rate_per_sqft: number;
  est_renovation_budget: number;
  use_auto_budget: boolean;
  annual_property_tax: number;
  monthly_insurance: number;
  monthly_hoa: number;
  construction_months: number;
  days_on_market: number;
  exit_strategy: 'sell' | 'hold' | 'str';
  deal_source: string;
  market_neighborhood: string;
  notes: string;
  total_investment: number;
  total_holding_costs: number;
  sell_net_profit: number;
  sell_roi_percent: number;
  hold_monthly_rent: number;
  hold_monthly_cashflow: number;
  hold_cash_on_cash: number;
  hold_ltv_target: number;
  hold_max_loan: number;
  hold_cash_recovered: number;
  hold_equity_position: number;
  str_nightly_rate: number;
  str_occupancy_rate: number;
  str_monthly_revenue: number;
  str_monthly_expenses: number;
  str_monthly_net_income: number;
  str_annual_roi: number;
  str_furnishing_budget: number;
  data_completeness: number;
};
