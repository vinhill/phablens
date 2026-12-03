"use strict";

const LOG_PREFIX = "[phablens]";

function getRevisionId() {
  const match = window.location.pathname.match(/\/(D\d+)/);
  return match ? match[1] : null;
}

function getDiffId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id") || null;
}

function getVsId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("vs") || null;
}

function resolveDiffId() {
  const explicit = getDiffId();
  if (explicit) return explicit;
  const radio = document.querySelector('input[name="id"]:checked');
  if (radio && radio.value) return radio.value;
  const header = document.querySelector(".phui-header-header");
  if (header) {
    const m = header.textContent.match(/Diff\s+(\d+)/);
    if (m) return m[1];
  }
  return null;
}

function getFloatingControls() {
  let dock = document.getElementById("phablens-floaters");
  if (dock) {
    dock.phablensUpdate?.();
    return dock;
  }

  dock = document.createElement("div");
  dock.id = "phablens-floaters";
  dock.className = "phablens-floaters";
  dock.setAttribute("data-phablens", "1");

  const toggle = document.createElement("button");
  toggle.className = "phablens-floaters-toggle";
  toggle.type = "button";
  toggle.textContent = "•••";
  const setExpanded = (expanded) => {
    dock.classList.toggle("phablens-floaters-expanded", expanded);
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute(
      "aria-label",
      expanded ? "Hide review controls" : "Show review controls"
    );
  };
  setExpanded(false);
  toggle.addEventListener("click", () => {
    setExpanded(!dock.classList.contains("phablens-floaters-expanded"));
  });
  dock.append(toggle);
  document.body.append(dock);

  let updateQueued = false;
  const update = () => {
    if (updateQueued) return;
    updateQueued = true;
    requestAnimationFrame(() => {
      updateQueued = false;
      const form = document.querySelector(".phui-comment-form-view .phui-form-view") ||
        document.querySelector(".phui-comment-form-view") ||
        document.querySelector(".phui-form-view");
      if (!form) {
        dock.classList.remove("phablens-near-comment-form");
        setExpanded(false);
        return;
      }

      const formRect = form.getBoundingClientRect();
      const dockRect = dock.getBoundingClientRect();
      const horizontalOverlap =
        formRect.left < dockRect.right && formRect.right > dockRect.left;
      const wasNear = dock.classList.contains("phablens-near-comment-form");
      const nearSubmitControls = horizontalOverlap &&
        formRect.bottom <= dockRect.bottom + 24 &&
        formRect.bottom >= dockRect.top - 24;
      const pastSubmitControls = formRect.bottom < dockRect.top - 24;
      const near = nearSubmitControls || pastSubmitControls ||
        (wasNear && formRect.bottom < window.innerHeight);
      dock.classList.toggle("phablens-near-comment-form", near);
      if (near !== wasNear) setExpanded(false);
    });
  };

  dock.phablensUpdate = update;
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
  return dock;
}
