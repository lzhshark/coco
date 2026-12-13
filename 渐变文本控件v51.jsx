/**
 * CoCo 自定义控件 · 渐变文本 v51
 * 文件：渐变文本控件v51.jsx　类型编码：GRADIENT_TEXT_WIDGET_V51
 * 本版只做代码整理，功能和外观与 v50 完全一致：
 *   ① 属性解析收进 resolveStyle()，render 只拼 DOM；
 *   ② 对齐下拉选项抽成常量，alignH 与 align 共用一份；
 *   ③ 点击坐标换算、数值读取抽成工具函数；
 *   ④ render 从两段重复 JSX 合并成单出口。
 */

var INTRO_URL = 'https://lzhshark.github.io/coco/';

var DEFAULT_STATE = {
  content: '渐变文本',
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
  __width: 240,
  __height: 60,
};

var FONT_FACES = {
  'sans-serif': { label: '默认字体', url: '' },
  zhanKuKuaiLeTi: { label: '站酷快乐体', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkklt.woff' },
  zhanKuWenYiTi: { label: '站酷文艺体', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkwyt.woff' },
  zhanKuKuHeiTi: { label: '站酷酷黑体', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkht.woff' },
  zhanKuXiaoWeiLogo: { label: '站酷小微logo', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkxwLOGO.woff' },
  zhanKuHuangYouTi: { label: '站酷庆科黄油体', url: 'https://kn-cdn.codemao.cn/painter/fonts/zkqkhyt.woff' },
  ruiZiZhenYanTi: { label: '锐字真言体', url: 'https://kn-cdn.codemao.cn/painter/fonts/rzzyt.woff' },
  yangRenDongZhuShiTi: { label: '杨任东竹石体', url: 'https://kn-cdn.codemao.cn/painter/fonts/yrdszt.woff' },
  baoTuXiaoBaiTi: { label: '包图小白体', url: 'https://kn-cdn.codemao.cn/painter/fonts/btxb.woff' },
  muYaoSuiXinShouXieTi: { label: '沐瑶随心手写体', url: 'https://kn-cdn.codemao.cn/painter/fonts/myrbsx.woff' },
  shouShuTi: { label: '手书体', url: 'https://kn-cdn.codemao.cn/painter/fonts/sst.woff' },
  keAiDeKeAi: { label: '可爱的可爱', url: 'https://kn-cdn.codemao.cn/painter/fonts/kadka.woff' },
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
  /* 其它值交给颜色校验：脏值当「无颜色」，不再原样塞进样式 */
  return toColorOr(raw, 'transparent');
}

var COLOR_LIKE = /^(#|rgb|rgba|hsl|hsla|color\()/i;
var GRADIENT_LIKE = /gradient\(/i;
/* 颜色名（red / gold / transparent…）也算合法颜色，之前会被当成脏值换成默认色 */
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
  if (raw === 'false' || raw === '0' || raw === 'no' || raw === 'off' || raw === '否' || raw === '不') return false;
  return true;
}

function toColorOr(value, fallback) {
  var raw = str(value).trim();
  if (!raw || GRADIENT_LIKE.test(raw)) return fallback;
  return (COLOR_LIKE.test(raw) || COLOR_NAME.test(raw)) ? raw : fallback;
}

/* 只放行 http/https；www. 开头或裸域名自动补协议，javascript: 之类一律丢弃 */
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

/* 读数值：非法值回退默认值，按需取整，再夹到区间——面板属性基本都能一句话搞定 */
function readNumber(value, def, min, max, round) {
  var n = toNumberOr(value, def);
  if (!isFinite(n)) n = def;
  if (round) n = Math.round(n);
  return clamp(n, min, max);
}

/* 与 readNumber 相同，但 0 和负数都算非法值（字号、时长这类不能是 0） */
function readPositive(value, def, max, round) {
  var n = toNumberOr(value, def);
  if (!(n > 0)) return def;
  return clamp(round ? Math.round(n) : n, 1, max);
}

/* 点击坐标：把 DOM 像素换算成控件逻辑坐标，取不到或报错时安全退回 0,0 */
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

/* 对齐选项只写一份，alignH / align 共用；避免三处下拉各改一遍 */
var ALIGN_H_OPTIONS = [
  { label: '居左', value: 'flex-start' },
  { label: '居中', value: 'center' },
  { label: '居右', value: 'flex-end' },
];

var ALIGN_V_OPTIONS = [
  { label: '居上', value: 'flex-start' },
  { label: '居中', value: 'center' },
  { label: '居下', value: 'flex-end' },
];

var MARQUEE_DIRS = ['left', 'right', 'up', 'down'];

var TEXT_ALIGN = { 'flex-start': 'left', center: 'center', 'flex-end': 'right' };

var EXTRA_KEYFRAMES =
  '@keyframes gt-x{from{background-position:0% 0%}to{background-position:100% 0%}}' +
  '@keyframes gt-y{from{background-position:0% 0%}to{background-position:0% 100%}}' +
  '@keyframes mq4-x{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
  '@keyframes mq4-y{from{transform:translateY(0)}to{transform:translateY(-50%)}}';

var types = {
  type: 'GRADIENT_TEXT_WIDGET_V51',
  icon: 'https://media.doubao.com/space/api/box/stream/download/all_by_mount_point/Ho6PbhoQQoI8XqxMMWRc8E1UnWb',
  title: '渐变文本 V51',
  docs: {
    url: INTRO_URL,
  },
  isInvisibleWidget: false,
  isGlobalWidget: false,
  properties: [
    {
      key: 'content',
      label: '文案',
      valueType: 'string',
      editorType: 'TextArea',
      defaultValue: '渐变文本',
      tooltip: '要显示的文字，支持中文、英文、数字，可换行',
    },
    {
      key: 'fontFamily',
      label: '字体',
      valueType: 'string',
      editorType: 'FontFamily',
      defaultValue: 'sans-serif',
      dropdown: FONT_DROPDOWN,
      tooltip: '默认字体 + 共 12 款；首次选某款会联网下载一次字体文件，之后走缓存',
    },
    {
      key: 'fontSize',
      label: '字号',
      valueType: 'number',
      editorType: 'NumberInputRow',
      defaultValue: 40,
      tooltip: '单位像素；右侧步进器每点一下 ±1',
    },
    {
      key: 'bold',
      label: '粗体',
      valueType: 'boolean',
      defaultValue: true,
      tooltip: '加粗显示；关闭后为常规字重',
    },
    {
      key: 'italic',
      label: '斜体',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: '文字倾斜显示；部分字体没有斜体字形时，浏览器会自动合成伪斜体',
    },
    {
      key: 'underlineEnabled',
      label: '下划线',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: '开启后给整段文字加渐变下划线',
    },
    {
      key: 'underlineStartColor',
      label: '下划线开始颜色',
      valueType: 'color',
      defaultValue: '#00C2FF',
      tooltip: '下划线左端颜色；与结束颜色相同即为纯色下划线',
    },
    {
      key: 'underlineEndColor',
      label: '下划线结束颜色',
      valueType: 'color',
      defaultValue: '#00C2FF',
      tooltip: '下划线右端颜色；与开始颜色相同即为纯色下划线',
    },
    {
      key: 'startColor',
      label: '渐变开始颜色',
      valueType: 'color',
      defaultValue: '#00C2FF',
      tooltip: '渐变起点（左侧 / 上方）的颜色；动态渐变也用这一组颜色',
    },
    {
      key: 'endColor',
      label: '渐变结束颜色',
      valueType: 'color',
      defaultValue: '#FF2E93',
      tooltip: '渐变终点（右侧 / 下方）的颜色；动态渐变也用这一组颜色',
    },
    {
      key: 'gradientAngle',
      label: '渐变方向',
      valueType: 'number',
      editorType: 'NumberSlider',
      min: 1,
      max: 100,
      defaultValue: 1,
      tooltip: '1 为横向，中间 50 为斜向，100 为竖向',
    },
    {
      key: 'animatedGradient',
      label: '动态渐变',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: '开启后渐变颜色在文字上缓慢流动；颜色取上面的渐变开始 / 结束颜色',
    },
    {
      key: 'gradientMoveDir',
      label: '动态渐变流动方向',
      valueType: 'string',
      editorType: 'OptionSwitch',
      defaultValue: 'horizontal',
      dropdown: [
        { label: '左右流动', value: 'horizontal' },
        { label: '上下流动', value: 'vertical' },
      ],
      tooltip: '动态渐变的往复移动方向；动态渐变关闭时不生效',
    },
    {
      key: 'gradientDuration',
      label: '动态渐变流动时长（秒）',
      valueType: 'number',
      editorType: 'NumberSlider',
      min: 1,
      max: 20,
      defaultValue: 4,
      tooltip: '渐变往复一轮所用秒数；数值越小流动越快，范围 1~20 秒；动态渐变关闭时不生效',
    },
    {
      key: 'marqueeEnabled',
      label: '文字自动滑动',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: '开启后文字按下面的方向自动循环滑动',
    },
    {
      key: 'marqueeDirection',
      label: '文字滑动方向',
      valueType: 'string',
      editorType: 'OptionSwitch',
      defaultValue: 'left',
      dropdown: [
        { label: '左滑', value: 'left' },
        { label: '右滑', value: 'right' },
        { label: '上滑', value: 'up' },
        { label: '下滑', value: 'down' },
      ],
      tooltip: '文字自动滑动的方向；自动滑动关闭时不生效',
    },
    {
      key: 'marqueeGap',
      label: '两段间距（像素）',
      valueType: 'number',
      editorType: 'NumberInputRow',
      defaultValue: 40,
      tooltip: '相邻两段重复文字之间的留白距离',
    },
    {
      key: 'marqueeDuration',
      label: '滑动一轮时长（秒）',
      valueType: 'number',
      editorType: 'NumberSlider',
      min: 1,
      max: 30,
      defaultValue: 8,
      tooltip: '文字完整滑完一轮所用秒数；数值越小滑得越快，范围 1~30 秒',
    },
    {
      key: '__height',
      label: '高度',
      valueType: 'number',
      defaultValue: 60,
      blockOptions: { generateBlock: false },
    },
    {
      key: '__width',
      label: '宽度',
      valueType: 'number',
      defaultValue: 240,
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
      label: '背景颜色',
      valueType: 'color',
      defaultValue: 'transparent',
      tooltip: '默认无颜色（透明）；选一个颜色才出现底色',
    },
    {
      key: 'borderRadius',
      label: '背景圆角',
      valueType: 'number',
      editorType: 'NumberInputRow',
      defaultValue: 0,
      tooltip: '0 是直角，数值越大越圆；右侧步进器每点一下 ±1',
    },
    {
      key: 'linkEnabled',
      label: '超链接',
      valueType: 'boolean',
      defaultValue: false,
      tooltip: '开启后整段文字点击跳转到下面填写的网址；只支持整段统一链接',
    },
    {
      key: 'linkUrl',
      label: '网址',
      valueType: 'string',
      editorType: 'TextInput',
      defaultValue: 'https://lzhshark.github.io/coco',
      tooltip: '超链接目标地址，建议以 http:// 或 https:// 开头；留空则不跳转',
    },
    {
      key: 'clipOverflow',
      label: '是否溢出文本框时隐藏',
      valueType: 'boolean',
      defaultValue: true,
      tooltip: '文字超出宽高时裁掉；关掉则允许溢出显示',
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
      label: '不透明度',
      valueType: 'number',
      defaultValue: 100,
    },
  ],
  methods: [],
  events: [
    {
      key: 'onClick',
      label: '被点击',
      params: [
        { key: 'content', label: '当前文字', valueType: 'string' },
        { key: 'x', label: 'X坐标', valueType: 'number' },
        { key: 'y', label: 'Y坐标', valueType: 'number' },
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
    /* 纵向流动直接把角度锁 180°；其余情况按滑杆 1~100 映射成 90°~180° */
    var deg = forceVertical ? 180 : sliderToDeg(this.readProp('gradientAngle'));
    return 'linear-gradient(' + deg + 'deg, ' + start + ' 0%, ' + end + ' 100%)';
  }

  /* 透明度：兼容 __opacity / opacity 两种历史写法，缺一个就退回另一个 */
  readOpacity() {
    var props = this.props || {};
    var raw = props.__opacity !== undefined ? props.__opacity : props.opacity;
    if (raw === undefined || raw === null || raw === '') raw = this.readProp('__opacity');
    return clamp(toNumberOr(raw, 100), 0, 100);
  }

  /* 把面板属性一次性整理成渲染参数：脏值都在这里兜住，render 只负责拼 DOM */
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
      /* 自动滑动时也必须裁切，否则重复出来的第二段文字会露到框外 */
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
      /* 行内盒默认按整块切片画背景，多行时只有最后一行有线；clone 才会每行各画一条 */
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
      /* 外面必须再套一层 inline-block：flex 子项会被块级化，纯 inline 的下划线只会画在最后一行 */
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
