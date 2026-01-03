import type { DeviceFrames } from "./types/index.js";
export declare function frameScreen(frames: DeviceFrames, opts: {
    screenFullPath: string;
    os: string;
    destinationPath: string;
}): Promise<void>;
export declare function validate(frames: DeviceFrames): Promise<void>;
//# sourceMappingURL=api.d.ts.map