declare module "pdf2json" {
  export default class PDFParser {
    constructor();
    parseBuffer(buffer: Buffer): void;
    on(event: "pdfParser_dataReady", listener: (pdfData: any) => void): void;
    on(event: "pdfParser_dataError", listener: (error: any) => void): void;
  }
}
