import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';

type TextureOptions = {
  accentColor?: string;
  baseColors: string[];
  height: number;
  repeat?: [number, number];
  seed: number;
  width: number;
};

export function createBoneDiceTexture(): Texture {
  return createDiceSurfaceTexture({
    baseColor: '#0d1114',
    chipColor: '#6f4a1b',
    highlightColor: '#352a1c',
    seed: 103,
    shadowColor: '#030405',
  });
}

export function createObsidianDiceTexture(): Texture {
  return createDiceSurfaceTexture({
    baseColor: '#0b0f12',
    chipColor: '#7a5a28',
    highlightColor: '#3b3021',
    seed: 211,
    shadowColor: '#020304',
  });
}

export function createTableTexture(): Texture {
  const texture = createPixelTexture({
    baseColors: ['#2a1714', '#3a2118', '#20100e', '#4a2a1d'],
    accentColor: '#7f1d2d',
    height: 64,
    repeat: [5, 4],
    seed: 509,
    width: 64,
  });

  return texture;
}

function createDiceSurfaceTexture({
  baseColor,
  chipColor,
  highlightColor,
  seed,
  shadowColor,
}: {
  baseColor: string;
  chipColor: string;
  highlightColor: string;
  seed: number;
  shadowColor: string;
}): Texture {
  const width = 32;
  const height = 32;
  const random = createSeededRandom(seed);
  const base = hexToRgb(baseColor);
  const shadow = hexToRgb(shadowColor);
  const highlight = hexToRgb(highlightColor);
  const chip = hexToRgb(chipColor);
  const data = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const edgeDistance = Math.min(x, y, width - 1 - x, height - 1 - y);
      const edgeShade = edgeDistance < 3 ? 0.22 : 0;
      const highlightAmount = (x + y) % 11 === 0 ? 0.1 : 0;
      const speckle = random() > 0.92 ? (random() > 0.5 ? 18 : -16) : 0;
      const color = mixColor(mixColor(base, shadow, edgeShade), highlight, highlightAmount);

      writePixel(data, width, x, y, [
        clampChannel(color[0] + speckle),
        clampChannel(color[1] + speckle),
        clampChannel(color[2] + speckle),
      ]);
    }
  }

  for (let chipIndex = 0; chipIndex < 8; chipIndex += 1) {
    const horizontal = chipIndex % 2 === 0;
    const x = horizontal ? Math.floor(random() * width) : chipIndex < 4 ? 0 : width - 2;
    const y = horizontal ? chipIndex < 4 ? 0 : height - 2 : Math.floor(random() * height);
    const chipWidth = horizontal ? 2 + Math.floor(random() * 4) : 2;
    const chipHeight = horizontal ? 2 : 2 + Math.floor(random() * 4);

    for (let offsetY = 0; offsetY < chipHeight; offsetY += 1) {
      for (let offsetX = 0; offsetX < chipWidth; offsetX += 1) {
        const px = Math.min(width - 1, x + offsetX);
        const py = Math.min(height - 1, y + offsetY);

        writePixel(data, width, px, py, mixColor(readPixel(data, width, px, py), chip, 0.55));
      }
    }
  }

  return finalizeTexture(new DataTexture(data, width, height, RGBAFormat), [1, 1]);
}

export function createDarkMetalTexture(): Texture {
  const texture = createPixelTexture({
    baseColors: ['#161311', '#2c2924', '#4d4538', '#0d0b0a'],
    accentColor: '#d4af37',
    height: 16,
    repeat: [4, 1],
    seed: 307,
    width: 16,
  });

  return texture;
}

export function createBackdropTexture(): Texture {
  const texture = createPixelTexture({
    baseColors: ['#070608', '#100b0e', '#171018', '#0c1217'],
    accentColor: '#274d58',
    height: 32,
    repeat: [8, 2],
    seed: 719,
    width: 32,
  });

  return texture;
}

function createPixelTexture({
  accentColor,
  baseColors,
  height,
  repeat = [1, 1],
  seed,
  width,
}: TextureOptions): Texture {
  const random = createSeededRandom(seed);
  const palette = baseColors.map(hexToRgb);
  const accent = accentColor ? hexToRgb(accentColor) : palette.at(-1) ?? palette[0];
  const data = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const band = Math.floor(y / 4) % palette.length;
      const grain = random();
      const choice = grain > 0.88 ? (band + 1) % palette.length : band;
      const base = palette[choice];
      const dither = (x + y) % 5 === 0 ? -18 : (x * 3 + y * 5) % 11 === 0 ? 16 : 0;
      const accentMix = accentColor && random() > 0.968 ? 0.45 : 0;
      const color = accentMix > 0 ? mixColor(base, accent, accentMix) : base;

      writePixel(data, width, x, y, [
        clampChannel(color[0] + dither),
        clampChannel(color[1] + dither),
        clampChannel(color[2] + dither),
      ]);
    }
  }

  addBlockNoise(data, width, height, random);
  addScratchLines(data, width, height, random, accent);

  const texture = new DataTexture(data, width, height, RGBAFormat);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.needsUpdate = true;

  return texture;
}

function finalizeTexture(texture: DataTexture, repeat: [number, number]): Texture {
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.needsUpdate = true;

  return texture;
}

function addBlockNoise(
  data: Uint8Array,
  width: number,
  height: number,
  random: () => number,
): void {
  const blockCount = Math.floor((width * height) / 95);

  for (let block = 0; block < blockCount; block += 1) {
    const x = Math.floor(random() * width);
    const y = Math.floor(random() * height);
    const blockWidth = 1 + Math.floor(random() * 4);
    const blockHeight = 1 + Math.floor(random() * 3);
    const value = random() > 0.5 ? 22 : -24;

    for (let offsetY = 0; offsetY < blockHeight; offsetY += 1) {
      for (let offsetX = 0; offsetX < blockWidth; offsetX += 1) {
        adjustPixel(data, width, height, x + offsetX, y + offsetY, value);
      }
    }
  }
}

function addScratchLines(
  data: Uint8Array,
  width: number,
  height: number,
  random: () => number,
  accent: [number, number, number],
): void {
  const lineCount = Math.max(5, Math.floor(width / 5));

  for (let line = 0; line < lineCount; line += 1) {
    const y = Math.floor(random() * height);
    const startX = Math.floor(random() * width);
    const length = 2 + Math.floor(random() * 9);

    for (let offset = 0; offset < length; offset += 1) {
      const x = (startX + offset) % width;

      if (random() > 0.36) {
        writePixel(data, width, x, y, mixColor(readPixel(data, width, x, y), accent, 0.18));
      }
    }
  }
}

function adjustPixel(
  data: Uint8Array,
  width: number,
  height: number,
  x: number,
  y: number,
  value: number,
): void {
  if (x < 0 || x >= width || y < 0 || y >= height) return;

  const index = (y * width + x) * 4;
  data[index] = clampChannel(data[index] + value);
  data[index + 1] = clampChannel(data[index + 1] + value);
  data[index + 2] = clampChannel(data[index + 2] + value);
}

function writePixel(
  data: Uint8Array,
  width: number,
  x: number,
  y: number,
  color: [number, number, number],
): void {
  const index = (y * width + x) * 4;
  data[index] = color[0];
  data[index + 1] = color[1];
  data[index + 2] = color[2];
  data[index + 3] = 255;
}

function readPixel(data: Uint8Array, width: number, x: number, y: number): [number, number, number] {
  const index = (y * width + x) * 4;

  return [data[index], data[index + 1], data[index + 2]];
}

function mixColor(
  first: [number, number, number],
  second: [number, number, number],
  amount: number,
): [number, number, number] {
  return [
    clampChannel(first[0] * (1 - amount) + second[0] * amount),
    clampChannel(first[1] * (1 - amount) + second[1] * amount),
    clampChannel(first[2] * (1 - amount) + second[2] * amount),
  ];
}

function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const value = Number.parseInt(cleanHex, 16);

  return [
    (value >> 16) & 255,
    (value >> 8) & 255,
    value & 255,
  ];
}

function clampChannel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (1664525 * state + 1013904223) >>> 0;

    return state / 0xffffffff;
  };
}
