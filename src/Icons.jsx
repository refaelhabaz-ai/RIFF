// Plain 24px line icons. No fills, no illustration.
const paths = {
  home: <path d="M4 11 12 4l8 7v9H4zM10 20v-6h4v6" />,
  discover: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10" r="2.2" /></>,
  band: <><circle cx="9" cy="8.5" r="3" /><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" /><path d="M16 5.8a3 3 0 0 1 0 5.4M17.5 14.3c2 .5 3 2.200 3 4.700" /></>,
  learn: <path d="M4 5.5C6.500 4.500 9.500 4.500 12 6c2.500-1.500 5.500-1.500 8-.5V19c-2.500-1-5.500-1-8 .5-2.500-1.500-5.500-1.500-8-.5zM12 6v13.500" />,
  me: <><circle cx="12" cy="8.500" r="3.500" /><path d="M5 20c0-3.900 3-6 7-6s7 2.100 7 6" /></>,
}
export function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{paths[name]}</svg>
}
