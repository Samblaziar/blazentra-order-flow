import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { z } from 'zod';

const SERVICE_TYPES = [
  'House Cleaning', 'Laundry & Washing', 'Ironing',
  'Dishwashing', 'General Home Help', 'Other'
];

const schema = z.object({
  client_name: z.string().trim().min(2).max(100),
  client_phone: z.string().trim().regex(/^(?:\+?254|0)?7\d{8}$/, 'Enter a valid Kenyan phone'),
  service_type: z.string().min(1),
  location: z.string().trim().min(2).max(200),
  scheduled_date: z.string().min(1),
  scheduled_time: z.string().optional(),
  description: z.string().max(1000).optional(),
  budget: z.string().optional(),
});

const HomeServiceRequest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    client_name: '', client_phone: '', service_type: '', location: '',
    scheduled_date: '', scheduled_time: '', description: '', budget: ''
  });

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.from('home_service_requests').insert({
      client_name: form.client_name,
      client_phone: form.client_phone,
      service_type: form.service_type,
      location: form.location,
      scheduled_date: form.scheduled_date,
      scheduled_time: form.scheduled_time || null,
      description: form.description || null,
      budget: form.budget ? parseFloat(form.budget) : null,
    }).select().single();
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Request ${data.request_number} posted! Workers will respond shortly.`);
    navigate(`/home-services/my-jobs?phone=${encodeURIComponent(form.client_phone)}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate('/home-services')} className="mb-4 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-1.5 rounded-full text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Post a Request
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display">Tell us what you need</h1>
          <p className="text-muted-foreground mt-2">Workers nearby will respond in minutes.</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={submit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Your Name *</Label>
                  <Input value={form.client_name} onChange={e => update('client_name', e.target.value)} placeholder="Jane Doe" />
                </div>
                <div>
                  <Label>Phone (M-Pesa) *</Label>
                  <Input value={form.client_phone} onChange={e => update('client_phone', e.target.value)} placeholder="07XX XXX XXX" />
                </div>
              </div>

              <div>
                <Label>Service Type *</Label>
                <Select value={form.service_type} onValueChange={v => update('service_type', v)}>
                  <SelectTrigger><SelectValue placeholder="Choose a service" /></SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Location *</Label>
                <Input value={form.location} onChange={e => update('location', e.target.value)} placeholder="Estate, area, landmark" />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Date *</Label>
                  <Input type="date" value={form.scheduled_date} onChange={e => update('scheduled_date', e.target.value)} />
                </div>
                <div>
                  <Label>Time</Label>
                  <Input type="time" value={form.scheduled_time} onChange={e => update('scheduled_time', e.target.value)} />
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea value={form.description} onChange={e => update('description', e.target.value)}
                  placeholder="e.g. 2-bedroom house, kitchen + bathrooms, ~3 hours" rows={3} />
              </div>

              <div>
                <Label>Budget (Ksh, optional)</Label>
                <Input type="number" min="0" value={form.budget} onChange={e => update('budget', e.target.value)} placeholder="e.g. 1500" />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-12 bg-accent hover:bg-accent/90 text-white font-bold gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Post Request
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HomeServiceRequest;
