import { Feather } from '@expo/vector-icons';
import { ComponentRef, forwardRef, useState } from 'react';
import { TextInput, TextInputProps } from 'react-native';

import { Pressable } from '@/components/ui/Pressable';
import { TextField } from '@/components/ui/TextField';
import { useTokens } from '@/hooks/useTokens';

type PasswordFieldProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
};

export const PasswordField = forwardRef<ComponentRef<typeof TextInput>, PasswordFieldProps>(
  function PasswordField(props, ref) {
    const { colors, minTouch } = useTokens();
    const [visible, setVisible] = useState(false);

    return (
      <TextField
        ref={ref}
        autoCapitalize="none"
        autoCorrect={false}
        {...props}
        secureTextEntry={!visible}
        trailing={
          <Pressable
            onPress={() => setVisible((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
            style={{
              width: minTouch,
              height: minTouch,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Feather name={visible ? 'eye-off' : 'eye'} size={20} color={colors.textSecondary} />
          </Pressable>
        }
      />
    );
  }
);
