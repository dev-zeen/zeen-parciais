import { Text, TextProps } from 'react-native';

import { useTokens } from '@/hooks/useTokens';
import { Palette, fontFamilies, fontSize, lineHeight } from '@/styles/tokens';

export type AppTextVariant = keyof typeof fontSize;

export type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  /** Token de cor ou cor literal (ex.: cores do campinho) */
  color?: keyof Palette | (string & {});
  weight?: 'regular' | 'medium' | 'bold';
  align?: 'left' | 'center' | 'right';
};

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  weight = 'regular',
  align,
  style,
  ...props
}: AppTextProps) {
  const { colors } = useTokens();
  const resolvedColor = color in colors ? colors[color as keyof Palette] : color;

  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: fontFamilies[weight],
          fontSize: fontSize[variant],
          lineHeight: lineHeight[variant],
          color: resolvedColor,
          textAlign: align,
        },
        style,
      ]}
    />
  );
}
