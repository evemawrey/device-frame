import fs from "fs";
import path from "path";
import { homedir } from "os";
import { frameScreen, validate } from "./api.js";
import { combineFrames } from "./utils.js";
import framesConfig from "./device-frame.json" with { type: "json" };
let frames = framesConfig;
function die(message) {
    console.log(message);
    process.exit(1);
}
(async function () {
    if (process.argv.length > 2 && process.argv[2] === "validate") {
        await validate(frames);
        process.exit(0);
    }
    if (process.argv.length < 4) {
        die("Missing os or path argument.");
    }
    // Merge device-frame.json files if needed
    if (fs.existsSync(`${homedir()}/device-frame.json`)) {
        const newFrames = (await import(`${homedir()}/device-frame.json`, {
            with: { type: "json" },
        }));
        frames = combineFrames(frames, newFrames);
    }
    const os = process.argv[2];
    if (Object.keys(frames).indexOf(os) === -1) {
        die(`Unknown os ${os}`);
    }
    const screensPath = process.argv[3];
    if (!fs.existsSync(screensPath)) {
        die(`Directory ${screensPath} does not exist.`);
    }
    const destinationPath = process.argv.length >= 5 ? process.argv[4] : ".";
    if (!fs.existsSync(destinationPath)) {
        die(`Destination directory ${destinationPath} doesn't exist.`);
    }
    const screens = fs.readdirSync(screensPath).filter((value) => path.extname(value) === ".png");
    for (const screen of screens) {
        try {
            await frameScreen(frames, {
                screenFullPath: path.join(screensPath, screen),
                os,
                destinationPath,
            });
        }
        catch (ex) {
            console.error(ex);
        }
    }
    console.log("Finished");
})();
//# sourceMappingURL=cli.js.map