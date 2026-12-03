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
const MESSAGE_ATTR = "data-lmfs-message"        // a message in the conversation: "mine" or "theirs"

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

/* chat application-style messages: my messages in bubbles on the right, the other person's on the left.
   A message is [avatar, content], and the content is [header ("Name • 10:54 AM"), body (text, link previews...)] */
html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] {
    display: flex !important;
    gap: 8px;
    padding-left: 12px;
    padding-right: 16px;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child {
    display: flex !important;
    flex-direction: column !important;
    flex: 1 1 auto;
    min-width: 0;
}

/* the body becomes the bubble, as wide as its text up to 3/4 of the conversation */
html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child > div:last-child {
    width: fit-content;
    max-width: min(75%, 900px);
    padding: 8px 12px;
    border-radius: 16px;
    box-sizing: border-box;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child > div:last-child * {
    background-color: transparent !important;
}

/* link previews: keep them small, their image is a 1:1 square by default */
html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child > div:last-child:has(figure) {
    max-width: min(75%, 560px);
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child > div:last-child figure,
html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child > div:last-child a:has(> figure) {
    aspect-ratio: auto !important;
    height: auto !important;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}] > div:last-child > div:last-child img {
    width: 100% !important;
    max-height: 240px !important;
    object-fit: cover !important;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="theirs"] > div:last-child > div:last-child {
    background: #f1f1f1;
    border-top-left-radius: 4px;
}

/* my messages: on the right, without my avatar and name (only the time is shown above the bubble) */
html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] {
    flex-direction: row-reverse !important;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] > div:first-child {
    display: none !important;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] > div:last-child {
    align-items: flex-end !important;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] > div:last-child > div:first-child {
    width: auto !important;
    align-self: flex-end !important;
    justify-items: end !important;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] > div:last-child > div:first-child p {
    white-space: nowrap;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] > div:last-child > div:first-child a[href*="/in/"] {
    display: none;
}

html[${ACTIVE_ATTR}] [${MESSAGE_ATTR}="mine"] > div:last-child > div:last-child {
    background: #d8e8fb;
    border-top-right-radius: 4px;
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

// The name of the logged-in user. The "Me" button in LinkedIn's top toolbar shows "Me" below the user's photo and is
// labeled with the user's name followed by that text (e.g. "Jane Doe Me"), whatever the language.
function myName(): string | null {
    for (const el of document.querySelectorAll("header [aria-label]")) {
        const label = el.getAttribute("aria-label") ?? ""
        const text = el.textContent?.trim() ?? ""
        if (text && el.querySelector("img") && label.endsWith(" " + text)) {
            return label.slice(0, -(text.length + 1)).trim() || null
        }
    }
    return null
}

// Marks each message in the open conversation as "mine" or "theirs". The page doesn't say who sent a message, so
// the sender's name in the message header is compared with the logged-in user's name. Consecutive messages from the
// same sender show the header only on the first one, so the others take the sender of the message before them.
function markMessages() {
    const me = myName()
    const messageList = document.querySelector(`${PRIMARY} [role="list"][data-testid^="MessageList"]`)
    if (!me || !messageList) return

    let sender: string | null = null
    for (const message of messageList.querySelectorAll(`[role="listitem"]`)) {
        // skip what isn't a message, e.g. date separators: every message has a "Show message actions" button
        const content = message.children[1]
        if (!content || !message.querySelector(`[aria-label^="Show message actions"]`)) continue

        const senderName = content.querySelector(`a[href*="/in/"]`)?.textContent?.trim()
        if (senderName) sender = senderName
        if (!sender) continue

        const side = sender === me ? "mine" : "theirs"
        if (message.getAttribute(MESSAGE_ATTR) !== side) message.setAttribute(MESSAGE_ATTR, side)
    }
}

function update() {
    const onMessaging = location.pathname.startsWith("/messaging")
    document.documentElement.toggleAttribute(ACTIVE_ATTR, onMessaging)
    updateShadowStyle(onMessaging)
    if (onMessaging) {
        injectStyle()
        markElements()
        markMessages()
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
