import { cssInterop } from 'nativewind';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

cssInterop(Animated.View, { className: 'style' });
cssInterop(SafeAreaView, { className: 'style' });
