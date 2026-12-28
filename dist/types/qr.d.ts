/** The code as rows of dark (true) and light squares, or null when the text is too long for a code that phones read well. */
export declare function qrCode(words: string): boolean[][] | null;
/** The same as an SVG picture with its quiet white edge. Always dark on white, or cameras do not see it. */
export declare function qrPicture(code: boolean[][], label: string): string;
