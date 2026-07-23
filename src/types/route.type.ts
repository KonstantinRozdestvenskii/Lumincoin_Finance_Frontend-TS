import {MainPage} from "../components/main";

export type RouteType = {
    route: string,
    title?: string,
    filePathTemplate?: string,
    useLayout?: string,
    load(): void,
    styles?: string[],
    libraryStyles?: string[],
    scripts?: string[]
}