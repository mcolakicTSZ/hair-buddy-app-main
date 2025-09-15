import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useNoShowHistory = () => {
  const { user } = useAuth();

  const { data: hasNoShowHistory = false, isLoading } = useQuery({
    queryKey: ['noShowHistory', user?.email],
    queryFn: async () => {
      if (!user?.email) return false;
      
      const { data, error } = await supabase
        .from('appointments')
        .select('status')
        .eq('client_email', user.email)
        .eq('status', 'no-show');

      if (error) {
        console.error('Error checking no-show history:', error);
        return false;
      }

      return (data && data.length > 0) || false;
    },
    enabled: !!user?.email,
  });

  return {
    hasNoShowHistory,
    isLoading,
  };
};


