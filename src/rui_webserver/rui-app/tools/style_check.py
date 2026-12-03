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
"""Style check: color literals only in tokens.css, and Styles.js in step with it.

    python3 tools/style_check.py

Run from rui-app, or from anywhere: paths resolve relative to this file.
Exits 1 when any of these holds:

  1. A color literal appears in a .js or .css file under src/ other than
     src/styles/tokens.css: a hex color, rgb()/rgba()/hsl()/hsla(), or a CSS
     color keyword used as a style value. A line is allowed when it carries
     a trailing comment of the form  style-check-ignore: <reason>.
  2. A row in Styles.js -- the table Styles.vars and Styles.values are built
     from -- names a token tokens.css does not define, or its literal differs
     from that token's value in tokens.css.
  3. Styles.vars.color is not an exact mirror of the --nepi-color-* tokens:
     one row per token, keyed by the token name in camelCase.
  4. A palette token (--nepi-palette-*) is used anywhere but tokens.css and
     Styles.js. Everything else uses semantic tokens.
  5. A name that would silently fail in the browser: a var(--nepi-...) that
     tokens.css does not define, a Styles.vars.color.* or
     Styles.values.color.* key with no row in Styles.js, or a nepi- class
     name used in a .js file that no .css file defines. Write class names
     out in full in the code; a name assembled from pieces is not seen.
  6. A stylesheet that would not load: a .css file under src/ that no .js
     file imports, or an import of a .css file that does not exist.

It also prints the inline style attributes left in each file, for
information only; that count never fails the check.

A file the styling work may not edit cannot carry an ignore comment, so
its known lines are listed in PROTECTED_LINES below instead: the exact
line text, and why. A protected line is reported on every run; any other
literal in that file, or any change to the line, fails as usual. The list
is empty today.

The .js files checked are every .js file under src/, except the nepi_apps
components catkin installs there: a file whose header names the nepi_apps
repo is an installed copy, and is checked with --root instead. The .css
files checked are every .css file under src/.

    python3 tools/style_check.py --root ../../../../nepi_apps

checks the app components instead: every */rui/*.js and */rui/*.css under
that folder. Tokens, Styles.js and the shared classes still come from this
rui-app, because catkin installs each app's rui/ folder flat into src/ here
and the components are built with it. In this mode check 6 resolves a
stylesheet import against the app's own rui/ folder or src/, and a seventh
check fails when two files would land on the same name in that flat folder:
two apps' files, or an app file and a different rui-app file (an installed
copy identical to the app's own file is not a clash).

Standard library only; Python 3.6 or later.
"""

import argparse
import filecmp
import glob
import json
import os
import re
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import control_inventory  # noqa: E402

APP_DIR = control_inventory.APP_DIR
SRC_DIR = os.path.join(APP_DIR, 'src')
TOKENS_REL = 'src/styles/tokens.css'
STYLES_JS_REL = 'src/Styles.js'

# Files listed relative to a folder other than rui-app (--root), by path.
_bases = {}


def pathOf(rel):
    return os.path.join(_bases.get(rel, APP_DIR), rel)

# (file, exact stripped line text, reason). See the module docstring. Empty
# since Nepi_SDK.js's divider became className="nepi-divider".
PROTECTED_LINES = [
]

# The CSS color keywords (CSS Color Module Level 4), plus transparent.
COLOR_KEYWORDS = frozenset('''
aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond
blue blueviolet brown burlywood cadetblue chartreuse chocolate coral
cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid
darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey
darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod
gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki
lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon
lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue
lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen
mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin
navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod
palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon
sandybrown seagreen seashell sienna silver skyblue slateblue slategray
slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet
wheat white whitesmoke yellow yellowgreen transparent
'''.split())

# Properties and attributes whose value can carry a color, compared with
# case and dashes removed so that backgroundColor and background-color match.
COLOR_CONTEXTS = frozenset(x.replace('-', '').lower() for x in '''
color background backgroundColor border borderTop borderRight borderBottom
borderLeft borderColor borderTopColor borderRightColor borderBottomColor
borderLeftColor outline outlineColor boxShadow textShadow textDecoration
textDecorationColor caretColor columnRule columnRuleColor fill stroke
stopColor floodColor lightingColor bgcolor fillStyle strokeStyle shadowColor
'''.split())

HEX_COLOR = re.compile(r'(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])')
COLOR_FUNCTION = re.compile(r'\b(?:rgba?|hsla?)\s*\(', re.I)
KEYWORD_WORD = re.compile(r'(?<![\w-])([A-Za-z]+)(?![\w-])')
IGNORE_COMMENT = re.compile(r'(?://|/\*)\s*style-check-ignore:\s*\S')
PALETTE_REF = re.compile(r'--nepi-palette-[\w-]+')
TOKEN_DEF = re.compile(r'(--nepi-[\w-]+)\s*:\s*([^;]+);')
VAR_REF = re.compile(r'var\(\s*(--[\w-]+)\s*\)')
TOKEN_USE = re.compile(r'var\(\s*(--nepi-[\w-]+)')
COLOR_KEY_USE = re.compile(r'\bStyles\.(?:vars|values)\.color\.([A-Za-z_$][\w$]*)')
CLASS_USE = re.compile(r'(?<![\w-])(nepi-[A-Za-z0-9]+(?:[-_]+[A-Za-z0-9]+)*)')
CLASS_DEF = re.compile(r'\.(nepi-[A-Za-z0-9]+(?:[-_]+[A-Za-z0-9]+)*)')
ROW_GROUP = re.compile(r'^\s*const\s+(\w+)Rows\s*=\s*\{')
# The copyright header of a nepi_apps component (see is_installed_app_copy).
APP_COPY_MARK = re.compile(r'\(nepi_apps\) repo|github\.com/nepi-engine/nepi_apps\b')
ROW = re.compile(r'^\s*([A-Za-z_$][\w$]*)\s*:\s*\[\s*"(--nepi-[\w-]+)"\s*,\s*(?:"([^"]*)"|(-?[0-9.]+))\s*(?:,\s*"([a-z%]+)"\s*)?\]')
SINGLE_ROW = re.compile(r'^\s*const\s+(\w+)Row\s*=\s*\[\s*"(--nepi-[\w-]+)"\s*,\s*(?:"([^"]*)"|(-?[0-9.]+))\s*(?:,\s*"([a-z%]+)"\s*)?\]')


def find_color_literals(text, context=None):
    """Return the color literals in one string value, as a list of str.

    Hex colors and color functions count anywhere. A color keyword counts
    when it is the whole string, or when context names a property or
    attribute that takes a color and the keyword appears as a word.
    """
    found = [m.group(0) for m in HEX_COLOR.finditer(text)]
    found += [m.group(0).rstrip('( ') + '()' for m in COLOR_FUNCTION.finditer(text)]
    stripped = text.strip().lower()
    if stripped in COLOR_KEYWORDS:
        found.append(stripped)
    elif context is not None and context.replace('-', '').lower() in COLOR_CONTEXTS:
        found += [w.lower() for w in KEYWORD_WORD.findall(text) if w.lower() in COLOR_KEYWORDS]
    return found


def scan_js_colors(path):
    """Return [(line, literal)] for every color literal in a .js file."""
    hits = []

    def onString(text, line, context):
        for lit in find_color_literals(text, context):
            hits.append((line, lit))

    control_inventory.scan_file(path, onString)
    return hits


def stripCssComments(css):
    return re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), css, flags=re.S)


def scan_css_colors(path):
    """Return [(line, literal)] for every color literal in a .css file's declarations."""
    with open(path, encoding='utf-8', errors='replace') as f:
        css = stripCssComments(f.read())
    hits = []
    depth = 0
    start = 0
    for i, ch in enumerate(css):
        if ch == '{':
            depth += 1
            start = i + 1
        elif ch == '}' or ch == ';':
            if depth > 0:
                decl = css[start:i]
                if ':' in decl:
                    name, value = decl.split(':', 1)
                    name = name.strip()
                    offset = start + len(decl) - len(decl.lstrip())
                    for lit in find_color_literals(value, name if not name.startswith('--') else 'color'):
                        hits.append((css.count('\n', 0, offset) + 1, lit))
            if ch == '}':
                depth = max(0, depth - 1)
            start = i + 1
    return hits


def read_tokens(path):
    """Return {token: literal value} from tokens.css, with var() references resolved."""
    with open(path, encoding='utf-8') as f:
        css = stripCssComments(f.read())
    raw = dict((m.group(1), ' '.join(m.group(2).split())) for m in TOKEN_DEF.finditer(css))
    resolved = {}

    def resolve(name, seen):
        if name in resolved:
            return resolved[name]
        if name not in raw or name in seen:
            return None
        seen = seen | set([name])
        value = raw[name]
        for ref in VAR_REF.findall(value):
            sub = resolve(ref, seen)
            if sub is None:
                return None
            value = value.replace('var(%s)' % ref, sub)
        resolved[name] = value
        return value

    for name in raw:
        resolve(name, frozenset())
    return raw, resolved


def read_style_rows(path):
    """Return [(group, key, token, literal, line)] from the row tables in Styles.js."""
    rows = []
    group = None
    with open(path, encoding='utf-8') as f:
        for n, line in enumerate(f, 1):
            g = ROW_GROUP.match(line)
            if g:
                group = g.group(1)
                continue
            s = SINGLE_ROW.match(line)
            if s:
                rows.append((s.group(1), None, s.group(2), formatLiteral(s.group(3), s.group(4), s.group(5)), n))
                continue
            if group is not None:
                if line.strip().startswith('}'):
                    group = None
                    continue
                r = ROW.match(line)
                if r:
                    rows.append((group, r.group(1), r.group(2), formatLiteral(r.group(3), r.group(4), r.group(5)), n))
    return rows


def formatLiteral(string, number, unit):
    if string is not None:
        return string
    return '%s%s' % (number, unit or '')


def normalizeValue(value):
    return ' '.join(value.lower().split())


def camel_case(token, prefix):
    """Return the Styles.vars key for a token: --nepi-color-input-bg -> inputBg."""
    parts = token[len(prefix):].split('-')
    return parts[0] + ''.join(p[:1].upper() + p[1:] for p in parts[1:])


def is_installed_app_copy(path):
    """Return True for a nepi_apps component installed into src/.

    Each app's rui/ folder is installed flat into src/; its components carry
    the nepi_apps copyright header, and rui-app's own files never do.
    """
    with open(path, encoding='utf-8', errors='replace') as f:
        head = f.read(2000)
    return bool(APP_COPY_MARK.search(head))


def list_js_files():
    """Return every .js file under src/, relative to rui-app, except installed nepi_apps components."""
    return [rel for rel in control_inventory.list_app_sources() if not is_installed_app_copy(os.path.join(APP_DIR, rel))]


def list_css_files():
    """Return the rui-app-relative .css files under src/."""
    out = []
    for root, dirs, files in os.walk(SRC_DIR):
        dirs.sort()
        for f in sorted(files):
            if f.endswith('.css'):
                out.append(os.path.relpath(os.path.join(root, f), APP_DIR).replace(os.sep, '/'))
    return out


def readLines(path):
    with open(path, encoding='utf-8', errors='replace') as f:
        return f.read().split('\n')


def check_literals(js_files, css_files):
    """Return (failures, ignored) lists of 'path:line: literal' strings."""
    failures = []
    ignored = []
    protected = dict(((f, text), reason) for f, text, reason in PROTECTED_LINES)
    for rel, scanner in [(f, scan_js_colors) for f in js_files] + [(f, scan_css_colors) for f in css_files]:
        if rel == TOKENS_REL:
            continue
        path = pathOf(rel)
        if not os.path.exists(path):
            continue
        hits = scanner(path)
        if not hits:
            continue
        lines = readLines(path)
        for line, lit in hits:
            text = lines[line - 1] if 0 < line <= len(lines) else ''
            entry = '%s:%d: %s' % (rel, line, lit)
            if IGNORE_COMMENT.search(text):
                ignored.append(entry)
            elif (rel, text.strip()) in protected:
                ignored.append('%s (protected file: %s)' % (entry, protected[(rel, text.strip())]))
            else:
                failures.append(entry)
    return failures, ignored


def check_palette_refs(js_files, css_files):
    """Return 'path:line: token' for palette tokens used outside tokens.css and Styles.js."""
    out = []
    for rel in js_files + css_files:
        if rel in (TOKENS_REL, STYLES_JS_REL):
            continue
        path = pathOf(rel)
        if not os.path.exists(path):
            continue
        text = readLines(path)
        if rel.endswith('.css'):
            text = stripCssComments('\n'.join(text)).split('\n')
        for n, line in enumerate(text, 1):
            for m in PALETTE_REF.finditer(line):
                out.append('%s:%d: %s' % (rel, n, m.group(0)))
    return out


def check_rows():
    """Return failure strings for the Styles.js rows against tokens.css."""
    tokens_path = os.path.join(APP_DIR, TOKENS_REL)
    styles_path = os.path.join(APP_DIR, STYLES_JS_REL)
    if not os.path.exists(tokens_path):
        return ['%s does not exist' % TOKENS_REL]
    raw, resolved = read_tokens(tokens_path)
    rows = read_style_rows(styles_path)
    if not rows:
        return ['%s has no token rows (expected const ...Rows = { key: ["--nepi-...", value] })' % STYLES_JS_REL]
    out = []
    for group, key, token, literal, line in rows:
        where = '%s:%d' % (STYLES_JS_REL, line)
        if token not in resolved:
            out.append('%s: %s is not defined in %s' % (where, token, TOKENS_REL))
        elif normalizeValue(resolved[token]) != normalizeValue(literal):
            out.append('%s: %s is "%s" in Styles.js but "%s" in %s' % (where, token, literal, resolved[token], TOKENS_REL))
        if group == 'color':
            if not token.startswith('--nepi-color-'):
                out.append('%s: Styles.vars.color.%s points at %s, not a --nepi-color-* token' % (where, key, token))
            elif camel_case(token, '--nepi-color-') != key:
                out.append('%s: Styles.vars.color.%s should be named %s to mirror %s' % (where, key, camel_case(token, '--nepi-color-'), token))
    mirrored = set(r[2] for r in rows if r[0] == 'color')
    semantic = set(t for t in raw if t.startswith('--nepi-color-'))
    for token in sorted(semantic - mirrored):
        out.append('%s: %s has no Styles.vars.color row in %s' % (TOKENS_REL, token, STYLES_JS_REL))
    for group, key, token, literal, line in rows:
        if group == 'legacyColor' and not token.startswith('--nepi-palette-'):
            out.append('%s:%d: Styles.vars.colors.%s should point at a palette token' % (STYLES_JS_REL, line, key))
    return out


def defined_classes(css_files):
    """Return the set of nepi- class names that some .css file defines."""
    names = set()
    for rel in css_files:
        css = stripCssComments('\n'.join(readLines(pathOf(rel))))
        # Only selectors define classes, so drop every declaration block.
        selectors = re.sub(r'\{[^{}]*\}', ' ', css)
        names.update(CLASS_DEF.findall(selectors))
    return names


def check_names(js_files, css_files, class_css_files=None):
    """Return failure strings for tokens, color keys and classes that do not exist.

    Classes count as defined when any of class_css_files defines them
    (css_files when not given).
    """
    out = []
    tokens_path = os.path.join(APP_DIR, TOKENS_REL)
    tokens = read_tokens(tokens_path)[0] if os.path.exists(tokens_path) else {}
    color_keys = set(r[1] for r in read_style_rows(os.path.join(APP_DIR, STYLES_JS_REL)) if r[0] == 'color')
    classes = defined_classes(css_files if class_css_files is None else class_css_files)
    for rel in css_files:
        lines = stripCssComments('\n'.join(readLines(pathOf(rel)))).split('\n')
        for n, line in enumerate(lines, 1):
            for name in TOKEN_USE.findall(line):
                if name not in tokens:
                    out.append('%s:%d: var(%s) is not defined in %s' % (rel, n, name, TOKENS_REL))
    for rel in js_files:
        path = pathOf(rel)
        if not os.path.exists(path):
            continue
        strings = []
        control_inventory.scan_file(path, lambda text, line, context: strings.append((line, text)))
        for line, text in strings:
            for name in TOKEN_USE.findall(text):
                if name not in tokens:
                    out.append('%s:%d: var(%s) is not defined in %s' % (rel, line, name, TOKENS_REL))
            for name in CLASS_USE.findall(text):
                if name not in classes:
                    out.append('%s:%d: class %s is not defined in any .css file' % (rel, line, name))
        if rel != STYLES_JS_REL:
            for n, line in enumerate(readLines(path), 1):
                for key in COLOR_KEY_USE.findall(line):
                    if key not in color_keys:
                        out.append('%s:%d: Styles.vars.color.%s has no row in %s' % (rel, n, key, STYLES_JS_REL))
    return out


CSS_IMPORT = re.compile(r'''^\s*import\s+['"](\.{1,2}/[^'"]+\.css)['"]''', re.M)


def check_stylesheet_imports(css_files):
    """Return failure strings for stylesheets that are never imported or do not exist."""
    out = []
    imported = set()
    for root, dirs, files in os.walk(SRC_DIR):
        for f in files:
            if not f.endswith('.js'):
                continue
            path = os.path.join(root, f)
            with open(path, encoding='utf-8', errors='replace') as fh:
                text = fh.read()
            for ref in CSS_IMPORT.findall(text):
                target = os.path.normpath(os.path.join(root, ref))
                rel_target = os.path.relpath(target, APP_DIR).replace(os.sep, '/')
                if not os.path.exists(target):
                    out.append('%s imports %s, which does not exist' % (os.path.relpath(path, APP_DIR).replace(os.sep, '/'), ref))
                imported.add(rel_target)
    for rel in css_files:
        if rel not in imported:
            out.append('%s is not imported by any .js file, so its rules never load' % rel)
    return out


def list_root_files(root, extension=''):
    """Return every */rui/* file under root ending in extension, relative to root."""
    pattern = os.path.join(root, '*', 'rui', '*' + extension)
    out = sorted(os.path.relpath(p, root).replace(os.sep, '/') for p in glob.glob(pattern) if os.path.isfile(p))
    for rel in out:
        _bases[rel] = root
    return out


def check_root_stylesheet_imports(js_files, css_files):
    """Return failure strings for app stylesheets that never load or imports that resolve nowhere.

    Every app's rui/ folder is installed flat into src/, so an app component
    imports ./Name.css whether Name.css comes from its own rui/ folder,
    another app's, or rui-app itself.
    """
    out = []
    app_css = set(os.path.basename(rel) for rel in css_files)
    imported = set()
    for rel in js_files:
        with open(pathOf(rel), encoding='utf-8', errors='replace') as fh:
            text = fh.read()
        for ref in CSS_IMPORT.findall(text):
            name = ref[2:] if ref.startswith('./') else None
            if name in app_css:
                imported.add(name)
            elif not os.path.exists(os.path.normpath(os.path.join(SRC_DIR, ref))):
                out.append('%s imports %s, which neither an app rui/ folder nor src/ has' % (rel, ref))
    for rel in css_files:
        if os.path.basename(rel) not in imported:
            out.append('%s is not imported by any app component, so its rules never load' % rel)
    return out


def check_flat_names(files):
    """Return failure strings for app files that would land on one name in src/.

    Two apps' files with the same name clash, and so does an app file and a
    different file in src/. An identical copy in src/ is the app's own file,
    already installed, and is not a clash.
    """
    out = []
    seen = {}
    for rel in files:
        name = os.path.basename(rel)
        if name in seen:
            out.append('%s and %s are both installed as src/%s; one silently replaces the other' % (seen[name], rel, name))
        else:
            seen[name] = rel
        installed = os.path.join(SRC_DIR, name)
        if os.path.isfile(installed) and not filecmp.cmp(installed, pathOf(rel), shallow=False):
            out.append('%s is installed as src/%s, which is a different file there' % (rel, name))
    return out


def report_inline_styles(js_files):
    """Print the inline style attributes left per file; return the total."""
    counts = []
    for rel in js_files:
        path = pathOf(rel)
        if os.path.exists(path):
            n = control_inventory.scan_file(path)['style_attributes']
            if n:
                counts.append((n, rel))
    counts.sort(key=lambda x: (-x[0], x[1]))
    total = sum(n for n, _ in counts)
    print('Inline style attributes left (information only): %d in %d of %d files' % (total, len(counts), len(js_files)))
    for n, rel in counts:
        print('  %4d  %s' % (n, rel))
    return total


def main(argv=None):
    """Command-line entry point; returns the exit code."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--root', help='check every */rui/*.js and */rui/*.css under this folder (nepi_apps) instead of rui-app')
    args = parser.parse_args(argv)
    if args.root is None:
        js_files = list_js_files()
        css_files = list_css_files()
        class_css_files = css_files
    else:
        root = os.path.abspath(args.root)
        if not os.path.isdir(root):
            parser.error('--root %s is not a folder' % args.root)
        js_files = list_root_files(root, '.js')
        css_files = list_root_files(root, '.css')
        class_css_files = list_css_files() + css_files
    literal_failures, ignored = check_literals(js_files, css_files)
    row_failures = check_rows()
    palette_failures = check_palette_refs(js_files, css_files)
    name_failures = check_names(js_files, css_files, class_css_files)
    if args.root is None:
        import_failures = check_stylesheet_imports(css_files)
    else:
        import_failures = check_root_stylesheet_imports(js_files, css_files)
    report_inline_styles(js_files)
    print('')
    sections = [
        ('Color literals outside tokens.css', literal_failures),
        ('Styles.js rows against tokens.css', row_failures),
        ('Palette tokens used outside tokens.css and Styles.js', palette_failures),
        ('Tokens, color keys and classes that do not exist', name_failures),
        ('Stylesheets that would not load', import_failures),
    ]
    if args.root is not None:
        sections.append(('Files that would clash when installed flat into src/', check_flat_names(list_root_files(root))))
    for title, items in sections:
        print('%s: %d' % (title, len(items)))
        for item in items:
            print('  ' + item)
    print('Lines allowed by a style-check-ignore comment or as a protected line: %d' % len(ignored))
    for item in ignored:
        print('  ' + item)
    failed = sum(len(items) for _, items in sections)
    print('')
    print('style check: %s (%d problem%s; %d .js and %d .css files)' % (
        'FAIL' if failed else 'PASS', failed, '' if failed == 1 else 's', len(js_files), len(css_files)))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
