import { type ConfigPlugin, withGradleProperties, withProjectBuildGradle } from 'expo/config-plugins';

const NATIVE_COMPILE_JOBS_PER_MODULE = 2;
const NATIVE_JOB_POOLS_MARKER = 'CMAKE_JOB_POOLS';

const nativeJobPoolsBlock = `
subprojects {
  ['com.android.application', 'com.android.library'].each { pluginId ->
    pluginManager.withPlugin(pluginId) {
      android.defaultConfig.externalNativeBuild.cmake.arguments(
        '-D${NATIVE_JOB_POOLS_MARKER}=compile=${NATIVE_COMPILE_JOBS_PER_MODULE};link=1',
        '-DCMAKE_JOB_POOL_COMPILE=compile',
        '-DCMAKE_JOB_POOL_LINK=link'
      )
    }
  }
}
`;

const gradleProperties = {
  'kotlin.compiler.execution.strategy': 'in-process',
  'org.gradle.workers.max': '2'
};

const withNativeJobPools: ConfigPlugin = (config) =>
  withProjectBuildGradle(config, (gradleConfig) => {
    if (!gradleConfig.modResults.contents.includes(NATIVE_JOB_POOLS_MARKER)) {
      gradleConfig.modResults.contents += nativeJobPoolsBlock;
    }

    return gradleConfig;
  });

const withLeanGradleProperties: ConfigPlugin = (config) =>
  withGradleProperties(config, (gradleConfig) => {
    for (const [key, value] of Object.entries(gradleProperties)) {
      const existing = gradleConfig.modResults.find(
        (item) => item.type === 'property' && item.key === key
      );

      if (existing && existing.type === 'property') {
        existing.value = value;
      } else {
        gradleConfig.modResults.push({ type: 'property', key, value });
      }
    }

    return gradleConfig;
  });

export const withAndroidBuildMemory: ConfigPlugin = (config) =>
  withLeanGradleProperties(withNativeJobPools(config));
