export interface AppInfo {
    name: string;
    icon: string; /** Where the app starts. */
    start: string;
    description: string;
    screenshots: {
        src: string;
        label: string;
        wide: boolean;
    }[];
}
export declare const appStore: import("./core.js").Store<{
    info: AppInfo | null;
}>;
export declare function readManifest(): Promise<void>;
