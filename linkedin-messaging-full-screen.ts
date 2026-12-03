// LinkedIn's messaging page is a React app whose CSS class names are hashed (e.g. "ifxkho ifxkhl") and change
// with every deploy, so they can't be used as selectors. Instead, this script relies on the few stable hooks the
// page exposes (ids, ARIA labels, data-* attributes), marks the elements it can't otherwise select with its own
// data-lmfs-* attributes, and injects a stylesheet that is only active while the user is on a /messaging page.
// The stylesheet is toggled through an attribute on <html>, so navigating away from Messaging inside the
// single-page app restores LinkedIn's normal layout.
//
// Only CSS is changed, elements are never moved around: React owns the DOM and moving its nodes breaks the page.

const ACTIVE_ATTR = "data-lmfs-active"          // set on <html> while on a /messaging page
const COLUMN_ATTR = "data-lmfs-column"          // column holding the header, the filter pills and the split grid
const HEADER_ATTR = "data-lmfs-header"          // "Messaging" title + "Search messages" box + icons on the right
const PILLS_ATTR = "data-lmfs-pills"            // Focused/Jobs/Unread/My Connections/InMail/Starred buttons
const SPLIT_ATTR = "data-lmfs-split"            // grid holding the threads list and the conversation
const SPLIT_WRAP_ATTR = "data-lmfs-split-wrap"  // fixed-width container around that grid
const COMPOSER_ATTR = "data-lmfs-composer"      // the "Write a message…" box together with the Send button row

const PRIMARY = `main#workspace section[aria-label="Primary content"]`
const TOP_GAP = "8px"   // space between LinkedIn's top toolbar and the messaging box (24px by default)

const css = `
/* remove right sidebar (ads, premium upsell, footer links) */
html[${ACTIVE_ATTR}] main#workspace aside[aria-label="Aside"] {
    display: none !important;
}

/* expand the centered, fixed-width page container to the whole width and height of the screen and reduce the gap
   below the top toolbar (main#workspace is a size container, so 100cqh is the height below the toolbar) */
html[${ACTIVE_ATTR}] main#workspace div:has(> div > section[aria-label="Primary content"]) {
    width: 100% !important;
    max-width: none !important;
    height: calc(100cqh - ${TOP_GAP}) !important;
    margin: ${TOP_GAP} 0 0 !important;
    padding-left: 16px !important;
    padding-right: 16px !important;
    box-sizing: border-box !important;
}

/* the container is a grid with fixed-width columns: let the primary section take all of it */
html[${ACTIVE_ATTR}] main#workspace div:has(> section[aria-label="Primary content"]) {
    display: block !important;
    height: 100% !important;
}

html[${ACTIVE_ATTR}] ${PRIMARY} {
    width: 100% !important;
    height: 100% !important;
}

/* put the header and the filter pills in a single row, above the threads list and the conversation:
   | Messaging [Search messages] | Focused Jobs Unread ... | ... (compose) |
   |                threads list | conversation                          | */
html[${ACTIVE_ATTR}] [${COLUMN_ATTR}] {
    display: grid !important;
    grid-template-columns: auto minmax(0, 1fr) auto !important;
    grid-template-rows: auto minmax(0, 1fr) !important;
    align-items: center !important;
    height: 100% !important;
}

html[${ACTIVE_ATTR}] [${HEADER_ATTR}] {
    display: contents !important;
}

html[${ACTIVE_ATTR}] [${HEADER_ATTR}] > div:first-child {
    grid-column: 1;
    grid-row: 1;
    padding-left: 16px;
}

html[${ACTIVE_ATTR}] [${HEADER_ATTR}] > :last-child > div {
    grid-column: 3;
    grid-row: 1;
    padding-right: 8px;
}

html[${ACTIVE_ATTR}] [${PILLS_ATTR}] {
    grid-column: 2;
    grid-row: 1;
    flex-wrap: wrap !important;
}

html[${ACTIVE_ATTR}] [${SPLIT_WRAP_ATTR}] {
    grid-column: 1 / -1;
    grid-row: 2;
    align-self: stretch !important;
    width: 100% !important;
    max-width: none !important;
    height: 100% !important;
}

/* threads list takes ~1/5 of the screen, the conversation the rest */
html[${ACTIVE_ATTR}] [${SPLIT_ATTR}] {
    grid-template-columns: minmax(300px, 22%) minmax(0, 1fr) !important;
}

/* the composer keeps 40px free below the Send button for the Messaging pop-up; the pop-up is moved next to
   the Send button instead (see shadowCss), so give that space to the messages */
html[${ACTIVE_ATTR}] [${COMPOSER_ATTR}] {
    padding-bottom: 12px !important;
}
`

// The Messaging pop-up in the lower right corner lives in the shadow DOM of #interop-outlet, which page styles
// can't reach, so it gets its own stylesheet inside that shadow root. It is moved up into the row of the Send
// button and to the left, so that it doesn't cover the button.
const shadowCss = `
#msg-overlay {
    padding-right: 100px !important;
    transform: translateY(-12px) !important;
}
`

function injectStyle() {
    if (document.getElementById("lmfs-style")) return
    const style = document.createElement("style")
    style.id = "lmfs-style"
    style.textContent = css
    ;(document.head ?? document.documentElement).appendChild(style)
}

function updateShadowStyle(onMessaging: boolean) {
    const shadowRoot = document.getElementById("interop-outlet")?.shadowRoot
    if (!shadowRoot) return

    let style = shadowRoot.getElementById("lmfs-shadow-style") as HTMLStyleElement | null
    if (!style) {
        if (!onMessaging) return
        style = document.createElement("style")
        style.id = "lmfs-shadow-style"
        style.textContent = shadowCss
        shadowRoot.appendChild(style)
    }
    style.disabled = !onMessaging
}

// The elements below have no stable attributes of their own, so they are found relative to the threads list,
// which has a stable role and data-component-type. React re-creates some of them (e.g. the composer when switching
// conversations), so each one is re-marked whenever its mark is missing.
function markElements() {
    const primary = document.querySelector(PRIMARY)
    const threadsList = primary?.querySelector(`[role="list"][data-component-type="LazyColumn"]`)
    if (!primary || !threadsList) return

    let split = primary.querySelector(`[${SPLIT_ATTR}]`)
    if (!split) {
        // the closest ancestor of the threads list laid out as a two-column grid
        for (let el = threadsList.parentElement; el && el !== primary; el = el.parentElement) {
            const style = getComputedStyle(el)
            if (style.display === "grid" && style.gridTemplateColumns.trim().split(/\s+/).length === 2) {
                el.setAttribute(SPLIT_ATTR, "")
                split = el
                break
            }
        }
        if (!split) return
    }

    const splitWrap = split.parentElement
    const column = splitWrap?.parentElement
    if (!splitWrap || !column) return
    splitWrap.setAttribute(SPLIT_WRAP_ATTR, "")

    // the column contains: header (with the search box), filter pills, split grid
    if (!column.hasAttribute(COLUMN_ATTR) || !column.querySelector(`[${PILLS_ATTR}]`)) {
        const header = Array.from(column.children).find(child => child.querySelector("input"))
        const pills = Array.from(column.children).find(child => child !== header && child !== splitWrap)
        // the pills may be wrapped in a "display: contents" element, which can't be laid out itself
        const pillsRow = pills && getComputedStyle(pills).display === "contents" ? pills.firstElementChild : pills
        if (header && pillsRow) {
            header.setAttribute(HEADER_ATTR, "")
            pillsRow.setAttribute(PILLS_ATTR, "")
            column.setAttribute(COLUMN_ATTR, "")
        }
    }

    // the composer is the ancestor of the message box that reserves 40px at the bottom for the pop-up
    if (!split.querySelector(`[${COMPOSER_ATTR}]`)) {
        for (let el = split.querySelector(`[contenteditable="true"]`); el && el !== split; el = el.parentElement) {
            if (getComputedStyle(el).paddingBottom === "40px") {
                el.setAttribute(COMPOSER_ATTR, "")
                break
            }
        }
    }
}

function update() {
    const onMessaging = location.pathname.startsWith("/messaging")
    document.documentElement.toggleAttribute(ACTIVE_ATTR, onMessaging)
    updateShadowStyle(onMessaging)
    if (onMessaging) {
        injectStyle()
        markElements()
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
