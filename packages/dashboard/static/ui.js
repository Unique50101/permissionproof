const table = document.querySelector("tbody");
const rows = Array.from(table.rows);
const search = document.querySelector("#search");
const statusFilter = document.querySelector("#status");
const layerFilter = document.querySelector("#layer");
function filter() {
	let count = 0;
	for (const row of rows) {
		row.hidden = !(
			row.textContent.toLowerCase().includes(search.value.toLowerCase()) &&
			(!statusFilter.value || statusFilter.value === row.dataset.status) &&
			(!layerFilter.value || layerFilter.value === row.dataset.layer)
		);
		if (!row.hidden) count++;
	}
	document.querySelector("#shown").textContent =
		count + " of " + rows.length + " checks";
}
for (const field of [search, statusFilter, layerFilter])
	field.addEventListener("input", filter);
for (const button of document.querySelectorAll("[data-pick]"))
	button.addEventListener("click", () => {
		statusFilter.value = button.dataset.pick;
		filter();
		document.querySelector("#matrix").scrollIntoView();
	});
let ascending = true;
document.querySelector("#sort").addEventListener("click", () => {
	rows.sort(
		(a, b) => a.dataset.id.localeCompare(b.dataset.id) * (ascending ? 1 : -1),
	);
	for (const r of rows) table.append(r);
	document
		.querySelector("#sort")
		.parentElement.setAttribute(
			"aria-sort",
			ascending ? "ascending" : "descending",
		);
	ascending = !ascending;
});
const toggle = document.querySelector("#theme");
function theme(dark) {
	document.body.classList.toggle("dark", dark);
	toggle.textContent = dark ? "Light mode" : "Dark mode";
}
theme(matchMedia("(prefers-color-scheme: dark)").matches);
toggle.addEventListener("click", () =>
	theme(!document.body.classList.contains("dark")),
);
document.querySelector("#export").addEventListener("click", () => {
	const text = document.querySelector("#payload").textContent;
	const url = URL.createObjectURL(
		new Blob([text], { type: "application/json" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = "permissionproof-report.json";
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
});
