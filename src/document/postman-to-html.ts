export function postmanCollectionToHtml(collection: any): string {
  let html = `
    <h1>${collection.info.name}</h1>
    <p>${collection.info.description || ""}</p>
    <hr/>
  `;

  for (const item of collection.item) {
    html += renderItem(item);
  }

  return `<html><body>${html}</body></html>`;
}

function renderItem(item: any): string {
  // ✅ CASE 1: Folder
  if (item.item && Array.isArray(item.item)) {
    let html = `<h2>${item.name}</h2>`;

    if (item.description) {
      html += `<p>${item.description}</p>`;
    }

    for (const child of item.item) {
      html += renderItem(child); // 👈 recursion
    }

    return html;
  }

  // ✅ CASE 2: Actual Request
  if (item.request) {
    return renderRequest(item);
  }

  // ❌ Unknown / unsupported item
  return "";
}

function renderRequest(item: any): string {
  const req = item.request;

  const method = req.method || "N/A";
  const url = req.url?.raw || "";
  const body = req.body?.raw;
  const headers = req.header || [];

  let html = `
    <div style="border:1px solid #ddd;padding:16px;margin-bottom:16px">
      <h3>${item.name}</h3>

      <p><strong>Method:</strong> ${method}</p>

      <p><strong>URL:</strong></p>
      <pre>${escape(url)}</pre>
  `;

  if (headers.length) {
    html += `<p><strong>Headers</strong></p><ul>`;
    for (const h of headers) {
      if (!h.disabled) {
        html += `<li>${h.key}: ${escape(h.value)}</li>`;
      }
    }
    html += `</ul>`;
  }

  if (body) {
    html += `
      <p><strong>Request Body</strong></p>
      <pre>${escape(formatJson(body))}</pre>
    `;
  }

  html += `</div>`;
  return html;
}

function formatJson(raw: string) {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

function escape(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
