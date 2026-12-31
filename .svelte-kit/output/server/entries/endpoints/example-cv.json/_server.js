import { r as exampleCv } from "../../../chunks/docs.js";
// src/routes/example-cv.json/+server.js
var prerender = true;
function GET() {
	return new Response(JSON.stringify(exampleCv, null, 2), { headers: { "content-type": "application/json" } });
}
export { GET, prerender };

//# sourceMappingURL=_server.js.map