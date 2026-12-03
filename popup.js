"use strict";

const usage = document.getElementById("storage-usage");
const status = document.getElementById("status");
const clearButton = document.getElementById("clear-storage");

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function getReviewKeys() {
  const data = await browser.storage.local.get(null);
  return Object.keys(data).filter((key) =>
    key.startsWith("phablens:") || key.startsWith("phabvanced:")
  );
}

async function updateUsage() {
  try {
    const keys = await getReviewKeys();
    const bytes = keys.length ? await browser.storage.local.getBytesInUse(keys) : 0;
    usage.textContent = `${formatBytes(bytes)} used`;
  } catch {
    usage.textContent = "Storage usage unavailable.";
  }
}

document.getElementById("toggle-panel").addEventListener("click", async () => {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    status.textContent = "Open a Phabricator review first.";
    return;
  }

  try {
    await browser.tabs.sendMessage(tab.id, { type: "toggle-annot-panel" });
    window.close();
  } catch {
    status.textContent = "PhabLens is not active on this page.";
  }
});

clearButton.addEventListener("click", async () => {
  const keys = await getReviewKeys();
  if (keys.length === 0) {
    status.textContent = "No review data to clear.";
    return;
  }
  // window.confirm() is unavailable in Firefox popups.
  if (!clearButton.dataset.confirm) {
    clearButton.dataset.confirm = "1";
    clearButton.textContent = `Click again to clear ${keys.length} item(s)`;
    return;
  }

  delete clearButton.dataset.confirm;
  clearButton.textContent = "Clear review data";
  clearButton.disabled = true;
  try {
    await browser.storage.local.remove(keys);
    await updateUsage();
    // The url filter needs the tabs permission; tabs without PhabLens reject.
    const tabs = await browser.tabs.query({});
    await Promise.all(tabs.map((tab) =>
      browser.tabs.sendMessage(tab.id, { type: "clear-review-data" }).catch(() => {})
    ));
    status.textContent = `Cleared ${keys.length} item(s).`;
  } catch {
    status.textContent = "Could not clear review data.";
  } finally {
    clearButton.disabled = false;
  }
});

updateUsage();
