export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	app_dir: "_app",
	app_path: "ats-resume-builder/_app",
	assets: new Set([".nojekyll","favicon.svg","robots.txt","sitemap.xml"]),
	mime_types: {".svg":"image/svg+xml",".txt":"text/plain",".xml":"text/xml",".json":"application/json"},
	client: {start:"_app/immutable/entry/start.DvJQmqwu.js",app:"_app/immutable/entry/app.CgpGEfms.js",imports:["_app/immutable/entry/start.DvJQmqwu.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/R788qrqa.js","_app/immutable/chunks/Cd6HTdHu.js","_app/immutable/chunks/D1YQiOSD.js","_app/immutable/chunks/C_0_euM7.js","_app/immutable/chunks/S6Y9wk5O.js","_app/immutable/entry/app.CgpGEfms.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
	
	nodes: [
		__memo(() => import('./nodes/0.js')),
		__memo(() => import('./nodes/1.js'))
	],
	remotes: {
		
	},
	routes: [
		
	],
	prerendered_routes: new Set(["/ats-resume-builder/","/ats-resume-builder/ai","/ats-resume-builder/cv-schema.json","/ats-resume-builder/example-cv.json","/ats-resume-builder/llms.txt"]),
	matchers: async () => {
		return {};
	},
	server_assets: {}
}
})();
