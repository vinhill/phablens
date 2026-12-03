"use strict";

window.addEventListener("phablens-native-diff-action", (event) => {
  const { action, changesetId, commentId } = event.detail || {};
  const node = document.getElementById(changesetId);
  if (!node || !window.JX || !JX.DiffChangeset) return;

  const changeset = JX.DiffChangeset.getForNode(node);
  const collapse = (inline) => {
    const collapsed = Boolean(event.detail.collapsed);
    if (inline && inline.canCollapse() && inline.isCollapsed() !== collapsed) {
      inline.setCollapsed(collapsed);
    }
  };

  if (action === "set-file-visibility") {
    if (changeset.isVisible() !== Boolean(event.detail.visible)) {
      changeset.toggleVisibility();
    }
  } else if (action === "set-inline-collapse") {
    collapse(changeset.getInlineByID(commentId));
  } else if (action === "set-comments-collapse") {
    const rows = node.querySelectorAll('tr[data-sigil~="inline-row"]');
    new Set([...rows].map((row) => changeset.getInlineForRow(row))).forEach(collapse);
  }
});
