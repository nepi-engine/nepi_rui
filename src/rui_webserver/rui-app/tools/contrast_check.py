#
# Copyright (c) 2024 Numurus <https://www.numurus.com>.
#
# This file is part of nepi rui (nepi_rui) repo
# (see https://github.com/nepi-engine/nepi_rui)
#
# License: NEPI RUI repo source-code and NEPI Images that use this source-code
# are licensed under the "Numurus Software License",
# which can be found at: <https://numurus.com/wp-content/uploads/Numurus-Software-License-Terms.pdf>
#
# Redistributions in source code must retain this top-level comment block.
# Plagiarizing this software to sidestep the license obligations is illegal.
#
# Contact Information:
# ====================
# - mailto:nepi@numurus.com
#
"""Contrast check: every color pair the RUI draws meets WCAG 2.x AA.

    python3 tools/contrast_check.py

Run from rui-app, or from anywhere: paths resolve relative to this file.
It reads src/styles/tokens.css, resolves every --nepi-color-* role through
var() to its value, and checks each pair in tools/contrast-pairs.json:

  - "text" pairs need 4.5:1 (no RUI text is large in the WCAG sense);
  - "non-text" pairs (control boundaries, indicators, focus marks, slider
    tracks) need 3:1.

Ratios use WCAG 2.x relative luminance. A transparent background is
checked against the surface role, and a translucent color is composited
over what it sits on (a background over surface, a foreground over its
background). It prints every pair with its ratio and exits 1 if a pair is
below its threshold, names a role tokens.css does not define, or resolves
to a value it cannot read as a color.

To add a pair, add a line to contrast-pairs.json: kind, foreground and
background (role names without --nepi-color-), and where it is drawn.

Standard library only; Python 3.6 or later.
"""

import argparse
import json
import os
import re
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import style_check  # noqa: E402

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(TOOLS_DIR)
TOKENS_PATH = os.path.join(APP_DIR, 'src', 'styles', 'tokens.css')
PAIRS_PATH = os.path.join(TOOLS_DIR, 'contrast-pairs.json')
ROLE_PREFIX = '--nepi-color-'
TRANSPARENT_BACKDROP = 'surface'
THRESHOLDS = {'text': 4.5, 'non-text': 3.0}

HEX = re.compile(r'^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$')
RGB = re.compile(r'^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$', re.I)


def parse_color(value):
    """Return (r, g, b, a) for a hex, rgb()/rgba() or transparent value, or None.

    r, g and b are 0-255 and a is 0-1.
    """
    v = value.strip()
    if v.lower() == 'transparent':
        return (0.0, 0.0, 0.0, 0.0)
    m = HEX.match(v)
    if m:
        h = m.group(1)
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        a = int(h[6:8], 16) / 255.0 if len(h) == 8 else 1.0
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
    m = RGB.match(v)
    if m:
        a = float(m.group(4)) if m.group(4) is not None else 1.0
        return (float(m.group(1)), float(m.group(2)), float(m.group(3)), a)
    return None


def composite(top, under):
    """Return the opaque color of top drawn over the opaque color under."""
    a = top[3]
    return tuple(top[i] * a + under[i] * (1 - a) for i in range(3)) + (1.0,)


def luminance(color):
    """Return the WCAG 2.x relative luminance of an opaque (r, g, b, a) color."""
    def channel(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (channel(c) for c in color[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(fg, bg):
    """Return the WCAG 2.x contrast ratio of two opaque colors."""
    hi, lo = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def read_roles(path=TOKENS_PATH):
    """Return {role name without the prefix: resolved value} from tokens.css."""
    raw, resolved = style_check.read_tokens(path)
    return dict((t[len(ROLE_PREFIX):], resolved.get(t)) for t in raw if t.startswith(ROLE_PREFIX))


def read_pairs(path=PAIRS_PATH):
    """Return the list of pair dicts from contrast-pairs.json."""
    with open(path, encoding='utf-8') as f:
        return json.load(f)['pairs']


def resolveColor(roles, name):
    if name not in roles:
        return None, 'unknown role %s' % name
    color = parse_color(roles[name] or '')
    if color is None:
        return None, 'role %s is "%s", which is not a color this check reads' % (name, roles[name])
    return color, None


def check_pairs(roles, pairs):
    """Check every pair; return (results, problems).

    results is a list of (pair, ratio, threshold, ok); problems lists pairs
    that could not be checked at all.
    """
    results = []
    problems = []
    backdrop, err = resolveColor(roles, TRANSPARENT_BACKDROP)
    if err or backdrop[3] < 1:
        backdrop = None
        problems.append('the %s role must be an opaque color: transparent backgrounds are checked against it' % TRANSPARENT_BACKDROP)
    for pair in pairs:
        kind = pair.get('kind')
        if kind not in THRESHOLDS:
            problems.append('%s on %s: unknown kind %r' % (pair.get('foreground'), pair.get('background'), kind))
            continue
        fg, ferr = resolveColor(roles, pair.get('foreground'))
        bg, berr = resolveColor(roles, pair.get('background'))
        if ferr or berr:
            problems.append('%s on %s: %s' % (pair.get('foreground'), pair.get('background'), ferr or berr))
            continue
        if bg[3] < 1:
            if backdrop is None:
                problems.append('%s on %s: translucent background, and no %s to check it against' % (
                    pair['foreground'], pair['background'], TRANSPARENT_BACKDROP))
                continue
            bg = composite(bg, backdrop)
        if fg[3] < 1:
            fg = composite(fg, bg)
        ratio = contrast_ratio(fg, bg)
        threshold = THRESHOLDS[kind]
        results.append((pair, ratio, threshold, ratio >= threshold))
    return results, problems


def main(argv=None):
    """Command-line entry point; returns the exit code."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--tokens', default=TOKENS_PATH, help='tokens.css to read (default: src/styles/tokens.css)')
    parser.add_argument('--pairs', default=PAIRS_PATH, help='pairs file (default: tools/contrast-pairs.json)')
    args = parser.parse_args(argv)
    roles = read_roles(args.tokens)
    pairs = read_pairs(args.pairs)
    results, problems = check_pairs(roles, pairs)
    below = [r for r in results if not r[3]]
    for pair, ratio, threshold, ok in results:
        print('%-5s %6.2f:1 (needs %.1f)  %-8s %s on %s -- %s' % (
            'PASS' if ok else 'FAIL', ratio, threshold, pair['kind'], pair['foreground'], pair['background'], pair.get('where', '')))
    for p in problems:
        print('ERROR ' + p)
    print('')
    if results:
        lowest = min(results, key=lambda r: r[1] / r[2])
        print('Lowest against its threshold: %s on %s, %.2f:1 (needs %.1f)' % (
            lowest[0]['foreground'], lowest[0]['background'], lowest[1], lowest[2]))
    failed = len(below) + len(problems)
    print('contrast check: %s (%d pairs; %d pass, %d below threshold, %d not checkable)' % (
        'FAIL' if failed else 'PASS', len(pairs), len(results) - len(below), len(below), len(pairs) - len(results)))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
