import "./internal.js";
import { E as persisted, T as onSavedLoaded } from "./docs.js";
// src/lib/stores/themeStore.js
/** Editor chrome dark mode (does NOT affect the CV preview). */
var darkMode = persisted("cv-generator:dark", false, (v) => typeof v === "boolean");
onSavedLoaded(() => {
	darkMode.subscribe((on) => {
		document.documentElement.classList.toggle("dark", on);
	});
});
export { darkMode as t };

//# sourceMappingURL=themeStore.js.map