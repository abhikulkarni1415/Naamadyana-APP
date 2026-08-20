const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Limit worker threads to prevent Node.js Out Of Memory (ENOMEM) errors on Windows
config.maxWorkers = 2;

module.exports = config;
