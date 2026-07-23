// Для импорта CSS и JS файлов
declare module '*.css' {
    const content: string;
    export default content;
}

declare module '*.js' {
    const content: any;
    export default content;
}
