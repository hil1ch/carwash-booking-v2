import type { UploadFile } from "antd";

const MAX_IMAGE_EDGE = 1600;
const MAX_IMAGE_BYTES = 500 * 1024;
const MIN_JPEG_QUALITY = 0.5;

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error(`Не удалось прочитать файл «${file.name}»`));
    reader.onerror = () =>
      reject(new Error(`Не удалось прочитать файл «${file.name}»`));
    reader.readAsDataURL(file);
  });

const loadImage = (source: string, name: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error(`Не удалось обработать фото «${name}»`));
    image.src = source;
  });

const canvasToJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Не удалось сжать фотографию")),
      "image/jpeg",
      quality,
    );
  });

const fileToDataUrl = async (upload: UploadFile): Promise<string> => {
  const file = upload.originFileObj;
  if (!file) {
    if (upload.url) return upload.url;
    throw new Error(`Не удалось получить файл «${upload.name}»`);
  }

  const source = await readAsDataUrl(file);
  const image = await loadImage(source, upload.name);
  const scale = Math.min(
    1,
    MAX_IMAGE_EDGE / Math.max(image.naturalWidth, image.naturalHeight),
  );
  let canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Браузер не смог обработать фотографию");

  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  let quality = 0.82;
  let blob = await canvasToJpeg(canvas, quality);
  while (blob.size > MAX_IMAGE_BYTES && quality > MIN_JPEG_QUALITY) {
    quality = Math.max(MIN_JPEG_QUALITY, quality - 0.1);
    blob = await canvasToJpeg(canvas, quality);
  }

  while (blob.size > MAX_IMAGE_BYTES && canvas.width > 640) {
    const nextWidth = Math.max(640, Math.round(canvas.width * 0.8));
    const nextHeight = Math.max(
      1,
      Math.round(canvas.height * (nextWidth / canvas.width)),
    );
    const resizedCanvas = document.createElement("canvas");
    resizedCanvas.width = nextWidth;
    resizedCanvas.height = nextHeight;
    const resizedContext = resizedCanvas.getContext("2d");
    if (!resizedContext) break;
    resizedContext.fillStyle = "#fff";
    resizedContext.fillRect(0, 0, nextWidth, nextHeight);
    resizedContext.drawImage(canvas, 0, 0, nextWidth, nextHeight);
    canvas = resizedCanvas;
    blob = await canvasToJpeg(canvas, MIN_JPEG_QUALITY);
  }

  return readAsDataUrl(
    new File([blob], upload.name.replace(/\.[^.]+$/, ".jpg"), {
      type: "image/jpeg",
    }),
  );
};

export const prepareCarwashPhotos = (photos: UploadFile[]) =>
  Promise.all(photos.map(fileToDataUrl));
