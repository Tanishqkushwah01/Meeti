"use strict";
// src/config/env.ts
// Environment variable validation and configuration
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
function getEnvVar(key, fallback) {
    const value = process.env[key] || fallback;
    if (!value) {
        console.warn(`⚠️  Missing environment variable: ${key}`);
        return '';
    }
    return value;
}
exports.env = {
    PORT: parseInt(getEnvVar('PORT', '8000'), 10),
    MONGODB_URI: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/meetnow'),
    JWT_SECRET: getEnvVar('JWT_SECRET', 'dev-jwt-secret-change-in-production'),
    JWT_REFRESH_SECRET: getEnvVar('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-in-production'),
    CLOUDINARY_URL: getEnvVar('CLOUDINARY_URL', ''),
    CLIENT_URL: getEnvVar('CLIENT_URL', 'http://localhost:3000'),
    NODE_ENV: getEnvVar('NODE_ENV', 'development'),
};
//# sourceMappingURL=env.js.map