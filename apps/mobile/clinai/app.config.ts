import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'ClinAI',
  slug: 'clinai',
  scheme: 'clinai',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon-1024.png',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.clinai.app',
    supportsTablet: false,
    infoPlist: {
      UIViewControllerBasedStatusBarAppearance: false,
      ITSAppUsesNonExemptEncryption: false
    }
  },
  android: {
    package: 'com.clinai.app',
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon-foreground.png',
      backgroundColor: '#FFFFFF'
    }
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/images/favicon.png'
  },
  plugins: [
    'expo-secure-store',
    [
      'expo-image-picker',
      {
        photosPermission: 'ClinAI usa tus fotos para que adjuntes estudios a tu pre-consulta.',
        cameraPermission: 'ClinAI usa la cámara para que saques una foto de tu estudio.',
        microphonePermission: false
      }
    ]
  ],
  experiments: {
    reactCompiler: true
  },
  ...(process.env.EAS_PROJECT_ID
    ? { owner: process.env.EAS_OWNER, extra: { eas: { projectId: process.env.EAS_PROJECT_ID } } }
    : {})
};

export default config;
