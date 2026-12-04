export function fitImage(imageWidth, imageHeight, maxWidth, maxHeight) {
  const values = [imageWidth, imageHeight, maxWidth, maxHeight];
  if (values.some((value) => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError("Image and frame dimensions must be positive finite numbers");
  }

  const scale = Math.min(maxWidth / imageWidth, maxHeight / imageHeight);
  return {
    width: imageWidth * scale,
    height: imageHeight * scale,
  };
}
