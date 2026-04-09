import type { MockGiftBox } from "../mock/mockGiftBoxes";

// Eagerly import all gift box related images from the local products assets folder.
const giftBoxImageModules = import.meta.glob(
  "../assets/products/**/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
) as Record<string, string>;

// Resolve a gift box image by matching the provided file name inside imported assets.
export function getGiftBoxImageByFileName(fileName: string) {
  const normalizedTarget = fileName.replace(/\\/g, "/").toLowerCase();

  const entry = Object.entries(giftBoxImageModules).find(([path]) =>
    path.replace(/\\/g, "/").toLowerCase().includes(`/products/${normalizedTarget}`)
  );

  return entry ? entry[1] : "";
}

// Resolve the image source for a gift box using its imageKey field.
export function getGiftBoxImage(box: Pick<MockGiftBox, "imageKey">) {
  return (
    getGiftBoxImageByFileName(box.imageKey) ||
    ""
  );
}