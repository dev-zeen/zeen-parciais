import { type ComponentRef, createContext, useContext } from 'react';
import { View } from 'react-native';

export type RevealTarget = ComponentRef<typeof View>;

type AuthScrollValue = { reveal: (target: RevealTarget | null) => void };

export const AuthScrollContext = createContext<AuthScrollValue>({ reveal: () => undefined });

export const useAuthScroll = () => useContext(AuthScrollContext);
