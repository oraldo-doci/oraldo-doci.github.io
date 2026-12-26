// WCAG 2.2 relative luminance for opaque sRGB colors.
function channels(hex) {
  return hex
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16));
}
function luminance(hex) {
  const [r, g, b] = channels(hex)
    .map((x) => x / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function adjust(a, b) {
  const rgb = channels(a);
  for (let step = 0; step <= 255; step++) {
    for (const target of [0, 255]) {
      const color =
        "#" +
        rgb
          .map((c) =>
            Math.round(c + ((target - c) * step) / 255)
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
      if (contrast(color, b) >= 4.5) return color;
    }
  }
}
function setupChecker() {
  const el = (id) => document.getElementById(id);
  const fields = ["fg", "bg"];
  function render() {
    const it = document.documentElement.lang === "it";
    const a = el("fg").value,
      b = el("bg").value;
    const invalid = fields.some(
      (id) => el(id + "Hex").getAttribute("aria-invalid") === "true",
    );
    el("error").hidden = !invalid;
    el("swap").disabled = invalid;
    el("sample").style.color = a;
    el("sample").style.backgroundColor = b;
    const value = contrast(a, b);
    el("fix").disabled = invalid || value >= 4.5;
    el("ratio").value = invalid
      ? "—"
      : (Math.floor(value * 100) / 100).toLocaleString(it ? "it" : "en", {
          minimumFractionDigits: 2,
        }) + ":1";
    for (const [id, limit] of [
      ["normal", 4.5],
      ["large", 3],
      ["aaa", 7],
    ]) {
      el(id).value = invalid
        ? "—"
        : value >= limit
          ? it
            ? "Conforme"
            : "Pass"
          : it
            ? "Non conforme"
            : "Fail";
    }
  }
  function set(id, hex) {
    el(id).value = hex;
    el(id + "Hex").value = hex.toUpperCase();
    el(id + "Hex").removeAttribute("aria-invalid");
  }
  for (const id of fields) {
    const hex = el(id + "Hex");
    el(id).oninput = () => {
      set(id, el(id).value);
      render();
    };
    hex.oninput = () => {
      let v = hex.value.trim().replace(/^#/, "");
      if (/^[a-f0-9]{3}$/i.test(v))
        v = v
          .split("")
          .map((c) => c + c)
          .join("");
      const valid = /^[a-f0-9]{6}$/i.test(v);
      hex.setAttribute("aria-invalid", String(!valid));
      if (valid) el(id).value = "#" + v;
      render();
    };
    hex.onchange = () => {
      if (hex.getAttribute("aria-invalid") !== "true") set(id, el(id).value);
    };
  }
  el("swap").onclick = () => {
    const old = el("fg").value;
    set("fg", el("bg").value);
    set("bg", old);
    render();
  };
  el("reset").onclick = () => {
    fields.forEach((id) => set(id, el(id).defaultValue));
    render();
  };
  el("fix").onclick = () => {
    set("fg", adjust(el("fg").value, el("bg").value));
    render();
  };
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  render();
}
if (typeof document !== "undefined") setupChecker();
if (typeof module !== "undefined") module.exports = { contrast, adjust };
