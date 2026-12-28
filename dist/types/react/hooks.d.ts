import { applyUpdate, install, keepAwake, setTheme, turnOffPush, turnOnPush } from '../core.js';
export declare const useInstall: () => {
    install: typeof install;
    way: import("..").InstallWay;
    ready: boolean;
    installed: boolean;
    direct: boolean;
    known: boolean;
};
export declare const useOnline: () => boolean;
export declare const useUpdate: () => {
    apply: typeof applyUpdate;
    state: "none" | "ready" | "working" | "reload";
};
export declare const usePush: () => {
    turnOn: typeof turnOnPush;
    turnOff: typeof turnOffPush;
    status: import("..").PushStatus;
};
export declare const useAwake: () => {
    keepAwake: typeof keepAwake;
    on: boolean;
    supported: boolean;
};
export declare const useTheme: () => {
    setTheme: typeof setTheme;
    theme: import("..").Theme;
};
export declare const useSync: () => {
    setSync: (next: Partial<import("..").SyncState>) => void;
    state: "saved" | "saving" | "waiting" | "failed";
    pending: number;
};
