import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.energyflow.game',
  appName: 'Energy Flow',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#07111f',
  android: {
    allowMixedContent: false
  }
};

export default config;