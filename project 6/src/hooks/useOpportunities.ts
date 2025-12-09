import { useState, useEffect } from 'react';
import { supabase, type Opportunity } from '../lib/supabase';
import {
  calculateRenovationBudget,
  calculateTotalHoldingCosts,
  calculateTotalInvestment,
  calculateSellStrategy,
  calculateDataCompleteness
} from '../lib/dealCalculations';

export function useOpportunities(userId: string | undefined) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchOpportunities();
    }
  }, [userId]);

  const fetchOpportunities = async () => {
    try {
      const { data, error } = await supabase
        .from('opportunities')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOpportunities(data || []);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const createOpportunity = async (opportunityData: Partial<Opportunity>) => {
    try {
      const renovationBudget = calculateRenovationBudget(
        opportunityData.sqft || 0,
        opportunityData.renovation_level || 'mid',
        opportunityData.renovation_rate_per_sqft
      );

      const holdingCosts = calculateTotalHoldingCosts(
        opportunityData.annual_property_tax || 0,
        opportunityData.monthly_insurance || 0,
        opportunityData.monthly_hoa || 0,
        opportunityData.construction_months || 6,
        opportunityData.days_on_market || 30
      );

      const totalInvestment = calculateTotalInvestment(
        opportunityData.purchase_price || 0,
        renovationBudget,
        holdingCosts
      );

      const sellCalcs = calculateSellStrategy(
        opportunityData.arv_mid || 0,
        totalInvestment
      );

      const completeness = calculateDataCompleteness(opportunityData);

      const insertData: any = {
        user_id: userId,
        address: opportunityData.address,
        sqft: opportunityData.sqft,
        beds: opportunityData.beds,
        baths: opportunityData.baths,
        purchase_price: opportunityData.purchase_price,
        arv_low: opportunityData.arv_low,
        arv_mid: opportunityData.arv_mid,
        arv_high: opportunityData.arv_high,
        renovation_level: opportunityData.renovation_level,
        annual_property_tax: opportunityData.annual_property_tax,
        monthly_insurance: opportunityData.monthly_insurance,
        monthly_hoa: opportunityData.monthly_hoa,
        construction_months: opportunityData.construction_months,
        days_on_market: opportunityData.days_on_market,
        exit_strategy: opportunityData.exit_strategy,
        deal_source: opportunityData.deal_source,
        market_neighborhood: opportunityData.market_neighborhood,
        notes: opportunityData.notes,
        est_renovation_budget: renovationBudget,
        total_holding_costs: holdingCosts,
        total_investment: totalInvestment,
        sell_net_profit: sellCalcs.netProfit,
        sell_roi_percent: sellCalcs.roiPercent,
        data_completeness: completeness,
        updated_at: new Date().toISOString()
      };

      if (opportunityData.year_built !== null && opportunityData.year_built !== undefined) {
        insertData.year_built = opportunityData.year_built;
      }

      if (opportunityData.cover_image_url !== null && opportunityData.cover_image_url !== undefined) {
        insertData.cover_image_url = opportunityData.cover_image_url;
      }

      if (opportunityData.renovation_rate_per_sqft !== null && opportunityData.renovation_rate_per_sqft !== undefined) {
        insertData.renovation_rate_per_sqft = opportunityData.renovation_rate_per_sqft;
      }

      const { data, error } = await supabase
        .from('opportunities')
        .insert([insertData])
        .select()
        .single();

      if (error) throw error;

      setOpportunities(prev => [data, ...prev]);
      return { data, error: null };
    } catch (error) {
      console.error('Error creating opportunity:', error);
      return { data: null, error };
    }
  };

  const updateOpportunity = async (id: string, updates: Partial<Opportunity>) => {
    try {
      const { data, error } = await supabase
        .from('opportunities')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setOpportunities(prev =>
        prev.map(opp => (opp.id === id ? data : opp))
      );
      return { data, error: null };
    } catch (error) {
      console.error('Error updating opportunity:', error);
      return { data: null, error };
    }
  };

  const deleteOpportunity = async (id: string) => {
    try {
      const { error } = await supabase
        .from('opportunities')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setOpportunities(prev => prev.filter(opp => opp.id !== id));
      return { error: null };
    } catch (error) {
      console.error('Error deleting opportunity:', error);
      return { error };
    }
  };

  return {
    opportunities,
    loading,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity,
    refetch: fetchOpportunities
  };
}
