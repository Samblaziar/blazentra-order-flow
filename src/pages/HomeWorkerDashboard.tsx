import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, MapPin, Calendar, Phone, Star, Briefcase, Wallet, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const HomeWorkerDashboard = () => {
  const navigate = useNavigate();
  const [worker, setWorker] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [openJobs, setOpenJobs] = useState<any[]>([]);
  const [myJobs, setMyJobs] = useState<any[]>([]);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate('/auth?redirect=/home-services/worker/dashboard'); return; }
    const { data: w } = await supabase.from('home_workers').select('*').eq('user_id', user.id).maybeSingle();
    if (!w) { navigate('/home-services/worker/register'); return; }
    setWorker(w);

    const { data: open } = await supabase.from('home_service_requests')
      .select('*').is('worker_id', null).eq('status', 'pending')
      .order('created_at', { ascending: false }).limit(50);
    setOpenJobs(open || []);

    const { data: mine } = await supabase.from('home_service_requests')
      .select('*').eq('worker_id', w.id).order('created_at', { ascending: false });
    setMyJobs(mine || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const accept = async (jobId: string) => {
    const { error } = await supabase.from('home_service_requests')
      .update({ worker_id: worker.id, status: 'accepted', accepted_at: new Date().toISOString() })
      .eq('id', jobId);
    if (error) { toast.error(error.message); return; }
    toast.success('Job accepted!'); load();
  };

  const updateStatus = async (jobId: string, status: string) => {
    const updates: any = { status };
    if (status === 'in_progress') updates.started_at = new Date().toISOString();
    if (status === 'completed') updates.completed_at = new Date().toISOString();
    const { error } = await supabase.from('home_service_requests').update(updates).eq('id', jobId);
    if (error) { toast.error(error.message); return; }
    toast.success('Status updated'); load();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <Button variant="ghost" onClick={() => navigate('/home-services')} className="mb-4 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        {/* Worker Header */}
        <Card className="mb-6 card-elevated">
          <CardContent className="p-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-extrabold font-display">{worker.full_name}</h1>
                  {worker.is_verified && <Badge className="bg-accent/15 text-accent border-accent/30" variant="outline"><CheckCircle className="w-3 h-3 mr-1" />Verified</Badge>}
                  {worker.approval_status === 'pending' && <Badge variant="outline" className="bg-yellow-500/15 text-yellow-700">Pending Approval</Badge>}
                </div>
                <p className="text-sm text-muted-foreground"><MapPin className="w-3 h-3 inline mr-1" />{worker.location}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {worker.skills?.map((s: string) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <Stat icon={Briefcase} label="Jobs" value={worker.total_jobs} />
                <Stat icon={Star} label="Rating" value={Number(worker.average_rating).toFixed(1)} />
                <Stat icon={Wallet} label="Earned" value={`Ksh ${worker.total_earnings}`} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="open">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="open">Open Jobs ({openJobs.length})</TabsTrigger>
            <TabsTrigger value="mine">My Jobs ({myJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="open" className="space-y-3">
            {openJobs.length === 0 && <Card><CardContent className="p-6 text-center text-muted-foreground">No open jobs right now.</CardContent></Card>}
            {openJobs.map(j => <JobCard key={j.id} job={j} action={<Button size="sm" onClick={() => accept(j.id)} className="bg-accent text-white">Accept Job</Button>} />)}
          </TabsContent>

          <TabsContent value="mine" className="space-y-3">
            {myJobs.length === 0 && <Card><CardContent className="p-6 text-center text-muted-foreground">No active jobs.</CardContent></Card>}
            {myJobs.map(j => (
              <JobCard key={j.id} job={j} action={
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline">{j.status}</Badge>
                  {j.status === 'accepted' && <Button size="sm" onClick={() => updateStatus(j.id, 'in_progress')} className="bg-accent text-white">Start Work</Button>}
                  {j.status === 'in_progress' && <Button size="sm" onClick={() => updateStatus(j.id, 'completed')} className="bg-accent text-white">Mark Complete</Button>}
                </div>
              } />
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const Stat = ({ icon: Icon, label, value }: any) => (
  <div className="bg-secondary/40 rounded-xl p-3 min-w-[80px]">
    <Icon className="w-4 h-4 text-accent mx-auto mb-1" />
    <p className="font-extrabold text-sm">{value}</p>
    <p className="text-[10px] text-muted-foreground">{label}</p>
  </div>
);

const JobCard = ({ job, action }: { job: any, action: React.ReactNode }) => (
  <Card className="hover:border-accent/40 transition-colors">
    <CardContent className="p-4">
      <div className="flex items-start justify-between mb-2 gap-2">
        <div>
          <p className="font-bold">{job.service_type}</p>
          <p className="text-xs text-muted-foreground font-mono">{job.request_number}</p>
        </div>
        {job.budget && <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30">Ksh {job.budget}</Badge>}
      </div>
      <div className="space-y-1 text-sm text-muted-foreground mb-3">
        <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> {job.location}</p>
        <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {job.scheduled_date} {job.scheduled_time || ''}</p>
        <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {job.client_name} · {job.client_phone}</p>
        {job.description && <p className="text-xs mt-1 italic">"{job.description}"</p>}
      </div>
      {action}
    </CardContent>
  </Card>
);

export default HomeWorkerDashboard;
