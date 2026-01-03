import sharp from "sharp";
import { homedir } from "os";
export function replaceWithHomedir(path) {
    return path.replace("~", homedir());
}
export function getComposite(top, left, width, height) {
    return {
        top: top,
        left: left,
        input: {
            create: {
                width: width,
                height: height,
                channels: 4,
                background: { r: 255, g: 255, b: 255, alpha: 1 },
            },
        },
    };
}
export async function getDeviceKey(screenFullPath) {
    const screenMetadata = await sharp(screenFullPath).metadata();
    const screenWidth = screenMetadata.width;
    const screenHeight = screenMetadata.height;
    if (screenWidth == null || screenHeight == null) {
        throw new Error(`Unable to determine dimensions for screenshot ${screenFullPath}`);
    }
    const isLandscape = screenWidth > screenHeight;
    // Sizes without portrait / landscape
    const screenAbsoluteWidth = isLandscape ? screenHeight : screenWidth;
    const screenAbsoluteHeight = isLandscape ? screenWidth : screenHeight;
    return `${screenAbsoluteWidth}x${screenAbsoluteHeight}`;
}
export async function selectFrame(screenFullPath, os, frames) {
    const deviceKey = await getDeviceKey(screenFullPath);
    if (!(os in frames)) {
        throw new Error(`Unknown os ${os}`);
    }
    const osFrames = frames[os];
    if (!osFrames) {
        throw new Error(`No frames configured for os ${os}`);
    }
    if (!(deviceKey in osFrames)) {
        throw new Error(`Unknown screenshot for ${screenFullPath} - os = ${os} and key = ${deviceKey}`);
    }
    const device = osFrames[deviceKey];
    if (!device) {
        throw new Error(`Device frame missing for ${deviceKey} on ${os}`);
    }
    return device;
}
export function combineFrames(frames1, frames2) {
    const combinedFrames = { ...frames1 };
    for (const os in frames2) {
        const source = frames2[os];
        if (!source) {
            continue;
        }
        if (!(os in combinedFrames)) {
            combinedFrames[os] = { ...source };
        }
        else {
            const target = combinedFrames[os];
            for (const size in source) {
                target[size] = source[size];
            }
        }
    }
    return combinedFrames;
}
//# sourceMappingURL=utils.js.map