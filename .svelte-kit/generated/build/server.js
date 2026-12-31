
import error from './shared/error-template.js';

export const options = {
	app_template_contains_nonce: false,
	csp: {"mode":"auto","directives":{"upgrade-insecure-requests":false,"block-all-mixed-content":false},"reportOnly":{"upgrade-insecure-requests":false,"block-all-mixed-content":false}},
	csrf_trusted_origins: [],
	service_worker_options: undefined,
	templates: {
		app: ({ head, body, assets, nonce, env }) => "<!DOCTYPE html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"utf-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n\n    <!-- DNS Prefetch and Preconnect for Performance -->\n    <link rel=\"dns-prefetch\" href=\"//fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n\n    <!-- Theme and App Configuration -->\n    <meta name=\"theme-color\" content=\"#15171A\" />\n    <meta name=\"apple-mobile-web-app-capable\" content=\"yes\" />\n    <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"default\" />\n    <meta name=\"apple-mobile-web-app-title\" content=\"ATS Resume Builder\" />\n    <meta name=\"application-name\" content=\"ATS Resume Builder\" />\n\n    <title>ATS Resume Builder - Free ATS-Friendly Resume Maker | Turtlelime</title>\n    <meta\n      name=\"description\"\n      content=\"Build an ATS-friendly resume for free with Turtlelime. Edit on the page, choose a template, and export a clean PDF. No sign-up; your data stays in your browser.\"\n    />\n    <meta\n      name=\"keywords\"\n      content=\"ATS resume builder, ATS-friendly resume, free resume builder, CV maker, resume template, PDF resume\"\n    />\n    <meta name=\"author\" content=\"Turtlelime\" />\n    <meta\n      name=\"robots\"\n      content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\"\n    />\n    <meta name=\"language\" content=\"English\" />\n\n    <!-- Favicon -->\n    <link rel=\"icon\" type=\"image/svg+xml\" href=\"" + assets + "/favicon.svg\" />\n    <link rel=\"apple-touch-icon\" href=\"" + assets + "/favicon.svg\" />\n    <link rel=\"shortcut icon\" href=\"" + assets + "/favicon.svg\" />\n\n    <!-- Open Graph / Facebook -->\n    <meta property=\"og:type\" content=\"website\" />\n    <meta property=\"og:site_name\" content=\"ATS Resume Builder\" />\n    <meta property=\"og:url\" content=\"https://turtlelime.github.io/ats-resume-builder/\" />\n    <meta\n      property=\"og:title\"\n      content=\"ATS Resume Builder - Free ATS-Friendly Resume Maker | Turtlelime\"\n    />\n    <meta\n      property=\"og:description\"\n      content=\"Build an ATS-friendly resume for free. Edit on the page, choose a template, and export a clean PDF. No sign-up.\"\n    />\n    <meta property=\"og:locale\" content=\"en_US\" />\n\n    <!-- Twitter Card -->\n    <meta name=\"twitter:card\" content=\"summary\" />\n    <meta name=\"twitter:url\" content=\"https://turtlelime.github.io/ats-resume-builder/\" />\n    <meta name=\"twitter:title\" content=\"ATS Resume Builder | Turtlelime\" />\n    <meta\n      name=\"twitter:description\"\n      content=\"Free ATS-friendly resume builder. Edit on the page and export a clean PDF. No sign-up.\"\n    />\n\n    <!-- Structured Data -->\n    <script type=\"application/ld+json\">\n      {\n        \"@context\": \"https://schema.org\",\n        \"@type\": \"WebApplication\",\n        \"name\": \"ATS Resume Builder\",\n        \"alternateName\": \"ATS-Friendly Resume Builder\",\n        \"description\": \"Build an ATS-friendly resume for free. Edit on the page, choose a template, and export a clean PDF. No sign-up; your data stays in your browser.\",\n        \"url\": \"https://turtlelime.github.io/ats-resume-builder\",\n        \"applicationCategory\": \"BusinessApplication\",\n        \"operatingSystem\": \"Web Browser\",\n        \"browserRequirements\": \"Requires JavaScript. Requires HTML5.\",\n        \"softwareVersion\": \"1.0\",\n        \"offers\": {\n          \"@type\": \"Offer\",\n          \"price\": \"0.00\",\n          \"priceCurrency\": \"USD\",\n          \"availability\": \"https://schema.org/InStock\"\n        },\n        \"featureList\": [\n          \"ATS-friendly resume templates\",\n          \"Real-time Editing\",\n          \"PDF Export\",\n          \"Color Customization\",\n          \"Font Selection\",\n          \"Responsive Design\",\n          \"Free to Use\"\n        ],\n        \"author\": {\n          \"@type\": \"Organization\",\n          \"name\": \"Turtlelime\",\n          \"url\": \"https://www.turtlelime.com\"\n        },\n        \"publisher\": {\n          \"@type\": \"Organization\",\n          \"name\": \"Turtlelime\",\n          \"url\": \"https://www.turtlelime.com\"\n        }\n      }\n    </script>\n\n    " + head + "\n  </head>\n  <body>\n    <div>" + body + "</div>\n  </body>\n</html>\n",
		error
	}
};

export async function get_hooks() {
	let handle;
	let handleFetch;
	let handleError;
	let init;
	

	let reroute;
	let transport;
	

	return {
		handle,
		handleFetch,
		handleError,
		init,
		reroute,
		transport
	};
}
