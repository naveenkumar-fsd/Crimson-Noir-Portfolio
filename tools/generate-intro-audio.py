"""
Generates the six ORIGINAL Crimson Noir intro sound effects (synthesised, no samples, no third-party audio).
Run:  python3 tools/generate-intro-audio.py     (needs numpy + ffmpeg)
Output: public/audio/intro-*.mp3  — replace any of them with your own file of the same name if you like.
"""
import subprocess, tempfile, os, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")

def t(d): return np.arange(int(SR * d)) / SR
def env_exp(n, k): return np.exp(-np.arange(n) / SR * k)
def noise(n): return rng.standard_normal(n)

def bandpass_fft(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

def lowpass(x, fc):
    return bandpass_fft(x, 0, fc)

def sweep_noise(d, f0, f1, q=0.25, steps=48):
    """noise whose band-pass centre glides f0 -> f1 (whoosh)"""
    n = int(SR * d); out = np.zeros(n); seg = n // steps
    base = noise(n)
    for i in range(steps):
        fc = f0 * (f1 / f0) ** (i / (steps - 1))
        s = slice(i * seg, (i + 1) * seg if i < steps - 1 else n)
        chunk = base[s]
        w = np.hanning(len(chunk) * 2)[: len(chunk)] if False else 1
        out[s] = bandpass_fft(chunk, fc * (1 - q), fc * (1 + q)) * w
    return out

def reverb(x, tail=0.9, wet=0.28):
    n = int(SR * tail)
    ir = noise(n) * np.exp(-np.arange(n) / SR * 6.0)
    ir = lowpass(ir, 4500)
    ir /= np.abs(ir).max()
    y = np.convolve(x, ir)[: len(x) + n] * wet
    y[: len(x)] += x
    return y

def fade(x, fi=0.01, fo=0.05):
    a, b = int(SR * fi), int(SR * fo)
    x = x.copy()
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x

def norm(x, peak=0.55):
    return x / (np.abs(x).max() + 1e-9) * peak

def pad(x, d):
    n = int(SR * d)
    return np.pad(x, (0, max(0, n - len(x))))[:n]

def write(name, x):
    x = np.clip(x, -1, 1)
    with tempfile.TemporaryDirectory() as td:
        wav = os.path.join(td, "a.wav")
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((x * 32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-codec:a", "libmp3lame", "-b:a", "128k",
                        os.path.join(OUT, name)], check=True)
    print("wrote", name, f"{len(x)/SR:.2f}s")

# 1. IRIS  (1.0s) — gear clicks + servo whir + metallic tick
d = 1.0; n = int(SR * d); x = np.zeros(n)
for k, at in enumerate([0.02, 0.12, 0.24, 0.38, 0.55]):
    i = int(at * SR); m = int(0.05 * SR)
    click = bandpass_fft(noise(m), 1800, 5200) * env_exp(m, 90)
    x[i:i + m] += click * (0.9 - k * 0.08)
tt = t(d); servo = np.sin(2 * np.pi * (90 + 160 * tt ** 1.5) * tt) * np.minimum(tt * 6, 1) * np.exp(-tt * 1.4)
x += servo * 0.25
ping = np.sin(2 * np.pi * 2350 * tt) * env_exp(n, 14) * (tt > 0.6); x += ping * 0.12
write("intro-iris.mp3", fade(norm(reverb(x, 0.5, 0.15)[:n])))

# 2. DIVE (2.0s) — deep tunnel whoosh rising
d = 2.0; n = int(SR * d); tt = t(d)
w = sweep_noise(d, 180, 2600, 0.35) * (np.sin(np.pi * tt / d) ** 1.4)
rumble = np.sin(2 * np.pi * (38 + 14 * tt) * tt) * (np.sin(np.pi * tt / d) ** 0.8) * 0.55
x = norm(w) * 0.8 + rumble * 0.6
write("intro-dive.mp3", fade(norm(x), 0.08, 0.25))

# 3. ENERGY (3.0s) — electrical build (0-2s) + crimson power-up pulse (2-3s)
d = 3.0; n = int(SR * d); tt = t(d)
f = 110 * (4 ** (np.minimum(tt, 2.0) / 2.0)) 
ph = 2 * np.pi * np.cumsum(f) / SR
saw = (2 * ((ph / (2 * np.pi)) % 1) - 1)
trem = 0.5 + 0.5 * np.sin(2 * np.pi * (6 + 18 * tt) * tt)
build = lowpass(saw, 3000) * trem * np.minimum(tt / 2.0, 1) ** 1.6 * (tt < 2.05)
crackle = (rng.random(n) > 0.9992 - 0.003 * tt / d).astype(float)
cr = np.zeros(n)
for i in np.nonzero(crackle)[0]:
    m = min(int(0.012 * SR), n - i); cr[i:i + m] += noise(m) * np.exp(-np.arange(m) / SR * 400)
pt = np.clip(tt - 2.0, 0, None)
pulse = np.sin(2 * np.pi * (70 + 520 * np.exp(-pt * 5)) * pt) * np.exp(-pt * 3.5) * (tt >= 2.0)
sub = np.sin(2 * np.pi * 48 * pt) * np.exp(-pt * 2.2) * (tt >= 2.0)
shimmer = bandpass_fft(noise(n), 2500, 7000) * np.exp(-pt * 6) * (tt >= 2.0) * 0.4
x = build * 0.45 + cr * 0.35 + pulse * 0.8 + sub * 0.7 + shimmer
write("intro-energy.mp3", fade(norm(reverb(x, 0.6, 0.2)[:n]), 0.05, 0.3))

# 4. REVERSE (1.0s) — rising reversed whoosh that cuts hard
d = 1.0; n = int(SR * d); tt = t(d)
w = sweep_noise(d, 2800, 220, 0.3)[::-1] * (tt / d) ** 2.2
w = sweep_noise(d, 3200, 300, 0.3) * (tt / d) ** 2.0
suck = np.sin(2 * np.pi * (900 * (1 - tt / d) ** 2 + 60) * tt) * (tt / d) ** 1.5 * 0.35
x = norm(w) * 0.85 + suck
write("intro-reverse.mp3", fade(norm(x), 0.02, 0.02))

# 5. LOGO IMPACT (1.0s) — metallic hit with inharmonic partials + sub thump
d = 1.0; n = int(SR * d); tt = t(d)
parts = [(520, 1.0, 7), (1130, 0.7, 9), (1870, 0.55, 11), (2910, 0.4, 14), (4210, 0.25, 18)]
metal = sum(a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt * k) for fr, a, k in parts)
tr = bandpass_fft(noise(n), 3000, 9000) * np.exp(-tt * 60)
sub = np.sin(2 * np.pi * (58 + 90 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 6)
x = metal * 0.45 + tr * 0.6 + sub * 0.9
write("intro-logo-impact.mp3", fade(norm(reverb(x, 0.7, 0.25)[:n + int(0.3 * SR)]), 0.002, 0.2))

# 6. NAME REVEAL (2.0s) — deep bass hit with short reverb tail
d = 2.0; n = int(SR * d); tt = t(d)
body = np.sin(2 * np.pi * (42 + 70 * np.exp(-tt * 14)) * tt) * np.exp(-tt * 2.1)
harm = np.sin(2 * np.pi * 84 * tt) * np.exp(-tt * 4) * 0.35
click = lowpass(noise(n), 900) * np.exp(-tt * 40) * 0.5
air = bandpass_fft(noise(n), 4000, 9000) * np.exp(-tt * 16) * 0.12
x = body + harm + click + air
write("intro-name-reveal.mp3", fade(norm(pad(reverb(x, 1.0, 0.3), d)), 0.002, 0.4))
