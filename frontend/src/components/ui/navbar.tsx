import { cn } from '@/lib/utils';

export const navbarVariants = (props?: { class?: string }) => {
  return cn('flex items-center justify-between', props?.class);
};
