#!/usr/bin/env python3
"""WCAG AA contrast checker for tokens.json"""

import json
import sys
import colorsys

def hex_to_rgb(hex_color):
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def relative_luminance(rgb):
    r, g, b = [c / 255.0 for c in rgb]
    def channel(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = channel(r), channel(g), channel(b)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast_ratio(fg_hex, bg_hex):
    fg_lum = relative_luminance(hex_to_rgb(fg_hex))
    bg_lum = relative_luminance(hex_to_rgb(bg_hex))
    lighter = max(fg_lum, bg_lum)
    darker = min(fg_lum, bg_lum)
    return (lighter + 0.05) / (darker + 0.05)

def check_tokens(tokens_path):
    with open(tokens_path) as f:
        data = json.load(f)

    colors = data['color']
    pairs = data.get('pairs', [])

    failures = []
    warnings = []

    for pair in pairs:
        fg_key = pair['fg']
        bg_key = pair['bg']

        if fg_key not in colors or bg_key not in colors:
            warnings.append(f"Missing color: {fg_key} or {bg_key}")
            continue

        fg = colors[fg_key]['value']
        bg = colors[bg_key]['value']

        ratio = contrast_ratio(fg, bg)

        # Determine required ratio based on context
        # For text on background: 4.5:1 (AA), 3:1 for large text
        required = 4.5

        if ratio < required:
            failures.append(f"{fg_key} on {bg_key}: {ratio:.2f}:1 (need {required}:1)")
        elif ratio < 7.0:
            warnings.append(f"{fg_key} on {bg_key}: {ratio:.2f}:1 (AA only, not AAA)")

    print("=== WCAG AA Contrast Report ===\n")
    if failures:
        print("FAILURES:")
        for f in failures:
            print(f"  ✗ {f}")
    else:
        print("✓ All text/background pairs meet WCAG AA (4.5:1)")

    if warnings:
        print("\nWARNINGS:")
        for w in warnings:
            print(f"  ⚠ {w}")

    return len(failures) == 0

if __name__ == '__main__':
    path = sys.argv[1] if len(sys.argv) > 1 else 'tokens.json'
    ok = check_tokens(path)
    sys.exit(0 if ok else 1)