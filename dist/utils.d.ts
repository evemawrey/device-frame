import type { DeviceFrame, DeviceFrames } from "./types/index.js";
export declare function replaceWithHomedir(path: string): string;
export declare function getComposite(top: number, left: number, width: number, height: number): {
    top: number;
    left: number;
    input: {
        create: {
            width: number;
            height: number;
            channels: 4;
            background: {
                r: number;
                g: number;
                b: number;
                alpha: number;
            };
        };
    };
};
export declare function getDeviceKey(screenFullPath: string): Promise<string>;
export declare function selectFrame(screenFullPath: string, os: string, frames: DeviceFrames): Promise<DeviceFrame>;
export declare function combineFrames(frames1: DeviceFrames, frames2: DeviceFrames): DeviceFrames;
//# sourceMappingURL=utils.d.ts.map