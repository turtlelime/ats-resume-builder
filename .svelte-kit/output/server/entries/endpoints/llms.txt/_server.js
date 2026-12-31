import { i as llmsTxt } from "../../../chunks/docs.js";
// src/routes/llms.txt/+server.js
var prerender = true;
function GET() {
	return new Response(llmsTxt(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
export { GET, prerender };

//# sourceMappingURL=_server.js.map