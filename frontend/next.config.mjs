const normalizeProxyTarget = (value) => {
	const trimmed = value.endsWith('/') ? value.slice(0, -1) : value;
	const withProtocol = /^https?:\/\//.test(trimmed) ? trimmed : `http://${trimmed}`;
	return withProtocol.endsWith('/api') ? withProtocol : `${withProtocol}/api`;
};

const backendProxySource =
	process.env.BACKEND_PROXY_URL ||
	(process.env.NEXT_PUBLIC_API_URL && /^https?:\/\//.test(process.env.NEXT_PUBLIC_API_URL)
		? process.env.NEXT_PUBLIC_API_URL
		: 'http://localhost:5000');

/** @type {import('next').NextConfig} */
const nextConfig = {
	output: 'standalone',
	async rewrites() {
		return [
			{
				source: '/api/:path*',
				destination: `${normalizeProxyTarget(backendProxySource)}/:path*`,
			},
		];
	},
};

export default nextConfig;
