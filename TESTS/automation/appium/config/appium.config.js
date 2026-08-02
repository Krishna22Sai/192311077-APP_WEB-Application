require('dotenv').config();

module.exports = {
  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: parseInt(process.env.APPIUM_PORT || '4723'),
  path: '/',
  capabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE || 'Android Emulator',
    'appium:app': process.env.APK_PATH || './Android - AR Product Visualization APP/app/build/outputs/apk/debug/app-debug.apk',
    'appium:appPackage': 'com.simats.myapplication',
    'appium:appActivity': 'com.simats.myapplication.MainActivity',
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 300
  }
};
