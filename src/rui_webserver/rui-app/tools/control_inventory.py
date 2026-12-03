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
"""Control inventory: evidence that a styling change left the RUI's controls alone.

For every .js file it covers, this records, in source order:

  - each JSX element's tag name and nesting depth
  - every attribute, with its source text (spread attributes included,
    under the name "..."); style and className are not recorded, and
    attributes whose names end in Style (handleStyle, labelStyle, ...)
    are recorded but ignored when comparing
  - every non-empty JSX text node, with whitespace collapsed
  - every string literal at the top level of a child expression container,
    such as {"App Info"} or {on ? "On" : "Off"}, because that is how most
    visible text in the RUI is written (kind "string")

plus each file's brace, bracket and parenthesis balance and any JSX tag
nesting errors, so a broken edit shows up without a build.

    python3 tools/control_inventory.py --write    write the baseline (once)
    python3 tools/control_inventory.py --check    compare the sources with it

--check prints every difference and exits 1 if there are any. Line numbers
are printed to help read the output but are never compared, because a style
edit moves lines.

Deliberate control changes are listed in tools/control-inventory.expected.json:
for each file, the exact elements expected to be added or removed, each with
a reason. A difference that matches an entry prints as EXPECTED and does not
fail; any other difference does. A .js file under src/ that the baseline does
not list prints as NEW, for information, and is not checked.

The same checks run on another folder of RUI components with --root, which
covers every */rui/*.js under that folder (the app components in nepi_apps)
and needs its own baseline:

    python3 tools/control_inventory.py --root ../../../../nepi_apps \\
        --baseline ../../../../nepi_apps/rui_control_inventory.baseline.json --check

With --root the expected-differences file is not read: a styling change to
those components must leave them at 0 differences.

The scanner is not a JavaScript parser. It skips strings, template literals
(including nested ${...}), regular expressions and comments, and recognizes
JSX where an expression can start. It only needs to be consistent: the same
source always gives the same inventory, so any change outside the style and
className attributes shows up as a difference. Where it cannot make sense of
the source it records a warning, and warnings are compared too.

JSX nested inside an attribute value is recorded as its own elements, and the
attribute's text shows it as <JSX>. That way a style edit on the nested
element does not change the outer attribute, while the nested element's own
attributes are still checked.

Standard library only; Python 3.6 or later. Run from rui-app, or from
anywhere: paths resolve relative to this file.
"""

import argparse
import bisect
import difflib
import glob
import json
import os
import re
import subprocess
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(TOOLS_DIR)
BASELINE_PATH = os.path.join(TOOLS_DIR, 'control-inventory.baseline.json')
EXPECTED_PATH = os.path.join(TOOLS_DIR, 'control-inventory.expected.json')
SKIPPED_ATTRIBUTES = ('style', 'className')
# Attributes whose names end in this are styling props of a component
# (handleStyle, trackStyle, railStyle, labelStyle): recorded, never compared.
IGNORED_ATTRIBUTE_SUFFIX = 'Style'
JSX_PLACEHOLDER = '<JSX>'

# After one of these words an expression starts, so "/" opens a regular
# expression and "<" opens JSX.
EXPRESSION_KEYWORDS = frozenset([
    'return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void',
    'throw', 'case', 'do', 'else', 'yield', 'await', 'extends', 'default'])

# Longest first, so the scanner always takes the whole operator.
PUNCTUATORS = sorted([
    '>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '=>', '==', '!=',
    '<=', '>=', '&&', '||', '??', '++', '--', '+=', '-=', '*=', '%=', '&=',
    '|=', '^=', '**', '<<', '>>', '+', '-', '*', '%', '&', '|', '^', '!', '~',
    '?', ':', ';', ',', '=', '<', '>', '@', '#'], key=len, reverse=True)

IDENT_START = re.compile(r'[A-Za-z_$]')
IDENT = re.compile(r'[A-Za-z_$][\w$]*')
JSX_NAME = re.compile(r'[A-Za-z_$][\w$.:\-]*')
NUMBER = re.compile(r'0[xXoObB][0-9a-fA-F_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?')
WHITESPACE = ' \t\r\n\f\v﻿ '

# Assigning a string to one of these properties is styling.
STYLE_ASSIGN_TARGETS = frozenset(['fillStyle', 'strokeStyle', 'shadowColor'])


class Scanner(object):
    """Walk one JavaScript/JSX source and collect its control inventory.

    on_string, if given, is called as on_string(text, line, context) for
    every string literal and every static part of a template literal, where
    context is the property or attribute the string is the value of (for
    example "color" in {color: 'red'} or in el.style.color = 'red'), or None.
    tools/style_check.py uses it to find color literals.
    """

    def __init__(self, text, on_string=None):
        self.src = text
        self.n = len(text)
        self.pos = 0
        self.lineStarts = [0] + [m.end() for m in re.finditer('\n', text)]
        self.events = []
        self.balance = {'braces': 0, 'brackets': 0, 'parens': 0}
        self.underflow = []
        self.jsxErrors = []
        self.warnings = []
        self.jsxStack = []
        self.captures = []
        self.childContainers = []
        self.lastSig = 'start'
        self.recent = []
        self.contexts = [self.newContext()]
        self.styleCount = 0
        self.onString = on_string

    def scan(self):
        """Scan the whole source and return its inventory as a dict."""
        while self.pos < self.n:
            self.scanJs(False)
            if self.pos < self.n:
                # A stray closing brace at the top level: scanJs returned
                # early. Note it and carry on so the rest is still covered.
                self.warn('unmatched } at the top level')
        for tag, line in self.jsxStack:
            self.jsxErrors.append({'error': '<%s> is never closed' % tag, 'line': line})
        return {
            'balance': self.balance,
            'underflow': sorted(set(self.underflow)),
            'jsx_errors': self.jsxErrors,
            'warnings': self.warnings,
            'style_attributes': self.styleCount,
            'events': self.events,
        }

    # ---- bookkeeping -------------------------------------------------

    def lineOf(self, pos):
        return bisect.bisect_right(self.lineStarts, pos)

    def warn(self, message, pos=None):
        self.warnings.append({'warning': message, 'line': self.lineOf(self.pos if pos is None else pos)})

    def openBracket(self, kind):
        self.balance[kind] += 1

    def closeBracket(self, kind):
        self.balance[kind] -= 1
        if self.balance[kind] < 0:
            self.underflow.append(kind)

    def newContext(self, prop=None, inStyle=False):
        return {'prop': prop, 'ternary': 0, 'assignLine': None, 'inStyle': inStyle}

    # Parentheses, brackets and ${...} sit inside the value they belong to,
    # so they inherit its property; a new { starts a fresh object. Anything
    # inside the value of a style or className key stays marked inStyle.
    def pushContext(self, inherit=False, prop=None):
        parent = self.contexts[-1] if self.contexts else None
        parentProp = self.currentContext() if parent is not None else None
        inStyle = bool(parent is not None and (parent['inStyle'] or parentProp in SKIPPED_ATTRIBUTES))
        if inherit:
            prop = parentProp
        self.contexts.append(self.newContext(prop, inStyle or prop in SKIPPED_ATTRIBUTES))

    def popContext(self):
        if len(self.contexts) > 1:
            self.contexts.pop()

    def remember(self, kind, text):
        self.recent.append((kind, text))
        if len(self.recent) > 4:
            del self.recent[0]

    def currentContext(self):
        ctx = self.contexts[-1]
        if ctx['assignLine'] is not None and ctx['assignLine'] != self.lineOf(self.pos):
            ctx['prop'] = None
            ctx['assignLine'] = None
        return ctx['prop']

    def emitString(self, text, line, context=None):
        if self.onString is not None:
            self.onString(text, line, context if context is not None else self.currentContext())

    # A string directly inside a child {...} container -- not inside a
    # nested element's tag, and not a style or className value -- is text
    # the element renders.
    def noteChildString(self, text, line):
        ctx = self.contexts[-1]
        if ctx['inStyle'] or self.currentContext() in SKIPPED_ATTRIBUTES:
            return
        if self.childContainers and self.childContainers[-1] == len(self.jsxStack):
            text = ' '.join(text.split())
            if text:
                self.events.append({'kind': 'string', 'text': text, 'depth': len(self.jsxStack), 'line': line})

    def notePunct(self, p):
        ctx = self.contexts[-1]
        if p == '?':
            ctx['ternary'] += 1
        elif p == ':':
            if ctx['ternary'] > 0:
                ctx['ternary'] -= 1
            elif self.recent and self.recent[-1][0] in ('ident', 'string'):
                ctx['prop'] = self.recent[-1][1]
                ctx['assignLine'] = None
        elif p in (',', ';'):
            ctx['prop'] = None
            ctx['ternary'] = 0
            ctx['assignLine'] = None
        elif p == '=':
            r = self.recent
            if len(r) >= 3 and r[-1][0] == 'ident' and r[-2] == ('punct', '.') and r[-3] == ('ident', 'style'):
                ctx['prop'] = r[-1][1]
                ctx['assignLine'] = self.lineOf(self.pos)
            elif len(r) >= 2 and r[-1][0] == 'ident' and r[-1][1] in STYLE_ASSIGN_TARGETS and r[-2] == ('punct', '.'):
                ctx['prop'] = r[-1][1]
                ctx['assignLine'] = self.lineOf(self.pos)
        self.remember('punct', p)

    def noteJsxSpan(self, start, end, depth):
        if self.captures and self.captures[-1]['base'] == depth:
            self.captures[-1]['spans'].append((start, end))

    # ---- JavaScript ----------------------------------------------------

    def scanJs(self, untilBrace):
        src = self.src
        depth = 0
        while self.pos < self.n:
            c = src[self.pos]
            if c in WHITESPACE:
                self.pos += 1
                continue
            two = src[self.pos:self.pos + 2]
            if two == '//':
                self.skipLineComment()
                continue
            if two == '/*':
                self.skipBlockComment()
                continue
            if c == '/':
                if self.lastSig in ('op', 'keyword', 'start') and self.readRegex():
                    self.lastSig = 'value'
                    self.remember('regex', '')
                    continue
                self.pos += 2 if two == '/=' else 1
                self.lastSig = 'op'
                self.notePunct('/')
                continue
            if c == '"' or c == "'":
                line = self.lineOf(self.pos)
                text = self.readString(c)
                self.emitString(text, line)
                self.noteChildString(text, line)
                self.lastSig = 'value'
                self.remember('string', text)
                continue
            if c == '`':
                self.readTemplate()
                self.lastSig = 'value'
                self.remember('template', '')
                continue
            if c == '<' and self.lastSig in ('op', 'keyword', 'start') and self.jsxStartsHere():
                self.parseElement()
                self.lastSig = 'value'
                self.remember('jsx', '')
                continue
            if c == '{':
                self.openBracket('braces')
                self.pos += 1
                depth += 1
                self.pushContext()
                self.lastSig = 'op'
                self.remember('punct', '{')
                continue
            if c == '}':
                self.closeBracket('braces')
                self.pos += 1
                self.popContext()
                if untilBrace and depth == 0:
                    return
                depth -= 1
                if depth < 0:
                    # Only reachable at the top level: let scan() note it.
                    return
                self.lastSig = 'value'
                self.remember('punct', '}')
                continue
            if c == '(' or c == '[':
                self.openBracket('parens' if c == '(' else 'brackets')
                self.pos += 1
                self.pushContext(inherit=True)
                self.lastSig = 'op'
                self.remember('punct', c)
                continue
            if c == ')' or c == ']':
                self.closeBracket('parens' if c == ')' else 'brackets')
                self.pos += 1
                self.popContext()
                self.lastSig = 'value'
                self.remember('punct', c)
                continue
            if IDENT_START.match(c):
                m = IDENT.match(src, self.pos)
                word = m.group(0)
                self.pos = m.end()
                if self.lastSig == 'dot':
                    self.lastSig = 'value'
                elif word in EXPRESSION_KEYWORDS:
                    self.lastSig = 'keyword'
                else:
                    self.lastSig = 'value'
                self.remember('ident', word)
                continue
            if c.isdigit() or (c == '.' and src[self.pos + 1:self.pos + 2].isdigit()):
                m = NUMBER.match(src, self.pos)
                self.pos = m.end() if (m and m.end() > self.pos) else self.pos + 1
                self.lastSig = 'value'
                self.remember('number', '')
                continue
            if c == '.' and not src.startswith('...', self.pos):
                self.pos += 1
                self.lastSig = 'dot'
                self.remember('punct', '.')
                continue
            p = self.readPunct()
            if p is None:
                self.warn('unexpected character %r' % c)
                self.pos += 1
                continue
            # A postfix ++/-- ends a value; anything else expects one next.
            self.lastSig = 'value' if p in ('++', '--') else 'op'
            self.notePunct(p)
        if untilBrace:
            self.warn('unterminated {...} expression')

    def readPunct(self):
        for p in PUNCTUATORS:
            if self.src.startswith(p, self.pos):
                self.pos += len(p)
                return p
        return None

    def skipLineComment(self):
        end = self.src.find('\n', self.pos)
        self.pos = self.n if end < 0 else end

    def skipBlockComment(self):
        end = self.src.find('*/', self.pos + 2)
        if end < 0:
            self.warn('unterminated /* comment')
            self.pos = self.n
        else:
            self.pos = end + 2

    def readRegex(self):
        src = self.src
        i = self.pos + 1
        inClass = False
        while i < self.n:
            ch = src[i]
            if ch == '\\':
                i += 2
                continue
            if ch == '\n':
                return False
            if inClass:
                if ch == ']':
                    inClass = False
            elif ch == '[':
                inClass = True
            elif ch == '/':
                i += 1
                while i < self.n and src[i].isalpha():
                    i += 1
                self.pos = i
                return True
            i += 1
        return False

    def readString(self, quote):
        src = self.src
        start = self.pos
        i = start + 1
        while i < self.n:
            ch = src[i]
            if ch == '\\':
                i += 2
                continue
            if ch == quote:
                self.pos = i + 1
                return src[start + 1:i]
            if ch == '\n':
                self.warn('unterminated string', start)
                self.pos = i
                return src[start + 1:i]
            i += 1
        self.warn('unterminated string', start)
        self.pos = self.n
        return src[start + 1:]

    def readTemplate(self):
        src = self.src
        start = self.pos
        i = start + 1
        chunk = i
        while i < self.n:
            ch = src[i]
            if ch == '\\':
                i += 2
                continue
            if ch == '`':
                self.emitString(src[chunk:i], self.lineOf(chunk))
                self.noteChildString(src[chunk:i], self.lineOf(chunk))
                self.pos = i + 1
                return
            if ch == '$' and src[i + 1:i + 2] == '{':
                self.emitString(src[chunk:i], self.lineOf(chunk))
                self.noteChildString(src[chunk:i], self.lineOf(chunk))
                self.pos = i + 2
                self.openBracket('braces')
                self.pushContext(inherit=True)
                saved = self.lastSig
                self.lastSig = 'start'
                self.scanJs(True)
                self.lastSig = saved
                i = self.pos
                chunk = i
                continue
            i += 1
        self.warn('unterminated template literal', start)
        self.pos = self.n

    # ---- JSX -----------------------------------------------------------

    def jsxStartsHere(self):
        nxt = self.src[self.pos + 1:self.pos + 2]
        return nxt == '>' or bool(nxt and IDENT_START.match(nxt))

    def skipJsxSpace(self):
        src = self.src
        while self.pos < self.n:
            c = src[self.pos]
            if c in WHITESPACE:
                self.pos += 1
            elif src.startswith('//', self.pos):
                self.skipLineComment()
            elif src.startswith('/*', self.pos):
                self.skipBlockComment()
            else:
                return

    def parseElement(self):
        src = self.src
        start = self.pos
        line = self.lineOf(start)
        self.pos += 1
        if src[self.pos:self.pos + 1] == '>':
            tag = ''
        else:
            m = JSX_NAME.match(src, self.pos)
            if not m:
                self.warn('unreadable JSX tag', start)
                return
            tag = m.group(0)
            self.pos = m.end()
        depth = len(self.jsxStack)
        event = {'kind': 'element', 'tag': tag, 'depth': depth, 'attrs': [], 'line': line}
        self.events.append(event)
        self.jsxStack.append((tag, line))
        selfClosing = self.parseAttributes(event)
        if selfClosing:
            self.jsxStack.pop()
        elif selfClosing is False:
            self.parseChildren(tag)
        self.noteJsxSpan(start, self.pos, depth)

    def parseAttributes(self, event):
        src = self.src
        while True:
            self.skipJsxSpace()
            if self.pos >= self.n:
                self.warn('unterminated JSX tag <%s' % event['tag'])
                return None
            c = src[self.pos]
            if c == '/' and src[self.pos + 1:self.pos + 2] == '>':
                self.pos += 2
                return True
            if c == '>':
                self.pos += 1
                return False
            if c == '{':
                event['attrs'].append(['...', self.captureExpression()])
                continue
            m = JSX_NAME.match(src, self.pos)
            if not m:
                self.warn('unexpected %r in JSX tag <%s' % (c, event['tag']))
                self.pos += 1
                continue
            name = m.group(0)
            self.pos = m.end()
            self.skipJsxSpace()
            value = None
            if src[self.pos:self.pos + 1] == '=':
                self.pos += 1
                self.skipJsxSpace()
                v = src[self.pos:self.pos + 1]
                if v == '"' or v == "'":
                    value = self.readJsxString(v, name)
                elif v == '{':
                    value = self.captureExpression(name)
                elif v == '<':
                    self.captures.append({'base': len(self.jsxStack), 'spans': []})
                    self.parseElement()
                    self.captures.pop()
                    value = JSX_PLACEHOLDER
                else:
                    self.warn('no value after %s= in <%s' % (name, event['tag']))
            if name in SKIPPED_ATTRIBUTES:
                if name == 'style':
                    self.styleCount += 1
                continue
            event['attrs'].append([name, value])

    def readJsxString(self, quote, name):
        src = self.src
        start = self.pos
        end = src.find(quote, start + 1)
        if end < 0:
            self.warn('unterminated attribute string for %s' % name, start)
            self.pos = self.n
            return src[start:]
        self.pos = end + 1
        self.emitString(src[start + 1:end], self.lineOf(start), name)
        return src[start:end + 1]

    def captureExpression(self, prop=None):
        start = self.pos
        self.pos += 1
        self.openBracket('braces')
        self.pushContext(prop=prop)
        capture = {'base': len(self.jsxStack), 'spans': []}
        self.captures.append(capture)
        saved = self.lastSig
        self.lastSig = 'start'
        self.scanJs(True)
        self.lastSig = saved
        self.captures.pop()
        text = self.src[start:self.pos]
        for s, e in reversed(capture['spans']):
            text = text[:s - start] + JSX_PLACEHOLDER + text[e - start:]
        return text

    def parseChildren(self, tag):
        src = self.src
        while self.pos < self.n:
            i = self.pos
            j = i
            while j < self.n and src[j] != '<' and src[j] != '{':
                j += 1
            if j > i:
                self.emitText(src[i:j], i)
                self.pos = j
            if self.pos >= self.n:
                return
            if src[self.pos] == '{':
                self.pos += 1
                self.openBracket('braces')
                self.pushContext()
                self.childContainers.append(len(self.jsxStack))
                saved = self.lastSig
                self.lastSig = 'start'
                self.scanJs(True)
                self.lastSig = saved
                self.childContainers.pop()
                continue
            k = self.pos + 1
            while k < self.n and src[k] in WHITESPACE:
                k += 1
            if src[k:k + 1] == '/':
                closeLine = self.lineOf(self.pos)
                self.pos = k + 1
                self.skipJsxSpace()
                m = JSX_NAME.match(src, self.pos)
                name = ''
                if m:
                    name = m.group(0)
                    self.pos = m.end()
                self.skipJsxSpace()
                if src[self.pos:self.pos + 1] == '>':
                    self.pos += 1
                else:
                    self.warn('malformed closing tag </%s' % name)
                openTag, openLine = self.jsxStack.pop()
                if openTag != name:
                    self.jsxErrors.append({
                        'error': '</%s> closes <%s>' % (name, openTag),
                        'line': closeLine})
                return
            if self.jsxStartsHere():
                self.parseElement()
            else:
                self.warn('stray < in JSX children of <%s' % tag)
                self.pos += 1

    def emitText(self, raw, pos):
        text = ' '.join(raw.split())
        if text:
            self.events.append({'kind': 'text', 'text': text, 'depth': len(self.jsxStack), 'line': self.lineOf(pos)})


def scan_file(path, on_string=None):
    """Return the inventory dict for one source file."""
    with open(path, encoding='utf-8', errors='replace') as f:
        text = f.read()
    return Scanner(text, on_string).scan()


def list_tracked_sources():
    """Return the tracked .js files under src/, relative to rui-app.

    Uses git when it is available; otherwise falls back to every .js file
    under src/ and says so on stderr.
    """
    try:
        out = subprocess.check_output(
            ['git', 'ls-files', '--', 'src'], cwd=APP_DIR,
            stderr=subprocess.DEVNULL, universal_newlines=True)
        files = sorted(f for f in out.splitlines() if f.endswith('.js'))
        if files:
            return files
    except (OSError, subprocess.CalledProcessError):
        pass
    sys.stderr.write('control_inventory: git is not available; using every .js file under src/\n')
    pattern = os.path.join(APP_DIR, 'src', '**', '*.js')
    return sorted(os.path.relpath(p, APP_DIR).replace(os.sep, '/') for p in glob.glob(pattern, recursive=True))


def list_app_sources():
    """Return every .js file under src/, relative to rui-app."""
    pattern = os.path.join(APP_DIR, 'src', '**', '*.js')
    return sorted(os.path.relpath(p, APP_DIR).replace(os.sep, '/') for p in glob.glob(pattern, recursive=True))


def list_root_sources(root):
    """Return every */rui/*.js file under root, relative to root."""
    pattern = os.path.join(root, '*', 'rui', '*.js')
    return sorted(os.path.relpath(p, root).replace(os.sep, '/') for p in glob.glob(pattern))


def build_inventory(files, base=APP_DIR):
    """Return {path: inventory} for the given paths, relative to base (rui-app by default)."""
    return dict((f, scan_file(os.path.join(base, f))) for f in files)


def write_baseline(inventory, path=BASELINE_PATH):
    """Write the inventory as the baseline JSON, one event per line."""
    lines = ['{', '  "tool": "control_inventory.py",', '  "format": 1,', '  "files": {']
    names = sorted(inventory)
    for i, name in enumerate(names):
        inv = inventory[name]
        lines.append('    %s: {' % json.dumps(name))
        for key in ('balance', 'underflow', 'jsx_errors', 'warnings', 'style_attributes'):
            lines.append('      %s: %s,' % (json.dumps(key), json.dumps(inv[key], sort_keys=True, ensure_ascii=False)))
        lines.append('      "events": [')
        events = inv['events']
        for j, ev in enumerate(events):
            lines.append('        %s%s' % (json.dumps(ev, sort_keys=True, ensure_ascii=False), ',' if j < len(events) - 1 else ''))
        lines.append('      ]')
        lines.append('    }%s' % (',' if i < len(names) - 1 else ''))
    lines.append('  }')
    lines.append('}')
    with open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')


def read_baseline(path=BASELINE_PATH):
    """Load the baseline JSON and return its {path: inventory} dict."""
    with open(path, encoding='utf-8') as f:
        return json.load(f)['files']


def describe_event(ev):
    """Render one event the way it reads in the source, for reports."""
    indent = '  ' * ev['depth']
    if ev['kind'] == 'text':
        return '%s"%s"' % (indent, ev['text'])
    if ev['kind'] == 'string':
        return '%s{"%s"}' % (indent, ev['text'])
    parts = [ev['tag'] or '']
    for name, value in ev['attrs']:
        if name == '...':
            parts.append(value)
        elif value is None:
            parts.append(name)
        else:
            parts.append('%s=%s' % (name, value))
    return '%s<%s>' % (indent, ' '.join(' '.join(p.split()) for p in parts))


def stripLines(items):
    out = []
    for item in items:
        item = dict(item)
        item.pop('line', None)
        out.append(json.dumps(item, sort_keys=True, ensure_ascii=False))
    return out


def isIgnoredAttribute(name):
    return name in SKIPPED_ATTRIBUTES or (name.endswith(IGNORED_ATTRIBUTE_SUFFIX) and name != IGNORED_ATTRIBUTE_SUFFIX)


# The events as they are compared: attributes ending in Style are dropped
# on both sides, so a baseline written before that rule still compares.
def comparableEvents(events):
    out = []
    for ev in events:
        if ev['kind'] == 'element':
            ev = dict(ev)
            ev['attrs'] = [a for a in ev['attrs'] if not isIgnoredAttribute(a[0])]
        out.append(ev)
    return out


def read_expected(path=EXPECTED_PATH):
    """Load the expected-differences file and return its {path: [entry]} dict.

    Each entry is {"change": "added" or "removed", "depth": n, "event": the
    event as --check prints it without its indent, "reason": why}. A missing
    file means no differences are expected.
    """
    if not path or not os.path.exists(path):
        return {}
    with open(path, encoding='utf-8') as f:
        return json.load(f).get('files', {})


def compare_file(before, after, expected=()):
    """Compare two inventories against a list of expected differences.

    Returns (problems, matched, unused): human-readable differences that no
    expected entry covers, the expected entries that matched (as strings),
    and the expected entries that did not match anything.
    """
    problems = []
    matched = []
    # style_attributes is recorded for information and is expected to fall.
    for key in ('balance', 'underflow'):
        if before.get(key) != after.get(key):
            problems.append('%s: baseline %s, now %s' % (key, json.dumps(before.get(key), sort_keys=True), json.dumps(after.get(key), sort_keys=True)))
    for key in ('jsx_errors', 'warnings'):
        b = stripLines(before.get(key, []))
        a = stripLines(after.get(key, []))
        if b != a:
            problems.append('%s: baseline %s, now %s (lines now: %s)' % (
                key, b, a, [x.get('line') for x in after.get(key, [])]))
    remaining = list(expected)
    beforeEvents = comparableEvents(before['events'])
    afterEvents = comparableEvents(after['events'])
    b = stripLines(beforeEvents)
    a = stripLines(afterEvents)
    if b != a:
        matcher = difflib.SequenceMatcher(None, b, a, autojunk=False)
        for op, i1, i2, j1, j2 in matcher.get_opcodes():
            if op == 'equal':
                continue
            changes = ([('removed', '- baseline', ev) for ev in beforeEvents[i1:i2]]
                       + [('added', '+ current ', ev) for ev in afterEvents[j1:j2]])
            for change, label, ev in changes:
                text = describe_event(dict(ev, depth=0))
                line = '%s line %4d: %s' % (label, ev['line'], describe_event(ev))
                hit = None
                for entry in remaining:
                    if entry.get('change') == change and entry.get('depth') == ev['depth'] and entry.get('event') == text:
                        hit = entry
                        break
                if hit is None:
                    problems.append(line)
                else:
                    remaining.remove(hit)
                    matched.append('%s  (expected: %s)' % (line, hit.get('reason', '')))
    unused = ['%s at depth %s: %s' % (e.get('change'), e.get('depth'), e.get('event')) for e in remaining]
    return problems, matched, unused


def check_against_baseline(baseline_path=BASELINE_PATH, base=APP_DIR, current=None, expected_path=EXPECTED_PATH):
    """Compare the current sources with the baseline; return the exit code.

    base is the folder the baseline's paths are relative to, current the
    list of source files there now (every .js under rui-app's src/ by
    default), and expected_path the expected-differences file, or None.
    """
    baseline = read_baseline(baseline_path)
    expected = read_expected(expected_path)
    differing = 0
    as_expected = 0
    for name in sorted(baseline):
        path = os.path.join(base, name)
        if not os.path.exists(path):
            print('DIFF %s: file is missing' % name)
            differing += 1
            continue
        problems, matched, unused = compare_file(baseline[name], scan_file(path), expected.get(name, []))
        if problems:
            differing += 1
            print('DIFF %s' % name)
            for p in problems:
                print('    ' + p)
            for m in matched:
                print('    EXPECTED ' + m)
        elif matched:
            as_expected += 1
            print('EXPECTED %s' % name)
            for m in matched:
                print('    ' + m)
        for u in unused:
            print('NOTE %s: the expected difference "%s" was not found' % (name, u))
    for name in sorted(set(expected) - set(baseline)):
        print('NOTE %s: listed in the expected-differences file but not in the baseline' % name)
    extra = sorted(set(list_app_sources() if current is None else current) - set(baseline))
    for name in extra:
        print('NEW %s (not in the baseline, so not checked)' % name)
    print('control inventory: %d files checked, %d match the baseline, %d differ only as expected, %d differ; %d new'
          % (len(baseline), len(baseline) - differing - as_expected, as_expected, differing, len(extra)))
    return 1 if differing else 0


def main(argv=None):
    """Command-line entry point."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--write', action='store_true', help='write the baseline from the current sources')
    group.add_argument('--check', action='store_true', help='compare the current sources with the baseline')
    parser.add_argument('--force', action='store_true', help='with --write, overwrite an existing baseline')
    parser.add_argument('--root', help='inventory every */rui/*.js under this folder instead of rui-app (needs --baseline)')
    parser.add_argument('--baseline', help='the baseline file to write or check (default: %s)' % os.path.relpath(BASELINE_PATH, APP_DIR))
    args = parser.parse_args(argv)
    if args.root is not None:
        if not args.baseline:
            parser.error('--root needs --baseline: each folder of components has its own baseline')
        base = os.path.abspath(args.root)
        if not os.path.isdir(base):
            parser.error('--root %s is not a folder' % args.root)
        baseline_path = os.path.abspath(args.baseline)
        current = list_root_sources(base)
        expected_path = None
    else:
        base = APP_DIR
        baseline_path = os.path.abspath(args.baseline) if args.baseline else BASELINE_PATH
        current = None
        expected_path = EXPECTED_PATH
    if args.write:
        if os.path.exists(baseline_path) and not args.force:
            print('control inventory: %s already exists. It is the contract for this change and for'
                  ' the redesign after it, so it is never regenerated by accident; pass --force to'
                  ' overwrite it deliberately.' % os.path.relpath(baseline_path, base))
            return 1
        files = current if current is not None else list_tracked_sources()
        inventory = build_inventory(files, base)
        write_baseline(inventory, baseline_path)
        events = sum(len(v['events']) for v in inventory.values())
        print('control inventory: wrote %s (%d files, %d events)' % (os.path.relpath(baseline_path, base), len(files), events))
        return 0
    return check_against_baseline(baseline_path, base, current, expected_path)


if __name__ == '__main__':
    sys.exit(main())
