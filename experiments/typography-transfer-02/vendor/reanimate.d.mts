type Paint = (context: CanvasRenderingContext2D, frame: number, settings: object) => void;
export const conveyor: Paint, panelReveal: Paint, knockoutCard: Paint, diagonalStack: Paint;
export function fitText(context: CanvasRenderingContext2D, text: string, box: [number,number,number,number], settings: object, overrides?: object): void;

