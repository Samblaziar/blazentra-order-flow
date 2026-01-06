import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Star, Gift, Award, TrendingUp } from 'lucide-react';

interface LoyaltyCardProps {
  phone: string;
}

interface LoyaltyData {
  total_points: number;
  total_orders: number;
  total_spent: number;
  tier: string;
}

const tierConfig = {
  bronze: { color: 'from-amber-600 to-amber-800', icon: Star, next: 'silver', pointsNeeded: 500 },
  silver: { color: 'from-gray-400 to-gray-600', icon: Award, next: 'gold', pointsNeeded: 1500 },
  gold: { color: 'from-yellow-400 to-yellow-600', icon: Gift, next: 'platinum', pointsNeeded: 5000 },
  platinum: { color: 'from-indigo-400 to-purple-600', icon: TrendingUp, next: null, pointsNeeded: null },
};

export const LoyaltyCard = ({ phone }: LoyaltyCardProps) => {
  const [loyalty, setLoyalty] = useState<LoyaltyData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (phone) {
      loadLoyalty();
    }
  }, [phone]);

  const loadLoyalty = async () => {
    const { data } = await supabase
      .from('customer_loyalty')
      .select('total_points, total_orders, total_spent, tier')
      .eq('phone', phone)
      .maybeSingle();

    setLoyalty(data);
    setLoading(false);
  };

  if (loading || !loyalty) {
    return null;
  }

  const tier = tierConfig[loyalty.tier as keyof typeof tierConfig] || tierConfig.bronze;
  const TierIcon = tier.icon;
  const progress = tier.pointsNeeded 
    ? Math.min((loyalty.total_points / tier.pointsNeeded) * 100, 100)
    : 100;

  return (
    <div className={`bg-gradient-to-br ${tier.color} rounded-2xl p-5 text-white shadow-elevated`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
            <TierIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm opacity-80">BLAZENTRA Rewards</div>
            <div className="font-bold text-xl capitalize">{loyalty.tier} Member</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold">{loyalty.total_points}</div>
          <div className="text-sm opacity-80">points</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white/10 backdrop-blur rounded-lg p-3">
          <div className="text-2xl font-bold">{loyalty.total_orders}</div>
          <div className="text-xs opacity-80">Total Orders</div>
        </div>
        <div className="bg-white/10 backdrop-blur rounded-lg p-3">
          <div className="text-2xl font-bold">Ksh {loyalty.total_spent.toLocaleString()}</div>
          <div className="text-xs opacity-80">Total Spent</div>
        </div>
      </div>

      {tier.next && tier.pointsNeeded && (
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Progress to {tier.next}</span>
            <span>{loyalty.total_points}/{tier.pointsNeeded}</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-4 text-xs opacity-70 text-center">
        Earn 1 point for every Ksh 10 spent
      </div>
    </div>
  );
};
