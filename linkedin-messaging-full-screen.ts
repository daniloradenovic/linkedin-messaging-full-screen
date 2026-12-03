// LinkedIn's messaging page is a React app whose CSS class names are hashed (e.g. "ifxkho ifxkhl") and change
// with every deploy, so they can't be used as selectors. Instead, this script relies on the few stable hooks the
// page exposes (ids, ARIA labels, data-* attributes) and injects a stylesheet that is only active while the user is
// on a /messaging page. The stylesheet is toggled through an attribute on <html>, so navigating away from Messaging
// inside the single-page app restores LinkedIn's normal layout.

const ACTIVE_ATTR = "data-lmfs-active"          // set on <html> while on a /messaging page
const SPLIT_ATTR = "data-lmfs-split"            // marks the grid holding the threads list and the conversation
const SPLIT_WRAP_ATTR = "data-lmfs-split-wrap"  // marks the fixed-width container around that grid

const PRIMARY = `main#workspace section[aria-label="Primary content"]`

const css = `
/* remove right sidebar (ads, premium upsell, footer links) */
html[${ACTIVE_ATTR}] main#workspace aside[aria-label="Aside"] {
    display: none !important;
}

/* expand the centered, fixed-width page container to the whole width of the screen */
html[${ACTIVE_ATTR}] main#workspace div:has(> div > section[aria-label="Primary content"]) {
    width: 100% !important;
    max-width: none !important;
    padding-left: 16px !important;
    padding-right: 16px !important;
    box-sizing: border-box !important;
}

/* the container is a grid with fixed-width columns: let the primary section take all of it */
html[${ACTIVE_ATTR}] main#workspace div:has(> section[aria-label="Primary content"]) {
    display: block !important;
}

html[${ACTIVE_ATTR}] ${PRIMARY} {
    width: 100% !important;
}

html[${ACTIVE_ATTR}] [${SPLIT_WRAP_ATTR}] {
    width: 100% !important;
    max-width: none !important;
}

/* threads list takes ~1/5 of the screen, the conversation the rest */
html[${ACTIVE_ATTR}] [${SPLIT_ATTR}] {
    grid-template-columns: minmax(300px, 22%) minmax(0, 1fr) !important;
}
`

function injectStyle() {
    if (document.getElementById("lmfs-style")) return
    const style = document.createElement("style")
    style.id = "lmfs-style"
    style.textContent = css
    ;(document.head ?? document.documentElement).appendChild(style)
}

// The grid that splits the threads list and the conversation has no stable attributes of its own, so find it
// starting from the threads list (which has a stable role and data-component-type): it is the closest ancestor laid
// out as a two-column grid.
function markSplitGrid() {
    if (document.querySelector(`[${SPLIT_ATTR}]`)) return

    const threadsList = document.querySelector(`${PRIMARY} [role="list"][data-component-type="LazyColumn"]`)
    const primary = document.querySelector(PRIMARY)
    if (!threadsList || !primary) return

    for (let el = threadsList.parentElement; el && el !== primary; el = el.parentElement) {
        const style = getComputedStyle(el)
        if (style.display === "grid" && style.gridTemplateColumns.trim().split(/\s+/).length === 2) {
            el.setAttribute(SPLIT_ATTR, "")
            el.parentElement?.setAttribute(SPLIT_WRAP_ATTR, "")
            return
        }
    }
}

function update() {
    const onMessaging = location.pathname.startsWith("/messaging")
    document.documentElement.toggleAttribute(ACTIVE_ATTR, onMessaging)
    if (onMessaging) {
        injectStyle()
        markSplitGrid()
    }
}

// The page is a SPA that renders (and re-renders) its content long after window.onload, and switches between pages
// without reloading, so re-check on DOM changes. Changes are batched to at most one check per animation frame.
let scheduled = false
const observer = new MutationObserver(() => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
        scheduled = false
        update()
    })
})

observer.observe(document.body, {childList: true, subtree: true})
update()
