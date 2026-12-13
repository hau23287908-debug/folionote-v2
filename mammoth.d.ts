declare module 'mammoth' {
  export interface MammothResult {
    value: string;
    messages: Array<{ type: string; message: string }>;
  }

  export interface MammothImage {
    contentType: string;
    read(encoding?: string): Promise<string | Buffer>;
  }

  export const images: {
    imgElement(
      converter: (image: MammothImage) => Promise<Record<string, string>>,
    ): unknown;
  };

  export function convertToHtml(
    input: { path?: string; buffer?: Buffer },
    options?: { convertImage?: unknown },
  ): Promise<MammothResult>;

  export function extractRawText(input: { path?: string; buffer?: Buffer }): Promise<MammothResult>;
}
