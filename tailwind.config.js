const v = n => `rgb(var(--${n}) / <alpha-value>)`
export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { bg:v('bg'), card:v('card'), fg:v('fg'), muted:v('muted'), mfg:v('mfg'), line:v('line'),
      primary:v('primary'), pfg:v('pfg'), accent:v('accent'), afg:v('afg'), soft:v('soft'),
      good:v('good'), goodsoft:v('goodsoft'), warn:v('warn'), warnsoft:v('warnsoft'), bad:v('bad'), badsoft:v('badsoft') },
    fontFamily: { sans:['Inter','system-ui','-apple-system','Segoe UI','Roboto','sans-serif'], display:['"Plus Jakarta Sans"','Inter','system-ui','sans-serif'] },
    boxShadow: { card:'0 1px 2px rgb(15 23 42 / .04), 0 4px 16px rgb(15 23 42 / .06)', pop:'0 10px 40px rgb(15 23 42 / .18)' },
  } },
}
