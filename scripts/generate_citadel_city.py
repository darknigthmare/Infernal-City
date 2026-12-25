"""Render the Haven citadel seen from above: intact city, ruined city, night lights.

Deterministic height field -> shaded WebP. Requires numpy and Pillow.
Usage: python3 scripts/generate_citadel_city.py [output_dir]
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

OUT = 1536
N = 2304
EDGE = 0.94          # apothem of the octagonal rampart, half-frame units
PLAZA = 0.27         # clear centre, reserved for the animated core
S = math.sqrt(0.5)

axis = (np.arange(N, dtype=np.float32) + 0.5) / N * 2 - 1
X, Y = np.meshgrid(axis, axis)
RAD = np.hypot(X, Y)
OCT = np.maximum(np.maximum(np.abs(X), np.abs(Y)), (np.abs(X) + np.abs(Y)) * S)

STONE, WALL, SLATE, LEAD, COPPER, RUBBLE = range(6)
PALETTE = np.array([[46, 48, 56], [92, 94, 104], [62, 72, 92], [84, 82, 96], [58, 96, 98], [58, 50, 48]], np.float32) / 255


def blur(field, radius):
    image = Image.fromarray(field.astype(np.float32), "F")
    # Pillow has no float Gaussian: three box passes through cumulative sums.
    data = np.asarray(image)
    size = max(1, int(radius))
    kernel = 2 * size + 1
    for ax in (0, 1, 0, 1):
        pad = [(size + 1, size) if a == ax else (0, 0) for a in (0, 1)]
        total = np.cumsum(np.pad(data, pad, mode="edge"), axis=ax, dtype=np.float64)
        hi = np.take(total, np.arange(kernel, total.shape[ax]), axis=ax)
        lo = np.take(total, np.arange(0, total.shape[ax] - kernel), axis=ax)
        data = ((hi - lo) / kernel).astype(np.float32)
    return data


def value_noise(rng, cells):
    grid = rng.random((cells, cells)).astype(np.float32)
    return np.asarray(Image.fromarray(grid, "F").resize((N, N), Image.BICUBIC))


class City:
    def __init__(self):
        self.rng = np.random.default_rng(2612)
        self.h = np.zeros((N, N), np.float32)
        self.mat = np.zeros((N, N), np.uint8)
        self.tone = np.ones((N, N), np.float32)
        self.warm = np.zeros((N, N), np.float32)
        self.cyan = np.zeros((N, N), np.float32)

    def window(self, cx, cy, reach):
        lo = lambda c: max(0, int((c - reach + 1) / 2 * N))
        hi = lambda c: min(N, int((c + reach + 1) / 2 * N) + 2)
        return slice(lo(cy), hi(cy)), slice(lo(cx), hi(cx))

    def raise_to(self, box, height, mask, material, tone=1.0):
        rows, cols = box
        mask = mask & (height > self.h[rows, cols])
        self.h[rows, cols][mask] = height[mask]
        self.mat[rows, cols][mask] = material
        self.tone[rows, cols][mask] = tone[mask] if isinstance(tone, np.ndarray) else tone

    def house(self, cx, cy, half_u, half_v, angle, eaves, pitch, kind, material, tone):
        box = self.window(cx, cy, math.hypot(half_u, half_v) * 1.1)
        x, y = X[box] - cx, Y[box] - cy
        c, s = math.cos(angle), math.sin(angle)
        u, v = np.abs(x * c + y * s), np.abs(-x * s + y * c)
        inside = (u < half_u) & (v < half_v)
        if kind == "gable":
            rise = 1 - v / half_v
        elif kind == "hip":
            rise = np.minimum((half_v - v), (half_u - u)) / min(half_u, half_v)
        elif kind == "spire":
            rise = 1 - np.maximum(u / half_u, v / half_v)
        else:
            rise = np.where((u > half_u - 0.006) | (v > half_v - 0.006), 0.5, 0.12)
        courses = 0.92 + 0.16 * (np.floor(np.minimum(v, u if kind != "gable" else v) / 0.0042) % 2)
        self.raise_to(box, (eaves + pitch * rise).astype(np.float32), inside, material, (tone * courses).astype(np.float32))

    def tower(self, cx, cy, radius, height, material=LEAD, cone=0.1, crown=True):
        box = self.window(cx, cy, radius * 1.05)
        x, y = X[box] - cx, Y[box] - cy
        d = np.hypot(x, y) / radius
        merlon = (np.floor((np.arctan2(y, x) + math.pi) / (2 * math.pi) * 24) % 2) * 0.018
        body = np.where(d > 0.8, height + merlon, height - 0.02) if crown else np.full_like(d, height)
        self.raise_to(box, body.astype(np.float32), d < 1, WALL)
        self.raise_to(box, (height + cone * (1 - d / 0.66)).astype(np.float32), d < 0.66, material)

    def lamp(self, cx, cy, radius, power, layer="warm"):
        box = self.window(cx, cy, radius * 3)
        d2 = ((X[box] - cx) ** 2 + (Y[box] - cy) ** 2) / radius ** 2
        getattr(self, layer)[box] += power * np.exp(-d2 * 2)

    def cathedral(self, angle):
        r = 0.605
        cx, cy = math.cos(angle) * r, math.sin(angle) * r
        at = lambda du, dv: (cx + du * math.cos(angle) - dv * math.sin(angle), cy + du * math.sin(angle) + dv * math.cos(angle))
        self.house(cx, cy, 0.145, 0.07, angle, 0.10, 0.03, "flat", WALL, 0.9)
        self.house(cx, cy, 0.135, 0.036, angle, 0.17, 0.09, "gable", COPPER, 1.0)
        self.house(*at(0.035, 0), 0.034, 0.1, angle, 0.16, 0.09, "gable", COPPER, 1.0)
        self.house(*at(0.035, 0), 0.034, 0.034, angle, 0.26, 0.26, "spire", LEAD, 1.15)
        for side in (-1, 1):
            self.house(*at(-0.125, side * 0.047), 0.022, 0.022, angle, 0.24, 0.2, "spire", LEAD, 1.1)
            for step in range(5):
                self.house(*at(-0.08 + step * 0.045, side * 0.057), 0.005, 0.018, angle, 0.14, 0.0, "hip", WALL, 1.1)
                self.lamp(*at(-0.08 + step * 0.045, side * 0.04), 0.007, 1.0)

    def build(self):
        rng = self.rng
        # Outer rampart: two parapets, a lower wall walk and merlons.
        wall = (OCT < EDGE) & (OCT > 0.845)
        along = np.where(np.maximum(np.abs(X), np.abs(Y)) >= (np.abs(X) + np.abs(Y)) * S,
                         np.where(np.abs(X) > np.abs(Y), Y, X), (np.abs(X) - np.abs(Y)) * S)
        merlon = (np.floor((along + 2) / 0.014) % 2) * 0.02
        crest = np.where(OCT > EDGE - 0.014, 0.17 + merlon, np.where(OCT < 0.857, 0.165, 0.14))
        full = (slice(None), slice(None))
        self.raise_to(full, crest.astype(np.float32), wall, WALL)
        # Avenues stay open up to the gatehouses.
        avenue = np.minimum(np.abs(X), np.abs(Y)) < 0.036

        for sector in range(8):
            base = sector * math.pi / 4
            diagonal = sector % 2 == 1
            if diagonal:
                self.cathedral(base)
            c, s = math.cos(base), math.sin(base)
            depth = 0.375
            row = 0
            while depth < 0.80:
                half_v = rng.uniform(0.018, 0.027)
                limit = (depth + half_v) * math.tan(math.pi / 8) - 0.006
                cursor = -limit
                while cursor < limit - 0.02:
                    half_u = rng.uniform(0.016, 0.036)
                    mid = cursor + half_u
                    cursor += half_u * 2 + (0.004 if rng.random() < 0.72 else 0.016)
                    if mid + half_u > limit + 0.004:
                        break
                    if not diagonal and abs(mid) - half_u < 0.046:
                        continue
                    if diagonal and abs(mid) < 0.125 and 0.435 < depth < 0.775:
                        continue
                    if rng.random() < 0.06:
                        continue
                    cx, cy = c * (depth + half_v) - s * mid, s * (depth + half_v) + c * mid
                    material = [SLATE, SLATE, LEAD, SLATE, COPPER][rng.integers(5)]
                    kind = ["gable", "gable", "hip", "hip", "flat"][rng.integers(5)]
                    eaves = rng.uniform(0.055, 0.125)
                    turn = base + math.pi / 2 + rng.normal(0, 0.02)
                    self.house(cx, cy, half_u, half_v, turn, eaves, 0.045, kind, material, rng.uniform(0.72, 1.28))
                    if rng.random() < 0.3:
                        ox = rng.uniform(-0.6, 0.6) * half_u
                        self.house(cx - s * ox, cy + c * ox, 0.005, 0.005, turn, eaves + 0.06, 0.0, "hip", WALL, 0.8)
                    if rng.random() < 0.06:
                        self.tower(cx, cy, 0.017, eaves + 0.09, SLATE, 0.13, crown=False)
                    for _ in range(rng.integers(0, 4)):
                        lu = rng.uniform(-0.85, 0.85) * half_u
                        side = -half_v - 0.004 if rng.random() < 0.6 else half_v * rng.uniform(-0.5, 0.5)
                        self.lamp(cx - s * lu + c * side, cy + c * lu + s * side, rng.uniform(0.0035, 0.006), rng.uniform(0.5, 1.2))
                depth += half_v * 2 + (0.022 if row % 2 else 0.006)
                row += 1

        # Inner ring and its eight turrets.
        ring = (RAD > PLAZA) & (RAD < PLAZA + 0.045) & ~avenue
        self.raise_to(full, np.where(np.abs(RAD - PLAZA - 0.0225) > 0.016, 0.155, 0.135).astype(np.float32), ring, WALL)
        for k in range(8):
            a = math.pi / 8 + k * math.pi / 4
            self.tower(math.cos(a) * (PLAZA + 0.022), math.sin(a) * (PLAZA + 0.022), 0.03, 0.19, COPPER, 0.09)
        # Corner bastions on the octagon vertices, gatehouses on the four avenues.
        vertex = 0.885 / math.cos(math.pi / 8)
        for k in range(8):
            a = math.pi / 8 + k * math.pi / 4
            self.tower(math.cos(a) * vertex, math.sin(a) * vertex, 0.062, 0.24, SLATE, 0.14)
            self.lamp(math.cos(a) * vertex, math.sin(a) * vertex, 0.012, 1.3)
        for k in range(4):
            a = k * math.pi / 2
            c, s = math.cos(a), math.sin(a)
            self.house(c * 0.892, s * 0.892, 0.052, 0.075, a, 0.19, 0.05, "hip", LEAD, 1.0)
            for side in (-1, 1):
                self.tower(c * 0.89 - s * side * 0.088, s * 0.89 + c * side * 0.088, 0.036, 0.25, SLATE, 0.12)
            for step in range(8):
                for side in (-1, 1):
                    d = 0.36 + step * 0.063
                    self.lamp(c * d - s * side * 0.037, s * d + c * side * 0.037, 0.0055, 1.2, "cyan")
        self.cyan += 0.9 * np.exp(-((RAD - PLAZA - 0.022) / 0.004) ** 2) * ~avenue
        # Engraved plaza and paving.
        paving = value_noise(rng, 220) * 0.14 + value_noise(rng, 50) * 0.12
        joints = ((np.floor(X / 0.016) + np.floor(Y / 0.016)) % 2) * 0.06
        ground = self.mat == STONE
        self.tone[ground] *= (0.8 + paving + joints)[ground]
        for r in (0.10, 0.155, 0.21, 0.25):
            self.h[(np.abs(RAD - r) < 0.0028) & ground] -= 0.006
        return self

    def ruin(self):
        rng = np.random.default_rng(77)
        rough = value_noise(rng, 330) * 0.6 + value_noise(rng, 120) * 0.4
        self.fire = np.zeros((N, N), np.float32)
        for k in range(26):
            a = rng.uniform(0, 2 * math.pi)
            r = rng.uniform(0.4, 0.9)
            size = rng.uniform(0.04, 0.115)
            cx, cy = math.cos(a) * r, math.sin(a) * r
            d = np.hypot(X - cx, Y - cy) / size + (rough - 0.5) * 0.9
            hit = np.clip(1.25 - d, 0, 1)
            debris = 0.012 + rough * 0.05
            broken = hit > 0
            self.h[broken] = (self.h * (1 - hit) + np.minimum(self.h, debris) * hit)[broken]
            self.mat[(hit > 0.35)] = RUBBLE
            self.tone[broken] *= (1 - 0.55 * hit)[broken]
            self.warm *= 1 - np.clip(hit * 1.6, 0, 1)
            self.cyan *= 1 - np.clip(hit * 1.6, 0, 1)
            if k % 2 == 0:
                self.fire += np.clip(rough - 0.52, 0, 1) * 5 * np.exp(-((d / 0.55) ** 2))
        self.tone *= 0.86
        return self

    def shade(self):
        scale = N / 2
        height = self.h * scale * 0.62
        gy, gx = np.gradient(height)
        inv = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
        light = np.array([-0.55, -0.62, 0.56])
        diffuse = np.clip((-gx * light[0] - gy * light[1] + light[2]) * inv, 0, None)
        # Cast shadows: compare with the terrain met while marching to the light.
        shadow = np.zeros_like(height)
        slope = light[2] / math.hypot(light[0], light[1])
        for step in range(3, 150, 3):
            dx = int(round(-0.664 * step)); dy = int(round(-0.748 * step))
            met = np.roll(height, (-dy, -dx), (0, 1))
            shadow = np.maximum(shadow, np.clip((met - height - step * slope) / 5, 0, 1))
        occlusion = np.clip(1 - np.clip(blur(height, 16) - height, 0, None) / 75, 0.35, 1)
        grain = value_noise(np.random.default_rng(5), 700) * 0.22 + 0.89
        base = PALETTE[self.mat] * (self.tone * grain * occlusion)[..., None]
        sun = (diffuse * (1 - 0.82 * blur(shadow, 1)))[..., None]
        ambient = (0.42 + 0.3 * inv)[..., None] * np.array([0.72, 0.86, 1.12], np.float32)
        # Exposure matched to the dark terrain plates.
        return 0.86 * np.array([1.06, 1.0, 0.92], np.float32) * base * (sun * np.array([1.62, 1.55, 1.5], np.float32) + ambient)

    def lights(self):
        warm = np.clip(self.warm, 0, 1.6) + 1.1 * blur(np.clip(self.warm, 0, 1.5), 13)
        cyan = np.clip(self.cyan, 0, 1.2) + 0.6 * blur(np.clip(self.cyan, 0, 1.2), 14)
        return warm[..., None] * np.array([1.0, 0.58, 0.22]) + cyan[..., None] * np.array([0.1, 0.78, 0.92])


def save(rgb, alpha, path):
    rgba = np.dstack([np.clip(rgb, 0, 1), alpha])
    image = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").resize((OUT, OUT), Image.LANCZOS)
    image.save(path, "WEBP", quality=88, method=6)
    print(path, path.stat().st_size // 1024, "KiB")


def main():
    out = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "assets/environment/citadel")
    out.mkdir(parents=True, exist_ok=True)
    city = City().build()
    solid = np.clip((EDGE - OCT) * N / 4 + 0.5, 0, 1)
    solid = np.maximum(solid, (city.h > 0.1).astype(np.float32))
    ground_shadow = np.clip(1 - (OCT - EDGE) / 0.055, 0, 1) ** 2 * 0.6
    alpha = np.maximum(solid, ground_shadow)
    lights = np.clip(city.lights(), 0, 1)
    save(city.shade() * solid[..., None], alpha, out / "haven-city.webp")
    glow = lights.max(axis=2)
    save(lights / np.maximum(glow, 1e-4)[..., None], glow, out / "haven-city-lights.webp")
    city.ruin()
    fire = np.clip(city.fire, 0, 1.4)
    embers = (fire + 0.6 * blur(fire, 22))[..., None] * np.array([1.0, 0.33, 0.08])
    save((city.shade() + city.lights() * 0.5 + embers) * solid[..., None], alpha, out / "haven-city-ruined.webp")


if __name__ == "__main__":
    main()
