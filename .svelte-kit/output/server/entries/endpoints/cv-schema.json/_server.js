import { n as cvSchema } from "../../../chunks/docs.js";
// src/routes/cv-schema.json/+server.js
var prerender = true;
function GET() {
	return new Response(JSON.stringify(cvSchema, null, 2), { headers: { "content-type": "application/json" } });
}
export { GET, prerender };

//# sourceMappingURL=_server.js.map