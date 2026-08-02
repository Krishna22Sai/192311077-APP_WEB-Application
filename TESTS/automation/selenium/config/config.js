require('dotenv').config();

module.exports = {
  baseUrl: process.env.BASE_URL || 'https://dhananjayroyal.github.io/KisaanConnect/',
  apiUrl: process.env.API_URL || 'http://localhost:8000/api/v1/',
  headless: process.env.HEADLESS !== 'false',
  timeout: 30000,
  browser: 'chrome',
  reportsDir: './reports',
  screenshotsDir: './screenshots'
};
