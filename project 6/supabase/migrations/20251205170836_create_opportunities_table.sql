/*
  # Create Opportunities Table for Alette Discover

  ## Summary
  This migration creates the core `opportunities` table for the Alette Discover property investment analysis tool. It stores property details, financial data, renovation budgets, holding costs, and calculations for three exit strategies (Sell/Flip, Hold/BRRRR, Short-Term Rental).

  ## Tables Created
  
  ### `opportunities`
  Stores complete property opportunity data including:
  - **Property Details**: address, square footage, bedrooms, bathrooms, year built, cover image
  - **Purchase & ARV**: purchase price, ARV estimates (low/mid/high)
  - **Renovation**: level selection (light/mid/full/custom), rates, calculated budgets
  - **Holding Costs**: property tax, insurance, HOA fees
  - **Timeline**: construction months, days on market
  - **Exit Strategy**: selected strategy and strategy-specific calculations
  - **Sell Strategy**: net profit, ROI percentage
  - **Hold (BRRRR) Strategy**: monthly rent, cashflow, cash-on-cash return, refinance details
  - **STR Strategy**: nightly rates, occupancy, revenue, expenses, ROI
  - **Deal Context**: source, market/neighborhood, notes
  - **Completeness Tracking**: data completeness percentage

  ## Security
  - Enable RLS on `opportunities` table
  - Policy: Users can only manage (SELECT, INSERT, UPDATE, DELETE) their own opportunities
  - All operations restricted to authenticated users
  - User isolation enforced via `user_id` foreign key to `auth.users`

  ## Indexes
  - Composite index on `(user_id, status)` for efficient filtering and queries

  ## Important Notes
  1. All numeric fields default to 0 for safe calculations
  2. Status field uses CHECK constraint for valid states
  3. Renovation level and exit strategy fields use CHECK constraints
  4. Calculated fields are stored for performance and quick queries
  5. Foreign key cascade delete ensures data cleanup when users are deleted
*/

-- Create opportunities table
CREATE TABLE IF NOT EXISTS opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,

  -- Status tracking
  status text DEFAULT 'new' NOT NULL CHECK (status IN ('new', 'analyzing', 'pursue', 'pass', 'archived')),

  -- Property Details
  address text DEFAULT '' NOT NULL,
  sqft numeric DEFAULT 0 NOT NULL,
  beds integer DEFAULT 0 NOT NULL,
  baths numeric DEFAULT 0 NOT NULL,
  year_built integer,
  cover_image_url text,

  -- Purchase & ARV
  purchase_price numeric DEFAULT 0 NOT NULL,
  arv_low numeric DEFAULT 0 NOT NULL,
  arv_mid numeric DEFAULT 0 NOT NULL,
  arv_high numeric DEFAULT 0 NOT NULL,

  -- Renovation
  renovation_level text DEFAULT 'mid' NOT NULL CHECK (renovation_level IN ('light', 'mid', 'full', 'custom')),
  renovation_rate_per_sqft numeric DEFAULT 75 NOT NULL,
  est_renovation_budget numeric DEFAULT 0 NOT NULL,
  use_auto_budget boolean DEFAULT true NOT NULL,

  -- Holding Costs
  annual_property_tax numeric DEFAULT 0 NOT NULL,
  monthly_insurance numeric DEFAULT 0 NOT NULL,
  monthly_hoa numeric DEFAULT 0 NOT NULL,
  
  -- Timeline
  construction_months integer DEFAULT 6 NOT NULL,
  days_on_market integer DEFAULT 30 NOT NULL,

  -- Exit Strategy (selected)
  exit_strategy text DEFAULT 'sell' NOT NULL CHECK (exit_strategy IN ('sell', 'hold', 'str')),

  -- Deal Context
  deal_source text DEFAULT 'mls' NOT NULL,
  market_neighborhood text DEFAULT '' NOT NULL,
  notes text DEFAULT '' NOT NULL,

  -- Calculated Fields (stored for quick queries)
  total_investment numeric DEFAULT 0 NOT NULL,
  total_holding_costs numeric DEFAULT 0 NOT NULL,
  
  -- Sell Strategy Calculations
  sell_net_profit numeric DEFAULT 0 NOT NULL,
  sell_roi_percent numeric DEFAULT 0 NOT NULL,
  
  -- Hold Strategy Calculations  
  hold_monthly_rent numeric DEFAULT 0 NOT NULL,
  hold_monthly_cashflow numeric DEFAULT 0 NOT NULL,
  hold_cash_on_cash numeric DEFAULT 0 NOT NULL,
  hold_ltv_target numeric DEFAULT 75 NOT NULL,
  hold_max_loan numeric DEFAULT 0 NOT NULL,
  hold_cash_recovered numeric DEFAULT 0 NOT NULL,
  hold_equity_position numeric DEFAULT 0 NOT NULL,
  
  -- STR Strategy Calculations
  str_nightly_rate numeric DEFAULT 0 NOT NULL,
  str_occupancy_rate numeric DEFAULT 65 NOT NULL,
  str_monthly_revenue numeric DEFAULT 0 NOT NULL,
  str_monthly_expenses numeric DEFAULT 0 NOT NULL,
  str_monthly_net_income numeric DEFAULT 0 NOT NULL,
  str_annual_roi numeric DEFAULT 0 NOT NULL,
  str_furnishing_budget numeric DEFAULT 15000 NOT NULL,
  
  -- Completeness tracking
  data_completeness integer DEFAULT 0 NOT NULL
);

-- Enable Row Level Security
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only access their own opportunities
CREATE POLICY "Users can view own opportunities"
  ON opportunities
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own opportunities"
  ON opportunities
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own opportunities"
  ON opportunities
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own opportunities"
  ON opportunities
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create index for performance on common queries
CREATE INDEX IF NOT EXISTS opportunities_user_status_idx ON opportunities(user_id, status);
CREATE INDEX IF NOT EXISTS opportunities_created_at_idx ON opportunities(user_id, created_at DESC);