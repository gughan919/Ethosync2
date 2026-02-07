/** @type {import('next').NextConfig} */
const nextConfig = {
    // Required for Transformers.js to work in Next.js
    experimental: {
        serverComponentsExternalPackages: ['@xenova/transformers', 'onnxruntime-node'],
    },
    webpack: (config, { isServer }) => {
        // Adding path-base and fs fallback for client-side
        if (!isServer) {
            config.resolve.fallback = {
                ...config.resolve.fallback,
                fs: false,
                path: false,
                'path-browserify': false,
            };
        }

        // Specifically handle native node modules
        config.module.rules.push({
            test: /\.node$/,
            loader: "node-loader",
        });

        return config;
    },
};

export default nextConfig;
