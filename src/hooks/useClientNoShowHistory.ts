import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useClientNoShowHistory = (clientEmail: string) => {
  const { data: hasNoShowHistory = false, isLoading } = useQuery({
    queryKey: ['clientNoShowHistory', clientEmail],
    queryFn: async () => {
      if (!clientEmail) return false;
      
      const { data, error } = await supabase
        .from('appointments')
        .select('status')
        .eq('client_email', clientEmail)
        .eq('status', 'no-show');

      if (error) {
        console.error('Error checking client no-show history:', error);
        return false;
      }

      return (data && data.length > 0) || false;
    },
    enabled: !!clientEmail,
  });

  return {
    hasNoShowHistory,
    isLoading,
  };
};


