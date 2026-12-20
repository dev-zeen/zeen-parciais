/**
 * Learn more about Light and Dark modes:
 * https://docs.expo.io/guides/color-schemes/
 */

import {
  StyleSheet,
  Text as DefaultText,
  TouchableOpacity as DefaultTouchableOpacity,
  View as DefaultView,
} from 'react-native';

import Colors from '@/constants/Colors';
import { fontFor } from '@/styles/tokens';
import { useThemeColor as useAppThemeColor } from '@/hooks/useThemeColor';

type ThemeProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = ThemeProps & React.ComponentProps<typeof DefaultText>;
export type ViewProps = ThemeProps & React.ComponentProps<typeof DefaultView>;
export type TouchableOpacityProps = ThemeProps &
  React.ComponentProps<typeof DefaultTouchableOpacity>;

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark
) {
  const theme = useAppThemeColor();
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}

export function TouchableOpacity(props: TouchableOpacityProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return <DefaultTouchableOpacity style={[{ backgroundColor }, style]} {...otherProps} />;
}

const FONT_CLASS = /(^|\s)font-(light|normal|regular|medium|semibold|bold|extrabold|black)(\s|$)/;

export function Text(props: TextProps & { className?: string }) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const fontFamily = FONT_CLASS.test(otherProps.className ?? '')
    ? undefined
    : fontFor(StyleSheet.flatten(style)?.fontWeight);

  // O peso já está no arquivo da fonte. Repassar `fontWeight` faria o Android engrossar a Satoshi
  // de novo (negrito sintético).
  return (
    <DefaultText
      style={[{ color, fontFamily }, style, fontFamily ? { fontWeight: undefined } : null]}
      {...otherProps}
    />
  );
}

export function View(props: ViewProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return <DefaultView style={[{ backgroundColor }, style]} {...otherProps} />;
}
