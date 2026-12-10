import type { buildPackSpec } from "../applications/pdf-spec";
import type { ApplicationPackManifest } from "./manifest";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** A standalone, printable audit report. No active content or remote resources. */
export function renderPrintablePack(spec: ReturnType<typeof buildPackSpec>, manifest: ApplicationPackManifest): string {
  const sections = spec.sections.map((section) =>
    `<section><h2>${escapeHtml(section.title)}</h2><table><thead><tr><th scope="col">Item / source</th><th scope="col">Status</th></tr></thead><tbody>${section.items.map((item) =>
      `<tr><td>${escapeHtml(item.label)}${item.sourceUrl ? `<br><small>${escapeHtml(item.sourceUrl)}</small>` : ""}</td><td>${escapeHtml(item.status === "ready" ? "Recorded / reviewed" : item.status === "review" ? "Review required" : "Missing")}</td></tr>`
    ).join("")}</tbody></table></section>`
  ).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>DOMUREVA case audit — review required</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:14px/1.5 system-ui,sans-serif;color:#163644;max-width:920px;margin:28px auto;padding:0 16px}h1{font-size:26px;margin:0}h2{font-size:18px;margin:20px 0 8px}header{border-bottom:3px solid #13727b;padding-bottom:16px}p,td{overflow-wrap:anywhere}aside{border:1px solid #798a90;background:#f0f4f4;padding:12px;margin:18px 0}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #c7d1d3;padding:9px;vertical-align:top}th{background:#e8efef}td:last-child{width:26%}small{font-size:11px}tr{break-inside:avoid}h2{break-after:avoid}footer{border-top:1px solid #c7d1d3;margin-top:24px;padding-top:12px;font-size:12px}@media print{body{margin:0;padding:0}aside{background:white}thead{display:table-header-group}}</style></head><body><header><p>DOMUREVA · PRIVATE WORKING CASE REPORT</p><h1>Property regeneration audit</h1><p>${escapeHtml(spec.propertyAddress)} · Case ${escapeHtml(spec.caseId)}</p></header><aside><strong>Human review required — not ready for submission</strong><p>${escapeHtml(spec.eligibilitySummary)}</p><p>This report contains an evidence index, not document attachments, a certified assessment, grant approval or an official submission.</p></aside><p><strong>Recorded scheme references:</strong> ${escapeHtml(spec.schemeTitle)}</p>${sections}<footer><p>Generated: ${escapeHtml(manifest.generatedAt)}</p><p>Manifest SHA-256: ${escapeHtml(manifest.manifestHash)}</p><p>${escapeHtml(spec.footer)}</p><p>Private document. Share only with authorised recipients. Use your browser's Print / Save as PDF function to create a printable copy.</p></footer></body></html>`;
}
