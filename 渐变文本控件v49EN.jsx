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
  linkUrl: 'https://coco.codemao.cn/',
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

function toBackground(value) {
  var raw = str(value).trim();
  if (!raw) return 'transparent';
  var lower = lowerOf(raw);
  if (lower.indexOf('transparent') === 0) return 'transparent';
  if (/^(rgba|hsla)\(/.test(lower) && /,0\)$|,0\.0\)$/.test(lower)) return 'transparent';
  if (/^#[0-9a-f]{6}00$/.test(lower)) return 'transparent';
  return raw;
}

function lowerOf(raw) { return raw.toLowerCase().replace(/\s+/g, ''); }

var COLOR_LIKE = /^(#|rgb|rgba|hsl|hsla|color\()/i;
var GRADIENT_LIKE = /gradient\(/i;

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
  if (!raw || GRADIENT_LIKE.test(raw) || !COLOR_LIKE.test(raw)) return fallback;
  return raw;
}

function resolveFontKey(value) {
  var raw = str(value).trim();
  if (!raw) return 'sans-serif';
  return FONT_FACES[raw] ? raw : (LABEL_TO_KEY[raw] || 'sans-serif');
}

function normalizeAngleDeg(value) {
  var num = Number(str(value));
  if (!isFinite(num)) return 50;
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

var TEXT_ALIGN = { 'flex-start': 'left', center: 'center', 'flex-end': 'right' };

var EXTRA_KEYFRAMES =
  '@keyframes gt-x{from{background-position:0% 0%}to{background-position:100% 0%}}' +
  '@keyframes gt-y{from{background-position:0% 0%}to{background-position:0% 100%}}' +
  '@keyframes mq4-x{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
  '@keyframes mq4-y{from{transform:translateY(0)}to{transform:translateY(-50%)}}';

var types = {
  type: 'GRADIENT_TEXT_WIDGET_V48_EN',
  icon: 'https://media.doubao.com/space/api/box/stream/download/all_by_mount_point/Ho6PbhoQQoI8XqxMMWRc8E1UnWb',
  title: 'Gradient Text',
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
      defaultValue: 'https://coco.codemao.cn/',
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
      label: 'Horizontal Align',
      valueType: 'string',
      editorType: 'HorizontalAlign',
      defaultValue: 'center',
      dropdown: [
        { label: 'Left', value: 'flex-start' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'flex-end' },
      ],
      blockOptions: { generateBlock: false },
    },
    {
      key: 'alignV',
      label: 'Vertical Align',
      valueType: 'string',
      editorType: 'VerticalAlign',
      defaultValue: 'center',
      dropdown: [
        { label: 'Top', value: 'flex-start' },
        { label: 'Center', value: 'center' },
        { label: 'Bottom', value: 'flex-end' },
      ],
      blockOptions: { generateBlock: false },
    },
    {
      key: 'align',
      label: '',
      valueType: 'string',
      defaultValue: 'center',
      dropdown: [
        { label: 'Left', value: 'flex-start' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'flex-end' },
      ],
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
  handleClick: 1, buildGradient: 1, emit: 1, constructor: 1,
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
    var x = 0;
    var y = 0;
    var logicalW = toNumberOr(this.readProp('__width'), 0);
    var logicalH = toNumberOr(this.readProp('__height'), 0);
    try {
      var target = e && e.currentTarget ? e.currentTarget : null;
      if (target && typeof target.getBoundingClientRect === 'function') {
        var rect = target.getBoundingClientRect();
        var cx = e.clientX !== undefined ? e.clientX : 0;
        var cy = e.clientY !== undefined ? e.clientY : 0;
        var rawX = cx - rect.left;
        var rawY = cy - rect.top;
        if (rect.width > 0 && logicalW > 0) rawX = rawX * logicalW / rect.width;
        if (rect.height > 0 && logicalH > 0) rawY = rawY * logicalH / rect.height;
        x = Math.round(rawX);
        y = Math.round(rawY);
      } else if (e && e.nativeEvent) {
        x = Math.round(e.nativeEvent.offsetX || 0);
        y = Math.round(e.nativeEvent.offsetY || 0);
      }
    } catch (err) {
      x = 0;
      y = 0;
    }
    x = clamp(x, 0, logicalW);
    y = clamp(y, 0, logicalH);
    var text = str(this.readProp('content'));
    if (typeof this.emit === 'function') {
      try { this.emit('onClick', text, x, y); } catch (err) {}
    }
  }

  buildGradient(vertical) {
    var start = toColorOr(this.readProp('startColor'), DEFAULT_STATE.startColor);
    var end = toColorOr(this.readProp('endColor'), DEFAULT_STATE.endColor);
    var deg = vertical ? 180 : sliderToDeg(this.readProp('gradientAngle'));
    return 'linear-gradient(' + deg + 'deg, ' + start + ' 0%, ' + end + ' 100%)';
  }

  render() {
    var content = str(this.readProp('content'));

    var fontSize = toNumberOr(this.readProp('fontSize'), DEFAULT_STATE.fontSize);
    if (!(fontSize > 0)) fontSize = DEFAULT_STATE.fontSize;
    fontSize = clamp(fontSize, 1, 600);

    var fontKey = resolveFontKey(this.readProp('fontFamily'));
    var fontStack = buildFontStack(fontKey);
    var fontCss = buildFontFaceCss(fontKey);

    var justify = toFlex(this.readProp('alignH'));
    var alignItems = toFlex(this.readProp('alignV'));

    var props = this.props || {};
    var opacityRaw = props.__opacity !== undefined ? props.__opacity : props.opacity;
    if (opacityRaw === undefined || opacityRaw === null || opacityRaw === '') opacityRaw = this.readProp('__opacity');
    var opacity = clamp(toNumberOr(opacityRaw, 100), 0, 100);

    var bgColor = toBackground(this.readProp('backgroundColor'));
    var radius = clamp(toNumberOr(this.readProp('borderRadius'), DEFAULT_STATE.borderRadius), 0, 400);
    var clip = toBoolOr(this.readProp('clipOverflow'), DEFAULT_STATE.clipOverflow);
    var linkOn = toBoolOr(this.readProp('linkEnabled'), DEFAULT_STATE.linkEnabled);
    var linkUrl = str(this.readProp('linkUrl')).trim();
    var linkValid = linkOn && /^https?:\/\//i.test(linkUrl);
    var bold = toBoolOr(this.readProp('bold'), DEFAULT_STATE.bold);
    var italic = toBoolOr(this.readProp('italic'), DEFAULT_STATE.italic);
    var underline = toBoolOr(this.readProp('underlineEnabled'), DEFAULT_STATE.underlineEnabled);
    var uStart = toColorOr(this.readProp('underlineStartColor'), DEFAULT_STATE.underlineStartColor);
    var uEnd = toColorOr(this.readProp('underlineEndColor'), DEFAULT_STATE.underlineEndColor);

    var animGrad = toBoolOr(this.readProp('animatedGradient'), DEFAULT_STATE.animatedGradient);
    var moveVertical = str(this.readProp('gradientMoveDir')).trim() === 'vertical';
    var gradDuration = toNumberOr(this.readProp('gradientDuration'), DEFAULT_STATE.gradientDuration);
    if (!(gradDuration > 0)) gradDuration = DEFAULT_STATE.gradientDuration;
    gradDuration = clamp(Math.round(gradDuration), 1, 20);

    var mqOn = toBoolOr(this.readProp('marqueeEnabled'), DEFAULT_STATE.marqueeEnabled);
    var mqDirRaw = str(this.readProp('marqueeDirection')).trim();
    var mqDir = ['right', 'up', 'down'].indexOf(mqDirRaw) > -1 ? mqDirRaw : 'left';
    var mqVertical = mqDir === 'up' || mqDir === 'down';
    var mqDuration = toNumberOr(this.readProp('marqueeDuration'), DEFAULT_STATE.marqueeDuration);
    if (!(mqDuration > 0)) mqDuration = DEFAULT_STATE.marqueeDuration;
    mqDuration = clamp(Math.round(mqDuration), 1, 30);
    var mqGap = toNumberOr(this.readProp('marqueeGap'), DEFAULT_STATE.marqueeGap);
    if (!(mqGap >= 0)) mqGap = DEFAULT_STATE.marqueeGap;
    mqGap = clamp(Math.round(mqGap), 0, 400);

    var boxStyle = {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: alignItems,
      justifyContent: justify,
      overflow: mqOn ? 'hidden' : (clip ? 'hidden' : 'visible'),
      boxSizing: 'border-box',
      minWidth: 0,
      minHeight: 0,
      background: bgColor,
      borderRadius: radius + 'px',
      opacity: opacity / 100,
    };

    var textStyle = {
      display: 'inline',
      maxWidth: '100%',
      fontFamily: fontStack,
      fontSize: fontSize + 'px',
      fontWeight: bold ? 'bold' : 'normal',
      fontStyle: italic ? 'italic' : 'normal',
      textDecoration: 'none',
      lineHeight: 1.25,
      textAlign: TEXT_ALIGN[justify] || 'center',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'break-word',
      backgroundImage: this.buildGradient(animGrad && moveVertical),
      backgroundRepeat: 'no-repeat',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      WebkitTextFillColor: 'transparent',
      userSelect: 'none',
    };

    if (animGrad) {
      textStyle.backgroundSize = '200% 200%';
      textStyle.backgroundRepeat = 'repeat';
      textStyle.animation = (moveVertical ? 'gt-y' : 'gt-x') + ' ' + gradDuration + 's ease-in-out infinite alternate';
    } else {
      textStyle.backgroundSize = '100% 100%';
    }

    var wrapStyle = {
      display: 'inline',
      backgroundImage: 'linear-gradient(90deg, ' + uStart + ' 0%, ' + uEnd + ' 100%)',
      backgroundRepeat: 'repeat-x',
      backgroundPosition: '0 100%',
      backgroundSize: '100% 4px',
      paddingBottom: '2px',
    };

    var innerNode = (
      <span style={textStyle}>
        {content}
      </span>
    );

    var textNode = underline ? (
      <span style={wrapStyle}>
        {innerNode}
      </span>
    ) : innerNode;

    var linkNode = linkValid ? (
      <a
        href={linkUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{ display: 'inline-block', textDecoration: 'none' }}
        onClick={(e) => e.stopPropagation()}
      >
        {textNode}
      </a>
    ) : textNode;

    var styleHtml = fontCss ? fontCss + EXTRA_KEYFRAMES : EXTRA_KEYFRAMES;

    if (!mqOn) {
      return (
        <div style={boxStyle} onClick={(e) => this.handleClick(e)}>
          <style dangerouslySetInnerHTML={{ __html: styleHtml }} />
          {linkNode}
        </div>
      );
    }

    var trackStyle = {
      display: 'inline-flex',
      flexDirection: mqVertical ? 'column' : 'row',
      alignItems: 'center',
      flexShrink: 0,
      whiteSpace: mqVertical ? 'pre-wrap' : 'nowrap',
      animation: (mqVertical ? 'mq4-y' : 'mq4-x') + ' ' + mqDuration + 's linear infinite',
      animationDirection: (mqDir === 'right' || mqDir === 'down') ? 'reverse' : 'normal',
    };

    var copyStyle = {
      flexShrink: 0,
      paddingRight: mqVertical ? '0' : mqGap + 'px',
      paddingBottom: mqVertical ? mqGap + 'px' : '0',
    };

    return (
      <div style={boxStyle} onClick={(e) => this.handleClick(e)}>
        <style dangerouslySetInnerHTML={{ __html: styleHtml }} />
        <div style={trackStyle}>
          <span style={copyStyle}>{linkNode}</span>
          <span style={copyStyle}>{linkNode}</span>
        </div>
      </div>
    );
  }
}

exports.types = types;
exports.widget = GradientTextWidget;
//（注：内容由AI生成）
