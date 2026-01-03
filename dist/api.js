import sharp from "sharp";
import fs from "fs";
import path from "path";
import { replaceWithHomedir, selectFrame, getComposite } from "./utils.js";
export async function frameScreen(frames, opts) {
    const screenBuffer = await sharp(opts.screenFullPath).toFormat("png").toBuffer({
        resolveWithObject: true,
    });
    const screenWidth = screenBuffer.info.width;
    const screenHeight = screenBuffer.info.height;
    const isLandscape = screenWidth > screenHeight;
    const screenAbsoluteWidth = isLandscape ? screenHeight : screenWidth;
    const device = await selectFrame(opts.screenFullPath, opts.os, frames);
    const devicePath = replaceWithHomedir(device.path);
    const ratio = device.innerWidth == screenAbsoluteWidth
        ? 1
        : (device.innerWidth - screenAbsoluteWidth) / device.innerWidth;
    const deviceAbsoluteInnerWidth = isLandscape
        ? device.innerHeight * ratio
        : device.innerWidth * ratio;
    const deviceAbsoluteInnerHeight = isLandscape
        ? device.innerWidth * ratio
        : device.innerHeight * ratio;
    const deviceAbsoluteFrameHeight = isLandscape
        ? device.frameWidth * ratio
        : device.frameHeight * ratio;
    const deviceAbsoluteFrameWidth = isLandscape
        ? device.frameHeight * ratio
        : device.frameWidth * ratio;
    const cornerCutSize = device.cornerCutSize * ratio;
    const frameBuffer = await sharp(devicePath)
        .rotate(isLandscape ? -90 : 0)
        .resize(deviceAbsoluteFrameWidth)
        .toFormat("png")
        .toBuffer();
    const composites = cornerCutSize
        ? [
            getComposite(0, 0, cornerCutSize, cornerCutSize),
            getComposite(0, deviceAbsoluteInnerWidth - cornerCutSize, cornerCutSize, cornerCutSize),
            getComposite(deviceAbsoluteInnerHeight - cornerCutSize, 0, cornerCutSize, cornerCutSize),
            getComposite(deviceAbsoluteInnerHeight - cornerCutSize, deviceAbsoluteInnerWidth - cornerCutSize, cornerCutSize, cornerCutSize),
        ]
        : [];
    composites.push({
        input: screenBuffer.data,
        blend: "out",
    });
    const image = await sharp({
        create: {
            width: deviceAbsoluteInnerWidth,
            height: deviceAbsoluteInnerHeight,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
        },
    })
        .composite(composites)
        .toFormat("png")
        .toBuffer();
    const screenPathParts = path.parse(opts.screenFullPath);
    const newFile = `${screenPathParts.name}_framed${screenPathParts.ext}`;
    await sharp({
        create: {
            width: deviceAbsoluteFrameWidth,
            height: deviceAbsoluteFrameHeight,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
        },
    })
        .composite([
        {
            input: image,
            top: isLandscape
                ? (device.frameWidth - device.innerWidth - device.innerLeft) * ratio
                : device.innerTop * ratio,
            left: isLandscape ? device.innerTop * ratio : device.innerLeft * ratio,
        },
        {
            input: frameBuffer,
        },
    ])
        .toFile(path.join(opts.destinationPath, newFile));
    console.log(`Written ${screenPathParts.name}_framed${screenPathParts.ext}`);
}
export async function validate(frames) {
    const messages = [];
    // Validate all frames
    for (const os in frames) {
        for (const dim in frames[os]) {
            const device = frames[os][dim];
            if (!device) {
                messages.push(`Missing device entry for ${os}:${dim}`);
                continue;
            }
            const devicePath = replaceWithHomedir(device.path);
            if (!fs.existsSync(devicePath)) {
                messages.push(`Frame ${devicePath} doesn't exist`);
                continue;
            }
            const buff = await sharp(devicePath).toFormat("png").toBuffer({
                resolveWithObject: true,
            });
            if (dim !== `${device.screenShotWidth}x${device.screenShotHeight}`) {
                messages.push(`Key ${dim} doesn't match defined frameWidth and frameHeight ${device.screenShotWidth}x${device.screenShotHeight}`);
                continue;
            }
            if (buff.info.width != device.frameWidth || buff.info.height != device.frameHeight) {
                messages.push(`Size of ${devicePath} (${buff.info.width}x${buff.info.height}) is different than the size in the device-frame.json file ${device.frameWidth}x${device.frameHeight}`);
                continue;
            }
            messages.push(`OK for ${devicePath}`);
        }
    }
    messages.forEach(function (msg) {
        console.error(msg);
    });
}
//# sourceMappingURL=api.js.map