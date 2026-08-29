declare module "pdfmake/build/pdfmake" {
  const pdfMake: {
    vfs: unknown;
    createPdf: (dd: unknown) => { download: (filename?: string) => void };
  };
  export default pdfMake;
}

declare module "pdfmake/build/vfs_fonts" {
  const vfs: unknown;
  export default vfs;
}
