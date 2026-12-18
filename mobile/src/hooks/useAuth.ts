import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

/** Result of a sign-up: with email confirmation on, the user is not signed in yet. */
export type SignUpResult = { needsEmailConfirmation: boolean };

export const useAuth = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setIsLoading(false);
    });
    supabase.auth.getSession().then(({ data: current }) => {
      setSession(current.session);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string): Promise<SignUpResult> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    return { needsEmailConfirmation: !data.session };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  /** Permanently deletes the signed-in account and its data, then signs out on this device. */
  const deleteAccount = async () => {
    const { data, error } = await supabase.functions.invoke('delete-account', { body: {} });
    if (error) {
      let message = 'We could not delete your account. Please try again.';
      const response = (error as { context?: Response }).context;
      if (response && typeof response.json === 'function') {
        const body = await response.json().catch(() => null);
        if (body?.error) message = body.error;
      }
      throw new Error(message);
    }
    if (!data?.deleted) throw new Error('We could not delete your account. Please try again.');
    await supabase.auth.signOut({ scope: 'local' });
  };

  return {
    session,
    user: session?.user ?? null,
    isLoading,
    isLoggedIn: !!session,
    signUp,
    signIn,
    signOut,
    deleteAccount,
  };
};
