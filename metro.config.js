const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname, {
  isCSSEnabled: true,
});

// O patch do react-native-css-interop (patches/) importa o ImageBackground pelo caminho
// interno do React Native, para não disparar o aviso de depreciação. Na web esse caminho
// precisa apontar para o react-native-web.
const IMAGE_BACKGROUND = 'react-native/Libraries/Image/ImageBackground';
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const target =
    platform === 'web' && moduleName === IMAGE_BACKGROUND
      ? 'react-native-web/dist/exports/ImageBackground'
      : moduleName;
  return (resolveRequest ?? context.resolveRequest)(context, target, platform);
};

module.exports = withNativeWind(config, { input: './global.css' });
