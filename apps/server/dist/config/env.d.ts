interface EnvConfig {
    PORT: number;
    MONGODB_URI: string;
    JWT_SECRET: string;
    JWT_REFRESH_SECRET: string;
    CLOUDINARY_URL: string;
    CLIENT_URL: string;
    NODE_ENV: 'development' | 'production' | 'test';
}
export declare const env: EnvConfig;
export {};
//# sourceMappingURL=env.d.ts.map