import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Loader2, BadgeCheck } from 'lucide-react';
import { toast } from 'sonner';

const SKILLS = ['House Cleaning', 'Laundry & Washing', 'Ironing', 'Dishwashing', 'General Home Help'];

const HomeWorkerRegister = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '', location: '', bio: '', id_number: '', skills: [] as string[],
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { toast.error('Please sign in first'); navigate('/auth?redirect=/home-services/worker/register'); return; }
      setUser(data.user);
      setForm(p => ({ ...p, email: data.user.email || '' }));
    });
  }, [navigate]);

  const toggleSkill = (s: string) => {
    setForm(p => ({ ...p, skills: p.skills.includes(s) ? p.skills.filter(x => x !== s) : [...p.skills, s] }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.full_name || !form.phone || !form.location || form.skills.length === 0) {
      toast.error('Fill all required fields and pick at least one skill'); return;
    }
    setLoading(true);
    const { data, error } = await supabase.from('home_workers').insert({
      user_id: user.id,
      full_name: form.full_name,
      phone: form.phone,
      email: form.email || null,
      location: form.location,
      bio: form.bio || null,
      id_number: form.id_number || null,
      skills: form.skills,
    }).select().single();

    if (!error) {
      await supabase.from('user_roles').insert({ user_id: user.id, role: 'home_worker' as any }).select();
    }
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Registration submitted! Awaiting verification.');
    navigate('/home-services/worker/dashboard');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate('/home-services')} className="mb-4 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-1.5 rounded-full text-xs font-bold mb-3">
            <BadgeCheck className="w-3.5 h-3.5" /> Become a Worker
          </div>
          <h1 className="text-3xl font-extrabold font-display">Join BLAZENTRA Home Services</h1>
          <p className="text-muted-foreground mt-2">Earn weekly. Set your own hours.</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={submit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div><Label>Full Name *</Label><Input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} /></div>
                <div><Label>Phone (M-Pesa) *</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="07XX XXX XXX" /></div>
              </div>
              <div><Label>Email</Label><Input value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
              <div><Label>Location / Area you serve *</Label><Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. Westlands, Kasarani" /></div>
              <div><Label>National ID Number</Label><Input value={form.id_number} onChange={e => setForm({...form, id_number: e.target.value})} placeholder="Used for verification" /></div>

              <div>
                <Label>Skills * (pick all that apply)</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {SKILLS.map(s => (
                    <label key={s} className="flex items-center gap-2 p-2 border rounded-lg cursor-pointer hover:bg-accent/5">
                      <Checkbox checked={form.skills.includes(s)} onCheckedChange={() => toggleSkill(s)} />
                      <span className="text-sm">{s}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div><Label>Short Bio</Label><Textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} rows={3} placeholder="Experience, languages, what makes you reliable..." /></div>

              <Button type="submit" disabled={loading} className="w-full h-12 bg-accent hover:bg-accent/90 text-white font-bold gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit for Verification
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HomeWorkerRegister;
