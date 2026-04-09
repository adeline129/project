import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../services/api';

export const useFetch = (key, fetchFn) => {
  return useQuery({
    queryKey: [key],
    queryFn: fetchFn,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Specific hook for products
export const useProducts = () => {
  return useFetch('products', getProducts);
};