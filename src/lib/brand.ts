/** Nome do app: "Biblioteca Mítica" é exclusivo da versão da escola; o app geral continua "Magic Library". */
export const APP_NAME: string = __SCHOOL__ ? 'Biblioteca Mítica' : 'Magic Library';

/** Logotipo do app, servido de public/ (respeita o caminho /magic-library/, /demo/ e /escola/). */
export const LOGO_URL: string = `${import.meta.env.BASE_URL}icon-192.png`;
