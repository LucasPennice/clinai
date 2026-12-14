import type { ExpoConfig } from 'expo/config';
import { withAndroidBuildMemory } from './plugins/withAndroidBuildMemory.ts';

const config: ExpoConfig = {
  name: 'ClinAI',
  slug: 'clinai',
  scheme: 'clinai',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon-1024.png',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.lucaspennice.clinai',
    supportsTablet: false,
    infoPlist: {
      UIViewControllerBasedStatusBarAppearance: false,
      ITSAppUsesNonExemptEncryption: false
    }
  },
  android: {
    package: 'com.lucaspennice.clinai',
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
  owner: 'lucaspennice',
  extra: {
    eas: {
      projectId: 'fb7a5d5a-ecac-44c2-b7cd-6b4adb55c2c2'
    }
  }
};

export default withAndroidBuildMemory(config);
