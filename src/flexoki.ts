// Flexoki extended palette, from https://github.com/kepano/flexoki (MIT).

export const HUES = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "magenta"] as const;
export const SHADES = [50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950] as const;

export type Hue = (typeof HUES)[number];
export type Shade = (typeof SHADES)[number];
export type ColorKey = `${Hue}-${Shade}`;

// Rows follow SHADES, columns follow HUES.
const TABLE: readonly string[][] = [
	["#FFE1D5", "#FFE7CE", "#FAEEC6", "#EDEECF", "#DDF1E4", "#E1ECEB", "#F0EAEC", "#FEE4E5"],
	["#FFCABB", "#FED3AF", "#F6E2A0", "#DDE2B2", "#BFE8D9", "#C6DDE8", "#E2D9E9", "#FCCFDA"],
	["#FDB2A2", "#FCC192", "#F1D67E", "#CDD597", "#A2DECE", "#ABCFE2", "#D3CAE6", "#F9B9CF"],
	["#F89A8A", "#F9AE77", "#ECCB60", "#BEC97E", "#87D3C3", "#92BFDB", "#C4B9E0", "#F4A4C2"],
	["#E8705F", "#EC8B49", "#DFB431", "#A0AF54", "#5ABDAC", "#66A0C8", "#A699D0", "#E47DA8"],
	["#D14D41", "#DA702C", "#D0A215", "#879A39", "#3AA99F", "#4385BE", "#8B7EC8", "#CE5D97"],
	["#C03E35", "#CB6120", "#BE9207", "#768D21", "#2F968D", "#3171B2", "#735EB5", "#B74583"],
	["#AF3029", "#BC5215", "#AD8301", "#66800B", "#24837B", "#205EA6", "#5E409D", "#A02F6F"],
	["#942822", "#9D4310", "#8E6B01", "#536907", "#1C6C66", "#1A4F8C", "#4F3685", "#87285E"],
	["#6C201C", "#71320D", "#664D01", "#3D4C07", "#164F4A", "#163B66", "#3C2A62", "#641F46"],
	["#551B18", "#59290D", "#503D02", "#313D07", "#143F3C", "#133051", "#31234E", "#4F1B39"],
	["#3E1715", "#40200D", "#3A2D04", "#252D09", "#122F2C", "#12253B", "#261C39", "#39172B"],
	["#261312", "#27180E", "#241E08", "#1A1E0C", "#101F1D", "#101A24", "#1A1623", "#24131D"],
];

export const PALETTE: Record<ColorKey, string> = Object.fromEntries(
	SHADES.flatMap((shade, row) => HUES.map((hue, col) => [`${hue}-${shade}`, TABLE[row][col]])),
) as Record<ColorKey, string>;

export function isColorKey(value: unknown): value is ColorKey {
	return typeof value === "string" && value in PALETTE;
}

export function colorLabel(key: ColorKey): string {
	const [hue, shade] = key.split("-");
	return `${hue[0].toUpperCase()}${hue.slice(1)} ${shade}`;
}

export function hexToRgba(hex: string, alpha: number): string {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
