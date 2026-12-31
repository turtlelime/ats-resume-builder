export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	app_dir: "_app",
	app_path: "ats-resume-builder/_app",
	assets: new Set([".nojekyll","favicon.svg","robots.txt","sitemap.xml"]),
	mime_types: {".svg":"image/svg+xml",".txt":"text/plain",".xml":"text/xml"},
	client: {start:"_app/immutable/entry/start.DvJQmqwu.js",app:"_app/immutable/entry/app.CgpGEfms.js",imports:["_app/immutable/entry/start.DvJQmqwu.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/R788qrqa.js","_app/immutable/chunks/Cd6HTdHu.js","_app/immutable/chunks/D1YQiOSD.js","_app/immutable/chunks/C_0_euM7.js","_app/immutable/chunks/S6Y9wk5O.js","_app/immutable/entry/app.CgpGEfms.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
	
	nodes: [
		__memo(() => import('./nodes/0.js')),
		__memo(() => import('./nodes/1.js')),
		__memo(() => import('./nodes/2.js')),
		__memo(() => import('./nodes/3.js'))
	],
	remotes: {
		
	},
	routes: [
		{
			id: "/",
			pattern: /^\/$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 2 },
			endpoint: null
		},
		{
			id: "/ai",
			pattern: /^\/ai\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 3 },
			endpoint: null
		},
		{
			id: "/cv-schema.json",
			pattern: /^\/cv-schema\.json\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/cv-schema.json/_server.js'))
		},
		{
			id: "/example-cv.json",
			pattern: /^\/example-cv\.json\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/example-cv.json/_server.js'))
		},
		{
			id: "/llms.txt",
			pattern: /^\/llms\.txt\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/llms.txt/_server.js'))
		}
	],
	prerendered_routes: new Set([]),
	matchers: async () => {
		return {};
	},
	server_assets: {}
}
})();
