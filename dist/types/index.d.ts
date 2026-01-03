export interface DeviceFrame {
    /** Width of the device frame image in pixels */
    frameWidth: number;
    /** Height of the device frame image in pixels */
    frameHeight: number;
    /** Width of the simulator screenshot images in pixels */
    screenShotWidth: number;
    /** Height of the simulator screenshot images in pixels */
    screenShotHeight: number;
    /** Left position of the start of the inner frame in pixels */
    innerLeft: number;
    /** Top position of the start of the inner frame in pixels */
    innerTop: number;
    /** Width of the inner frame in pixels */
    innerWidth: number;
    /** Height of the inner frame in pixels */
    innerHeight: number;
    /** Size of the square cutout in the 4 corners in pixels (0 for no cutout) */
    cornerCutSize: number;
    /** Path of the frame image */
    path: string;
    /** Screen size in inches (informational purposes) */
    inch: number;
    /** List of compatible device models (informational purposes) */
    devices: string[];
    /** URLs for downloading device resources (informational purposes) */
    download: string[];
}
export interface DeviceFrames {
    [os: string]: {
        [dimension: string]: DeviceFrame;
    };
}
//# sourceMappingURL=index.d.ts.map