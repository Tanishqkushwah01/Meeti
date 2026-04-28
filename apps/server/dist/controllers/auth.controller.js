"use strict";
// src/controllers/auth.controller.ts
// Handles user registration, login, logout, token refresh, and profile retrieval
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.logout = logout;
exports.getMe = getMe;
exports.refreshToken = refreshToken;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_model_1 = require("../models/User.model");
const env_1 = require("../config/env");
const SALT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';
function generateAccessToken(userId, email) {
    return jsonwebtoken_1.default.sign({ userId, email }, env_1.env.JWT_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
    });
}
function generateRefreshToken(userId, email) {
    return jsonwebtoken_1.default.sign({ userId, email }, env_1.env.JWT_REFRESH_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
    });
}
function setTokenCookies(res, accessToken, refreshToken) {
    res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000, // 15 minutes
    });
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/api/v1/auth/refresh',
    });
}
// POST /api/v1/auth/register
async function register(req, res) {
    try {
        const { name, email, password } = req.body;
        // Check if user already exists
        const existingUser = await User_model_1.User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            res.status(409).json({
                success: false,
                error: 'An account with this email already exists.',
            });
            return;
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(password, SALT_ROUNDS);
        // Create user
        const user = await User_model_1.User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            provider: 'credentials',
        });
        // Generate tokens
        const accessToken = generateAccessToken(user._id.toString(), user.email);
        const refreshToken = generateRefreshToken(user._id.toString(), user.email);
        setTokenCookies(res, accessToken, refreshToken);
        res.status(201).json({
            success: true,
            data: {
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    provider: user.provider,
                },
                accessToken,
            },
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create account. Please try again.',
        });
    }
}
// POST /api/v1/auth/login
async function login(req, res) {
    try {
        const { email, password } = req.body;
        // Find user and explicitly select password field
        const user = await User_model_1.User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Invalid email or password.',
            });
            return;
        }
        // Check password
        if (!user.password) {
            res.status(401).json({
                success: false,
                error: 'This account uses Google sign-in. Please use Google to log in.',
            });
            return;
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({
                success: false,
                error: 'Invalid email or password.',
            });
            return;
        }
        // Generate tokens
        const accessToken = generateAccessToken(user._id.toString(), user.email);
        const refreshToken = generateRefreshToken(user._id.toString(), user.email);
        setTokenCookies(res, accessToken, refreshToken);
        res.status(200).json({
            success: true,
            data: {
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    provider: user.provider,
                },
                accessToken,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: 'Login failed. Please try again.',
        });
    }
}
// POST /api/v1/auth/logout
async function logout(_req, res) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
    res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
    });
}
// GET /api/v1/auth/me
async function getMe(req, res) {
    try {
        const user = await User_model_1.User.findById(req.userId);
        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found.',
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                image: user.image,
                provider: user.provider,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
            },
        });
    }
    catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch user profile.',
        });
    }
}
// POST /api/v1/auth/refresh
async function refreshToken(req, res) {
    try {
        const token = req.cookies?.refreshToken;
        if (!token) {
            res.status(401).json({
                success: false,
                error: 'No refresh token provided.',
            });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_REFRESH_SECRET);
        const user = await User_model_1.User.findById(decoded.userId);
        if (!user) {
            res.status(401).json({
                success: false,
                error: 'User not found.',
            });
            return;
        }
        const accessToken = generateAccessToken(user._id.toString(), user.email);
        const refreshTkn = generateRefreshToken(user._id.toString(), user.email);
        setTokenCookies(res, accessToken, refreshTkn);
        res.status(200).json({
            success: true,
            data: { accessToken },
        });
    }
    catch (error) {
        console.error('Refresh token error:', error);
        res.status(401).json({
            success: false,
            error: 'Invalid refresh token.',
        });
    }
}
//# sourceMappingURL=auth.controller.js.map