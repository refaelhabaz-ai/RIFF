/** Browsers give a location only to https pages (and to localhost while developing). Anything else, a page opened from a file
    (file:), from a chat app's viewer (content:), or over plain http, is "blocked": we say so before asking and never call it a
    permission problem. */
const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]'])
export const locationAllowed = ({ protocol, hostname }) => protocol === 'https:' || (protocol === 'http:' && LOCAL.has(hostname))
