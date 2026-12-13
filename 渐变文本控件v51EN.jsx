/**
 * CoCo custom widget · Gradient Text v51 EN
 * File: v51 EN build  Type: GRADIENT_TEXT_WIDGET_V51_EN
 * This build: code cleanup only - property parsing collected into resolveStyle(), align option lists shared,
 * click coordinate mapping extracted, render reduced to a single return. Visual behaviour matches v50.
 * Panel keeps 水平对齐 / 垂直对齐 in Chinese on purpose: CoCo's own VerticalAlign row ignores the label,
 * so the pair now reads the same.
 */


var INTRO_URL = 'https://lzhshark.github.io/coco/';

var DEFAULT_STATE = {
  content: 'Gradient Text',
  fontFamily: 'sans-serif',
  fontSize: 40,
  bold: true,
  italic: false,
  underlineEnabled: false,
  underlineStartColor: '#00C2FF',
  underlineEndColor: '#00C2FF',
  startColor: '#00C2FF',
  endColor: '#FF2E93',
  gradientAngle: 1,
  animatedGradient: false,
  gradientMoveDir: 'horizontal',
  gradientDuration: 4,
  marqueeEnabled: false,
  marqueeDirection: 'left',
  marqueeDuration: 8,
  marqueeGap: 40,
  linkEnabled: false,
  linkUrl: 'https://lzhshark.github.io/coco',
  backgroundColor: 'transparent',
  borderRadius: 0,
  clipOverflow: true,
  alignH: 'center',
  alignV: 'center',
  __opacity: 100,
  __width: 360,
  __height: 60,
};

var FONT_FACES = {
  'sans-serif': { label: 'System Font', url: '' },
  zhanKuKuaiLeTi: { label: 'ZhanKu KuaiLe', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkklt.woff' },
  zhanKuWenYiTi: { label: 'ZhanKu WenYi', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkwyt.woff' },
  zhanKuKuHeiTi: { label: 'ZhanKu KuHei', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkht.woff' },
  zhanKuXiaoWeiLogo: { label: 'ZhanKu XiaoWei', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkxwLOGO.woff' },
  zhanKuHuangYouTi: { label: 'ZhanKu HuangYou', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkqkhyt.woff' },
  ruiZiZhenYanTi: { label: 'RuiZi ZhenYan', url: 'https://kn-cdn.codemao.cn/painter/fonts/rzzyt.woff' },
  yangRenDongZhuShiTi: { label: 'YangRen DongZhu', url: 'https://kn-cdn.codemao.cn/painter/fonts/yrdszt.woff' },
  baoTuXiaoBaiTi: { label: 'BaoTu XiaoBai', url: 'https://kn-cdn.codemao.cn/painter/fonts/btxb.woff' },
  muYaoSuiXinShouXieTi: { label: 'MuYao Handwriting', url: 'https://kn-cdn.codemao.cn/painter/fonts/myrbsx.woff' },
  shouShuTi: { label: 'ShouShu', url: 'https://kn-cdn.codemao.cn/painter/fonts/sst.woff' },
  keAiDeKeAi: { label: 'KeAi', url: 'https://kn-cdn.codemao.cn/painter/fonts/kadka.woff' },
};

var FONT_ORDER = [
  'sans-serif',
  'zhanKuKuaiLeTi',
  'zhanKuWenYiTi',
  'zhanKuKuHeiTi',
  'zhanKuXiaoWeiLogo',
  'zhanKuHuangYouTi',
  'ruiZiZhenYanTi',
  'yangRenDongZhuShiTi',
  'baoTuXiaoBaiTi',
  'muYaoSuiXinShouXieTi',
  'shouShuTi',
  'keAiDeKeAi',
];

var FONT_DROPDOWN = FONT_ORDER.map(function (key) {
  return { label: FONT_FACES[key].label, value: key };
});

var LABEL_TO_KEY = {};
FONT_ORDER.forEach(function (key) { LABEL_TO_KEY[FONT_FACES[key].label] = key; });

var SYSTEM_STACK = '"PingFang SC","Microsoft YaHei","Hiragino Sans GB",Arial,sans-serif';

function buildFontStack(key) {
  if (key === 'sans-serif') return SYSTEM_STACK;
  return '"' + key + '",' + SYSTEM_STACK;
}

var FONT_CSS_CACHE = {};

function buildFontFaceCssRaw(key) {
  var face = FONT_FACES[key];
  if (!face || !face.url) return '';
  var src = 'src:url("' + face.url + '") format("woff");';
  return '@font-face{font-family:"' + key + '";font-style:normal;font-weight:normal;' +
    'font-display:swap;' + src + '}' +
    '@font-face{font-family:"' + key + '";font-style:normal;font-weight:bold;' +
    'font-display:swap;' + src + '}';
}

function buildFontFaceCss(key) {
  if (FONT_CSS_CACHE[key] === undefined) FONT_CSS_CACHE[key] = buildFontFaceCssRaw(key);
  return FONT_CSS_CACHE[key];
}

function str(value) { return value === undefined || value === null ? '' : String(value); }

var FLEX_FROM_START_END = {
  'flex-start': 'flex-start', start: 'flex-start', left: 'flex-start', top: 'flex-start',
  'flex-end': 'flex-end', end: 'flex-end', right: 'flex-end', bottom: 'flex-end',
};
function toFlex(value) {
  if (value === 'center' || value === 'middle') return 'center';
  return FLEX_FROM_START_END[value] || 'center';
}

function lowerOf(raw) { return raw.toLowerCase().replace(/\s+/g, ''); }

function toBackground(value) {
  var raw = str(value).trim();
  if (!raw) return 'transparent';
  var lower = lowerOf(raw);
  if (lower === 'none' || lower.indexOf('transparent') === 0) return 'transparent';
  if (/^(rgba|hsla)\(/.test(lower) && /,0(\.0+)?\)$/.test(lower)) return 'transparent';
  if (/^#[0-9a-f]{8}$/.test(lower) && lower.slice(7) === '00') return 'transparent';
  /* Anything else goes through colour validation; bad values mean "no colour" instead of being pasted into the style */
  return toColorOr(raw, 'transparent');
}

var COLOR_LIKE = /^(#|rgb|rgba|hsl|hsla|color\()/i;
var GRADIENT_LIKE = /gradient\(/i;
/* Colour names such as red / gold / transparent are valid too; they used to be dropped in favour of the default gradient */
var COLOR_NAME = /^[a-zA-Z]{3,24}$/;

function toNumberOr(value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'string' && value.trim() === '') return fallback;
  var n = Number(value);
  return isFinite(n) ? n : fallback;
}

function toBoolOr(value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  var raw = str(value).trim().toLowerCase();
  if (raw === '') return fallback;
  if (raw === 'false' || raw === '0' || raw === 'no' || raw === 'off') return false;
  return true;
}

function toColorOr(value, fallback) {
  var raw = str(value).trim();
  if (!raw || GRADIENT_LIKE.test(raw)) return fallback;
  return (COLOR_LIKE.test(raw) || COLOR_NAME.test(raw)) ? raw : fallback;
}

/* Only http/https pass; www. or bare domains get https:// prepended, javascript: and friends are dropped */
function normalizeUrl(value) {
  var raw = String(value === undefined || value === null ? '' : value).trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^www\./i.test(raw) || /^[^\s/:]+\.[a-z]{2,}(\/|$)/i.test(raw)) return 'https://' + raw;
  return '';
}

function resolveFontKey(value) {
  var raw = str(value).trim();
  if (!raw) return 'sans-serif';
  return FONT_FACES[raw] ? raw : (LABEL_TO_KEY[raw] || 'sans-serif');
}

function normalizeAngleDeg(value) {
  var num = Number(str(value));
  if (!isFinite(num)) return 1;
  num = Math.round(num);
  return num < 1 ? 1 : (num > 100 ? 100 : num);
}

function sliderToDeg(value) {
  var v = normalizeAngleDeg(value);
  return Math.round(90 + (v - 1) / 99 * 90);
}

function clamp(value, min, max) {
  if (!isFinite(value)) return min;
  return value < min ? min : (value > max ? max : value);
}

/* Read a numeric property: fall back on bad input, round when asked, then clamp into range */
function readNumber(value, def, min, max, round) {
  var n = toNumberOr(value, def);
  if (!isFinite(n)) n = def;
  if (round) n = Math.round(n);
  return clamp(n, min, max);
}

/* Same as readNumber, but 0 and negatives count as invalid (font size, durations) */
function readPositive(value, def, max, round) {
  var n = toNumberOr(value, def);
  if (!(n > 0)) return def;
  return clamp(round ? Math.round(n) : n, 1, max);
}

/* Click point: convert DOM pixels into widget logical coordinates, fall back to 0,0 on any error */
function pointFromEvent(e, logicalW, logicalH) {
  var x = 0;
  var y = 0;
  try {
    var target = e && e.currentTarget ? e.currentTarget : null;
    if (target && typeof target.getBoundingClientRect === 'function') {
      var rect = target.getBoundingClientRect();
      var cx = e.clientX !== undefined ? e.clientX : 0;
      var cy = e.clientY !== undefined ? e.clientY : 0;
      x = rect.width > 0 && logicalW > 0 ? (cx - rect.left) * logicalW / rect.width : cx - rect.left;
      y = rect.height > 0 && logicalH > 0 ? (cy - rect.top) * logicalH / rect.height : cy - rect.top;
    } else if (e && e.nativeEvent) {
      x = e.nativeEvent.offsetX || 0;
      y = e.nativeEvent.offsetY || 0;
    }
  } catch (err) {
    x = 0;
    y = 0;
  }
  return {
    x: clamp(Math.round(x), 0, Math.max(0, logicalW)),
    y: clamp(Math.round(y), 0, Math.max(0, logicalH)),
  };
}

/* One option list shared by alignH and align, so the dropdowns never drift apart */
var ALIGN_H_OPTIONS = [
  { label: 'Left', value: 'flex-start' },
  { label: 'Center', value: 'center' },
  { label: 'Right', value: 'flex-end' },
];

var ALIGN_V_OPTIONS = [
  { label: 'Top', value: 'flex-start' },
  { label: 'Center', value: 'center' },
  { label: 'Bottom', value: 'flex-end' },
];

var MARQUEE_DIRS = ['left', 'right', 'up', 'down'];

var TEXT_ALIGN = { 'flex-start': 'left', center: 'center', 'flex-end': 'right' };

var EXTRA_KEYFRAMES =
  '@keyframes gt-x{from{background-position:0% 0%}to{background-position:100% 0%}}' +
  '@keyframes gt-y{from{background-position:0% 0%}to{background-position:0% 100%}}' +
  '@keyframes mq4-x{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
  '@keyframes mq4-y{from{transform:translateY(0)}to{transform:translateY(-50%)}}';

var types = {
  type: 'GRADIENT_TEXT_WIDGET_V51_EN',
  icon: 'https://media.doubao.com/space/api/box/stream/download/all_by_mount_point/Ho6PbhoQQoI8XqxMMWRc8E1UnWb',
  title: 'Gradient Text V51 EN',
  docs: {
    url: INTRO_URL,
  },
  isInvisibleWidget: false,
  isGlobalWidget: false,
  properties: [
    {
      key: 'content',
      label: 'Text',
      valueType: 'string',
      editorType: 'TextArea',
      defaultValue: 'Gradient Text',
      tooltip: 'Text to display; Chinese, English and digits supported, line breaks allowed.',
    },
    {
      key: 'fontFamily',
      label: 'Font',
      valueType: 'string',
      editorType: 'FontFamily',
      defaultValue: 'sans-serif',
      dropdown: FONT_DROPDOWN,
      tooltip: 'System font plus 12 built-in fonts; each font downloads once on first pick and is cached afterwards.',
    },
    {
      key: 'fontSize',
      label: 'Font Size',
      valueType: 'number',
      editorType: 'NumberInputRow',
      defaultValue: 40,
      tooltip: 'Unit: pixel; stepper changes ±1 per click.',
    },
    {
      key: 'bold',
      label: 'Bold',
      valueType: 'boolean',
      defaultValue: true,
      tooltip: 'Bold weight; off uses regular weight.',
    },
    {
      key: 'italic',
      label: 'Italic',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: 'Slanted text; browsers may synthesize oblique when no italic glyph exists.',
    },
    {
      key: 'underlineEnabled',
      label: 'Underline',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: 'Adds a gradient underline to the whole text when on.',
    },
    {
      key: 'underlineStartColor',
      label: 'Underline Start Color',
      valueType: 'color',
      defaultValue: '#00C2FF',
      tooltip: 'Left color of the underline; same as end color gives a solid underline.',
    },
    {
      key: 'underlineEndColor',
      label: 'Underline End Color',
      valueType: 'color',
      defaultValue: '#00C2FF',
      tooltip: 'Right color of the underline; same as start color gives a solid underline.',
    },
    {
      key: 'startColor',
      label: 'Gradient Start Color',
      valueType: 'color',
      defaultValue: '#00C2FF',
      tooltip: 'Start color (left / top); also used by the animated gradient.',
    },
    {
      key: 'endColor',
      label: 'Gradient End Color',
      valueType: 'color',
      defaultValue: '#FF2E93',
      tooltip: 'End color (right / bottom); also used by the animated gradient.',
    },
    {
      key: 'gradientAngle',
      label: 'Gradient Direction',
      valueType: 'number',
      editorType: 'NumberSlider',
      min: 1,
      max: 100,
      defaultValue: 1,
      tooltip: '1 is horizontal, 50 is diagonal, 100 is vertical.',
    },
    {
      key: 'animatedGradient',
      label: 'Animated Gradient',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: 'When on, the gradient color flows slowly across the text; colors use the start / end colors above.',
    },
    {
      key: 'gradientMoveDir',
      label: 'Animated Flow Direction',
      valueType: 'string',
      editorType: 'OptionSwitch',
      defaultValue: 'horizontal',
      dropdown: [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Vertical', value: 'vertical' },
      ],
      tooltip: 'Back-and-forth movement direction of the animated gradient; inactive when animated gradient is off.',
    },
    {
      key: 'gradientDuration',
      label: 'Flow Duration (s)',
      valueType: 'number',
      editorType: 'NumberSlider',
      min: 1,
      max: 20,
      defaultValue: 4,
      tooltip: 'Seconds per full gradient cycle; smaller is faster, range 1~20s; inactive when animated gradient is off.',
    },
    {
      key: 'marqueeEnabled',
      label: 'Auto Scroll',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: 'When on, the text loops automatically in the direction below.',
    },
    {
      key: 'marqueeDirection',
      label: 'Scroll Direction',
      valueType: 'string',
      editorType: 'OptionSwitch',
      defaultValue: 'left',
      dropdown: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
        { label: 'Up', value: 'up' },
        { label: 'Down', value: 'down' },
      ],
      tooltip: 'Direction of auto scroll; inactive when auto scroll is off.',
    },
    {
      key: 'marqueeGap',
      label: 'Gap Between Copies (px)',
      valueType: 'number',
      editorType: 'NumberInputRow',
      defaultValue: 40,
      tooltip: 'Spacing between two repeated copies of the text.',
    },
    {
      key: 'marqueeDuration',
      label: 'Scroll Duration (s)',
      valueType: 'number',
      editorType: 'NumberSlider',
      min: 1,
      max: 30,
      defaultValue: 8,
      tooltip: 'Seconds per full scroll cycle; smaller is faster, range 1~30s.',
    },
    {
      key: '__height',
      label: 'Height',
      valueType: 'number',
      defaultValue: 60,
      blockOptions: { generateBlock: false },
    },
    {
      key: '__width',
      label: 'Width',
      valueType: 'number',
      defaultValue: 360,
      blockOptions: { generateBlock: false },
    },
    {
      key: '__size',
      label: '',
      valueType: 'number',
      defaultValue: 60,
      readonly: true,
      hidePropertyEditor: true,
      blockOptions: {
        setter: { keys: ['__height', '__width'] },
        getter: { keys: ['__height', '__width'] },
      },
    },
    {
      key: 'backgroundColor',
      label: 'Background Color',
      valueType: 'color',
      defaultValue: 'transparent',
      tooltip: 'Transparent by default; pick a color to show a background.',
    },
    {
      key: 'borderRadius',
      label: 'Corner Radius',
      valueType: 'number',
      editorType: 'NumberInputRow',
      defaultValue: 0,
      tooltip: '0 is square; larger is rounder; stepper changes ±1 per click.',
    },
    {
      key: 'linkEnabled',
      label: 'Hyperlink',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: 'When on, tapping the whole text opens the URL below; only one unified link per text.',
    },
    {
      key: 'linkUrl',
      label: 'URL',
      valueType: 'string',
      editorType: 'TextInput',
      defaultValue: 'https://lzhshark.github.io/coco',
      tooltip: 'Link target; start with http:// or https://; leave empty to disable.',
    },
    {
      key: 'clipOverflow',
      label: 'Clip Overflow',
      valueType: 'boolean',
      defaultValue: true,
      tooltip: 'Hides text outside the box when on; off lets text overflow.',
    },
    {
      key: 'alignH',
      label: '水平对齐',
      valueType: 'string',
      editorType: 'HorizontalAlign',
      defaultValue: 'center',
      dropdown: ALIGN_H_OPTIONS,
      blockOptions: { generateBlock: false },
    },
    {
      key: 'alignV',
      label: '垂直对齐',
      valueType: 'string',
      editorType: 'VerticalAlign',
      defaultValue: 'center',
      dropdown: ALIGN_V_OPTIONS,
      blockOptions: { generateBlock: false },
    },
    {
      key: 'align',
      label: '',
      valueType: 'string',
      defaultValue: 'center',
      dropdown: ALIGN_H_OPTIONS,
      readonly: true,
      hidePropertyEditor: true,
      blockOptions: {
        setter: { keys: ['alignH', 'alignV'] },
        getter: { generateBlock: false },
      },
    },
    {
      key: '__opacity',
      label: 'Opacity',
      valueType: 'number',
      defaultValue: 100,
    },
  ],
  methods: [],
  events: [
    {
      key: 'onClick',
      label: 'On Click',
      params: [
        { key: 'content', label: 'Current Text', valueType: 'string' },
        { key: 'x', label: 'X', valueType: 'number' },
        { key: 'y', label: 'Y', valueType: 'number' },
      ],
    },
  ],
};

var RESERVED_KEYS = {
  props: 1, render: 1, setProps: 1, readProp: 1, cloneProps: 1,
  handleClick: 1, buildGradient: 1, resolveStyle: 1, readOpacity: 1,
  emit: 1, constructor: 1,
};

class GradientTextWidget extends VisibleWidget {
  constructor(props) {
    super(props);
    var p = props || {};
    for (var key in DEFAULT_STATE) {
      if (DEFAULT_STATE.hasOwnProperty(key)) {
        var v = p[key];
        this[key] = v === undefined || v === null ? DEFAULT_STATE[key] : v;
      }
    }
  }

  setProps(nextProps) {
    if (typeof super.setProps === 'function') super.setProps(nextProps);
    var n = nextProps || {};
    for (var k in n) {
      if (n.hasOwnProperty(k) && !RESERVED_KEYS[k]) this[k] = n[k];
    }
  }

  readProp(key) {
    var props = this.props || {};
    var fromProps = props[key];
    if (fromProps !== undefined && fromProps !== null) return fromProps;
    var fromSelf = this[key];
    if (fromSelf !== undefined && fromSelf !== null) return fromSelf;
    return DEFAULT_STATE[key];
  }

  handleClick(e) {
    var logicalW = toNumberOr(this.readProp('__width'), 0);
    var logicalH = toNumberOr(this.readProp('__height'), 0);
    var point = pointFromEvent(e, logicalW, logicalH);
    var text = str(this.readProp('content'));
    if (typeof this.emit === 'function') {
      try { this.emit('onClick', text, point.x, point.y); } catch (err) {}
    }
  }

  buildGradient(forceVertical) {
    var start = toColorOr(this.readProp('startColor'), DEFAULT_STATE.startColor);
    var end = toColorOr(this.readProp('endColor'), DEFAULT_STATE.endColor);
    /* Vertical flow pins the angle to 180deg; otherwise the 1-100 slider maps onto 90deg-180deg */
    var deg = forceVertical ? 180 : sliderToDeg(this.readProp('gradientAngle'));
    return 'linear-gradient(' + deg + 'deg, ' + start + ' 0%, ' + end + ' 100%)';
  }

  /* Opacity: accepts both the __opacity and legacy opacity props, whichever is present */
  readOpacity() {
    var props = this.props || {};
    var raw = props.__opacity !== undefined ? props.__opacity : props.opacity;
    if (raw === undefined || raw === null || raw === '') raw = this.readProp('__opacity');
    return clamp(toNumberOr(raw, 100), 0, 100);
  }

  /* Turn panel properties into render parameters once; render only builds the DOM */
  resolveStyle() {
    var fontSize = toNumberOr(this.readProp('fontSize'), DEFAULT_STATE.fontSize);
    if (!(fontSize > 0)) fontSize = DEFAULT_STATE.fontSize;
    fontSize = clamp(fontSize, 1, 600);

    var fontKey = resolveFontKey(this.readProp('fontFamily'));
    var justify = toFlex(this.readProp('alignH'));
    var alignItems = toFlex(this.readProp('alignV'));

    var animGrad = toBoolOr(this.readProp('animatedGradient'), DEFAULT_STATE.animatedGradient);
    var moveVertical = str(this.readProp('gradientMoveDir')).trim() === 'vertical';

    var mqDirRaw = str(this.readProp('marqueeDirection')).trim();
    var mqDir = MARQUEE_DIRS.indexOf(mqDirRaw) > -1 ? mqDirRaw : DEFAULT_STATE.marqueeDirection;

    var linkUrl = normalizeUrl(this.readProp('linkUrl'));

    return {
      content: str(this.readProp('content')),
      fontStack: buildFontStack(fontKey),
      fontCss: buildFontFaceCss(fontKey),
      fontSize: fontSize,
      bold: toBoolOr(this.readProp('bold'), DEFAULT_STATE.bold),
      italic: toBoolOr(this.readProp('italic'), DEFAULT_STATE.italic),
      underline: toBoolOr(this.readProp('underlineEnabled'), DEFAULT_STATE.underlineEnabled),
      uStart: toColorOr(this.readProp('underlineStartColor'), DEFAULT_STATE.underlineStartColor),
      uEnd: toColorOr(this.readProp('underlineEndColor'), DEFAULT_STATE.underlineEndColor),
      gradient: this.buildGradient(animGrad && moveVertical),
      animGrad: animGrad,
      moveVertical: moveVertical,
      gradDuration: readPositive(this.readProp('gradientDuration'), DEFAULT_STATE.gradientDuration, 20, true),
      justify: justify,
      alignItems: alignItems,
      textAlign: TEXT_ALIGN[justify] || 'center',
      opacity: this.readOpacity(),
      bgColor: toBackground(this.readProp('backgroundColor')),
      radius: readNumber(this.readProp('borderRadius'), DEFAULT_STATE.borderRadius, 0, 400, false),
      clip: toBoolOr(this.readProp('clipOverflow'), DEFAULT_STATE.clipOverflow),
      mqOn: toBoolOr(this.readProp('marqueeEnabled'), DEFAULT_STATE.marqueeEnabled),
      mqDir: mqDir,
      mqVertical: mqDir === 'up' || mqDir === 'down',
      mqDuration: readPositive(this.readProp('marqueeDuration'), DEFAULT_STATE.marqueeDuration, 30, true),
      mqGap: readNumber(this.readProp('marqueeGap'), DEFAULT_STATE.marqueeGap, 0, 400, true),
      linkEnabled: toBoolOr(this.readProp('linkEnabled'), DEFAULT_STATE.linkEnabled) && !!linkUrl,
      linkUrl: linkUrl,
    };
  }

  render() {
    var s = this.resolveStyle();

    var boxStyle = {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: s.alignItems,
      justifyContent: s.justify,
      /* Scrolling also needs clipping, otherwise the duplicated copy leaks outside the box */
      overflow: s.mqOn || s.clip ? 'hidden' : 'visible',
      boxSizing: 'border-box',
      minWidth: 0,
      minHeight: 0,
      background: s.bgColor,
      borderRadius: s.radius + 'px',
      opacity: s.opacity / 100,
    };

    var textStyle = {
      display: 'inline',
      maxWidth: '100%',
      fontFamily: s.fontStack,
      fontSize: s.fontSize + 'px',
      fontWeight: s.bold ? 'bold' : 'normal',
      fontStyle: s.italic ? 'italic' : 'normal',
      textDecoration: 'none',
      lineHeight: 1.25,
      textAlign: s.textAlign,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'break-word',
      backgroundImage: s.gradient,
      backgroundRepeat: s.animGrad ? 'repeat' : 'no-repeat',
      backgroundSize: s.animGrad ? '200% 200%' : '100% 100%',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      WebkitTextFillColor: 'transparent',
      userSelect: 'none',
    };

    if (s.animGrad) {
      textStyle.animation = (s.moveVertical ? 'gt-y' : 'gt-x') + ' ' + s.gradDuration + 's ease-in-out infinite alternate';
    }

    var underlineStyle = {
      display: 'inline',
      /* An inline box paints its background once, so only the last line gets a rule; clone paints every line */
      WebkitBoxDecorationBreak: 'clone',
      boxDecorationBreak: 'clone',
      backgroundImage: 'linear-gradient(90deg, ' + s.uStart + ' 0%, ' + s.uEnd + ' 100%)',
      backgroundRepeat: 'repeat-x',
      backgroundPosition: '0 100%',
      backgroundSize: '100% 4px',
      paddingBottom: '2px',
    };

    var body = (
      <span style={textStyle}>
        {s.content}
      </span>
    );

    if (s.underline) {
      /* Needs an inline-block wrapper: a flex child becomes block-level and only the last line keeps the rule */
      body = (
        <span style={{ display: 'inline-block', maxWidth: '100%' }}>
          <span style={underlineStyle}>{body}</span>
        </span>
      );
    }

    if (s.linkEnabled) {
      body = (
        <a
          href={s.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-block', textDecoration: 'none' }}
          onClick={(e) => e.stopPropagation()}
        >
          {body}
        </a>
      );
    }

    if (s.mqOn) {
      var trackStyle = {
        display: 'inline-flex',
        flexDirection: s.mqVertical ? 'column' : 'row',
        alignItems: 'center',
        flexShrink: 0,
        whiteSpace: s.mqVertical ? 'pre-wrap' : 'nowrap',
        animation: (s.mqVertical ? 'mq4-y' : 'mq4-x') + ' ' + s.mqDuration + 's linear infinite',
        animationDirection: s.mqDir === 'right' || s.mqDir === 'down' ? 'reverse' : 'normal',
      };
      var copyStyle = {
        flexShrink: 0,
        paddingRight: s.mqVertical ? '0' : s.mqGap + 'px',
        paddingBottom: s.mqVertical ? s.mqGap + 'px' : '0',
      };
      body = (
        <div style={trackStyle}>
          <span style={copyStyle}>{body}</span>
          <span style={copyStyle}>{body}</span>
        </div>
      );
    }

    return (
      <div style={boxStyle} onClick={(e) => this.handleClick(e)}>
        <style dangerouslySetInnerHTML={{ __html: s.fontCss + EXTRA_KEYFRAMES }} />
        {body}
      </div>
    );
  }
}

exports.types = types;
exports.widget = GradientTextWidget;
//（注：内容由AI生成）
