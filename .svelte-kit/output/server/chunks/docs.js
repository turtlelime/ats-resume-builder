import { o as noop, t as subscribe_to_store } from "./utils.js";
// node_modules/svelte/src/internal/client/reactivity/equality.js
/**
* @param {unknown} a
* @param {unknown} b
* @returns {boolean}
*/
function safe_not_equal(a, b) {
	return a != a ? b == b : a !== b || a !== null && typeof a === "object" || typeof a === "function";
}
// node_modules/svelte/src/store/shared/index.js
/** @import { Readable, StartStopNotifier, Subscriber, Unsubscriber, Updater, Writable } from '../public.js' */
/** @import { Stores, StoresValues, SubscribeInvalidateTuple } from '../private.js' */
/**
* @type {Array<SubscribeInvalidateTuple<any> | any>}
*/
var subscriber_queue = [];
/**
* Create a `Writable` store that allows both updating and reading by subscription.
*
* @template T
* @param {T} [value] initial value
* @param {StartStopNotifier<T>} [start]
* @returns {Writable<T>}
*/
function writable(value, start = noop) {
	/** @type {Unsubscriber | null} */
	let stop = null;
	/** @type {Set<SubscribeInvalidateTuple<T>>} */
	const subscribers = /* @__PURE__ */ new Set();
	/**
	* @param {T} new_value
	* @returns {void}
	*/
	function set(new_value) {
		if (safe_not_equal(value, new_value)) {
			value = new_value;
			if (stop) {
				const run_queue = !subscriber_queue.length;
				for (const subscriber of subscribers) {
					subscriber[1]();
					subscriber_queue.push(subscriber, value);
				}
				if (run_queue) {
					for (let i = 0; i < subscriber_queue.length; i += 2) subscriber_queue[i][0](subscriber_queue[i + 1]);
					subscriber_queue.length = 0;
				}
			}
		}
	}
	/**
	* @param {Updater<T>} fn
	* @returns {void}
	*/
	function update(fn) {
		set(fn(value));
	}
	/**
	* @param {Subscriber<T>} run
	* @param {() => void} [invalidate]
	* @returns {Unsubscriber}
	*/
	function subscribe(run, invalidate = noop) {
		/** @type {SubscribeInvalidateTuple<T>} */
		const subscriber = [run, invalidate];
		subscribers.add(subscriber);
		if (subscribers.size === 1) stop = start(set, update) || noop;
		run(value);
		return () => {
			subscribers.delete(subscriber);
			if (subscribers.size === 0 && stop) {
				const cleanup = stop;
				stop = null;
				cleanup();
			}
		};
	}
	return {
		set,
		update,
		subscribe
	};
}
/**
* Get the current value from a store by subscribing and immediately unsubscribing.
*
* @template T
* @param {Readable<T>} store
* @returns {T}
*/
function get(store) {
	let value;
	subscribe_to_store(store, (_) => value = _)();
	return value;
}
var waiting = [];
/** Run `fn` once the saved data is in the stores (browser only). */
function onSavedLoaded(fn) {}
/** Load the saved data. Every page calls this first in `onMount`; later calls do nothing. */
function loadSaved() {
	for (const fn of waiting.splice(0)) fn();
}
/**
* A writable store that persists to localStorage with debounced writes and
* guarded hydration. Malformed or out-of-date stored data falls back to
* `initial` rather than throwing. SSR-safe: until `loadSaved()` runs it
* behaves as a plain writable seeded with `initial`.
*
* @template T
* @param {string} key localStorage key
* @param {T} initial default value
* @param {(value: unknown) => boolean} [validate] optional shape guard; if it
*   returns false for stored data, the data is discarded
* @param {(value: T) => T} [migrate] brings valid stored data up to the current shape
* @param {number} [debounceMs] write debounce in milliseconds
*/
function persisted(key, initial, validate, migrate = (v) => v, debounceMs = 300) {
	return writable(structuredClone(initial));
}
// src/lib/stores/history.js
/**
* Undo/redo for a store, by snapshot. Changes are grouped: a snapshot is
* recorded once the store has been quiet for `settleMs`, so typing a word is
* one step, not one per keystroke.
*/
function withHistory(store, { limit = 100, settleMs = 600 } = {}) {
	const past = [];
	const future = [];
	let current = JSON.stringify(get(store));
	let timer;
	const state = writable({
		canUndo: false,
		canRedo: false
	});
	const sync = () => state.set({
		canUndo: past.length > 0,
		canRedo: future.length > 0
	});
	function apply(snapshot) {
		current = snapshot;
		store.set(JSON.parse(snapshot));
		sync();
	}
	return {
		subscribe: state.subscribe,
		undo() {
			clearTimeout(timer);
			const live = JSON.stringify(get(store));
			if (live !== current) {
				past.push(current);
				current = live;
			}
			if (!past.length) return;
			future.push(current);
			apply(past.pop());
		},
		redo() {
			clearTimeout(timer);
			if (!future.length) return;
			past.push(current);
			apply(future.pop());
		}
	};
}
// src/lib/stores/cvStore.js
var STORAGE_KEY = "cv-generator:data";
var base = Date.now();
var bullets = (...lines) => lines.map((l) => "• " + l).join("<br>");
var colours = {
	bgColor: "#ffffff",
	textColor: "#23262b",
	headerColor: "#0b6b48",
	accentColor: "#e9f2ee",
	gradientFrom: "#2563eb",
	gradientTo: "#06b6d4"
};
var sectionOrder = [
	"summary",
	"experience",
	"projects",
	"education",
	"certifications",
	"skills",
	"languages"
];
/**
* The example CV new visitors see: a realistic, fictional person, so the
* templates and options show what a finished CV looks like. All names,
* companies and contact details are made up.
*/
var defaultCv = {
	name: "Alex Morgan",
	title: "Senior Software Engineer",
	email: "alex.morgan@example.com",
	phone: "+1 (555) 014-2286",
	location: "Austin, TX",
	profileImage: "",
	...colours,
	summary: "Full-stack engineer with 8 years of experience building fast, accessible web products used by millions. I lead small teams and turn messy problems into simple, well-tested systems.",
	education: [{
		id: base + 100,
		degree: "B.Sc. Computer Science",
		field: "Minor in Human-Computer Interaction",
		institution: "University of Texas at Austin",
		location: "Austin, TX",
		from: "2012",
		to: "2016"
	}],
	languages: [{
		id: base + 200,
		name: "English",
		proficiency: "Native"
	}, {
		id: base + 201,
		name: "Spanish",
		proficiency: "Professional"
	}],
	tools: [
		{
			name: "TypeScript",
			level: 5
		},
		{
			name: "React",
			level: 5
		},
		{
			name: "Node.js",
			level: 4
		},
		{
			name: "PostgreSQL",
			level: 4
		},
		{
			name: "AWS",
			level: 4
		},
		{
			name: "GraphQL",
			level: 4
		}
	],
	customSections: [],
	sectionOrder: [...sectionOrder],
	hiddenSections: [],
	projects: [{
		id: base + 300,
		name: "Trailmap",
		link: "github.com/alexmorgan/trailmap",
		date: "2023",
		description: "Open-source offline maps app for hikers (React Native, SQLite) with 15k monthly users."
	}],
	certifications: [{
		id: base + 400,
		name: "AWS Certified Solutions Architect – Associate",
		issuer: "Amazon Web Services",
		date: "2023"
	}],
	workEntries: [{
		id: base,
		title: "Senior Software Engineer - Brightpath Labs",
		date: "Mar 2021 - Present",
		description: bullets("Lead a team of 5 engineers building the customer dashboard used by 1.2M monthly users.", "Rebuilt checkout in React and TypeScript: conversion up 18%, page load 40% faster.")
	}, {
		id: base + 1,
		title: "Software Engineer - Northwind Analytics",
		date: "Jun 2018 - Feb 2021",
		description: bullets("Designed REST and GraphQL APIs in Node.js serving 30M requests a day.", "Moved services from VMs to Docker on AWS ECS, lowering hosting costs by 25%.")
	}]
};
/** A fill-in-the-blanks CV for people who want to start from scratch. */
var blankCv = {
	name: "Your Name",
	title: "Professional Title",
	email: "your.email@example.com",
	phone: "+1 (123) 456-7890",
	location: "City, Country",
	profileImage: "",
	...colours,
	summary: "Click here to add your professional summary. Describe your skills, experience, and career goals in a few sentences.",
	education: [{
		id: base + 100,
		degree: "Degree",
		field: "Field of Study",
		institution: "University Name",
		location: "City, Country",
		from: "Year",
		to: "Year"
	}],
	languages: [{
		id: base + 200,
		name: "Language",
		proficiency: "Level"
	}],
	tools: [{
		name: "Skill",
		level: 4
	}],
	customSections: [],
	sectionOrder: [...sectionOrder],
	hiddenSections: [],
	projects: [],
	certifications: [],
	workEntries: [{
		id: base,
		title: "Job Title - Company Name",
		date: "Start - End",
		description: "Click here to describe your responsibilities and achievements in this role."
	}]
};
function isValidCv(value) {
	return value && typeof value === "object" && !Array.isArray(value) && typeof value.name === "string" && Array.isArray(value.workEntries) && Array.isArray(value.education);
}
var BUILTIN_SECTIONS = {
	summary: "Summary",
	experience: "Experience",
	projects: "Projects",
	education: "Education",
	certifications: "Certifications",
	skills: "Skills",
	languages: "Languages"
};
/**
* Give entries with a missing or repeated `id` a new one. Lists on the page are
* keyed by id, and Svelte stops rendering when two entries share a key.
*/
function withUniqueIds(entries) {
	const taken = new Set(entries.map((e) => String(e.id)));
	const seen = /* @__PURE__ */ new Set();
	let next = Date.now();
	return entries.map((entry) => {
		const { id } = entry;
		if (id != null && id !== "" && !seen.has(String(id))) {
			seen.add(String(id));
			return entry;
		}
		while (taken.has(String(next))) next++;
		taken.add(String(next));
		return {
			...entry,
			id: next
		};
	});
}
/**
* Bring data saved by older versions up to the current shape: tools were
* plain strings, and section order/visibility/custom sections didn't exist.
*/
function normalizeCv(cv) {
	const tools = (Array.isArray(cv.tools) ? cv.tools : []).map((t) => typeof t === "string" ? {
		name: t,
		level: 4
	} : t && typeof t === "object" ? {
		name: String(t.name ?? ""),
		level: Math.min(5, Math.max(1, Number(t.level) || 4))
	} : null).filter(Boolean);
	const customSections = withUniqueIds((Array.isArray(cv.customSections) ? cv.customSections : []).filter((c) => c && typeof c === "object" && c.id != null));
	const entries = {};
	for (const key of [
		"workEntries",
		"education",
		"projects",
		"certifications",
		"languages"
	]) if (Array.isArray(cv[key])) entries[key] = withUniqueIds(cv[key].filter((e) => e && typeof e === "object"));
	const known = [...Object.keys(BUILTIN_SECTIONS), ...customSections.map((c) => `custom-${c.id}`)];
	const saved = Array.isArray(cv.sectionOrder) ? cv.sectionOrder : [];
	const order = saved.filter((id, i) => known.includes(id) && saved.indexOf(id) === i);
	for (const id of known) if (!order.includes(id)) order.push(id);
	const hidden = (Array.isArray(cv.hiddenSections) ? cv.hiddenSections : []).filter((id) => known.includes(id));
	return {
		...cv,
		...entries,
		tools,
		customSections,
		sectionOrder: order,
		hiddenSections: hidden
	};
}
var cvStore = persisted(STORAGE_KEY, defaultCv, isValidCv, normalizeCv);
/** Undo/redo for CV content. */
var cvHistory = withHistory(cvStore);
// src/lib/stores/styleStore.js
/**
* Page and typography options for the CV (not CV content). Every option is
* applied through CSS variables / props, so templates stay pure consumers and
* print export stays template-agnostic.
*/
var STYLE_OPTIONS = {
	margin: [
		"narrow",
		"normal",
		"wide"
	],
	spacing: [
		"compact",
		"normal",
		"airy"
	],
	paper: ["a4", "letter"],
	headingStyle: [
		"rule",
		"caps",
		"band",
		"plain"
	],
	photo: [
		"circle",
		"rounded",
		"square",
		"none"
	],
	skillStyle: [
		"tags",
		"bars",
		"dots",
		"list"
	],
	size: [
		"s",
		"m",
		"l",
		"xl"
	],
	leading: [
		"tight",
		"normal",
		"relaxed"
	],
	gradient: [
		"none",
		"vertical",
		"diagonal",
		"horizontal",
		"radial"
	],
	gradientArea: [
		"page",
		"accent",
		"both"
	],
	gradientStrength: [
		"subtle",
		"medium",
		"bold"
	]
};
var defaultStyle = {
	margin: "normal",
	spacing: "normal",
	paper: "a4",
	headingStyle: "rule",
	photo: "circle",
	skillStyle: "tags",
	size: "m",
	leading: "normal",
	gradient: "none",
	gradientArea: "both",
	gradientStrength: "medium"
};
function isValidStyle(v) {
	return v && typeof v === "object" && !Array.isArray(v);
}
function cleanStyle(s) {
	const clean = { ...defaultStyle };
	for (const [key, allowed] of Object.entries(STYLE_OPTIONS)) if (allowed.includes(s[key])) clean[key] = s[key];
	return clean;
}
var cvStyle = persisted("cv-generator:style", defaultStyle, isValidStyle, cleanStyle);
/** CSS custom properties for #cv derived from the style options. */
function styleVars(s) {
	const pad = {
		narrow: ["28px", "28px"],
		normal: ["40px", "40px"],
		wide: ["52px", "56px"]
	}[s.margin];
	const gap = {
		compact: ["14px", "10px"],
		normal: ["22px", "16px"],
		airy: ["32px", "22px"]
	}[s.spacing];
	const fs = {
		s: "15px",
		m: "16px",
		l: "17px",
		xl: "18px"
	}[s.size];
	const lh = {
		tight: "1.35",
		normal: "1.5",
		relaxed: "1.7"
	}[s.leading];
	const paper = s.paper === "letter" ? ["8.5in", "11in"] : ["210mm", "297mm"];
	return [
		`--cv-pad-y: ${pad[0]}`,
		`--cv-pad-x: ${pad[1]}`,
		`--cv-gap: ${gap[0]}`,
		`--cv-entry-gap: ${gap[1]}`,
		`--cv-fs: ${fs}`,
		`--cv-lh: ${lh}`,
		`--cv-w: ${paper[0]}`,
		`--cv-h: ${paper[1]}`
	].join("; ");
}
// src/lib/stores/templateStore.js
var TEMPLATES = [
	{
		id: "clean",
		label: "Clean"
	},
	{
		id: "header",
		label: "Band"
	},
	{
		id: "minimal",
		label: "Centred"
	},
	{
		id: "classicSerif",
		label: "Classic Serif"
	},
	{
		id: "classic",
		label: "Sidebar"
	},
	{
		id: "classicRight",
		label: "Sidebar right"
	}
];
var ids = TEMPLATES.map((t) => t.id);
var selectedTemplate = persisted("cv-generator:template", "clean", (v) => typeof v === "string" && ids.includes(v));
/**
* Starting points on the start screen: a template plus an accent colour and
* a few style options (and optionally fonts). Picking one never touches the
* CV's content.
*/
var PRESETS = [
	{
		id: "clean",
		name: "Clean",
		note: "One column, quiet rules. Works for any role.",
		template: "clean",
		accent: "#0b6b48",
		style: {}
	},
	{
		id: "band",
		name: "Band",
		note: "A colour header that carries your name.",
		template: "header",
		accent: "#2447c9",
		style: {}
	},
	{
		id: "centred",
		name: "Centred",
		note: "Formal and balanced. Good for law and finance.",
		template: "minimal",
		accent: "#1f2328",
		style: { headingStyle: "caps" }
	},
	{
		id: "classicSerif",
		name: "Classic Serif",
		note: "Classic serif, no icons or photo. An ATS-friendly single-column format.",
		template: "classicSerif",
		accent: "#111111",
		fonts: {
			heading: "garamond",
			body: "garamond"
		},
		style: {
			headingStyle: "rule",
			skillStyle: "list",
			photo: "none",
			size: "l",
			spacing: "compact"
		}
	},
	{
		id: "sidebar",
		name: "Sidebar",
		note: "Photo, contact and skills in a side column.",
		template: "classic",
		accent: "#0f6e7a",
		style: {}
	},
	{
		id: "sidebarRight",
		name: "Sidebar right",
		note: "The side column on the right, content first.",
		template: "classicRight",
		accent: "#7a2e8e",
		style: { skillStyle: "bars" }
	},
	{
		id: "compact",
		name: "Compact",
		note: "Fits a long career onto a single page.",
		template: "clean",
		accent: "#b5431a",
		style: {
			spacing: "compact",
			size: "s",
			margin: "narrow",
			leading: "tight",
			headingStyle: "caps",
			photo: "none"
		}
	}
];
// src/lib/config/fonts.js
var gf = (q) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
var FONTS = [
	{
		id: "inter",
		label: "Inter",
		family: "\"Inter\", sans-serif",
		url: gf("Inter:wght@300;400;500;600;700")
	},
	{
		id: "roboto",
		label: "Roboto",
		family: "\"Roboto\", sans-serif",
		url: gf("Roboto:wght@300;400;500;700")
	},
	{
		id: "lato",
		label: "Lato",
		family: "\"Lato\", sans-serif",
		url: gf("Lato:wght@300;400;700")
	},
	{
		id: "poppins",
		label: "Poppins",
		family: "\"Poppins\", sans-serif",
		url: gf("Poppins:wght@300;400;500;600;700")
	},
	{
		id: "opensans",
		label: "Open Sans",
		family: "\"Open Sans\", sans-serif",
		url: gf("Open+Sans:wght@300;400;600;700")
	},
	{
		id: "montserrat",
		label: "Montserrat",
		family: "\"Montserrat\", sans-serif",
		url: gf("Montserrat:wght@300;400;500;600;700")
	},
	{
		id: "plex",
		label: "IBM Plex Sans",
		family: "\"IBM Plex Sans\", sans-serif",
		url: gf("IBM+Plex+Sans:wght@300;400;500;600;700")
	},
	{
		id: "spacegrotesk",
		label: "Space Grotesk",
		family: "\"Space Grotesk\", sans-serif",
		url: gf("Space+Grotesk:wght@300;400;500;600;700")
	},
	{
		id: "merriweather",
		label: "Merriweather",
		family: "\"Merriweather\", serif",
		url: gf("Merriweather:wght@300;400;700")
	},
	{
		id: "playfair",
		label: "Playfair Display",
		family: "\"Playfair Display\", serif",
		url: gf("Playfair+Display:wght@400;500;600;700")
	},
	{
		id: "garamond",
		label: "EB Garamond",
		family: "\"EB Garamond\", Garamond, serif",
		url: gf("EB+Garamond:wght@400;500;600;700")
	},
	{
		id: "sourceserif",
		label: "Source Serif",
		family: "\"Source Serif 4\", serif",
		url: gf("Source+Serif+4:wght@300;400;600;700")
	}
];
var FONT_IDS = FONTS.map((f) => f.id);
function fontFamily(id) {
	return (FONTS.find((f) => f.id === id) || FONTS[0]).family;
}
var FONT_PAIRINGS = [
	{
		label: "Modern",
		heading: "spacegrotesk",
		body: "inter"
	},
	{
		label: "Classic",
		heading: "playfair",
		body: "sourceserif"
	},
	{
		label: "Friendly",
		heading: "poppins",
		body: "opensans"
	},
	{
		label: "Corporate",
		heading: "montserrat",
		body: "roboto"
	},
	{
		label: "Editorial",
		heading: "merriweather",
		body: "lato"
	}
];
var SITE = "https://turtlelime.github.io/ats-resume-builder";
var TEMPLATE_IDS = TEMPLATES.map((t) => t.id);
var SECTION_IDS = Object.keys(BUILTIN_SECTIONS);
var HEX = /^#[0-9a-f]{6}$/i;
var PHOTO = /^(https:\/\/[^\s"'<>]+|data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+)$/i;
/** Plain text (newlines allowed) to the escaped HTML the editor stores. */
function textToHtml(value) {
	return String(value ?? "").replace(/\r\n?/g, "\n").trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/\n/g, "<br>");
}
/** Stored editor HTML back to plain text. */
function htmlToText(value) {
	return String(value ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(div|p|li)>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
}
/** A string, or an array of lines/bullets, as one plain-text block. */
function block(value) {
	if (Array.isArray(value)) return value.map((line) => String(line ?? "").trim()).filter(Boolean).map((line) => /^[•\-*–]\s/.test(line) ? "• " + line.replace(/^[•\-*–]\s+/, "") : "• " + line).join("\n");
	return value == null ? "" : String(value);
}
var html = (v) => textToHtml(block(v));
var join = (a, b, sep) => [a, b].map((s) => s == null ? "" : String(s).trim()).filter(Boolean).join(sep);
var list = (v) => Array.isArray(v) ? v.filter((x) => x != null) : [];
/**
* Turn incoming data into store values.
*
* Accepts `{ cv, design }`, or a bare CV object. Returns
* `{ cv, design, warnings }` where `cv` is a complete cvStore value (every
* text field escaped) and `design` holds only the design keys that were given
* and valid. Throws an Error with a readable message if the data is unusable.
*/
function parseCvData(input) {
	let data = input;
	if (typeof data === "string") try {
		data = JSON.parse(data);
	} catch (e) {
		throw new Error(`That isn't valid JSON (${e.message}).`);
	}
	if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Expected a JSON object like { \"cv\": { ... }, \"design\": { ... } }.");
	const warnings = [];
	const src = data.cv && typeof data.cv === "object" ? data.cv : data;
	if (!src.name && !src.title && !list(src.workEntries ?? src.experience).length) throw new Error("No resume content found. Put at least a \"name\" inside \"cv\".");
	const work = list(src.workEntries ?? src.experience).map((w) => ({
		id: w.id,
		title: html(w.title ?? join(w.role ?? w.position, w.company, " - ")),
		date: html(w.date ?? join(w.start, w.end, " - ")),
		description: html(w.description ?? w.highlights ?? w.bullets)
	}));
	const education = list(src.education).map((e) => ({
		id: e.id,
		degree: html(e.degree),
		field: html(e.field),
		institution: html(e.institution ?? e.school),
		location: html(e.location),
		from: html(e.from ?? e.start),
		to: html(e.to ?? e.end)
	}));
	const languages = list(src.languages).map((l) => typeof l === "string" ? {
		id: null,
		name: html(l),
		proficiency: ""
	} : {
		id: l.id,
		name: html(l.name ?? l.language),
		proficiency: html(l.proficiency ?? l.level)
	});
	const tools = list(src.tools ?? src.skills).map((t) => {
		const name = typeof t === "string" ? t : t.name;
		const level = typeof t === "object" ? Number(t.level) : NaN;
		return {
			name: html(name),
			level: level >= 1 && level <= 5 ? Math.round(level) : 4
		};
	});
	const projects = list(src.projects).map((p) => ({
		id: p.id,
		name: html(p.name),
		link: html(p.link ?? p.url),
		date: html(p.date),
		description: html(p.description ?? p.highlights)
	}));
	const certifications = list(src.certifications).map((c) => ({
		id: c.id,
		name: html(c.name),
		issuer: html(c.issuer),
		date: html(c.date)
	}));
	const customSections = withUniqueIds(list(src.customSections).map((c) => ({
		id: c.id,
		title: html(c.title),
		body: html(c.body ?? c.content)
	})));
	const photo = String(src.profileImage ?? src.photo ?? "").trim();
	if (photo && !PHOTO.test(photo)) warnings.push("photo ignored: use an https:// image URL or a data:image/... URL.");
	const cv = {
		name: html(src.name),
		title: html(src.title ?? src.headline),
		email: html(src.email),
		phone: html(src.phone),
		location: html(src.location),
		profileImage: PHOTO.test(photo) ? photo : "",
		summary: html(src.summary),
		workEntries: withUniqueIds(work),
		education: withUniqueIds(education),
		languages: withUniqueIds(languages),
		tools,
		projects: withUniqueIds(projects),
		certifications: withUniqueIds(certifications),
		customSections
	};
	const known = [...SECTION_IDS, ...customSections.map((c) => `custom-${c.id}`)];
	const wanted = list(src.sectionOrder).map(String);
	for (const s of wanted) if (!known.includes(s)) warnings.push(`sectionOrder: unknown section "${s}" ignored.`);
	const order = wanted.filter((s, i) => known.includes(s) && wanted.indexOf(s) === i);
	for (const s of known) if (!order.includes(s)) order.push(s);
	cv.sectionOrder = order;
	if (Array.isArray(src.hiddenSections)) cv.hiddenSections = src.hiddenSections.map(String).filter((s) => known.includes(s));
	else {
		const empty = {
			summary: !cv.summary,
			experience: !work.length,
			projects: !projects.length,
			education: !education.length,
			certifications: !certifications.length,
			skills: !tools.length,
			languages: !languages.length
		};
		cv.hiddenSections = SECTION_IDS.filter((s) => empty[s]);
	}
	const d = data.design && typeof data.design === "object" ? data.design : {};
	const colours = {
		headerColor: d.accentColor ?? d.headerColor,
		bgColor: d.bgColor,
		textColor: d.textColor,
		accentColor: d.sidebarColor,
		gradientFrom: d.gradientFrom,
		gradientTo: d.gradientTo
	};
	for (const [key, value] of Object.entries(colours)) {
		if (value == null) continue;
		if (HEX.test(value)) cv[key] = value.toLowerCase();
		else warnings.push(`design: colour "${value}" ignored, use #rrggbb.`);
	}
	if (cv.headerColor && !cv.accentColor) cv.accentColor = tint(cv.headerColor);
	const design = {};
	if (d.template != null) {
		if (TEMPLATE_IDS.includes(d.template)) design.template = d.template;
		else warnings.push(`design.template "${d.template}" ignored. Use one of: ${TEMPLATE_IDS.join(", ")}.`);
	}
	for (const key of ["headingFont", "bodyFont"]) {
		if (d[key] == null) continue;
		if (FONT_IDS.includes(d[key])) design[key] = d[key];
		else warnings.push(`design.${key} "${d[key]}" ignored. Use one of: ${FONT_IDS.join(", ")}.`);
	}
	const style = {};
	for (const [key, allowed] of Object.entries(STYLE_OPTIONS)) {
		if (d[key] == null) continue;
		if (allowed.includes(d[key])) style[key] = d[key];
		else warnings.push(`design.${key} "${d[key]}" ignored. Use one of: ${allowed.join(", ")}.`);
	}
	if (Object.keys(style).length) design.style = style;
	return {
		cv,
		design,
		warnings
	};
}
/** Light tint of a colour (mix with white), for the sidebar background. */
function tint(hex, amount = .09) {
	const v = parseInt(hex.slice(1), 16);
	const mix = (c) => Math.round(255 - (255 - c) * amount);
	return "#" + [
		v >> 16 & 255,
		v >> 8 & 255,
		v & 255
	].map(mix).map((c) => c.toString(16).padStart(2, "0")).join("");
}
/** Current store values to the public format (plain text, no ids needed). */
function serializeCv(cv, { template, headingFont, bodyFont, style } = {}) {
	const t = htmlToText;
	return {
		version: 1,
		cv: {
			name: t(cv.name),
			title: t(cv.title),
			email: t(cv.email),
			phone: t(cv.phone),
			location: t(cv.location),
			...cv.profileImage ? { photo: cv.profileImage } : {},
			summary: t(cv.summary),
			workEntries: list(cv.workEntries).map((w) => ({
				title: t(w.title),
				date: t(w.date),
				description: t(w.description)
			})),
			education: list(cv.education).map((e) => ({
				degree: t(e.degree),
				field: t(e.field),
				institution: t(e.institution),
				location: t(e.location),
				from: t(e.from),
				to: t(e.to)
			})),
			languages: list(cv.languages).map((l) => ({
				name: t(l.name),
				proficiency: t(l.proficiency)
			})),
			tools: list(cv.tools).map((s) => ({
				name: t(s.name),
				level: s.level
			})),
			projects: list(cv.projects).map((p) => ({
				name: t(p.name),
				link: t(p.link),
				date: t(p.date),
				description: t(p.description)
			})),
			certifications: list(cv.certifications).map((c) => ({
				name: t(c.name),
				issuer: t(c.issuer),
				date: t(c.date)
			})),
			customSections: list(cv.customSections).map((c) => ({
				id: c.id,
				title: t(c.title),
				body: t(c.body)
			})),
			sectionOrder: cv.sectionOrder,
			hiddenSections: cv.hiddenSections
		},
		design: {
			template,
			accentColor: cv.headerColor,
			sidebarColor: cv.accentColor,
			bgColor: cv.bgColor,
			textColor: cv.textColor,
			gradientFrom: cv.gradientFrom,
			gradientTo: cv.gradientTo,
			headingFont,
			bodyFont,
			...style
		}
	};
}
/** UTF-8 safe base64url, in the browser and in Node. */
function toBase64Url(text) {
	const bytes = new TextEncoder().encode(text);
	let bin = "";
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(value) {
	const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
	const bin = atob(b64 + "=".repeat((4 - b64.length % 4) % 4));
	return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
/** A link that opens the editor with this data loaded. */
function shareLink(data, origin = SITE) {
	return `${origin}/#cv=${toBase64Url(JSON.stringify(data))}`;
}
/**
* Read the import instruction from a location hash, if any:
* `#cv=<base64url JSON>`, `#cv=<URI-encoded JSON>` or `#cv-url=<https URL>`.
*/
function readHash(hash) {
	const h = String(hash || "").replace(/^#/, "");
	if (h.startsWith("cv-url=")) return { url: decodeURIComponent(h.slice(7)) };
	if (!h.startsWith("cv=")) return null;
	const raw = h.slice(3);
	return { json: /^(%7B|\{)/i.test(raw) ? decodeURIComponent(raw) : fromBase64Url(raw) };
}
// src/lib/agent/docs.js
var exampleCv = {
	version: 1,
	cv: {
		name: "Amira Haddad",
		title: "Senior Product Designer",
		email: "amira.haddad@example.com",
		phone: "+44 20 7946 0958",
		location: "London, UK",
		summary: "Product designer with 8 years of experience shipping consumer and B2B products. I turn research into simple interfaces and work closely with engineering to get them built.",
		workEntries: [{
			role: "Senior Product Designer",
			company: "Northwind Health",
			start: "Mar 2021",
			end: "Present",
			description: ["Led the redesign of the patient booking flow, raising completed bookings by 23%.", "Built and maintain the design system used by 6 product teams."]
		}, {
			title: "Product Designer - Fabrikam",
			date: "Jun 2017 - Feb 2021",
			description: "Designed onboarding and billing for a 40k-customer SaaS product."
		}],
		education: [{
			degree: "BA (Hons)",
			field: "Interaction Design",
			institution: "University of the Arts London",
			location: "London, UK",
			from: "2013",
			to: "2016"
		}],
		tools: [
			{
				name: "Figma",
				level: 5
			},
			{
				name: "User research",
				level: 4
			},
			"Prototyping",
			"HTML/CSS"
		],
		languages: [{
			name: "English",
			proficiency: "Native"
		}, {
			name: "Arabic",
			proficiency: "Fluent"
		}],
		projects: [{
			name: "Open Booking Kit",
			link: "github.com/amira/booking-kit",
			date: "2023",
			description: "Open-source accessible booking components, 1.2k GitHub stars."
		}],
		certifications: [{
			name: "Certified Usability Analyst",
			issuer: "HFI",
			date: "2019"
		}],
		customSections: [{
			id: "awards",
			title: "Awards",
			body: "UX Design Awards, shortlist (2022)"
		}],
		sectionOrder: [
			"summary",
			"experience",
			"projects",
			"education",
			"certifications",
			"custom-awards",
			"skills",
			"languages"
		]
	},
	design: {
		template: "classic",
		accentColor: "#0f766e",
		headingFont: "spacegrotesk",
		bodyFont: "inter",
		headingStyle: "rule",
		skillStyle: "tags",
		photo: "none"
	}
};
var text = { type: "string" };
var textBlock = {
	oneOf: [{ type: "string" }, {
		type: "array",
		items: { type: "string" }
	}],
	description: "Plain text. Use \\n for line breaks, or an array of strings to get one bullet per item."
};
var hex = {
	type: "string",
	pattern: "^#[0-9a-fA-F]{6}$"
};
var id = {
	type: ["string", "number"],
	description: "Optional. Only needed to refer to a custom section in sectionOrder."
};
/** JSON Schema (draft 2020-12) for the import format. */
var cvSchema = {
	$schema: "https://json-schema.org/draft/2020-12/schema",
	$id: `${SITE}/cv-schema.json`,
	title: "ATS Resume Builder resume data",
	description: `Resume data for ${SITE}. Every text value is plain text (HTML is shown literally). All fields are optional except cv.name.`,
	type: "object",
	required: ["cv"],
	properties: {
		version: { const: 1 },
		cv: {
			type: "object",
			required: ["name"],
			properties: {
				name: text,
				title: {
					...text,
					description: "Headline under the name, e.g. the target job title."
				},
				email: text,
				phone: text,
				location: text,
				photo: {
					...text,
					description: "Optional https:// image URL or data:image/(png|jpeg|webp|gif);base64,... URL."
				},
				summary: textBlock,
				workEntries: {
					type: "array",
					description: "Work experience, most recent first. Give title, or role + company. Give date, or start + end.",
					items: {
						type: "object",
						properties: {
							title: text,
							role: text,
							company: text,
							date: text,
							start: text,
							end: text,
							description: textBlock
						}
					}
				},
				education: {
					type: "array",
					items: {
						type: "object",
						properties: {
							degree: text,
							field: text,
							institution: text,
							location: text,
							from: text,
							to: text
						}
					}
				},
				tools: {
					type: "array",
					description: "Skills. A string, or { name, level } where level 1-5 drives the bars/dots skill styles.",
					items: { oneOf: [text, {
						type: "object",
						required: ["name"],
						properties: {
							name: text,
							level: {
								type: "integer",
								minimum: 1,
								maximum: 5
							}
						}
					}] }
				},
				languages: {
					type: "array",
					items: { oneOf: [text, {
						type: "object",
						required: ["name"],
						properties: {
							name: text,
							proficiency: text
						}
					}] }
				},
				projects: {
					type: "array",
					items: {
						type: "object",
						properties: {
							name: text,
							link: text,
							date: text,
							description: textBlock
						}
					}
				},
				certifications: {
					type: "array",
					items: {
						type: "object",
						properties: {
							name: text,
							issuer: text,
							date: text
						}
					}
				},
				customSections: {
					type: "array",
					description: "Free-text sections such as Awards, Publications, Volunteering, Interests.",
					items: {
						type: "object",
						properties: {
							id,
							title: text,
							body: textBlock
						}
					}
				},
				sectionOrder: {
					type: "array",
					description: `Order of sections. Built-in ids: ${Object.keys(BUILTIN_SECTIONS).join(", ")}; custom sections are "custom-<id>". Missing ones are appended.`,
					items: text
				},
				hiddenSections: {
					type: "array",
					description: "Section ids to hide. If omitted, every empty section is hidden automatically.",
					items: text
				}
			}
		},
		design: {
			type: "object",
			description: "Optional look and layout. Anything omitted keeps its current value.",
			properties: {
				template: { enum: TEMPLATES.map((t) => t.id) },
				accentColor: {
					...hex,
					description: "Headings, name, links."
				},
				sidebarColor: {
					...hex,
					description: "Sidebar background. Defaults to a light tint of accentColor."
				},
				bgColor: {
					...hex,
					description: "Page colour."
				},
				textColor: hex,
				gradientFrom: {
					...hex,
					description: "First gradient colour. Only used when gradient is not \"none\"."
				},
				gradientTo: {
					...hex,
					description: "Second gradient colour."
				},
				headingFont: { enum: FONTS.map((f) => f.id) },
				bodyFont: { enum: FONTS.map((f) => f.id) },
				...Object.fromEntries(Object.entries(STYLE_OPTIONS).map(([k, v]) => [k, { enum: v }]))
			}
		}
	}
};
var enumList = (values) => values.map((v) => `\`${v}\``).join(", ");
/** The prompt people paste into ChatGPT/Claude/Gemini along with their details. */
var aiPrompt = `You are helping me build my resume on ${SITE}, a free resume builder.

Using the details I give you (and my old resume, if I paste one), write a strong, concise resume and return it as ONE JSON code block in this exact format. Use plain text only (no Markdown or HTML). Put work experience most recent first, start bullet points with action verbs, and quantify results where the facts support it. Never invent jobs, degrees, dates or numbers: ask me if something is missing.

Format (all fields optional except cv.name; leave out sections I don't have):
\`\`\`json
${JSON.stringify(exampleCv, null, 2)}
\`\`\`

Allowed design values: template ${enumList(TEMPLATES.map((t) => t.id))}; fonts ${enumList(FONTS.map((f) => f.id))}; skillStyle ${enumList(STYLE_OPTIONS.skillStyle)}; headingStyle ${enumList(STYLE_OPTIONS.headingStyle)}; paper ${enumList(STYLE_OPTIONS.paper)}; gradient ${enumList(STYLE_OPTIONS.gradient)} (with gradientFrom, gradientTo, gradientArea ${enumList(STYLE_OPTIONS.gradientArea)}, gradientStrength ${enumList(STYLE_OPTIONS.gradientStrength)}). Colours are #rrggbb.

After the JSON, tell me: "Open ${SITE}, click Import, paste this JSON and click Load resume."

My details:
`;
/** /llms.txt: the full guide for AI agents, in Markdown. */
function llmsTxt() {
	const tpl = TEMPLATES.map((t) => `\`${t.id}\` (${t.label})`).join(", ");
	const minimal = { cv: {
		name: "Jane Doe",
		title: "Data Analyst",
		email: "jane@example.com",
		summary: "Analyst with 4 years of SQL and Python."
	} };
	return `# ATS Resume Builder

> Free online resume / CV builder at ${SITE}. No sign-up, no server: everything runs in the browser and is saved in the browser's localStorage. People edit a live A4 or US Letter preview and download it as a PDF.

This file tells AI agents (chat assistants, browser agents, coding agents) how to create a finished resume on this site for a person. Resume data is plain JSON in one documented format; there is no API key and no backend.

## Ways to create a resume

1. **Open a link (best for any agent that can produce a URL).** Build the JSON, then open or give the person:
   \`${SITE}/#cv=<data>\`
   where \`<data>\` is the JSON either base64url-encoded (UTF-8) or URI-encoded with \`encodeURIComponent\`. The editor opens with the resume filled in, and the person can edit it and click **Download PDF**. The data is in the URL fragment, so it is never sent to any server.
   - Very long resumes or ones with an inline photo can exceed URL limits. Then host the JSON at a public https URL that allows CORS (for example a GitHub Gist "raw" link) and use \`${SITE}/#cv-url=<URL-encoded https URL>\`.
2. **Paste JSON (best for chat assistants without links, and for browser agents).** Tell the person, or do it yourself in the browser: open ${SITE}, click **Import** in the top bar, paste the JSON into the text box (\`#cv-import-json\`) and click **Load resume** (\`#cv-import-load\`).
3. **JavaScript (for agents that control a browser with script access, e.g. Playwright or Puppeteer).** On ${SITE}, after the page has loaded:
   - \`window.cvGenerator.importCv(data)\` loads an object or JSON string and returns \`{ ok, warnings, error }\`.
   - \`window.cvGenerator.exportCv()\` returns the current resume in the same format.
   - \`window.cvGenerator.shareLink()\` returns a \`#cv=\` link for the current resume.
   - \`window.cvGenerator.schema\` is the JSON Schema.
   - To save a PDF headlessly, call \`page.pdf({ preferCSSPageSize: true, printBackground: true })\` (Playwright) after import. Print CSS already hides the editor and sizes the page. In a normal browser, \`window.cvGenerator.downloadPdf()\` opens the print dialog ("Save as PDF").
4. **Editing by hand in the UI.** Every text on the preview is directly editable: click it, select all (Ctrl/Cmd+A selects only that field), and type. "+ Add" buttons under each section add entries; the left panel has the Layout, Style, Text and Sections tabs. Prefer methods 1 to 3: they are faster and exact.

Importing replaces the current resume content. The person can click **Undo** on the notice that appears.

## Recommended workflow

1. Collect the person's details: contact info, target role, work history with dates, education, skills, languages, and anything else they want (projects, certifications, awards). Ask for an existing resume or LinkedIn text if they have one.
2. Write the content: a 2 to 4 sentence summary aimed at the target role, 2 to 5 bullets per job starting with action verbs, quantified where the person's facts support it. Never invent employers, dates, degrees or numbers.
3. Build the JSON below. Omit sections the person doesn't have: empty sections are hidden automatically.
4. Give the person the link (method 1), or the JSON plus the paste instructions (method 2).
5. Tell them to review it, adjust the design in the left panel if they like, and click **Download PDF**.

## Data format

Top level: \`{ "version": 1, "cv": { ... }, "design": { ... } }\`. Only \`cv.name\` is required. All text is plain text: HTML is shown literally, \`\\n\` makes a line break, and an array of strings makes one "• " bullet line per item.

\`cv\` fields:
- \`name\`, \`title\` (headline under the name), \`email\`, \`phone\`, \`location\`, \`summary\`
- \`photo\`: optional https image URL or \`data:image/...;base64,\` URL
- \`workEntries\`: \`[{ title | role + company, date | start + end, description }]\`, most recent first
- \`education\`: \`[{ degree, field, institution, location, from, to }]\`
- \`tools\` (skills): \`["Skill", { "name": "Skill", "level": 1-5 }]\`
- \`languages\`: \`["English", { "name": "French", "proficiency": "Fluent" }]\`
- \`projects\`: \`[{ name, link, date, description }]\`
- \`certifications\`: \`[{ name, issuer, date }]\`
- \`customSections\`: \`[{ id, title, body }]\` for Awards, Publications, Volunteering, Interests, etc.
- \`sectionOrder\`: section ids in display order. Built-in: ${enumList(Object.keys(BUILTIN_SECTIONS))}. A custom section is \`custom-<id>\`. Sidebar templates always show skills and languages in the sidebar.
- \`hiddenSections\`: ids to hide. Omit it to hide empty sections automatically.

\`design\` fields (all optional):
- \`template\`: ${tpl}
- \`accentColor\` (headings and name), \`sidebarColor\`, \`bgColor\`, \`textColor\`, \`gradientFrom\`, \`gradientTo\` (the two gradient colours, used when \`gradient\` is not \`none\`): \`#rrggbb\`
- \`headingFont\`, \`bodyFont\`: ${enumList(FONTS.map((f) => f.id))}
${Object.entries(STYLE_OPTIONS).map(([k, v]) => `- \`${k}\`: ${enumList(v)}`).join("\n")}

Smallest valid input:

\`\`\`json
${JSON.stringify(minimal)}
\`\`\`

Its link: ${shareLink(minimal)}

Full example:

\`\`\`json
${JSON.stringify(exampleCv, null, 2)}
\`\`\`

## Making a link in code

\`\`\`js
const json = JSON.stringify(data);
const b64url = btoa(String.fromCharCode(...new TextEncoder().encode(json)))
  .replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
const link = "${SITE}/#cv=" + b64url;
// Or, without base64: "${SITE}/#cv=" + encodeURIComponent(json)
\`\`\`

\`\`\`python
import base64, json
link = "${SITE}/#cv=" + base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
\`\`\`

## Links

- [JSON Schema](${SITE}/cv-schema.json): machine-readable version of the format above
- [Example resume JSON](${SITE}/example-cv.json)
- [Guide for people using AI assistants](${SITE}/ai): includes a ready-to-copy prompt
- [Resume editor](${SITE}/)
`;
}
export { normalizeCv as C, get as D, persisted as E, writable as O, cvStore as S, onSavedLoaded as T, cvStyle as _, SITE as a, blankCv as b, serializeCv as c, FONT_IDS as d, FONT_PAIRINGS as f, selectedTemplate as g, TEMPLATES as h, llmsTxt as i, shareLink as l, PRESETS as m, cvSchema as n, parseCvData as o, fontFamily as p, exampleCv as r, readHash as s, aiPrompt as t, FONTS as u, styleVars as v, loadSaved as w, cvHistory as x, BUILTIN_SECTIONS as y };

//# sourceMappingURL=docs.js.map