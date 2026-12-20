import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  ArrowLeft, Activity, Search, User, ShoppingCart, 
  Store, CreditCard, Truck, Filter, Calendar 
} from 'lucide-react';
import blazentraLogo from '@/assets/logo';

interface ActivityLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  user_role: string | null;
  action: string;
  details: any;
  entity_type: string | null;
  entity_id: string | null;
  created_at: string;
}

const activityIcons: Record<string, React.ElementType> = {
  order: ShoppingCart,
  vendor: Store,
  payment: CreditCard,
  delivery: Truck,
  user: User,
};

const ActivityLogs = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  const checkAuthAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      navigate('/auth');
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .eq('role', 'admin');

    if (!roles || roles.length === 0) {
      toast.error('Access denied. Admin only.');
      navigate('/');
      return;
    }

    loadLogs();
  };

  const loadLogs = async () => {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      console.error('Error loading logs:', error);
    } else {
      setLogs(data || []);
    }
    setLoading(false);
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      JSON.stringify(log.details).toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = filterType === 'all' || log.entity_type === filterType;
    
    return matchesSearch && matchesType;
  });

  const getActionColor = (action: string) => {
    if (action.includes('created') || action.includes('registered')) return 'bg-green-500';
    if (action.includes('updated') || action.includes('changed')) return 'bg-blue-500';
    if (action.includes('deleted') || action.includes('cancelled')) return 'bg-red-500';
    if (action.includes('approved')) return 'bg-accent';
    return 'bg-gray-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Activity className="w-12 h-12 text-accent animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/admin')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <img src={blazentraLogo} alt="BLAZENTRA" className="h-10 w-10 rounded-lg" />
            <div>
              <h1 className="text-2xl font-bold">Activity Logs</h1>
              <p className="text-sm text-muted-foreground">Track all user activities</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-2xl p-4 shadow-elevated mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {['all', 'order', 'vendor', 'payment', 'delivery', 'user'].map((type) => (
                <Button
                  key={type}
                  variant={filterType === type ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterType(type)}
                >
                  {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Logs List */}
        {filteredLogs.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl shadow-elevated">
            <Activity className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Activity Found</h3>
            <p className="text-muted-foreground">
              {logs.length === 0 ? 'No activities have been logged yet.' : 'No activities match your search.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map((log) => {
              const Icon = activityIcons[log.entity_type || 'user'] || Activity;
              
              return (
                <div key={log.id} className="bg-card rounded-xl p-4 shadow-sm flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full ${getActionColor(log.action)} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{log.action}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.user_email || 'System'} 
                          {log.user_role && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              {log.user_role}
                            </Badge>
                          )}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 flex-shrink-0">
                        <Calendar className="w-3 h-3" />
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                    </div>
                    {Object.keys(log.details).length > 0 && (
                      <div className="mt-2 text-xs text-muted-foreground bg-secondary/50 rounded-lg p-2">
                        <pre className="whitespace-pre-wrap overflow-hidden">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogs;
