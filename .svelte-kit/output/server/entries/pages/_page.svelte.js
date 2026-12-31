import { pt as resolve } from "../../chunks/internal.js";
import "../../chunks/utils.js";
import { _ as clsx, a as ensure_array_like, d as store_mutate, f as stringify, g as attr, i as derived, l as spread_props, m as html, n as attr_style, o as head, p as unsubscribe_stores, r as bind_props, s as props_id, t as attr_class, u as store_get, v as escape_html } from "../../chunks/server2.js";
import { t as darkMode } from "../../chunks/themeStore.js";
import "../../chunks/index-server.js";
import { E as persisted, O as writable, S as cvStore, _ as cvStyle, b as blankCv, d as FONT_IDS, f as FONT_PAIRINGS, g as selectedTemplate, h as TEMPLATES, m as PRESETS, p as fontFamily, u as FONTS, v as styleVars, x as cvHistory, y as BUILTIN_SECTIONS } from "../../chunks/docs.js";
// src/lib/stores/uiStore.js
/** False until the visitor has picked a starting point on the start screen. */
var started = persisted("cv-generator:started", false, (v) => typeof v === "boolean");
/** The start screen (template gallery) is showing. */
var startOpen = writable(false);
/** The "Check and download" sheet is showing. */
var finishOpen = writable(false);
/** Which panel the phone bottom bar has open: 'content' | 'design' | 'check' | null. */
var mobilePanel = writable(null);
/** How much of the paper the CV fills: ratio 1 = exactly one page. */
var pageFit = writable({
	ratio: 0,
	pages: 1
});
/** A short message at the bottom of the screen: `{ message, action?: { label, run } }` or null. */
var toast = writable(null);
// src/lib/utils/sections.js
var ENTITIES = {
	nbsp: " ",
	lt: "<",
	gt: ">",
	quot: "\"",
	"#39": "'",
	amp: "&"
};
function strip(html) {
	let text = "";
	let inTag = false;
	for (const ch of String(html ?? "")) if (ch === "<") inTag = true;
	else if (ch === ">" && inTag) inTag = false;
	else if (!inTag) text += ch;
	return text.replace(/&(nbsp|lt|gt|quot|#39|amp);/g, (_, e) => ENTITIES[e]);
}
function sectionLabel(cv, id) {
	if (id.startsWith("custom-")) return strip(cv.customSections.find((s) => `custom-${s.id}` === id)?.title) || "Custom section";
	return BUILTIN_SECTIONS[id] || id;
}
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** A short count shown beside a section in the outline. */
function sectionMeta(cv, id) {
	switch (id) {
		case "experience": return plural(cv.workEntries.length, "role");
		case "projects": return String(cv.projects?.length ?? 0);
		case "education": return String(cv.education.length);
		case "certifications": return String(cv.certifications?.length ?? 0);
		case "skills": return String(cv.tools.length);
		case "languages": return String(cv.languages.length);
		default: return "";
	}
}
// src/lib/components/Icon.svelte
function Icon($$renderer, $$props) {
	let { name, size = 16, class: className = "" } = $$props;
	const paths = {
		mail: ["M2 5.5A1.5 1.5 0 0 1 3.5 4h13A1.5 1.5 0 0 1 18 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14.5z", "m3 6 7 5 7-5"],
		phone: ["M5 3h3l1.5 4.5L7.5 9a11 11 0 0 0 4.5 4.5l1.5-2L18 13v3a1 1 0 0 1-1 1A14 14 0 0 1 3 4a1 1 0 0 1 1-1z"],
		pin: ["M10 2a5.5 5.5 0 0 0-5.5 5.5c0 3.9 5.5 10 5.5 10s5.5-6.1 5.5-10A5.5 5.5 0 0 0 10 2z", "M10 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"],
		moon: ["M16 11.5A6.5 6.5 0 0 1 8.5 4a6.5 6.5 0 1 0 7.5 7.5z"],
		sun: ["M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M10 1v2M10 17v2M3.5 3.5l1.4 1.4M15.1 15.1l1.4 1.4M1 10h2M17 10h2M3.5 16.5l1.4-1.4M15.1 4.9l1.4-1.4"],
		reset: ["M3 10a7 7 0 1 1 2 4.9", "M3 15v-4h4"],
		download: [
			"M10 3v9",
			"m6 9 4 4 4-4",
			"M4 16h12"
		],
		file: [
			"M11.5 2.5H6A1.5 1.5 0 0 0 4.5 4v12A1.5 1.5 0 0 0 6 17.5h8a1.5 1.5 0 0 0 1.5-1.5V6.5z",
			"M11.5 2.5v4h4",
			"M7.5 11h5M7.5 14h3"
		],
		check: ["m4.5 10.5 3.5 3.5 7.5-8"],
		pencil: ["M10.5 16.5h7", "M13.5 3.5a1.8 1.8 0 0 1 2.5 2.5L6 16l-3.5 1 1-3.5z"],
		chevron: ["m6 8 4 4 4-4"],
		upload: [
			"M10 13V4",
			"m6 7 4-4 4 4",
			"M4 16h12"
		],
		undo: ["M7.5 12 3.5 8l4-4", "M3.5 8h9a4 4 0 0 1 0 8H10"],
		up: ["M10 16V4", "m5 9 5-5 5 5"],
		down: ["M10 4v12", "m5 11 5 5 5-5"],
		copy: ["M8 7.5h7.5A1.5 1.5 0 0 1 17 9v7.5a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 8 7.5z", "M3.5 12.5V4A1.5 1.5 0 0 1 5 2.5h8"],
		trash: [
			"M3.5 5.5h13",
			"M8 5.5v-2h4v2",
			"m5.5 5.5.8 11h7.4l.8-11"
		],
		eye: ["M1.5 10S4.5 4.5 10 4.5 18.5 10 18.5 10s-3 5.5-8.5 5.5S1.5 10 1.5 10z", "M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
		eyeOff: [
			"M3 3l14 14",
			"M8.2 4.7A8 8 0 0 1 10 4.5c5.5 0 8.5 5.5 8.5 5.5a14 14 0 0 1-2.3 2.9",
			"M12.9 14.9a8 8 0 0 1-2.9.6C4.5 15.5 1.5 10 1.5 10a14 14 0 0 1 3.6-4"
		],
		grip: ["M7 4.5h.01M13 4.5h.01M7 10h.01M13 10h.01M7 15.5h.01M13 15.5h.01"],
		plus: ["M10 4v12", "M4 10h12"],
		arrow: ["M4 10h12", "m11 5 5 5-5 5"],
		back: ["M16 10H4", "m9 5-5 5 5 5"],
		close: ["m5 5 10 10", "M15 5 5 15"],
		menu: [
			"M3.5 5.5h13",
			"M3.5 10h13",
			"M3.5 14.5h13"
		],
		link: ["M8.5 11.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1", "M11.5 8.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1"],
		layout: [
			"M3.5 3.5h13v13h-13z",
			"M3.5 8h13",
			"M8 8v8.5"
		],
		palette: ["M10 2.5a7.5 7.5 0 1 0 0 15c1 0 1.5-.7 1.5-1.5 0-1-.8-1.300-.8-2.200 0-.8.7-1.300 1.500-1.300H14a3.500 3.500 0 0 0 3.500-3.500c0-3.600-3.400-6.500-7.500-6.500z", "M6.500 9h.01M9 6h.01M13 6.500h.01"],
		list: [
			"M7 5.5h10",
			"M7 10h10",
			"M7 14.5h10",
			"M3.5 5.5h.01M3.5 10h.01M3.5 14.5h.01"
		],
		redo: ["m12.5 12 4-4-4-4", "M16.5 8h-9a4 4 0 0 0 0 8H10"]
	};
	$$renderer.push(`<svg${attr("width", size)}${attr("height", size)} viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${attr_class(clsx(className))}><!--[-->`);
	const each_array = ensure_array_like(paths[name] || []);
	for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
		let d = each_array[$$index];
		$$renderer.push(`<path${attr("d", d)}></path>`);
	}
	$$renderer.push(`<!--]--></svg>`);
}
// src/lib/components/ContentPanel.svelte
function ContentPanel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let dragging = null;
		const ideas = [
			"Awards",
			"Volunteering",
			"Publications",
			"Interests"
		];
		let sidebar = derived(() => store_get($$store_subs ??= {}, "$selectedTemplate", selectedTemplate) === "classic" || store_get($$store_subs ??= {}, "$selectedTemplate", selectedTemplate) === "classicRight");
		$$renderer.push(`<div class="flex flex-col gap-3"><div class="flex items-baseline justify-between gap-2"><h2 class="panel-title">Content</h2> <span class="text-xs text-muted hidden lg:inline">Drag to reorder</span></div> <ul class="flex flex-col gap-1"><!--[-->`);
		const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$cvStore", cvStore).sectionOrder);
		for (let i = 0, $$length = each_array.length; i < $$length; i++) {
			let id = each_array[i];
			const visible = derived(() => !store_get($$store_subs ??= {}, "$cvStore", cvStore).hiddenSections.includes(id));
			const label = derived(() => sectionLabel(store_get($$store_subs ??= {}, "$cvStore", cvStore), id));
			$$renderer.push(`<li${attr_class(`group flex items-center gap-1 h-11 pl-1.5 pr-1 rounded-[10px] border transition-colors border-transparent hover:bg-paper ${dragging === i ? "opacity-40" : ""}`)} draggable="true"><span class="text-line-strong cursor-grab hidden lg:block" aria-hidden="true">`);
			Icon($$renderer, {
				name: "grip",
				size: 16
			});
			$$renderer.push(`<!----></span> <button${attr_class(`flex-1 min-w-0 h-full flex items-center gap-2 text-left text-sm font-medium ${visible() ? "" : "text-muted"}`)} title="Show on the page"><span class="truncate">${escape_html(label())}</span> <span class="text-xs font-normal text-muted shrink-0">${escape_html(visible() ? sectionMeta(store_get($$store_subs ??= {}, "$cvStore", cvStore), id) : "Hidden")}</span></button> <button class="icon-btn w-8 h-8 lg:hidden lg:group-hover:flex lg:group-focus-within:flex"${attr("disabled", i === 0, true)}${attr("aria-label", `Move ${stringify(label())} up`)}>`);
			Icon($$renderer, {
				name: "up",
				size: 14
			});
			$$renderer.push(`<!----></button> <button class="icon-btn w-8 h-8 lg:hidden lg:group-hover:flex lg:group-focus-within:flex"${attr("disabled", i === store_get($$store_subs ??= {}, "$cvStore", cvStore).sectionOrder.length - 1, true)}${attr("aria-label", `Move ${stringify(label())} down`)}>`);
			Icon($$renderer, {
				name: "down",
				size: 14
			});
			$$renderer.push(`<!----></button> <button${attr_class(`icon-btn ${visible() ? "" : "text-line-strong"}`)} role="switch"${attr("aria-checked", visible())}${attr("aria-label", `Show ${stringify(label())}`)}${attr("title", visible() ? "Hide section" : "Show section")}>`);
			Icon($$renderer, {
				name: visible() ? "eye" : "eyeOff",
				size: 16
			});
			$$renderer.push(`<!----></button></li>`);
		}
		$$renderer.push(`<!--]--></ul> <button class="h-11 rounded-[10px] border border-dashed border-line-strong text-sm font-medium hover:bg-paper">+ Add a section</button> <div class="flex flex-wrap gap-1.5"><!--[-->`);
		const each_array_1 = ensure_array_like(ideas);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let idea = each_array_1[$$index_1];
			$$renderer.push(`<button class="h-8 px-2.5 rounded-full border border-line text-xs font-medium text-muted hover:text-ink hover:bg-paper">+ ${escape_html(idea)}</button>`);
		}
		$$renderer.push(`<!--]--></div> <p class="text-xs text-muted leading-snug">Hidden sections keep their content. `);
		if (sidebar()) $$renderer.push(`<!--[0-->Skills and Languages sit in the side column.`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></p></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/stores/fontStore.js
var valid = (v) => typeof v === "string" && FONT_IDS.includes(v);
/** Body text font for the CV. */
var selectedFont = persisted("cv-generator:font", "inter", valid);
/** Font for the name and section headings. */
var headingFont = persisted("cv-generator:heading-font", "inter", valid);
// src/lib/utils/fontLoader.js
var fontUrls = Object.fromEntries(FONTS.map((f) => [f.id, f.url]));
var loadedFonts = /* @__PURE__ */ new Set(["inter"]);
/**
* Dynamically load a font if it hasn't been loaded yet
* @param {string} fontName - The name of the font to load
* @returns {Promise} A promise that resolves when the font is loaded
*/
function loadFont(fontName) {
	if (loadedFonts.has(fontName)) return Promise.resolve();
	if (!fontUrls[fontName]) return Promise.reject(/* @__PURE__ */ new Error(`Unknown font: ${fontName}`));
	return new Promise((resolve, reject) => {
		try {
			const existingPreload = document.querySelector(`link[href="${fontUrls[fontName]}"][rel="preload"]`);
			if (existingPreload) {
				existingPreload.rel = "stylesheet";
				existingPreload.onload = () => {
					loadedFonts.add(fontName);
					resolve();
				};
				existingPreload.onerror = (err) => {
					console.error("Failed to convert preloaded font:", fontName, err);
					reject(err);
				};
				setTimeout(() => {
					if (!loadedFonts.has(fontName)) {
						loadedFonts.add(fontName);
						resolve();
					}
				}, 1e3);
				return;
			}
			const link = document.createElement("link");
			link.href = fontUrls[fontName];
			link.rel = "stylesheet";
			link.type = "text/css";
			link.onload = () => {
				loadedFonts.add(fontName);
				resolve();
			};
			link.onerror = (err) => {
				console.error("Failed to load font:", fontName, err);
				reject(err);
			};
			document.head.appendChild(link);
			setTimeout(() => {
				if (!loadedFonts.has(fontName)) {
					loadedFonts.add(fontName);
					resolve();
				}
			}, 2e3);
		} catch (error) {
			console.error("Error loading font:", error);
			reject(error);
		}
	});
}
// src/lib/utils/background.js
/** Ready-made gradient pairs shown in the Style tab. */
var GRADIENT_PRESETS = [
	{
		name: "Ocean",
		from: "#2563eb",
		to: "#06b6d4"
	},
	{
		name: "Sunset",
		from: "#f97316",
		to: "#db2777"
	},
	{
		name: "Aurora",
		from: "#059669",
		to: "#2563eb"
	},
	{
		name: "Grape",
		from: "#7c3aed",
		to: "#db2777"
	},
	{
		name: "Citrus",
		from: "#d97706",
		to: "#dc2626"
	},
	{
		name: "Forest",
		from: "#166534",
		to: "#65a30d"
	},
	{
		name: "Midnight",
		from: "#1e1b4b",
		to: "#4338ca"
	},
	{
		name: "Steel",
		from: "#334155",
		to: "#0f766e"
	}
];
var HEX = /^#[0-9a-f]{6}$/i;
/** Mix `hex` into `base` by `amount` (0 = base, 1 = hex). */
function mix(hex, base = "#ffffff", amount = .1) {
	if (!HEX.test(hex)) return base;
	if (!HEX.test(base)) base = "#ffffff";
	const a = parseInt(hex.slice(1), 16);
	const b = parseInt(base.slice(1), 16);
	return "#" + [
		16,
		8,
		0
	].map((s) => Math.round((b >> s & 255) + ((a >> s & 255) - (b >> s & 255)) * amount)).map((c) => c.toString(16).padStart(2, "0")).join("");
}
var ANGLES = {
	vertical: "180deg",
	horizontal: "90deg",
	diagonal: "135deg"
};
var STRENGTH = {
	subtle: {
		page: .06,
		side: .14
	},
	medium: {
		page: .12,
		side: .24
	},
	bold: {
		page: .22,
		side: .38
	}
};
function gradient(type, a, b) {
	if (type === "radial") return `radial-gradient(130% 95% at 100% 0%, ${a}, ${b})`;
	return `linear-gradient(${ANGLES[type] || ANGLES.diagonal}, ${a}, ${b})`;
}
/**
* The three background values for the current colours and style options.
* @returns {{ page: string, side: string, band: string }}
*/
function cvBackgrounds(cv, style) {
	const solid = {
		page: cv.bgColor,
		side: cv.accentColor,
		band: cv.headerColor
	};
	const type = style?.gradient;
	if (!type || type === "none") return solid;
	const from = HEX.test(cv.gradientFrom) ? cv.gradientFrom : cv.headerColor;
	const to = HEX.test(cv.gradientTo) ? cv.gradientTo : cv.headerColor;
	const s = STRENGTH[style.gradientStrength] || STRENGTH.medium;
	const area = style.gradientArea || "both";
	const onPage = area === "page" || area === "both";
	const onAccent = area === "accent" || area === "both";
	return {
		page: onPage ? gradient(type, mix(from, cv.bgColor, s.page), mix(to, cv.bgColor, s.page)) : solid.page,
		side: onAccent ? gradient(type, mix(from, "#ffffff", s.side), mix(to, "#ffffff", s.side)) : solid.side,
		band: onAccent ? gradient(type, from, to) : solid.band
	};
}
/** CSS custom properties for #cv. */
function backgroundVars(cv, style) {
	const bg = cvBackgrounds(cv, style);
	return `--cv-page-bg: ${bg.page}; --cv-side-bg: ${bg.side}; --cv-band-bg: ${bg.band};`;
}
// src/lib/utils/colour.js
var ACCENTS = [
	{
		name: "Green",
		color: "#0b6b48"
	},
	{
		name: "Blue",
		color: "#2447c9"
	},
	{
		name: "Teal",
		color: "#0f6e7a"
	},
	{
		name: "Plum",
		color: "#7a2e8e"
	},
	{
		name: "Wine",
		color: "#9b2c3c"
	},
	{
		name: "Rust",
		color: "#b5431a"
	},
	{
		name: "Ochre",
		color: "#8a5f0c"
	},
	{
		name: "Slate",
		color: "#3e5266"
	},
	{
		name: "Indigo",
		color: "#4338ca"
	},
	{
		name: "Black",
		color: "#1f2328"
	}
];
// src/lib/components/Segmented.svelte
function Segmented($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const id = props_id($$renderer);
		let { label, options = [], value = void 0 } = $$props;
		$$renderer.push(`<div class="panel-row"><span class="panel-label"${attr("id", id)}>${escape_html(label)}</span> <div class="flex gap-1 p-1 rounded-[10px] bg-line" role="radiogroup"${attr("aria-labelledby", id)}><!--[-->`);
		const each_array = ensure_array_like(options);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let o = each_array[$$index];
			$$renderer.push(`<button type="button" role="radio"${attr("aria-checked", value === o.value)}${attr_class(`flex-1 min-w-0 min-h-[36px] px-1 rounded-[7px] text-[13px] font-medium text-ink transition-colors ${value === o.value ? "bg-paper shadow-sm" : "hover:bg-paper/50"}`)}>${escape_html(o.label)}</button>`);
		}
		$$renderer.push(`<!--]--></div></div>`);
		bind_props($$props, { value });
	});
}
// src/lib/components/TemplateThumb.svelte
function TemplateThumb($$renderer, $$props) {
	let { template = "clean", accent = "#0b6b48", dense = false } = $$props;
	let side = derived(() => template === "classic" || template === "classicRight");
	let band = derived(() => template === "header");
	let centred = derived(() => template === "minimal" || template === "classicSerif");
	const bars = [
		100,
		92,
		60,
		0,
		96,
		84,
		90,
		48,
		0,
		88,
		70,
		94,
		0,
		80,
		96,
		56,
		0,
		90,
		64
	];
	$$renderer.push(`<span${attr_class(clsx(["thumb", {
		row: side(),
		reverse: template === "classicRight"
	}]), "svelte-13htyjq")} aria-hidden="true"><span${attr_class(clsx(["head", { centred: centred() }]), "svelte-13htyjq")}${attr_style(side() ? `width: 34%; background: ${accent}1f;` : band() ? `background: ${accent};` : "")}>`);
	if (side()) $$renderer.push(`<!--[0--><span class="photo svelte-13htyjq"${attr_style(`background: ${stringify(accent)};`)}></span>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--> <span class="name svelte-13htyjq"${attr_style(`background: ${band() ? "#fff" : "#15171a"};`)}></span> <span class="sub svelte-13htyjq"${attr_style(`background: ${stringify(band() ? "#ffffffb0" : accent)};`)}></span></span> <span${attr_class(clsx(["body", { dense }]), "svelte-13htyjq")}><span class="h svelte-13htyjq"${attr_style(`background: ${stringify(accent)};`)}></span> <!--[-->`);
	const each_array = ensure_array_like(bars);
	for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
		let w = each_array[$$index];
		if (w) $$renderer.push(`<!--[0--><span class="l svelte-13htyjq"${attr_style(`width: ${stringify(w)}%;`)}></span>`);
		else $$renderer.push(`<!--[-1--><span class="h gap svelte-13htyjq"${attr_style(`background: ${stringify(accent)};`)}></span>`);
		$$renderer.push(`<!--]-->`);
	}
	$$renderer.push(`<!--]--></span></span>`);
}
// src/lib/components/DesignPanel.svelte
function DesignPanel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		const tones = [
			{
				value: "#ffffff",
				label: "White"
			},
			{
				value: "#fcfaf5",
				label: "Warm"
			},
			{
				value: "#f8fafc",
				label: "Cool"
			}
		];
		let gradientOn = derived(() => store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradient !== "none");
		const swatchBg = (from, to) => `background: linear-gradient(135deg, ${from}, ${to});`;
		let fontError = null;
		async function setFont(store, id) {
			fontError = null;
			try {
				await loadFont(id);
				store.set(id);
			} catch (e) {
				fontError = `Couldn't load that font. Check your connection and try again.`;
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="flex flex-col gap-5"><h2 class="panel-title">Design</h2> <div class="panel-row"><div class="flex items-center justify-between"><span class="panel-label">Template</span> <button class="text-xs font-semibold text-brand-dark underline underline-offset-2 min-h-[28px]">Browse all</button></div> <div class="grid grid-cols-3 gap-2"><!--[-->`);
			const each_array = ensure_array_like(TEMPLATES);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let t = each_array[$$index];
				const on = derived(() => store_get($$store_subs ??= {}, "$selectedTemplate", selectedTemplate) === t.id);
				$$renderer.push(`<button${attr_class(`flex flex-col gap-1.5 p-1.5 pb-2 rounded-[10px] bg-paper border-2 text-xs font-medium ${on() ? "border-brand" : "border-line hover:border-line-strong"}`)}${attr("aria-pressed", on())}><span class="block rounded-[5px] overflow-hidden border border-black/5">`);
				TemplateThumb($$renderer, {
					template: t.id,
					accent: store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor
				});
				$$renderer.push(`<!----></span> ${escape_html(t.label)}</button>`);
			}
			$$renderer.push(`<!--]--></div></div> <div class="panel-row"><span class="panel-label">Accent colour</span> <div class="flex flex-wrap gap-1.5"><!--[-->`);
			const each_array_1 = ensure_array_like(ACCENTS);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let a = each_array_1[$$index_1];
				const on = derived(() => store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor.toLowerCase() === a.color);
				$$renderer.push(`<button${attr_class(`w-10 h-10 rounded-full bg-paper border-2 flex items-center justify-center ${on() ? "border-brand" : "border-line hover:border-line-strong"}`)}${attr("aria-pressed", on())}${attr("aria-label", a.name)}${attr("title", a.name)}><span class="w-7 h-7 rounded-full"${attr_style(`background: ${stringify(a.color)};`)}></span></button>`);
			}
			$$renderer.push(`<!--]--> <label class="h-10 px-2.5 rounded-full bg-paper border-2 border-line flex items-center gap-2 text-xs font-medium cursor-pointer" title="Pick any colour"><input type="color" class="swatch svelte-15cmnro"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)}/> Custom</label></div></div> <div class="panel-row"><span class="panel-label">Fonts</span> <div class="grid grid-cols-1 gap-1.5"><!--[-->`);
			const each_array_2 = ensure_array_like(FONT_PAIRINGS);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let p = each_array_2[$$index_2];
				const on = derived(() => store_get($$store_subs ??= {}, "$headingFont", headingFont) === p.heading && store_get($$store_subs ??= {}, "$selectedFont", selectedFont) === p.body);
				$$renderer.push(`<button${attr_class(`h-12 px-3.5 rounded-[10px] bg-paper border-2 flex items-center justify-between gap-2 ${on() ? "border-brand" : "border-line hover:border-line-strong"}`)}${attr("aria-pressed", on())}><span class="text-[17px] font-bold truncate"${attr_style(`font-family: ${stringify(fontFamily(p.heading))};`)}>${escape_html(p.label)}</span> <span class="text-xs text-muted truncate">${escape_html(FONTS.find((f) => f.id === p.heading)?.label)} + ${escape_html(FONTS.find((f) => f.id === p.body)?.label)}</span></button>`);
			}
			$$renderer.push(`<!--]--></div> <div class="grid grid-cols-2 gap-2"><label class="flex flex-col gap-1"><span class="text-xs text-muted">Headings</span> `);
			$$renderer.select({
				class: "field px-2",
				value: store_get($$store_subs ??= {}, "$headingFont", headingFont),
				onchange: (e) => setFont(headingFont, e.currentTarget.value)
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array_3 = ensure_array_like(FONTS);
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let f = each_array_3[$$index_3];
					$$renderer.option({ value: f.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(f.label)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</label> <label class="flex flex-col gap-1"><span class="text-xs text-muted">Body text</span> `);
			$$renderer.select({
				class: "field px-2",
				value: store_get($$store_subs ??= {}, "$selectedFont", selectedFont),
				onchange: (e) => setFont(selectedFont, e.currentTarget.value)
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array_4 = ensure_array_like(FONTS);
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let f = each_array_4[$$index_4];
					$$renderer.option({ value: f.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(f.label)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</label></div> `);
			if (fontError) $$renderer.push(`<!--[0--><p class="text-red-600 text-xs" role="alert">${escape_html(fontError)}</p>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			Segmented($$renderer, {
				label: "Spacing",
				options: [
					{
						value: "compact",
						label: "Compact"
					},
					{
						value: "normal",
						label: "Balanced"
					},
					{
						value: "airy",
						label: "Airy"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).spacing;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).spacing = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			Segmented($$renderer, {
				label: "Text size",
				options: [
					{
						value: "s",
						label: "S"
					},
					{
						value: "m",
						label: "M"
					},
					{
						value: "l",
						label: "L"
					},
					{
						value: "xl",
						label: "XL"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).size;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).size = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			Segmented($$renderer, {
				label: "Line spacing",
				options: [
					{
						value: "tight",
						label: "Tight"
					},
					{
						value: "normal",
						label: "Normal"
					},
					{
						value: "relaxed",
						label: "Relaxed"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).leading;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).leading = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			Segmented($$renderer, {
				label: "Page margins",
				options: [
					{
						value: "narrow",
						label: "Narrow"
					},
					{
						value: "normal",
						label: "Normal"
					},
					{
						value: "wide",
						label: "Wide"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).margin;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).margin = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <details class="group rounded-[12px] bg-paper border border-line"><summary class="min-h-[48px] px-3.5 flex items-center justify-between cursor-pointer list-none text-sm font-medium">Headings, photo and skills <span class="transition-transform group-open:rotate-180">`);
			Icon($$renderer, {
				name: "chevron",
				size: 16
			});
			$$renderer.push(`<!----></span></summary> <div class="flex flex-col gap-4 px-3.5 pb-4">`);
			Segmented($$renderer, {
				label: "Section headings",
				options: [
					{
						value: "rule",
						label: "Rule"
					},
					{
						value: "caps",
						label: "Caps"
					},
					{
						value: "band",
						label: "Band"
					},
					{
						value: "plain",
						label: "Plain"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).headingStyle;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).headingStyle = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			Segmented($$renderer, {
				label: "Photo",
				options: [
					{
						value: "circle",
						label: "Circle"
					},
					{
						value: "rounded",
						label: "Rounded"
					},
					{
						value: "square",
						label: "Square"
					},
					{
						value: "none",
						label: "None"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).photo;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).photo = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			Segmented($$renderer, {
				label: "Skills shown as",
				options: [
					{
						value: "tags",
						label: "Tags"
					},
					{
						value: "bars",
						label: "Bars"
					},
					{
						value: "dots",
						label: "Dots"
					},
					{
						value: "list",
						label: "List"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).skillStyle;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).skillStyle = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			Segmented($$renderer, {
				label: "Paper size",
				options: [{
					value: "a4",
					label: "A4"
				}, {
					value: "letter",
					label: "US Letter"
				}],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div></details> <details class="group rounded-[12px] bg-paper border border-line"><summary class="min-h-[48px] px-3.5 flex items-center justify-between cursor-pointer list-none text-sm font-medium">Paper tone and gradients <span class="transition-transform group-open:rotate-180">`);
			Icon($$renderer, {
				name: "chevron",
				size: 16
			});
			$$renderer.push(`<!----></span></summary> <div class="flex flex-col gap-4 px-3.5 pb-4">`);
			Segmented($$renderer, {
				label: "Paper tone",
				options: tones,
				get value() {
					return store_get($$store_subs ??= {}, "$cvStore", cvStore).bgColor;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStore", cvStore, store_get($$store_subs ??= {}, "$cvStore", cvStore).bgColor = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <div class="panel-row"><span class="panel-label">Gradient colours</span> <div class="flex flex-wrap gap-1.5"><!--[-->`);
			const each_array_5 = ensure_array_like(GRADIENT_PRESETS);
			for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
				let g = each_array_5[$$index_5];
				const on = derived(() => gradientOn() && store_get($$store_subs ??= {}, "$cvStore", cvStore).gradientFrom === g.from && store_get($$store_subs ??= {}, "$cvStore", cvStore).gradientTo === g.to);
				$$renderer.push(`<button${attr_class(`w-9 h-9 rounded-full border-2 ${on() ? "border-brand" : "border-transparent"}`)}${attr_style(`${stringify(swatchBg(g.from, g.to))} box-shadow: inset 0 0 0 2px var(--panel);`)}${attr("aria-pressed", on())}${attr("aria-label", `${stringify(g.name)} gradient`)}${attr("title", g.name)}></button>`);
			}
			$$renderer.push(`<!--]--></div> <div class="flex flex-wrap items-center gap-3 text-xs font-medium"><label class="flex items-center gap-1.5"><input type="color" class="swatch svelte-15cmnro"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).gradientFrom)}/>From</label> <label class="flex items-center gap-1.5"><input type="color" class="swatch svelte-15cmnro"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).gradientTo)}/>To</label> <span class="flex-1 min-w-[48px] h-7 rounded-full"${attr_style(swatchBg(store_get($$store_subs ??= {}, "$cvStore", cvStore).gradientFrom, store_get($$store_subs ??= {}, "$cvStore", cvStore).gradientTo))} aria-hidden="true"></span></div></div> `);
			Segmented($$renderer, {
				label: "Gradient",
				options: [
					{
						value: "none",
						label: "Off"
					},
					{
						value: "vertical",
						label: "Down"
					},
					{
						value: "diagonal",
						label: "Diag."
					},
					{
						value: "horizontal",
						label: "Across"
					},
					{
						value: "radial",
						label: "Glow"
					}
				],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradient;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradient = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> `);
			if (gradientOn()) {
				$$renderer.push("<!--[0-->");
				Segmented($$renderer, {
					label: "Gradient on",
					options: [
						{
							value: "page",
							label: "Page"
						},
						{
							value: "accent",
							label: "Side & header"
						},
						{
							value: "both",
							label: "Both"
						}
					],
					get value() {
						return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradientArea;
					},
					set value($$value) {
						store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradientArea = $$value);
						$$settled = false;
					}
				});
				$$renderer.push(`<!----> `);
				Segmented($$renderer, {
					label: "Gradient strength",
					options: [
						{
							value: "subtle",
							label: "Subtle"
						},
						{
							value: "medium",
							label: "Medium"
						},
						{
							value: "bold",
							label: "Bold"
						}
					],
					get value() {
						return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradientStrength;
					},
					set value($$value) {
						store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).gradientStrength = $$value);
						$$settled = false;
					}
				});
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="panel-row"><span class="panel-label">Fine-tune colours</span> <div class="grid grid-cols-2 gap-2.5 text-[13px] font-medium"><label class="flex items-center gap-2"><input type="color"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).bgColor)} class="swatch svelte-15cmnro"/>Page</label> <label class="flex items-center gap-2"><input type="color"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).textColor)} class="swatch svelte-15cmnro"/>Text</label> <label class="flex items-center gap-2"><input type="color"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)} class="swatch svelte-15cmnro"/>Headings</label> <label class="flex items-center gap-2"><input type="color"${attr("value", store_get($$store_subs ??= {}, "$cvStore", cvStore).accentColor)} class="swatch svelte-15cmnro"/>Side column</label></div></div></div></details></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/utils/cvCheck.js
var text = (s) => String(s ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
var words = (s) => (text(s).match(/\S+/g) || []).length;
var lines = (s) => text(s).split("\n").map((l) => l.replace(/^[\s•\-–*·]+/, "").trim()).filter(Boolean);
var WEAK = /^(responsible for|worked on|helped( to| with)?|duties included|tasked with|assisted( with| in)?|participated in)\b/i;
function checkCv(cv, fit = {
	ratio: 0,
	pages: 1
}) {
	const shown = (id) => !cv.hiddenSections.includes(id);
	const out = [];
	const add = (id, ok, title, detail, section) => out.push({
		id,
		ok,
		title,
		detail,
		section
	});
	const email = text(cv.email);
	const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email !== blankCv.email;
	const phoneOk = text(cv.phone).replace(/\D/g, "").length >= 7 && text(cv.phone) !== blankCv.phone;
	add("contact", emailOk && phoneOk, emailOk && phoneOk ? "Contact details complete" : "Contact details need a look", !emailOk ? "Add a working email address so employers can reply." : "Add a phone number employers can reach you on.", null);
	const placeholders = [];
	if (text(cv.name) === blankCv.name) placeholders.push("your name");
	if (text(cv.title) === blankCv.title) placeholders.push("your title");
	if (shown("summary") && text(cv.summary).startsWith("Click here")) placeholders.push("the summary");
	if (shown("experience") && cv.workEntries.some((w) => /^Job Title - Company Name$/.test(text(w.title)) || text(w.description).startsWith("Click here"))) placeholders.push("a role");
	if (shown("education") && cv.education.some((e) => text(e.degree) === "Degree" || text(e.institution) === "University Name")) placeholders.push("education");
	add("placeholders", placeholders.length === 0, placeholders.length ? "Example text is still on the page" : "No example text left", `Replace the sample wording for ${placeholders.join(", ")}.`, placeholders.includes("a role") ? "experience" : placeholders.includes("education") ? "education" : null);
	const lastPage = fit.ratio - (fit.pages - 1);
	const spill = fit.pages === 2 && lastPage < .3;
	const lengthOk = fit.pages <= 1 || fit.pages === 2 && !spill;
	add("length", lengthOk, fit.pages <= 1 ? "Fits one page" : lengthOk ? "Fills two pages" : spill ? "A few lines spill onto page 2" : `Runs to ${fit.pages} pages`, spill ? "Use \"Fit to one page\", or trim a little text, so the second page is not almost empty." : "Most employers expect one or two pages. Cut older or less relevant detail.", null);
	if (shown("summary")) {
		const n = words(cv.summary);
		const ok = n >= 12 && n <= 60;
		add("summary", ok, ok ? "Summary is a good length" : n < 12 ? "Summary is very short" : "Summary is long", n < 12 ? "Two or three lines on who you are and what you do best." : `It is ${n} words. Recruiters skim, so two or three lines is plenty.`, "summary");
	}
	if (shown("experience")) {
		const roles = cv.workEntries;
		const bullets = roles.flatMap((w) => lines(w.description));
		const undated = roles.filter((w) => !/\b(19|20)\d{2}\b|present|now|current/i.test(text(w.date)));
		add("dates", roles.length > 0 && undated.length === 0, roles.length === 0 ? "No roles yet" : undated.length ? "Some roles have no dates" : "Every role has dates", roles.length === 0 ? "Add at least one role, placement or project you worked on." : "Give each role a start and end, for example \"Mar 2021 - Present\".", "experience");
		if (bullets.length) {
			const plain = bullets.filter((b) => !/\d/.test(b));
			const ok = plain.length * 2 <= bullets.length;
			add("results", ok, ok ? "Roles show results with numbers" : `${plain.length} of ${bullets.length} lines have no number or result`, `Say what changed because of your work. For example: "${plain[0]?.slice(0, 70) ?? ""}" could end with how much, how many or how fast.`, "experience");
			const weak = bullets.filter((b) => WEAK.test(b));
			add("verbs", weak.length === 0, weak.length ? "Some lines start weakly" : "Lines start with what you did", `Start with a strong verb such as led, built or cut, not "${weak[0]?.split(/\s+/).slice(0, 2).join(" ") ?? ""}".`, "experience");
		}
	}
	if (shown("skills")) {
		const n = cv.tools.filter((t) => text(t.name) && text(t.name) !== "Skill" && text(t.name) !== "New skill").length;
		const ok = n >= 4 && n <= 15;
		add("skills", ok, ok ? "A focused list of skills" : n < 4 ? "Few skills listed" : "A long list of skills", n < 4 ? "List four or more skills the job advert asks for." : "Keep the fifteen most relevant so the important ones stand out.", "skills");
	}
	if (shown("education")) {
		const ok = cv.education.length > 0;
		add("education", ok, ok ? "Education is filled in" : "Education is empty", "Add your highest qualification, or hide the section.", "education");
	}
	return out;
}
// src/lib/components/CheckList.svelte
function CheckList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { detailed = false } = $$props;
		let checks = derived(() => checkCv(store_get($$store_subs ??= {}, "$cvStore", cvStore), store_get($$store_subs ??= {}, "$pageFit", pageFit)));
		let todo = derived(() => checks().filter((c) => !c.ok));
		let passed = derived(() => checks().filter((c) => c.ok));
		$$renderer.push(`<div class="flex flex-col gap-3"><div class="flex items-baseline justify-between gap-2"><h2 class="panel-title">CV check</h2> <span class="text-[13px] font-semibold">${escape_html(passed().length)} of ${escape_html(checks().length)} pass</span></div> <div class="h-1.5 rounded-full bg-line" aria-hidden="true"><div class="h-full rounded-full bg-brand"${attr_style(`width: ${stringify(checks().length ? passed().length / checks().length * 100 : 0)}%;`)}></div></div> <!--[-->`);
		const each_array = ensure_array_like(todo());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let c = each_array[$$index];
			$$renderer.push(`<div class="flex items-start gap-2.5"><span class="mt-[7px] w-2 h-2 rounded-full bg-warn shrink-0" aria-hidden="true"></span> <div class="min-w-0 text-[13px] leading-snug"><p class="font-semibold">${escape_html(c.title)}</p> <p class="text-muted mt-0.5">${escape_html(c.detail)}</p> `);
			if (c.id === "length") $$renderer.push(`<!--[0--><button class="link svelte-1ion1z4">Fit to one page</button>`);
			else $$renderer.push(`<!--[-1--><button class="link svelte-1ion1z4">Show me</button>`);
			$$renderer.push(`<!--]--></div></div>`);
		}
		$$renderer.push(`<!--]--> `);
		if (todo().length === 0) {
			$$renderer.push(`<!--[0--><p class="text-[13px] font-semibold flex items-center gap-2"><span class="text-good">`);
			Icon($$renderer, {
				name: "check",
				size: 16
			});
			$$renderer.push(`<!----></span> Everything passes. Ready to send.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (passed().length) {
			$$renderer.push("<!--[0-->");
			if (detailed) {
				$$renderer.push(`<!--[0--><ul class="flex flex-col gap-1.5 text-[13px] text-muted"><!--[-->`);
				const each_array_1 = ensure_array_like(passed());
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let c = each_array_1[$$index_1];
					$$renderer.push(`<li class="flex items-center gap-2"><span class="text-good shrink-0">`);
					Icon($$renderer, {
						name: "check",
						size: 15
					});
					$$renderer.push(`<!----></span>${escape_html(c.title)}</li>`);
				}
				$$renderer.push(`<!--]--></ul>`);
			} else $$renderer.push(`<!--[-1--><p class="text-[13px] text-muted leading-snug">Passing: ${escape_html(passed().map((c) => c.title.toLowerCase()).join(", "))}.</p>`);
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/FitMeter.svelte
function FitMeter($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let pages = derived(() => store_get($$store_subs ??= {}, "$pageFit", pageFit).pages);
		let pct = derived(() => Math.round(store_get($$store_subs ??= {}, "$pageFit", pageFit).ratio * 100));
		let over = derived(() => pages() > 1);
		let onLast = derived(() => Math.round((store_get($$store_subs ??= {}, "$pageFit", pageFit).ratio - (pages() - 1)) * 100));
		$$renderer.push(`<div class="flex items-center gap-2.5 whitespace-nowrap text-[13px]" role="status" aria-label="Page length"><span class="font-semibold">${escape_html(pages())} page${escape_html(pages() > 1 ? "s" : "")}</span> <span class="w-16 h-1.5 rounded-full bg-line overflow-hidden" aria-hidden="true"><span${attr_class(`block h-full rounded-full ${over() ? "bg-warn" : "bg-ink"}`)}${attr_style(`width: ${stringify(over() ? 100 : Math.min(100, pct()))}%;`)}></span></span> <span class="text-muted">${escape_html(over() ? `${onLast()}% onto page ${pages()}` : `${pct()}% full`)}</span></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/Logo.svelte
function Logo($$renderer, $$props) {
	let { size = 32 } = $$props;
	$$renderer.push(`<svg${attr("width", size)}${attr("height", size)} viewBox="0 0 32 32" aria-hidden="true" focusable="false" class="shrink-0"><rect width="32" height="32" rx="8" fill="#15171A"></rect><path d="M10 9h8l4 4v10H10z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"></path><path d="M13 16h6M13 19.5h4" stroke="#A5B4FC" stroke-width="2" stroke-linecap="round"></path></svg>`);
}
// src/lib/components/StartScreen.svelte
function StartScreen($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { onimport } = $$props;
		const filters = [
			{
				id: "all",
				label: "All"
			},
			{
				id: "simple",
				label: "Simple",
				ids: [
					"clean",
					"centred",
					"classicSerif",
					"compact"
				]
			},
			{
				id: "photo",
				label: "With photo",
				ids: [
					"clean",
					"band",
					"sidebar",
					"sidebarRight"
				]
			},
			{
				id: "columns",
				label: "Two columns",
				ids: ["sidebar", "sidebarRight"]
			},
			{
				id: "ats",
				label: "ATS-friendly",
				ids: [
					"classicSerif",
					"clean",
					"centred",
					"compact",
					"band"
				]
			}
		];
		let filter = filters[0];
		let shown = derived(() => PRESETS.filter((p) => !filter.ids || filter.ids.includes(p.id)));
		$$renderer.push(`<div class="no-print fixed inset-0 z-40 overflow-y-auto bg-desk text-ink"><header class="px-4 sm:px-6 py-3.5 flex flex-wrap items-center gap-3">`);
		Logo($$renderer, {});
		$$renderer.push(`<!----> <span class="font-display font-extrabold text-base">ATS Resume Builder</span> <span class="flex-1"></span> <span class="hidden sm:inline text-[13px] text-muted">Free. No sign-up. Your CV stays on your device.</span> `);
		if (store_get($$store_subs ??= {}, "$started", started)) {
			$$renderer.push(`<!--[0--><button class="btn btn-quiet">`);
			Icon($$renderer, {
				name: "back",
				size: 16
			});
			$$renderer.push(`<!----> Back to my CV</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></header> <div class="max-w-[1180px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-14 flex flex-col gap-9"><div class="flex flex-wrap items-end gap-6"><div class="flex-[999_1_480px] min-w-0 flex flex-col gap-3.5"><p class="font-display text-[34px] sm:text-[52px] leading-[1.05] font-extrabold tracking-[-0.02em]">A CV that looks designed, in the time it takes to type it.</p> <p class="text-[17px] leading-normal text-muted max-w-[620px]">Pick a starting point. You edit straight on the page, and the PDF you download is exactly what you see.</p></div> <div class="flex-[1_1_300px] flex flex-col gap-2"><button class="btn btn-primary h-14 px-[18px] justify-between text-[15px] rounded-xl">Start from the example CV `);
		Icon($$renderer, {
			name: "arrow",
			size: 18
		});
		$$renderer.push(`<!----></button> <div class="grid grid-cols-2 gap-2"><button class="btn btn-quiet h-[52px] rounded-xl">Start blank</button> <button class="btn btn-quiet h-[52px] rounded-xl">Import a CV file</button></div> <p class="text-[13px] text-muted leading-snug">Using ChatGPT or Claude? <a${attr("href", resolve("/ai"))} class="font-semibold text-brand-dark underline underline-offset-2">Let it fill in your CV</a> and open the result here.</p></div></div> <div class="flex flex-col gap-4"><div class="flex flex-wrap items-center gap-2"><h2 class="font-display text-xl font-bold mr-3">Templates</h2> <!--[-->`);
		const each_array = ensure_array_like(filters);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let f = each_array[$$index];
			$$renderer.push(`<button${attr_class(`h-11 px-4 rounded-full text-sm font-medium border ${filter === f ? "bg-ink text-paper border-ink" : "border-line-strong hover:bg-paper"}`)}${attr("aria-pressed", filter === f)}>${escape_html(f.label)}</button>`);
		}
		$$renderer.push(`<!--]--></div> <div class="grid gap-5" style="grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));"><!--[-->`);
		const each_array_1 = ensure_array_like(shown());
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let p = each_array_1[$$index_1];
			$$renderer.push(`<button class="group flex flex-col gap-2.5 text-left"><span class="block w-full rounded-md overflow-hidden shadow-[0_1px_2px_rgba(21,23,26,.08),0_8px_20px_rgba(21,23,26,.08)] ring-2 ring-transparent group-hover:ring-brand transition-shadow">`);
			TemplateThumb($$renderer, {
				template: p.template,
				accent: p.accent,
				dense: p.id === "compact"
			});
			$$renderer.push(`<!----></span> <span class="flex flex-col gap-0.5"><span class="font-semibold text-[15px]">${escape_html(p.name)}</span> <span class="text-[13px] text-muted leading-snug">${escape_html(p.note)}</span></span></button>`);
		}
		$$renderer.push(`<!--]--></div> <p class="text-[13px] text-muted">Choosing a template changes the design only. Your text stays as it is, and you can switch at any time.</p></div></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/agent/cvBridge.js
/** Shown after an import: `{ message, warnings, canUndo }` or null. */
var importNotice = writable(null);
// src/lib/components/FinishSheet.svelte
function FinishSheet($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { ondownload } = $$props;
		const clean = (s) => String(s ?? "").replace(/<[^>]*>/g, "").replace(/[\\/:*?"<>|]/g, "").trim();
		let fileName = derived(() => `${clean(store_get($$store_subs ??= {}, "$cvStore", cvStore).name) || "My"} CV`.replace(/\s+/g, "-"));
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<aside class="no-print fixed inset-y-0 right-0 z-40 w-full sm:w-[440px] bg-paper border-l border-line shadow-[0_0_48px_rgba(21,23,26,.18)] overflow-y-auto text-ink" aria-label="Check and download"><div class="p-5 sm:p-6 flex flex-col gap-6"><div class="flex items-start justify-between gap-3"><div><h2 class="font-display text-[28px] leading-tight font-extrabold tracking-[-0.02em]">Almost ready to send.</h2> <p class="text-sm text-muted mt-1">${escape_html(store_get($$store_subs ??= {}, "$pageFit", pageFit).pages)} page${escape_html(store_get($$store_subs ??= {}, "$pageFit", pageFit).pages > 1 ? "s" : "")}, ${escape_html(store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper === "letter" ? "US Letter" : "A4")}. Fix what is worth a minute, or download as it is.</p></div> <button class="icon-btn w-11 h-11" aria-label="Back to editing">`);
			Icon($$renderer, {
				name: "close",
				size: 18
			});
			$$renderer.push(`<!----></button></div> <div class="rounded-[14px] border border-line p-4">`);
			CheckList($$renderer, { detailed: true });
			$$renderer.push(`<!----></div> <div class="flex flex-col gap-3"><label class="panel-row"><span class="panel-label">File name</span> <span class="flex items-center gap-2"><input class="field h-12" type="text"${attr("value", (() => fileName())())}/> <span class="text-sm text-muted">.pdf</span></span></label> `);
			Segmented($$renderer, {
				label: "Paper",
				options: [{
					value: "a4",
					label: "A4"
				}, {
					value: "letter",
					label: "US Letter"
				}],
				get value() {
					return store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper;
				},
				set value($$value) {
					store_mutate($$store_subs ??= {}, "$cvStyle", cvStyle, store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper = $$value);
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <button class="btn btn-primary h-14 rounded-xl text-base">`);
			Icon($$renderer, {
				name: "download",
				size: 18
			});
			$$renderer.push(`<!----> Download PDF</button> <p class="text-[13px] text-muted leading-snug">Your browser's print window opens. Choose <strong class="text-ink font-semibold">Save as PDF</strong> as the destination.</p> <div class="grid grid-cols-2 gap-2"><button class="btn btn-quiet h-12">`);
			Icon($$renderer, {
				name: "link",
				size: 16
			});
			$$renderer.push(`<!----> Copy link</button> <button class="btn btn-quiet h-12">`);
			Icon($$renderer, {
				name: "file",
				size: 16
			});
			$$renderer.push(`<!----> Save backup</button></div></div></div></aside>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/ProfilePhoto.svelte
function ProfilePhoto($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { size = 144 } = $$props;
		let radius = derived(() => ({
			circle: "50%",
			rounded: "18%",
			square: "4px"
		})[store_get($$store_subs ??= {}, "$cvStyle", cvStyle).photo] || "50%");
		if (store_get($$store_subs ??= {}, "$cvStyle", cvStyle).photo !== "none") {
			$$renderer.push(`<!--[0--><div class="overflow-hidden cursor-pointer ring-4 ring-white/70 shadow-md group relative shrink-0"${attr_style(`width: ${stringify(size)}px; height: ${stringify(size)}px; border-radius: ${stringify(radius())};`)} role="button" tabindex="0" aria-label="Upload profile photo">`);
			if (store_get($$store_subs ??= {}, "$cvStore", cvStore).profileImage) $$renderer.push(`<!--[0--><img${attr("src", store_get($$store_subs ??= {}, "$cvStore", cvStore).profileImage)} alt="Profile" class="w-full h-full object-cover"/>`);
			else $$renderer.push(`<!--[-1--><div class="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center"><svg width="55%" height="55%" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="18" fill="#cbd5e1"></circle><path d="M18 92c0-18 14-30 32-30s32 12 32 30z" fill="#cbd5e1"></path></svg></div>`);
			$$renderer.push(`<!--]--> <div class="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center"><span class="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity text-center px-2">Click to add photo</span></div> <input type="file" accept="image/*" class="hidden" aria-label="Upload profile picture"/></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/NameTitle.svelte
function NameTitle($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { align = "center", nameClass = "text-2xl font-bold", titleClass = "text-lg opacity-70 font-normal" } = $$props;
		$$renderer.push(`<div${attr_class(clsx(align === "center" ? "text-center" : ""))}><h1${attr_class(`editable ${stringify(nameClass)} m-0`)} contenteditable="true">`);
		const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).name;
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h1> <h2${attr_class(`editable ${stringify(titleClass)} m-0`)} contenteditable="true"${attr_style(`color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)};`)}>`);
		const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).title;
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</h2></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/ContactList.svelte
function ContactList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { direction = "col", icons = true } = $$props;
		if (icons) {
			$$renderer.push(`<!--[0--><div${attr_class(clsx(direction === "row" ? "flex flex-wrap items-center gap-x-5 gap-y-2" : "flex flex-col gap-2.5"))}><span class="flex items-center gap-2 text-sm">`);
			Icon($$renderer, { name: "mail" });
			$$renderer.push(`<!----> <span class="editable" contenteditable="true">`);
			const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).email;
			if ($$body) $$renderer.push(`${$$body}`);
			$$renderer.push(`</span></span> <span class="flex items-center gap-2 text-sm">`);
			Icon($$renderer, { name: "phone" });
			$$renderer.push(`<!----> <span class="editable" contenteditable="true">`);
			const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).phone;
			if ($$body_1) $$renderer.push(`${$$body_1}`);
			$$renderer.push(`</span></span> <span class="flex items-center gap-2 text-sm">`);
			Icon($$renderer, { name: "pin" });
			$$renderer.push(`<!----> <span class="editable" contenteditable="true">`);
			const $$body_2 = store_get($$store_subs ??= {}, "$cvStore", cvStore).location;
			if ($$body_2) $$renderer.push(`${$$body_2}`);
			$$renderer.push(`</span></span></div>`);
		} else {
			$$renderer.push(`<!--[-1--><p class="flex flex-wrap justify-center items-baseline gap-x-2 text-sm m-0"><span class="editable" contenteditable="true">`);
			const $$body_3 = store_get($$store_subs ??= {}, "$cvStore", cvStore).location;
			if ($$body_3) $$renderer.push(`${$$body_3}`);
			$$renderer.push(`</span> <span aria-hidden="true">•</span> <span class="editable" contenteditable="true">`);
			const $$body_4 = store_get($$store_subs ??= {}, "$cvStore", cvStore).email;
			if ($$body_4) $$renderer.push(`${$$body_4}`);
			$$renderer.push(`</span> <span aria-hidden="true">•</span> <span class="editable" contenteditable="true">`);
			const $$body_5 = store_get($$store_subs ??= {}, "$cvStore", cvStore).phone;
			if ($$body_5) $$renderer.push(`${$$body_5}`);
			$$renderer.push(`</span></p>`);
		}
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/SectionHeading.svelte
function SectionHeading($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { class: className = "", children } = $$props;
		let c = derived(() => store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor);
		let style = derived(() => ({
			rule: `color: ${c()}; border-bottom: 2px solid ${c()}; padding-bottom: 0.2em;`,
			caps: `color: ${c()}; font-size: 0.8em; letter-spacing: 0.14em; text-transform: uppercase;`,
			band: `color: #fff; background: var(--cv-band-bg, ${c()}); padding: 0.15em 0.55em; border-radius: 3px; display: inline-block;`,
			plain: `color: inherit; font-size: 1.1em;`
		})[store_get($$store_subs ??= {}, "$cvStyle", cvStyle).headingStyle]);
		$$renderer.push(`<h3${attr_class(`cv-heading font-bold text-base mb-2.5 ${stringify(className)}`)}${attr_style(style())}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></h3>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/CVSection.svelte
function CVSection($$renderer, $$props) {
	let { title = "", heading, children } = $$props;
	$$renderer.push(`<section class="cv-section">`);
	SectionHeading($$renderer, {
		children: ($$renderer) => {
			if (heading) {
				$$renderer.push("<!--[0-->");
				heading($$renderer);
				$$renderer.push(`<!---->`);
			} else $$renderer.push(`<!--[-1-->${escape_html(title)}`);
			$$renderer.push(`<!--]-->`);
		},
		$$slots: { default: true }
	});
	$$renderer.push(`<!----> `);
	children?.($$renderer);
	$$renderer.push(`<!----></section>`);
}
// src/lib/components/EntryTools.svelte
function EntryTools($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { list, id, label = "entry" } = $$props;
		let items = derived(() => store_get($$store_subs ??= {}, "$cvStore", cvStore)[list] || []);
		let index = derived(() => items().findIndex((item) => item.id === id));
		$$renderer.push(`<div class="entry-tools no-print svelte-eewh81" role="group"${attr("aria-label", `${stringify(label)} tools`)}><button${attr("disabled", index() <= 0, true)}${attr("aria-label", `Move ${stringify(label)} up`)} title="Move up" class="svelte-eewh81">`);
		Icon($$renderer, {
			name: "up",
			size: 14
		});
		$$renderer.push(`<!----></button> <button${attr("disabled", index() === items().length - 1, true)}${attr("aria-label", `Move ${stringify(label)} down`)} title="Move down" class="svelte-eewh81">`);
		Icon($$renderer, {
			name: "down",
			size: 14
		});
		$$renderer.push(`<!----></button> <button${attr("aria-label", `Duplicate ${stringify(label)}`)} title="Duplicate" class="svelte-eewh81">`);
		Icon($$renderer, {
			name: "copy",
			size: 14
		});
		$$renderer.push(`<!----></button> <button class="danger svelte-eewh81"${attr("aria-label", `Remove ${stringify(label)}`)} title="Remove">`);
		Icon($$renderer, {
			name: "trash",
			size: 14
		});
		$$renderer.push(`<!----></button></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/WorkEntry.svelte
function WorkEntry($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { entry } = $$props;
		$$renderer.push(`<div class="cv-entry relative">`);
		EntryTools($$renderer, {
			list: "workEntries",
			id: entry.id,
			label: "role"
		});
		$$renderer.push(`<!----> <div class="cv-entry-head flex justify-between items-start gap-2"><h4 class="editable font-semibold flex-1" contenteditable="true">`);
		const $$body = (() => entry.title)();
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h4></div> <p class="cv-date editable italic text-sm opacity-70 mb-1.5" contenteditable="true">`);
		const $$body_1 = (() => entry.date)();
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</p> <p class="editable text-sm leading-relaxed" contenteditable="true">`);
		const $$body_2 = (() => entry.description)();
		if ($$body_2) $$renderer.push(`${$$body_2}`);
		$$renderer.push(`</p></div>`);
	});
}
// src/lib/components/WorkExperience.svelte
function WorkExperience($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		if (store_get($$store_subs ??= {}, "$cvStore", cvStore).workEntries.length > 0) {
			$$renderer.push(`<!--[0--><!--[-->`);
			const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$cvStore", cvStore).workEntries);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) WorkEntry($$renderer, { entry: each_array[$$index] });
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push(`<!--[-1--><p class="italic opacity-50 text-center my-5 no-print">No work experience yet. Add one below.</p>`);
		$$renderer.push(`<!--]--> <button class="add-btn-3d btn w-full mt-3 no-print">+ Add Work Experience</button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/EducationEntry.svelte
function EducationEntry($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { entry } = $$props;
		$$renderer.push(`<div class="cv-entry relative">`);
		EntryTools($$renderer, {
			list: "education",
			id: entry.id,
			label: "education entry"
		});
		$$renderer.push(`<!----> <div class="cv-entry-head flex justify-between items-start gap-2"><h4 class="editable font-semibold flex-1" contenteditable="true">`);
		const $$body = (() => entry.degree)();
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h4></div> <p class="editable italic text-sm mb-0.5" contenteditable="true">`);
		const $$body_1 = (() => entry.field)();
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</p> <p class="editable text-sm font-medium mb-0.5" contenteditable="true">`);
		const $$body_2 = (() => entry.institution)();
		if ($$body_2) $$renderer.push(`${$$body_2}`);
		$$renderer.push(`</p> <p class="editable text-sm opacity-80 mb-0.5" contenteditable="true">`);
		const $$body_3 = (() => entry.location)();
		if ($$body_3) $$renderer.push(`${$$body_3}`);
		$$renderer.push(`</p> <p class="cv-date text-sm italic opacity-70"><span class="editable" contenteditable="true">`);
		const $$body_4 = (() => entry.from)();
		if ($$body_4) $$renderer.push(`${$$body_4}`);
		$$renderer.push(`</span> – <span class="editable" contenteditable="true">`);
		const $$body_5 = (() => entry.to)();
		if ($$body_5) $$renderer.push(`${$$body_5}`);
		$$renderer.push(`</span></p></div>`);
	});
}
// src/lib/components/EducationList.svelte
function EducationList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		if (store_get($$store_subs ??= {}, "$cvStore", cvStore).education.length > 0) {
			$$renderer.push(`<!--[0--><!--[-->`);
			const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$cvStore", cvStore).education);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) EducationEntry($$renderer, { entry: each_array[$$index] });
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push(`<!--[-1--><p class="italic opacity-50 text-center my-5 no-print">No education yet. Add one below.</p>`);
		$$renderer.push(`<!--]--> <button class="add-btn-3d btn w-full mt-3 no-print">+ Add Education</button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/ProjectEntry.svelte
function ProjectEntry($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { entry } = $$props;
		$$renderer.push(`<div class="cv-entry relative">`);
		EntryTools($$renderer, {
			list: "projects",
			id: entry.id,
			label: "project"
		});
		$$renderer.push(`<!----> <div class="flex justify-between items-start gap-2"><h4 class="editable font-semibold flex-1" contenteditable="true">`);
		const $$body = (() => entry.name)();
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h4></div> <p class="text-sm italic opacity-70 mb-1.5"><span class="editable" contenteditable="true">`);
		const $$body_1 = (() => entry.date)();
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</span> <span aria-hidden="true">·</span> <span class="editable not-italic"${attr_style(`color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)};`)} contenteditable="true">`);
		const $$body_2 = (() => entry.link)();
		if ($$body_2) $$renderer.push(`${$$body_2}`);
		$$renderer.push(`</span></p> <p class="editable text-sm leading-relaxed" contenteditable="true">`);
		const $$body_3 = (() => entry.description)();
		if ($$body_3) $$renderer.push(`${$$body_3}`);
		$$renderer.push(`</p></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/ProjectList.svelte
function ProjectList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let projects = derived(() => Array.isArray(store_get($$store_subs ??= {}, "$cvStore", cvStore).projects) ? store_get($$store_subs ??= {}, "$cvStore", cvStore).projects : []);
		if (projects().length > 0) {
			$$renderer.push(`<!--[0--><!--[-->`);
			const each_array = ensure_array_like(projects());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) ProjectEntry($$renderer, { entry: each_array[$$index] });
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push(`<!--[-1--><p class="italic opacity-50 text-center my-5 no-print">No projects yet. Add one below. Empty sections are left out of the PDF.</p>`);
		$$renderer.push(`<!--]--> <button class="add-btn-3d btn w-full mt-3 no-print">+ Add Project</button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/CertificationEntry.svelte
function CertificationEntry($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { entry } = $$props;
		$$renderer.push(`<div class="cv-entry relative">`);
		EntryTools($$renderer, {
			list: "certifications",
			id: entry.id,
			label: "certification"
		});
		$$renderer.push(`<!----> <div class="flex justify-between items-start gap-2"><h4 class="editable font-semibold text-sm flex-1" contenteditable="true">`);
		const $$body = (() => entry.name)();
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h4></div> <p class="text-sm opacity-80"><span class="editable" contenteditable="true">`);
		const $$body_1 = (() => entry.issuer)();
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</span> <span aria-hidden="true">·</span> <span class="editable italic opacity-80" contenteditable="true">`);
		const $$body_2 = (() => entry.date)();
		if ($$body_2) $$renderer.push(`${$$body_2}`);
		$$renderer.push(`</span></p></div>`);
	});
}
// src/lib/components/CertificationList.svelte
function CertificationList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let certifications = derived(() => Array.isArray(store_get($$store_subs ??= {}, "$cvStore", cvStore).certifications) ? store_get($$store_subs ??= {}, "$cvStore", cvStore).certifications : []);
		if (certifications().length > 0) {
			$$renderer.push(`<!--[0--><!--[-->`);
			const each_array = ensure_array_like(certifications());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) CertificationEntry($$renderer, { entry: each_array[$$index] });
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push(`<!--[-1--><p class="italic opacity-50 text-center my-5 no-print">No certifications yet. Add one below. Empty sections are left out of the PDF.</p>`);
		$$renderer.push(`<!--]--> <button class="add-btn-3d btn w-full mt-3 no-print">+ Add Certification</button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/ToolsSection.svelte
function ToolsSection($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let c = derived(() => store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor);
		let mode = derived(() => store_get($$store_subs ??= {}, "$cvStyle", cvStyle).skillStyle);
		const levels = [
			1,
			2,
			3,
			4,
			5
		];
		$$renderer.push(`<div${attr_class(clsx(mode() === "tags" ? "flex flex-wrap gap-1.5 mb-3" : "skill-grid mb-3"), "svelte-1nymn4m")}><!--[-->`);
		const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$cvStore", cvStore).tools);
		for (let index = 0, $$length = each_array.length; index < $$length; index++) {
			let tool = each_array[index];
			if (mode() === "tags") {
				$$renderer.push(`<!--[0--><span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm"${attr_style(`background-color: ${stringify(c())}14; color: ${stringify(c())};`)}><span class="editable" contenteditable="true">`);
				const $$body = tool.name;
				if ($$body) $$renderer.push(`${$$body}`);
				$$renderer.push(`</span> <button class="remove-btn w-4 h-4 text-xs no-print" aria-label="Remove skill">×</button></span>`);
			} else {
				$$renderer.push(`<!--[-1--><div${attr_class(`text-sm flex ${mode() === "bars" ? "flex-col gap-1" : "items-center justify-between gap-2"}`)}><span class="flex items-center gap-1.5 min-w-0">`);
				if (mode() === "list") $$renderer.push(`<!--[0--><span aria-hidden="true"${attr_style(`color: ${stringify(c())};`)}>•</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span class="editable" contenteditable="true">`);
				const $$body_1 = tool.name;
				if ($$body_1) $$renderer.push(`${$$body_1}`);
				$$renderer.push(`</span> <button class="remove-btn w-4 h-4 text-xs no-print ml-auto" aria-label="Remove skill">×</button></span> `);
				if (mode() !== "list") {
					$$renderer.push(`<!--[0--><span${attr_class(`flex ${mode() === "bars" ? "gap-0.5" : "gap-1"}`)} role="group" aria-label="Skill level"><!--[-->`);
					const each_array_1 = ensure_array_like(levels);
					for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
						let n = each_array_1[$$index];
						$$renderer.push(`<button${attr_class(`skill-level ${mode() === "bars" ? "h-1.5 flex-1 first:rounded-l-full last:rounded-r-full" : "w-2 h-2 rounded-full"}`, "svelte-1nymn4m")}${attr_style(`background-color: ${stringify(n <= tool.level ? c() : c() + "2e")};`)}${attr("aria-label", `Set level ${stringify(n)} of 5`)}${attr("aria-pressed", n <= tool.level)}></button>`);
					}
					$$renderer.push(`<!--]--></span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div> <button class="add-btn-3d btn text-sm py-1.5 w-full no-print">+ Add Skill</button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/LanguageList.svelte
function LanguageList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<ul class="list-none p-0 m-0 flex flex-col gap-1.5"><!--[-->`);
		const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$cvStore", cvStore).languages);
		for (let index = 0, $$length = each_array.length; index < $$length; index++) {
			let language = each_array[index];
			$$renderer.push(`<li class="flex items-center justify-between text-sm"><span class="flex items-center flex-1 min-w-0"><span class="editable" contenteditable="true">`);
			const $$body = language.name;
			if ($$body) $$renderer.push(`${$$body}`);
			$$renderer.push(`</span> <span class="mx-2 opacity-40">—</span> <span class="editable italic opacity-80" contenteditable="true">`);
			const $$body_1 = language.proficiency;
			if ($$body_1) $$renderer.push(`${$$body_1}`);
			$$renderer.push(`</span></span> <button class="remove-btn w-5 h-5 text-xs ml-2 no-print" aria-label="Remove language">×</button></li>`);
		}
		$$renderer.push(`<!--]--></ul> <button class="add-btn-3d btn text-sm py-1.5 mt-2 no-print w-full">+ Add Language</button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/CustomSection.svelte
function CustomSection($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { id } = $$props;
		let index = derived(() => store_get($$store_subs ??= {}, "$cvStore", cvStore).customSections.findIndex((c) => c.id === id));
		if (index() !== -1) {
			$$renderer.push("<!--[0-->");
			{
				function heading($$renderer) {
					$$renderer.push(`<span class="flex items-start justify-between gap-2"><span class="editable flex-1" contenteditable="true">`);
					const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).customSections[index()].title;
					if ($$body) $$renderer.push(`${$$body}`);
					$$renderer.push(`</span> <button class="remove-btn w-6 h-6 text-sm no-print shrink-0" aria-label="Delete section">×</button></span>`);
				}
				CVSection($$renderer, {
					heading,
					children: ($$renderer) => {
						$$renderer.push(`<p class="editable text-sm leading-relaxed whitespace-pre-line" contenteditable="true">`);
						const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).customSections[index()].body;
						if ($$body_1) $$renderer.push(`${$$body_1}`);
						$$renderer.push(`</p>`);
					},
					$$slots: {
						heading: true,
						default: true
					}
				});
			}
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/SectionBlock.svelte
function SectionBlock($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { id } = $$props;
		let empty = derived(() => id === "projects" && !store_get($$store_subs ??= {}, "$cvStore", cvStore).projects?.length || id === "certifications" && !store_get($$store_subs ??= {}, "$cvStore", cvStore).certifications?.length || id === "skills" && !store_get($$store_subs ??= {}, "$cvStore", cvStore).tools?.length || id === "languages" && !store_get($$store_subs ??= {}, "$cvStore", cvStore).languages?.length);
		$$renderer.push(`<div${attr("data-cv-section", id)}${attr_class(clsx({ "no-print": empty() }))}>`);
		if (id.startsWith("custom-")) {
			$$renderer.push("<!--[0-->");
			CustomSection($$renderer, { id: store_get($$store_subs ??= {}, "$cvStore", cvStore).customSections.find((c) => `custom-${c.id}` === id)?.id });
		} else if (id === "summary") {
			$$renderer.push("<!--[1-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.summary,
				children: ($$renderer) => {
					$$renderer.push(`<p class="editable leading-relaxed text-sm" contenteditable="true">`);
					const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).summary;
					if ($$body) $$renderer.push(`${$$body}`);
					$$renderer.push(`</p>`);
				},
				$$slots: { default: true }
			});
		} else if (id === "experience") {
			$$renderer.push("<!--[2-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.experience,
				children: ($$renderer) => {
					WorkExperience($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else if (id === "projects") {
			$$renderer.push("<!--[3-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.projects,
				children: ($$renderer) => {
					ProjectList($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else if (id === "education") {
			$$renderer.push("<!--[4-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.education,
				children: ($$renderer) => {
					EducationList($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else if (id === "certifications") {
			$$renderer.push("<!--[5-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.certifications,
				children: ($$renderer) => {
					CertificationList($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else if (id === "skills") {
			$$renderer.push("<!--[6-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.skills,
				children: ($$renderer) => {
					ToolsSection($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else if (id === "languages") {
			$$renderer.push("<!--[7-->");
			CVSection($$renderer, {
				title: BUILTIN_SECTIONS.languages,
				children: ($$renderer) => {
					LanguageList($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/MainSections.svelte
function MainSections($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { exclude = [], gridTail = false } = $$props;
		const SHORT = [
			"skills",
			"languages",
			"certifications"
		];
		function trailingShort(list) {
			let i = list.length;
			while (i > 0 && SHORT.includes(list[i - 1])) i--;
			return list.length - i >= 2 ? i : list.length;
		}
		let ids = derived(() => store_get($$store_subs ??= {}, "$cvStore", cvStore).sectionOrder.filter((id) => !exclude.includes(id) && !store_get($$store_subs ??= {}, "$cvStore", cvStore).hiddenSections.includes(id)));
		let tailStart = derived(() => gridTail ? trailingShort(ids()) : ids().length);
		let head = derived(() => ids().slice(0, tailStart()));
		let tail = derived(() => ids().slice(tailStart()));
		$$renderer.push(`<!--[-->`);
		const each_array = ensure_array_like(head());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) SectionBlock($$renderer, { id: each_array[$$index] });
		$$renderer.push(`<!--]--> `);
		if (tail().length) {
			$$renderer.push(`<!--[0--><div class="grid gap-x-8 gap-y-4"${attr_style(`grid-template-columns: repeat(${stringify(tail().length)}, minmax(0, 1fr));`)}><!--[-->`);
			const each_array_1 = ensure_array_like(tail());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) SectionBlock($$renderer, { id: each_array_1[$$index_1] });
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/templates/ClassicSidebar.svelte
function ClassicSidebar($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { reverse = false } = $$props;
		const SIDEBAR = ["skills", "languages"];
		$$renderer.push(`<div${attr_class(`flex ${reverse ? "flex-row-reverse" : "flex-row"} min-h-full`)}><aside class="cv-col w-1/3 shrink-0 flex flex-col"${attr_style(`background: var(--cv-side-bg, ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).accentColor)}); padding: var(--cv-pad-y) 1.5rem;`)}><div class="flex flex-col items-center gap-3">`);
		ProfilePhoto($$renderer, { size: 132 });
		$$renderer.push(`<!----> `);
		NameTitle($$renderer, {});
		$$renderer.push(`<!----></div> `);
		CVSection($$renderer, {
			title: "Contact",
			children: ($$renderer) => {
				ContactList($$renderer, { direction: "col" });
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		MainSections($$renderer, { exclude: store_get($$store_subs ??= {}, "$cvStore", cvStore).sectionOrder.filter((id) => !SIDEBAR.includes(id)) });
		$$renderer.push(`<!----></aside> <main class="cv-col w-2/3 min-w-0" style="padding: var(--cv-pad-y) var(--cv-pad-x);">`);
		MainSections($$renderer, { exclude: SIDEBAR });
		$$renderer.push(`<!----></main></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/templates/ModernHeader.svelte
function ModernHeader($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="min-h-full"><header class="text-white flex flex-row items-center gap-6"${attr_style(`background: var(--cv-band-bg, ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)}); padding: calc(var(--cv-pad-y) * 0.8) var(--cv-pad-x);`)}>`);
		ProfilePhoto($$renderer, { size: 112 });
		$$renderer.push(`<!----> <div class="flex-1 text-left"><h1 class="editable text-3xl font-bold m-0" contenteditable="true">`);
		const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).name;
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h1> <h2 class="editable text-lg font-light opacity-90 m-0 mt-1" contenteditable="true">`);
		const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).title;
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</h2> <div class="mt-3">`);
		ContactList($$renderer, { direction: "row" });
		$$renderer.push(`<!----></div></div></header> <div class="cv-col" style="padding: var(--cv-pad-y) var(--cv-pad-x);">`);
		MainSections($$renderer, { gridTail: true });
		$$renderer.push(`<!----></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/templates/Minimal.svelte
function Minimal($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="cv-col min-h-full max-w-3xl mx-auto w-full" style="padding: calc(var(--cv-pad-y) * 1.2) calc(var(--cv-pad-x) * 1.3);"><header class="text-center pb-5 border-b"${attr_style(`border-color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)}33;`)}><h1 class="editable text-4xl font-light tracking-wide m-0" contenteditable="true">`);
		const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).name;
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h1> <h2 class="editable text-base uppercase tracking-[0.2em] opacity-70 m-0 mt-2" contenteditable="true"${attr_style(`color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)};`)}>`);
		const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).title;
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</h2> <div class="mt-4 flex justify-center">`);
		ContactList($$renderer, { direction: "row" });
		$$renderer.push(`<!----></div></header> `);
		MainSections($$renderer, { gridTail: true });
		$$renderer.push(`<!----></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/templates/Clean.svelte
function Clean($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="cv-col min-h-full w-full" style="padding: var(--cv-pad-y) var(--cv-pad-x);"><header class="flex items-center gap-6 pb-4 border-b"${attr_style(`border-color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)}40;`)}><div class="flex-1 min-w-0"><h1 class="editable text-4xl font-bold tracking-tight m-0" contenteditable="true">`);
		const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).name;
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h1> <h2 class="editable text-lg font-semibold m-0 mt-1" contenteditable="true"${attr_style(`color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).headerColor)};`)}>`);
		const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).title;
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</h2> <div class="mt-3">`);
		ContactList($$renderer, { direction: "row" });
		$$renderer.push(`<!----></div></div> <div${attr_class(clsx({ "no-print": !store_get($$store_subs ??= {}, "$cvStore", cvStore).profileImage }))}>`);
		ProfilePhoto($$renderer, { size: 96 });
		$$renderer.push(`<!----></div></header> `);
		MainSections($$renderer, { gridTail: true });
		$$renderer.push(`<!----></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/templates/ClassicSerif.svelte
function ClassicSerif($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="classic-serif cv-col min-h-full w-full svelte-w13gbm" style="padding: var(--cv-pad-y) var(--cv-pad-x);"><header class="text-center"><h1 class="editable text-[2rem] font-bold tracking-wide m-0 leading-tight" contenteditable="true">`);
		const $$body = store_get($$store_subs ??= {}, "$cvStore", cvStore).name;
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</h1> <h2 class="editable text-base italic m-0 mt-0.5" contenteditable="true">`);
		const $$body_1 = store_get($$store_subs ??= {}, "$cvStore", cvStore).title;
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</h2> <div class="mt-1.5">`);
		ContactList($$renderer, {
			direction: "row",
			icons: false
		});
		$$renderer.push(`<!----></div></header> `);
		MainSections($$renderer, {});
		$$renderer.push(`<!----></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/components/ImportDialog.svelte
function ImportDialog($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let dialog = void 0;
		let json = "";
		let error = "";
		let copied = "";
		function open() {
			error = "";
			copied = "";
			dialog.showModal();
		}
		$$renderer.push(`<dialog class="no-print w-[min(560px,calc(100vw-24px))] rounded-2xl p-0 border border-line shadow-[0_24px_64px_rgba(21,23,26,.3)] bg-paper text-ink backdrop:bg-black/40" aria-labelledby="import-title"><div class="p-5 flex flex-col gap-5"><div class="flex items-start justify-between gap-3"><div><h2 id="import-title" class="font-display text-2xl font-extrabold tracking-[-0.02em]">Import your resume</h2> <p class="text-[13px] text-muted mt-0.5">Start from your Word file, or paste resume data in JSON from an AI assistant.</p></div> <button class="btn btn-ghost w-10 h-10 px-0 shrink-0" aria-label="Close">×</button></div> <div${attr_class(`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border-2 border-dashed text-[13px] leading-normal transition-colors border-line`)}><span class="flex flex-col"><strong>Have a resume in Word?</strong> <span class="text-muted">Choose or drop a .docx file. It's read in your browser and never uploaded.</span></span> <input id="cv-import-docx" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="sr-only"/> <button class="btn btn-primary h-10 text-sm font-semibold"${attr("disabled", false, true)}>${escape_html("Choose Word file")}</button></div> <div class="flex gap-3 p-3.5 rounded-xl bg-sand text-[13px] leading-normal"><span class="text-brand-dark mt-0.5 shrink-0">`);
		Icon($$renderer, {
			name: "pencil",
			size: 18
		});
		$$renderer.push(`<!----></span> <div class="flex flex-col gap-2"><span><strong>Let an AI write it.</strong> Copy this prompt into your AI assistant, add your details or old resume, then paste its JSON answer below.</span> <span class="flex flex-wrap items-center gap-2"><button class="btn btn-quiet h-9 text-[13px]">${escape_html(copied === "prompt" ? "Copied" : "Copy AI prompt")}</button> <a${attr("href", resolve("/ai"))} class="text-brand-dark underline underline-offset-2">How it works</a></span></div></div> <label class="flex flex-col gap-2"><span class="panel-label">Resume JSON</span> <textarea id="cv-import-json" rows="9" spellcheck="false" placeholder="{ &quot;cv&quot;: { &quot;name&quot;: &quot;Jane Doe&quot;, &quot;title&quot;: &quot;Data Analyst&quot;, ... } }" class="w-full rounded-[10px] border border-line-strong bg-paper p-2.5 font-mono text-xs text-ink">`);
		const $$body = escape_html(json);
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</textarea></label> `);
		if (error) $$renderer.push(`<!--[0--><p class="text-red-600 text-[13px] -mt-3" role="alert">${escape_html(error)}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap gap-2"><button class="btn btn-quiet h-10 text-[13px]">${escape_html(copied === "json" ? "Copied" : "Copy current as JSON")}</button> <button class="btn btn-quiet h-10 text-[13px]">${escape_html(copied === "link" ? "Copied" : "Copy link to this CV")}</button></div> <button id="cv-import-load" class="btn btn-primary h-10 text-sm font-semibold"${attr("disabled", !json.trim(), true)}>Load resume</button></div> <p class="text-xs text-muted -mt-2">Loading replaces the resume on the page. You can undo it right after.</p></div></dialog>`);
		bind_props($$props, { open });
	});
}
// src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		const templates = {
			clean: {
				component: Clean,
				props: {}
			},
			classic: {
				component: ClassicSidebar,
				props: {}
			},
			classicRight: {
				component: ClassicSidebar,
				props: { reverse: true }
			},
			header: {
				component: ModernHeader,
				props: {}
			},
			minimal: {
				component: Minimal,
				props: {}
			},
			classicSerif: {
				component: ClassicSerif,
				props: {}
			}
		};
		let mod = "Ctrl";
		let current = derived(() => templates[store_get($$store_subs ??= {}, "$selectedTemplate", selectedTemplate)] || templates.clean);
		let cvVars = derived(() => `${styleVars(store_get($$store_subs ??= {}, "$cvStyle", cvStyle))}; --cv-head-font: ${fontFamily(store_get($$store_subs ??= {}, "$headingFont", headingFont))}; ${backgroundVars(store_get($$store_subs ??= {}, "$cvStore", cvStore), store_get($$store_subs ??= {}, "$cvStyle", cvStyle))}`);
		let pageSize = derived(() => store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper === "letter" ? "letter" : "A4");
		let pageCss = derived(() => `<style>@media print { @page { size: ${pageSize()}; margin: 0; } }</style>`);
		let paperWidth = derived(() => store_get($$store_subs ??= {}, "$cvStyle", cvStyle).paper === "letter" ? 816 : 793.7);
		let fitScale = derived(() => 1);
		let scale = derived(() => fitScale());
		let openChecks = derived(() => checkCv(store_get($$store_subs ??= {}, "$cvStore", cvStore), store_get($$store_subs ??= {}, "$pageFit", pageFit)).filter((c) => !c.ok).length);
		let importDialog = void 0;
		function exportToPDF(fileName) {
			const previousTitle = document.title;
			const safeName = (store_get($$store_subs ??= {}, "$cvStore", cvStore).name || "CV").replace(/<[^>]*>/g, "").trim() || "CV";
			document.title = typeof fileName === "string" && fileName.trim() ? fileName.trim() : `${safeName} - CV`;
			const restore = () => {
				document.title = previousTitle;
				window.removeEventListener("afterprint", restore);
			};
			window.addEventListener("afterprint", restore);
			window.print();
		}
		head("1uha8ag", $$renderer, ($$renderer) => {
			$$renderer.push(`${html(pageCss())} <meta name="description" content="Build an ATS-friendly resume for free with Turtlelime. Edit on the page, choose a template, and export a clean PDF. No sign-up; your data stays in your browser."/> <meta name="keywords" content="ATS resume builder, ATS-friendly resume, free resume builder, CV maker, resume template, PDF resume"/> <meta name="author" content="Turtlelime"/> <meta name="robots" content="index, follow, max-image-preview:large"/> <link rel="canonical" href="https://turtlelime.github.io/ats-resume-builder/"/> <link rel="alternate" type="text/markdown"${attr("href", resolve("/llms.txt"))} title="Instructions for AI agents"/> <meta property="og:title" content="ATS Resume Builder - Free ATS-Friendly Resume Maker | Turtlelime"/> <meta property="og:description" content="Build an ATS-friendly resume for free. Edit on the page, choose a template, and export a clean PDF. No sign-up."/> <meta property="og:url" content="https://turtlelime.github.io/ats-resume-builder/"/> <meta property="og:type" content="website"/> <meta name="twitter:title" content="ATS Resume Builder | Turtlelime"/> <meta name="twitter:description" content="Build a professional CV instantly with our free online resume builder. Choose from elegant templates, customize colors &amp; fonts, and export as PDF."/> `);
			$$renderer.push(`<script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [{
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://turtlelime.github.io/ats-resume-builder/"
      }, {
        "@type": "ListItem",
        "position": 2,
        "name": "ATS Resume Builder",
        "item": "https://turtlelime.github.io/ats-resume-builder/"
      }]
    }
  <\/script>`);
			$$renderer.push(` `);
			$$renderer.push(`<script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "How to Create an ATS-Friendly Resume",
      "description": "Step-by-step guide to creating an ATS-friendly resume using this free online resume builder",
      "totalTime": "PT5M",
      "estimatedCost": {
        "@type": "MonetaryAmount",
        "currency": "USD",
        "value": "0"
      },
      "step": [{
        "@type": "HowToStep",
        "name": "Choose a Color Scheme",
        "text": "Select from our professional color schemes or customize your own colors using the circular color pickers.",
      }, {
        "@type": "HowToStep",
        "name": "Add Your Information",
        "text": "Click on any text field to edit your personal information, work experience, education, and skills.",
      }, {
        "@type": "HowToStep",
        "name": "Upload Profile Photo",
        "text": "Click on the profile image area to upload your professional photo, or use our elegant SVG placeholder.",
      }, {
        "@type": "HowToStep",
        "name": "Customize Font and Style",
        "text": "Choose from professional fonts like Inter, Roboto, Lato, Poppins, or Open Sans to match your style.",
      }, {
        "@type": "HowToStep",
        "name": "Export as PDF",
        "text": "Click the 'Export as PDF' button to download your professional CV in high-quality PDF format.",
      }]
    }
  <\/script>`);
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>ATS Resume Builder - Free ATS-Friendly Resume Maker | Turtlelime</title>`);
			});
		});
		$$renderer.push(`<div class="min-h-screen flex flex-col bg-desk text-ink"><header class="no-print sticky top-0 z-30 bg-paper border-b border-line flex items-center gap-1.5 sm:gap-3 px-3 sm:px-5 h-[60px]"><a${attr("href", resolve("/"))} class="flex items-center gap-2.5 no-underline text-inherit mr-1" aria-label="ATS Resume Builder home">`);
		Logo($$renderer, {});
		$$renderer.push(`<!----> <span class="hidden sm:inline font-display text-base font-extrabold whitespace-nowrap">ATS Resume Builder</span></a> <button class="btn btn-ghost w-11 px-0"${attr("disabled", !store_get($$store_subs ??= {}, "$cvHistory", cvHistory).canUndo, true)} aria-label="Undo"${attr("title", `Undo (${stringify(mod)}+Z)`)} aria-keyshortcuts="Control+Z Meta+Z">`);
		Icon($$renderer, {
			name: "undo",
			size: 18
		});
		$$renderer.push(`<!----></button> <button class="btn btn-ghost w-11 px-0"${attr("disabled", !store_get($$store_subs ??= {}, "$cvHistory", cvHistory).canRedo, true)} aria-label="Redo"${attr("title", `Redo (Ctrl+Y)`)} aria-keyshortcuts="Control+Y Control+Shift+Z Meta+Shift+Z">`);
		Icon($$renderer, {
			name: "redo",
			size: 18
		});
		$$renderer.push(`<!----></button> <span class="hidden md:inline text-[13px] text-muted whitespace-nowrap" title="Your CV is saved in this browser. Nothing is uploaded.">Saved on this device</span> <span class="flex-1"></span> <div class="hidden xl:flex items-center h-11 px-3 rounded-[10px] border border-line">`);
		FitMeter($$renderer, {});
		$$renderer.push(`<!----></div> <button class="btn btn-ghost w-11 px-0" aria-label="Toggle dark mode" title="Toggle dark mode">`);
		Icon($$renderer, {
			name: store_get($$store_subs ??= {}, "$darkMode", darkMode) ? "sun" : "moon",
			size: 18
		});
		$$renderer.push(`<!----></button> <button class="btn btn-quiet hidden md:inline-flex">Templates</button> <button class="btn btn-quiet hidden md:inline-flex" title="Import a resume from Word (.docx) or JSON from an AI assistant">Import</button> <details class="relative svelte-1uha8ag"><summary class="btn btn-ghost w-11 px-0 list-none cursor-pointer svelte-1uha8ag" aria-label="More">`);
		Icon($$renderer, {
			name: "menu",
			size: 18
		});
		$$renderer.push(`<!----></summary> <div class="absolute right-0 top-[calc(100%+6px)] w-60 p-1.5 rounded-xl bg-paper border border-line shadow-[0_12px_32px_rgba(21,23,26,.16)] flex flex-col z-40"><button class="menu-item md:hidden svelte-1uha8ag">Templates</button> <button class="menu-item md:hidden svelte-1uha8ag">Import</button> <a class="menu-item svelte-1uha8ag"${attr("href", resolve("/ai"))}>Fill in with an AI assistant</a> <button class="menu-item svelte-1uha8ag" aria-label="Start blank">Start blank</button> <button class="menu-item svelte-1uha8ag" aria-label="Reset">Reset to the example</button></div></details> <button class="btn btn-primary px-4 sm:px-[18px] whitespace-nowrap"><span class="hidden sm:inline">Check and download</span><span class="sm:hidden">Download</span> `);
		Icon($$renderer, {
			name: "arrow",
			size: 16
		});
		$$renderer.push(`<!----></button></header> `);
		ImportDialog($$renderer, {});
		$$renderer.push(`<!----> <div class="flex flex-1 min-h-0 items-start"><nav class="no-print hidden lg:flex flex-col gap-5 w-[288px] shrink-0 sticky top-[60px] max-h-[calc(100vh-60px)] overflow-y-auto px-4 py-5" aria-label="Content">`);
		ContentPanel($$renderer, {});
		$$renderer.push(`<!----> <section class="rounded-[14px] bg-paper border border-line p-4">`);
		CheckList($$renderer, {});
		$$renderer.push(`<!----></section></nav> <section class="flex-1 min-w-0 px-3 sm:px-5 pt-4 pb-28 lg:pb-12 flex flex-col items-center gap-4" aria-label="CV preview"><div class="no-print flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-paper border border-line"><button class="btn btn-ghost w-10 h-10 px-0 text-lg" aria-label="Zoom out">−</button> <button class="btn btn-ghost h-10 px-2 text-[13px] tabular-nums min-w-[52px]" title="Fit the page to the screen">${escape_html(Math.round(scale() * 100))}%</button> <button class="btn btn-ghost w-10 h-10 px-0 text-lg" aria-label="Zoom in">+</button> <span class="w-px h-5 bg-line mx-1" aria-hidden="true"></span> <button class="btn h-10 px-3 text-[13px] font-semibold bg-brand-tint text-brand-dark" title="Tighten spacing and text size until the CV fits one page">Fit to one page</button> <span class="xl:hidden px-2">`);
		FitMeter($$renderer, {});
		$$renderer.push(`<!----></span> <span class="hidden xl:inline text-[13px] text-muted px-2">Click any text to edit it</span></div> <div class="w-full"><div class="cv-scroll w-full svelte-1uha8ag"><div class="cv-zoom svelte-1uha8ag"${attr_style(`zoom: ${stringify(scale())}; width: ${stringify(paperWidth())}px; ${cvVars()}`)}><div id="cv" class="cv-paper overflow-hidden svelte-1uha8ag"${attr_style(`background: var(--cv-page-bg, ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).bgColor)}); color: ${stringify(store_get($$store_subs ??= {}, "$cvStore", cvStore).textColor)}; font-family: ${stringify(fontFamily(store_get($$store_subs ??= {}, "$selectedFont", selectedFont)))}; ${cvVars()}`)}>`);
		if (current().component) {
			$$renderer.push("<!--[-->");
			current().component($$renderer, spread_props([current().props]));
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		$$renderer.push(`</div></div></div></div></section> <aside class="no-print hidden lg:block w-[328px] shrink-0 sticky top-[60px] max-h-[calc(100vh-60px)] overflow-y-auto px-4 py-5" aria-label="Design">`);
		DesignPanel($$renderer, {});
		$$renderer.push(`<!----></aside></div> `);
		if (store_get($$store_subs ??= {}, "$mobilePanel", mobilePanel)) {
			$$renderer.push(`<!--[0--><div class="no-print lg:hidden fixed inset-x-0 bottom-[64px] z-30 max-h-[62vh] overflow-y-auto bg-desk rounded-t-[18px] border-t border-line shadow-[0_-8px_28px_rgba(21,23,26,.14)] px-4 pt-3 pb-5"><button class="block mx-auto mb-3 w-10 h-1.5 rounded-full bg-line-strong" aria-label="Close panel"></button> `);
			if (store_get($$store_subs ??= {}, "$mobilePanel", mobilePanel) === "content") {
				$$renderer.push("<!--[0-->");
				ContentPanel($$renderer, {});
			} else if (store_get($$store_subs ??= {}, "$mobilePanel", mobilePanel) === "design") {
				$$renderer.push("<!--[1-->");
				DesignPanel($$renderer, {});
			} else {
				$$renderer.push("<!--[-1-->");
				CheckList($$renderer, { detailed: true });
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <nav class="no-print lg:hidden fixed inset-x-0 bottom-0 z-30 h-[64px] bg-paper border-t border-line grid grid-cols-3 gap-1 p-2" aria-label="Editor panels"><!--[-->`);
		const each_array = ensure_array_like([
			[
				"content",
				"Content",
				"list"
			],
			[
				"design",
				"Design",
				"palette"
			],
			[
				"check",
				openChecks() ? `Check · ${openChecks()}` : "Check",
				"check"
			]
		]);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [id, label, icon] = each_array[$$index];
			$$renderer.push(`<button${attr_class(`h-12 rounded-[10px] flex items-center justify-center gap-2 text-sm font-medium ${store_get($$store_subs ??= {}, "$mobilePanel", mobilePanel) === id ? "bg-ink text-paper" : "hover:bg-sand"}`)}${attr("aria-pressed", store_get($$store_subs ??= {}, "$mobilePanel", mobilePanel) === id)}>`);
			Icon($$renderer, {
				name: icon,
				size: 16
			});
			$$renderer.push(`<!----> ${escape_html(label)}</button>`);
		}
		$$renderer.push(`<!--]--></nav> <footer class="no-print px-5 py-6 pb-24 lg:pb-6 text-center text-[13px] text-muted"><a href="https://www.turtlelime.com" class="underline underline-offset-2">www.turtlelime.com</a> — Based on cv-builder by s1mpLyy and contributors, MIT</footer> `);
		if (store_get($$store_subs ??= {}, "$startOpen", startOpen)) {
			$$renderer.push("<!--[0-->");
			StartScreen($$renderer, { onimport: () => importDialog.open() });
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (store_get($$store_subs ??= {}, "$finishOpen", finishOpen)) {
			$$renderer.push("<!--[0-->");
			FinishSheet($$renderer, { ondownload: exportToPDF });
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (store_get($$store_subs ??= {}, "$importNotice", importNotice) || store_get($$store_subs ??= {}, "$toast", toast)) {
			$$renderer.push(`<!--[0--><div class="no-print fixed left-1/2 -translate-x-1/2 bottom-[76px] lg:bottom-6 z-50 w-[min(560px,calc(100vw-24px))] flex flex-col gap-2" role="status">`);
			if (store_get($$store_subs ??= {}, "$importNotice", importNotice)) {
				$$renderer.push(`<!--[0--><div class="notice svelte-1uha8ag"><span class="flex-1 min-w-0">${escape_html(store_get($$store_subs ??= {}, "$importNotice", importNotice).message)} `);
				if (store_get($$store_subs ??= {}, "$importNotice", importNotice).warnings.length) $$renderer.push(`<!--[0--><span class="block text-[13px] opacity-75">${escape_html(store_get($$store_subs ??= {}, "$importNotice", importNotice).warnings.length)} value${escape_html(store_get($$store_subs ??= {}, "$importNotice", importNotice).warnings.length > 1 ? "s" : "")} skipped: ${escape_html(store_get($$store_subs ??= {}, "$importNotice", importNotice).warnings.join(" "))}</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></span> `);
				if (store_get($$store_subs ??= {}, "$importNotice", importNotice).canUndo) $$renderer.push(`<!--[0--><button class="notice-btn svelte-1uha8ag">Undo</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button class="notice-btn px-0 w-9 svelte-1uha8ag" aria-label="Dismiss">×</button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (store_get($$store_subs ??= {}, "$toast", toast)) {
				$$renderer.push(`<!--[0--><div class="notice svelte-1uha8ag"><span class="flex-1 min-w-0">${escape_html(store_get($$store_subs ??= {}, "$toast", toast).message)}</span> `);
				if (store_get($$store_subs ??= {}, "$toast", toast).action) $$renderer.push(`<!--[0--><button class="notice-btn svelte-1uha8ag">${escape_html(store_get($$store_subs ??= {}, "$toast", toast).action.label)}</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button class="notice-btn px-0 w-9 svelte-1uha8ag" aria-label="Dismiss">×</button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map