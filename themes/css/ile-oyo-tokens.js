/* Ilé-Ọ̀yọ́ JS tokens v0.3.2
 * Generated from palette/ile-oyo.json by `npm run build`. Do not edit by hand. */

export const ale = {
  name: "Alẹ́",
  mode: "dark",
  colors: {
    "bg": "#1A2B4C",
    "fg": "#ECE7DF",
    "selection": "#37496B",
    "comment": "#99A4BA",
    "red": "#FE7D73",
    "orange": "#DF9163",
    "yellow": "#DAA520",
    "green": "#9EA973",
    "cyan": "#7AADAC",
    "blue": "#74A3FB",
    "purple": "#CB93B5",
    "pink": "#FA7B9F"
  },
  status: {
    "error": "#FF8177",
    "errorBg": "#3C3852",
    "warning": "#DAA520",
    "warningBg": "#373D45",
    "info": "#7BABFF",
    "infoBg": "#283E67",
    "success": "#72BA63",
    "successBg": "#27404F"
  },
  ui: {
    "bgDarker": "#0F1F3C",
    "bgDark": "#152540",
    "bgLight": "#253550",
    "bgLighter": "#354560",
    "float": "#253550",
    "muted": "#8994AA"
  },
  ansi: [
    "#0F1F3C",
    "#FE7D73",
    "#9EA973",
    "#DAA520",
    "#74A3FB",
    "#FA7B9F",
    "#7AADAC",
    "#ECE7DF",
    "#8194BA",
    "#FE8D84",
    "#A7B27C",
    "#F5BF45",
    "#91B8FE",
    "#FE89A9",
    "#83B6B6",
    "#FFFFFF"
  ],
  other: {
    "lineHighlight": "#37496B75",
    "nonText": "#FFFFFF1A",
    "tabDropBg": "#37496B70"
  },
};

export const osan = {
  name: "Ọ̀sán",
  mode: "light",
  colors: {
    "bg": "#F4E6CE",
    "fg": "#1A2B4C",
    "selection": "#C7BAA3",
    "comment": "#4B5A7A",
    "red": "#A52A2A",
    "orange": "#8B4513",
    "yellow": "#765400",
    "green": "#4B5320",
    "cyan": "#2A5B5C",
    "blue": "#35589D",
    "purple": "#6B3A5A",
    "pink": "#A12854"
  },
  status: {
    "error": "#A52A2A",
    "errorBg": "#E8CAB6",
    "warning": "#765300",
    "warningBg": "#E1D0AF",
    "info": "#35589D",
    "infoBg": "#D8D1C7",
    "success": "#1F6609",
    "successBg": "#D4D3B1"
  },
  ui: {
    "bgDarker": "#E4D6BE",
    "bgDark": "#EEDDC2",
    "bgLight": "#F3EDE4",
    "bgLighter": "#FFFFFF",
    "float": "#F3EDE4",
    "muted": "#4D5D7E"
  },
  ansi: [
    "#1A2B4C",
    "#A52A2A",
    "#4B5320",
    "#765400",
    "#35589D",
    "#A12854",
    "#2A5B5C",
    "#E4D6BE",
    "#4B5A7A",
    "#BE3234",
    "#5B6330",
    "#846104",
    "#25478A",
    "#8D0F44",
    "#3A6B6C",
    "#EEDDC2"
  ],
  other: {
    "lineHighlight": "#C7BAA375",
    "nonText": "#0000001A",
    "tabDropBg": "#C7BAA370"
  },
};

/** Syntax role → key in `colors`. */

export const syntax = {
  "keyword": "pink",
  "function": "green",
  "string": "yellow",
  "number": "purple",
  "type": "cyan",
  "parameter": "orange",
  "property": "green",
  "tag": "pink",
  "regex": "red",
  "comment": "comment",
  "variable": "fg",
  "punctuation": "fg",
  "link": "cyan",
  "deleted": "red",
  "inserted": "green",
  "changed": "orange",
  "heading": "purple",
  "emphasis": "yellow",
  "strong": "orange"
};

export default { ale, osan, syntax };

