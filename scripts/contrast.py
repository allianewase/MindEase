"""WCAG contrast checker for the MindEase palette."""

def srgb_to_lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def luminance(hexstr):
    h = hexstr.lstrip('#')
    r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    return 0.2126*srgb_to_lin(r) + 0.7152*srgb_to_lin(g) + 0.0722*srgb_to_lin(b)

def ratio(fg, bg):
    l1, l2 = luminance(fg), luminance(bg)
    if l1 < l2:
        l1, l2 = l2, l1
    return (l1 + 0.05) / (l2 + 0.05)

P = {
    # brand teal
    'teal-50': '#F0F7F6', 'teal-100': '#DAEBE8', 'teal-200': '#B5D7D2',
    'teal-300': '#86BCB5', 'teal-400': '#559C95', 'teal-500': '#35807A',
    'teal-600': '#276661', 'teal-700': '#20524F', 'teal-800': '#1A4240',
    'teal-900': '#143433', 'teal-950': '#0C2322',
    # warm accent (encouragement only)
    'warm-50': '#FDF5F0', 'warm-100': '#FAE7DA', 'warm-200': '#F4CDB2',
    'warm-300': '#EBAC81', 'warm-400': '#E08B54', 'warm-500': '#CF6F35',
    'warm-600': '#B15828', 'warm-700': '#8E4522', 'warm-800': '#723921',
    'warm-900': '#5E301E',
    # crisis (the only red in the product)
    'crisis-50': '#FDF3F2', 'crisis-100': '#FBE3E1', 'crisis-200': '#F7C9C6',
    'crisis-300': '#EFA29D', 'crisis-400': '#E2726B', 'crisis-500': '#CE4B44',
    'crisis-600': '#B03832', 'crisis-700': '#8F2C28', 'crisis-800': '#742724',
    'crisis-900': '#602422',
    # warm-tinted neutrals
    'ink-50': '#FAF9F7', 'ink-100': '#F3F1ED', 'ink-200': '#E6E2DC',
    'ink-300': '#CFC9C0', 'ink-400': '#A8A199', 'ink-500': '#767069',
    'ink-600': '#5E5952', 'ink-700': '#46423D', 'ink-800': '#302D2A',
    'ink-900': '#1F1D1B', 'ink-950': '#141312',
    # dark-mode grounds
    'night-bg': '#101817', 'night-surface': '#17211F',
    'night-raised': '#1E2A28', 'night-border': '#2C3937',
    'white': '#FFFFFF',
}

CHECKS = [
    ('LIGHT', 'body text', 'ink-900', 'ink-50', 4.5),
    ('LIGHT', 'body text on card', 'ink-900', 'white', 4.5),
    ('LIGHT', 'secondary text', 'ink-600', 'ink-50', 4.5),
    ('LIGHT', 'muted text', 'ink-500', 'white', 4.5),
    ('LIGHT', 'link / brand text', 'teal-600', 'white', 4.5),
    ('LIGHT', 'primary button label', 'white', 'teal-600', 4.5),
    ('LIGHT', 'primary button hover', 'white', 'teal-700', 4.5),
    ('LIGHT', 'crisis pill label', 'white', 'crisis-600', 4.5),
    ('LIGHT', 'urgent badge', 'crisis-800', 'crisis-100', 4.5),
    ('LIGHT', 'topic chip', 'teal-800', 'teal-100', 4.5),
    ('LIGHT', 'encouragement text', 'warm-800', 'warm-100', 4.5),
    ('LIGHT', 'border vs page', 'ink-200', 'ink-50', 1.2),
    ('LIGHT', 'focus ring vs page', 'teal-600', 'ink-50', 3.0),

    ('DARK', 'body text', 'ink-100', 'night-bg', 4.5),
    ('DARK', 'body text on surface', 'ink-100', 'night-surface', 4.5),
    ('DARK', 'secondary text', 'ink-300', 'night-surface', 4.5),
    ('DARK', 'muted text', 'ink-400', 'night-surface', 3.0),
    ('DARK', 'link / brand text', 'teal-300', 'night-surface', 4.5),
    ('DARK', 'primary button label', 'teal-950', 'teal-300', 4.5),
    ('DARK', 'crisis pill label', 'white', 'crisis-600', 4.5),
    ('DARK', 'crisis text on dark', 'crisis-300', 'night-surface', 4.5),
    ('DARK', 'urgent badge', 'crisis-200', 'crisis-900', 4.5),
    ('DARK', 'topic chip', 'teal-200', 'teal-900', 4.5),
    ('DARK', 'encouragement text', 'warm-300', 'night-surface', 4.5),
    ('DARK', 'border vs surface', 'night-border', 'night-surface', 1.2),
    ('DARK', 'focus ring vs surface', 'teal-300', 'night-surface', 3.0),
]

fails = 0
mode = None
for m, label, fg, bg, target in CHECKS:
    if m != mode:
        mode = m
        print(f"\n=== {m} ===")
        print(f"{'pair':<26} {'fg':<12} {'bg':<14} {'ratio':>6}  {'need':>5}  ok")
    r = ratio(P[fg], P[bg])
    ok = r >= target
    if not ok:
        fails += 1
    print(f"{label:<26} {fg:<12} {bg:<14} {r:>6.2f}  {target:>5.1f}  {'PASS' if ok else 'FAIL'}")

print(f"\n{fails} failing pair(s)")
