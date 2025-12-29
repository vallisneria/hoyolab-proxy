export function estimateVideoSize(
  width: number,
  height: number,
  duration: number,
): number {
  const videoBitrate = estimateVideoBitrate(width, height);
  const audioBitrate = 192;
  const bitrate = videoBitrate + audioBitrate;

  const size = (bitrate * duration * 1000) / 8 * 1.2; // 약간 크게
  return Math.floor(size);
}

function estimateVideoBitrate(width: number, height: number): number {
  const totalPixels = width * height;

  if (totalPixels <= 640 * 480) {
    // ~480p
    return 1500;
  } else if (totalPixels <= 960 * 720) {
    // ~720p
    return 3500;
  } else if (totalPixels <= 1920 * 1080) {
    // ~1080p
    return 6000;
  } else if (totalPixels <= 2560 * 1440) {
    // ~1440p
    return 12000;
  } else {
    // 4K 이상
    return 30000;
  }
}
