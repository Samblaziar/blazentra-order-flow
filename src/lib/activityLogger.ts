import { supabase } from '@/integrations/supabase/client';

interface LogActivityParams {
  action: string;
  entityType?: string;
  entityId?: string;
  details?: Record<string, any>;
}

export const logActivity = async ({
  action,
  entityType,
  entityId,
  details = {},
}: LogActivityParams) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    let userRole = 'guest';
    if (session?.user) {
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id);
      
      if (roles && roles.length > 0) {
        userRole = roles[0].role;
      }
    }

    await supabase.from('activity_logs').insert({
      user_id: session?.user?.id || null,
      user_email: session?.user?.email || null,
      user_role: userRole,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
    // Don't throw - logging should not break the app
  }
};
