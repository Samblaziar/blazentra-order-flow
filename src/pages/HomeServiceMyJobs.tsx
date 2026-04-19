import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, MapPin, Calendar, User, Star, Wallet, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-yellow-500/15 text-yellow-700 border-yellow-500/30',
  accepted: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
  in_progress: 'bg-purple-500/15 text-purple-700 border-purple-500/30',
  completed: 'bg-accent/15 text-accent border-accent/30',
  cancelled: 'bg-red-500/15 text-red-700 border-red-500/30',
};

const HomeServiceMyJobs = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [phone, setPhone] = useState(params.get('phone') || '');
  const [searched, setSearched] = useState(!!params.get('phone'));
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async (p: string) => {
    setLoading(true);
    const { data } = await supabase
      .from('home_service_requests')
      .select('*, home_workers(full_name, phone, average_rating)')
      .eq('client_phone', p)
      .order('created_at', { ascending: false });
    setJobs(data || []);
    setLoading(false);
  };

  useEffect(() => { if (phone && searched) load(phone); }, [phone, searched]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setSearched(true);
    load(phone);
  };

  const payNow = async (job: any) => {
    if (!job.budget && !job.final_amount) {
      toast.error('Awaiting worker to set price');
      return;
    }
    const amount = job.final_amount || job.budget;
    toast.info(`Initiating M-Pesa payment of Ksh ${amount}...`);
    const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
      body: { phone: job.client_phone, amount, orderId: job.id, accountReference: job.request_number },
    });
    if (error) { toast.error('Payment failed: ' + error.message); return; }
    await supabase.from('home_service_requests').update({ payment_status: 'processing' }).eq('id', job.id);
    toast.success('Check your phone for M-Pesa prompt');
    load(phone);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate('/home-services')} className="mb-4 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <h1 className="text-3xl font-extrabold font-display mb-2">My Service Requests</h1>
        <p className="text-muted-foreground mb-6">Enter your phone to see your jobs.</p>

        <form onSubmit={search} className="flex gap-2 mb-6">
          <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXX" />
          <Button type="submit" className="bg-accent text-white">Find</Button>
        </form>

        {loading && <Loader2 className="w-6 h-6 animate-spin text-accent mx-auto" />}

        {searched && !loading && jobs.length === 0 && (
          <Card><CardContent className="p-8 text-center text-muted-foreground">No requests found for this number.</CardContent></Card>
        )}

        <div className="space-y-3">
          {jobs.map(job => (
            <Card key={job.id} className="hover:border-accent/40 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div>
                    <p className="font-bold text-lg">{job.service_type}</p>
                    <p className="text-xs text-muted-foreground font-mono">{job.request_number}</p>
                  </div>
                  <Badge className={STATUS_COLOR[job.status] || ''} variant="outline">{job.status}</Badge>
                </div>
                <div className="space-y-1.5 text-sm text-muted-foreground mb-3">
                  <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> {job.location}</p>
                  <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {job.scheduled_date} {job.scheduled_time || ''}</p>
                  {job.home_workers && (
                    <p className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> Worker: {job.home_workers.full_name} ({job.home_workers.phone})</p>
                  )}
                  {job.budget && <p className="flex items-center gap-2"><Wallet className="w-3.5 h-3.5" /> Budget: Ksh {job.budget}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(job.status === 'accepted' || job.status === 'in_progress') && job.payment_status !== 'paid' && (
                    <Button size="sm" onClick={() => payNow(job)} className="bg-accent text-white">Pay via M-Pesa</Button>
                  )}
                  {job.status === 'completed' && <ReviewDialog job={job} onDone={() => load(phone)} />}
                  {job.payment_status === 'paid' && <Badge variant="outline" className="bg-accent/10 text-accent">Paid</Badge>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

const ReviewDialog = ({ job, onDone }: { job: any, onDone: () => void }) => {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);

  const submit = async () => {
    if (!job.worker_id) { toast.error('No worker to review'); return; }
    const { error } = await supabase.from('home_service_reviews').insert({
      request_id: job.id, worker_id: job.worker_id,
      client_name: job.client_name, client_phone: job.client_phone,
      rating, review_text: text,
    });
    if (error) { toast.error(error.message); return; }
    toast.success('Thanks for your review!');
    setOpen(false); onDone();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Leave Review</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Rate your worker</DialogTitle></DialogHeader>
        <div className="flex gap-1 justify-center my-4">
          {[1,2,3,4,5].map(n => (
            <button key={n} onClick={() => setRating(n)} type="button">
              <Star className={`w-8 h-8 ${n <= rating ? 'fill-gold text-gold' : 'text-muted-foreground'}`} />
            </button>
          ))}
        </div>
        <Textarea value={text} onChange={e => setText(e.target.value)} placeholder="Share your experience..." rows={4} />
        <Button onClick={submit} className="bg-accent text-white">Submit Review</Button>
      </DialogContent>
    </Dialog>
  );
};

export default HomeServiceMyJobs;
