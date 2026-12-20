import { AppText } from '@/components/ui/AppText';

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <AppText
      variant="body"
      color="dangerText"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert">
      {message}
    </AppText>
  );
}
