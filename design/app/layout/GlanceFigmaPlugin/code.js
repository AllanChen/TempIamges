const COLORS = {
  bg: '#06070A',
  chrome: '#17181D',
  toolbar: '#15171B',
  canvas: '#090A0D',
  surface: '#17181D',
  raised: '#2C2D31',
  line: '#34353A',
  text: '#F3EEE8',
  secondary: '#AAA4A0',
  muted: '#726D69',
  accent: '#E8A87C',
  accentSoft: '#3A2C26',
  success: '#8FD0AF',
  danger: '#F18B86'
};

let fontRegular = { family: 'Inter', style: 'Regular' };
let fontMedium = { family: 'Inter', style: 'Medium' };
let fontSemibold = { family: 'Inter', style: 'Semi Bold' };

figma.showUI(__html__, { width: 390, height: 730, themeColors: true });

const ICONS = {
  rotate: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14.7 6.2A6.2 6.2 0 1 0 15 10" stroke="CURRENT" stroke-width="1.6" stroke-linecap="round"/><path d="M11.5 3.5h3.7v3.7" stroke="CURRENT" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flip: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 9h13M5.5 5.5 2 9l3.5 3.5M12.5 5.5 16 9l-3.5 3.5" stroke="CURRENT" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  focus: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="12" height="10" rx="2" stroke="CURRENT" stroke-width="1.5"/><circle cx="7" cy="7.5" r="1.2" fill="CURRENT"/><path d="m4.5 12 3-3 2.2 2 1.8-1.6 2 2.6" stroke="CURRENT" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  videoFocus: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3.5" width="14" height="11" rx="2" stroke="CURRENT" stroke-width="1.5"/><path d="m7.25 6 4.5 3-4.5 3V6Z" fill="CURRENT"/></svg>',
  more: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="4" cy="9" r="1.25" fill="CURRENT"/><circle cx="9" cy="9" r="1.25" fill="CURRENT"/><circle cx="14" cy="9" r="1.25" fill="CURRENT"/></svg>',
  compare: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2.5" y="3.5" width="13" height="11" rx="2" stroke="CURRENT" stroke-width="1.5"/><path d="M9 4v10" stroke="CURRENT" stroke-width="1.5"/></svg>',
  slider: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 5h12M3 9h12M3 13h12" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/><circle cx="7" cy="5" r="1.6" fill="CURRENT"/><circle cx="11" cy="9" r="1.6" fill="CURRENT"/><circle cx="6" cy="13" r="1.6" fill="CURRENT"/></svg>',
  fit: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 7V3h4M11 3h4v4M15 11v4h-4M7 15H3v-4" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tasks: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 3.5h10v11H4z" stroke="CURRENT" stroke-width="1.5"/><path d="M6.5 7h5M6.5 10h5" stroke="CURRENT" stroke-width="1.4" stroke-linecap="round"/></svg>',
  grid: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="4.5" height="4.5" rx="1" stroke="CURRENT" stroke-width="1.4"/><rect x="10.5" y="3" width="4.5" height="4.5" rx="1" stroke="CURRENT" stroke-width="1.4"/><rect x="3" y="10.5" width="4.5" height="4.5" rx="1" stroke="CURRENT" stroke-width="1.4"/><rect x="10.5" y="10.5" width="4.5" height="4.5" rx="1" stroke="CURRENT" stroke-width="1.4"/></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="9" r="6" stroke="CURRENT" stroke-width="1.5"/><path d="M9 8v4" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="5.5" r="1" fill="CURRENT"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m6 4 8 5-8 5V4Z" fill="CURRENT"/></svg>',
  pause: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 4v10M12 4v10" stroke="CURRENT" stroke-width="2" stroke-linecap="round"/></svg>',
  capture: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6h3l1-2h4l1 2h3v8H3V6Z" stroke="CURRENT" stroke-width="1.5" stroke-linejoin="round"/><circle cx="9" cy="10" r="2.5" stroke="CURRENT" stroke-width="1.5"/></svg>',
  screenshot: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 3H4.5A1.5 1.5 0 0 0 3 4.5V6M12 3h1.5A1.5 1.5 0 0 1 15 4.5V6M15 12v1.5a1.5 1.5 0 0 1-1.5 1.5H12M6 15H4.5A1.5 1.5 0 0 1 3 13.5V12" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="6.5" y="6.5" width="5" height="5" rx="1" stroke="CURRENT" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  refresh: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14.5 7A6 6 0 1 0 15 10" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/><path d="M11.5 4h3.5v3.5" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="4.5" stroke="CURRENT" stroke-width="1.5"/><path d="m11.5 11.5 3 3" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/></svg>',
  clear: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 5h8l-.7 10H5.7L5 5ZM3.5 5h11M7 3h4" stroke="CURRENT" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  install: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 3v8M5.5 7.5 9 11l3.5-3.5M4 14h10" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  uninstall: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 9h10" stroke="CURRENT" stroke-width="1.7" stroke-linecap="round"/></svg>',
  retry: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 6a5.5 5.5 0 1 0 .5 5" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/><path d="M11 3.5h3.5V7" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  file: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 2.5h6l4 4v9H4v-13Z M10 2.5v4h4 M6.5 10h5 M6.5 12.5h4" stroke="CURRENT" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  copy: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5.5" y="5.5" width="9" height="10" rx="1.5" stroke="CURRENT" stroke-width="1.4"/><path d="M11.5 5.5V4A1.5 1.5 0 0 0 10 2.5H4A1.5 1.5 0 0 0 2.5 4v7c0 .8.7 1.5 1.5 1.5h1.5" stroke="CURRENT" stroke-width="1.4"/></svg>',
  folder: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 4h5l1.5 2h6.5v8.5h-13V4Z" stroke="CURRENT" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  shield: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 2.5 14.5 5v4c0 3-2.2 5.4-5.5 6.5C5.7 14.4 3.5 12 3.5 9V5L9 2.5Z" stroke="CURRENT" stroke-width="1.4"/><path d="m6.5 9 1.7 1.7 3.3-3.4" stroke="CURRENT" stroke-width="1.4" stroke-linecap="round"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 5.5h12M3 12.5h12" stroke="CURRENT" stroke-width="1.4" stroke-linecap="round"/><circle cx="7" cy="5.5" r="2" fill="#17181D" stroke="CURRENT" stroke-width="1.4"/><circle cx="11" cy="12.5" r="2" fill="#17181D" stroke="CURRENT" stroke-width="1.4"/></svg>',
  chevronDown: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m5 7 4 4 4-4" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevron: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m7 4 5 5-5 5" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m3.5 9 3.5 3.5L14.5 5" stroke="CURRENT" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  warning: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 2 16 15H2L9 2Z" stroke="CURRENT" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 7v3.5M9 13v.2" stroke="CURRENT" stroke-width="1.4" stroke-linecap="round"/></svg>'
  ,close: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m4 4 10 10M14 4 4 14" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/></svg>'
  ,back: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m11 4-5 5 5 5" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  ,sidebar: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2.5" y="3.5" width="13" height="11" rx="2" stroke="CURRENT" stroke-width="1.5"/><path d="M7 3.5v11" stroke="CURRENT" stroke-width="1.5"/></svg>'
  ,share: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 11.5V3M6 5.5 9 2.5l3 3" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 8.5H3.5v6.5h11V8.5H13" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  ,markup: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.5 3.5 14.5 6.5 6.5 14.5 3 15l.5-3.5 8-8Z" stroke="CURRENT" stroke-width="1.4" stroke-linejoin="round"/></svg>'
  ,zoomout: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="4.5" stroke="CURRENT" stroke-width="1.5"/><path d="M6 8h4M11.5 11.5l3 3" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/></svg>'
  ,zoomin: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="4.5" stroke="CURRENT" stroke-width="1.5"/><path d="M8 6v4M6 8h4M11.5 11.5l3 3" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/></svg>'
};

function rgb(hex) {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.slice(0, 2), 16) / 255,
    g: parseInt(value.slice(2, 4), 16) / 255,
    b: parseInt(value.slice(4, 6), 16) / 255
  };
}

function fill(hex, opacity = 1) {
  return { type: 'SOLID', color: rgb(hex), opacity };
}

function frame(name, x, y, width, height, color, radius = 0) {
  const node = figma.createFrame();
  node.name = name;
  node.x = x;
  node.y = y;
  node.resize(width, height);
  node.fills = color ? [fill(color)] : [];
  node.cornerRadius = radius;
  node.clipsContent = true;
  return node;
}

function rect(name, parent, x, y, width, height, color, radius = 0, stroke = null) {
  const node = figma.createRectangle();
  node.name = name;
  node.x = x;
  node.y = y;
  node.resize(width, height);
  node.fills = color ? [fill(color)] : [];
  node.cornerRadius = radius;
  if (stroke) {
    node.strokes = [fill(stroke)];
    node.strokeWeight = 1;
  }
  parent.appendChild(node);
  return node;
}

function ellipse(name, parent, x, y, size, color) {
  const node = figma.createEllipse();
  node.name = name;
  node.x = x;
  node.y = y;
  node.resize(size, size);
  node.fills = [fill(color)];
  parent.appendChild(node);
  return node;
}

function text(name, parent, value, x, y, size = 14, color = COLORS.text, weight = 'regular', width = null, align = 'LEFT') {
  const node = figma.createText();
  node.name = name;
  node.fontName = weight === 'semibold' ? fontSemibold : weight === 'medium' ? fontMedium : fontRegular;
  node.fontSize = size;
  node.characters = value;
  node.fills = [fill(color)];
  node.x = x;
  node.y = y;
  if (width) {
    node.resize(width, node.height);
    node.textAlignHorizontal = align;
  }
  parent.appendChild(node);
  return node;
}

function button(parent, name, label, x, y, width, active = false) {
  const node = frame(name, x, y, width, 38, COLORS.raised, 8);
  node.strokes = [fill(active ? COLORS.accent : COLORS.line, active ? .58 : 1)];
  node.strokeWeight = 1;
  parent.appendChild(node);
  text('Label', node, label, 0, 10, 12, active ? COLORS.accent : COLORS.text, active ? 'semibold' : 'medium', width, 'CENTER');
  return node;
}

function iconButton(parent, name, iconName, x, y, active = false, tint = null) {
  const node = frame(name, x, y, 38, 38, COLORS.raised, 8);
  node.strokes = [fill(active ? COLORS.accent : COLORS.line, active ? .58 : 1)];
  node.strokeWeight = 1;
  parent.appendChild(node);
  const color = tint || (active ? COLORS.accent : COLORS.text);
  const svg = figma.createNodeFromSvg(ICONS[iconName].replaceAll('CURRENT', color));
  svg.name = 'Icon / ' + iconName;
  svg.resize(18, 18);
  svg.x = 10;
  svg.y = 10;
  node.appendChild(svg);
  return node;
}

function createScreenShell(name, x, title, subtitle = '') {
  const screen = frame(name, x, 0, 1554, 1012, COLORS.bg, 16);
  screen.strokes = [fill(COLORS.line)];
  screen.strokeWeight = 1;
  figma.currentPage.appendChild(screen);

  const root = frame('Editable Content', 0, 0, 1554, 1012, null, 0);
  root.fills = [];
  screen.appendChild(root);

  const titlebar = frame('01 / Titlebar', 0, 0, 1554, 58, COLORS.chrome);
  root.appendChild(titlebar);
  ellipse('Close', titlebar, 24, 23, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 44, 23, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 64, 23, 12, '#61C554');
  text('Window Title', titlebar, title, 0, subtitle ? 14 : 20, 15, COLORS.text, 'semibold', 1554, 'CENTER');
  if (subtitle) text('Subtitle', titlebar, subtitle, 0, 38, 11, COLORS.muted, 'regular', 1554, 'CENTER');

  const toolbar = frame('02 / Icon Toolbar', 0, 58, 1554, 70, COLORS.raised);
  toolbar.strokes = [fill(COLORS.line)];
  toolbar.strokeWeight = 1;
  root.appendChild(toolbar);

  return { screen, root, titlebar, toolbar };
}

function createStatusbar(root, left, center, right = '', rightColor = COLORS.accent) {
  const status = frame('06 / Statusbar', 0, 975, 1554, 37, '#1A1B20');
  status.strokes = [fill(COLORS.line)];
  status.strokeWeight = 1;
  root.appendChild(status);
  text('Left Status', status, left, 38, 11, 12, COLORS.secondary, 'regular', 480, 'LEFT');
  text('Center Hint', status, center, 0, 11, 12, COLORS.secondary, 'regular', 1554, 'CENTER');
  if (right) {
    ellipse('Status Dot', status, 1394, 15, 8, rightColor);
    text('Right Status', status, right, 1414, 11, 12, rightColor, 'medium');
  }
  return status;
}

function createVideoInspectScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Video Inspect / Clean Editable', x, 'Video Inspect', 'clip.mov');
  iconButton(toolbar, 'Capture Frame', 'capture', 40, 14);
  iconButton(toolbar, 'Focus', 'videoFocus', 686, 14, true);
  iconButton(toolbar, 'Compare', 'compare', 734, 14);
  iconButton(toolbar, 'Widget', 'grid', 1426, 14);
  iconButton(toolbar, 'Video Information', 'info', 1474, 14);

  const canvas = frame('03 / Video Canvas', 0, 128, 1554, 847, COLORS.canvas);
  root.appendChild(canvas);
  const video = rect('Video / clip.mov', canvas, 48, 20, 1458, 807, '#182027', 6, COLORS.line);
  artworkFill(video, ['#121C27', '#715041', '#1C2E28']);
  const play = frame('Playback Controls', 124, 722, 1306, 64, '#111217', 12);
  play.strokes = [fill(COLORS.line)]; play.strokeWeight = 1; canvas.appendChild(play);
  iconButton(play, 'Play', 'play', 16, 13, true);
  rect('Timeline Track', play, 76, 30, 1070, 4, '#34353A', 2);
  rect('Timeline Progress', play, 76, 30, 416, 4, COLORS.accent, 2);
  ellipse('Timeline Knob', play, 486, 25, 14, COLORS.accent);
  text('Current Time', play, '00:37', 1168, 24, 12, COLORS.secondary, 'medium');
  text('Duration', play, '01:42', 1224, 24, 12, COLORS.muted, 'regular');

  const info = panel(root, 'Video Information / hidden by default', 1120, 128, 434, 847, COLORS.surface);
  info.visible = false;
  text('Title', info, 'Video Information', 36, 24, 17, COLORS.text, 'semibold');
  metadataRow(info, 'Dimensions', '3840 × 2160', 84);
  metadataRow(info, 'Duration', '01:42', 122);
  metadataRow(info, 'Codec', 'H.265', 160);
  metadataRow(info, 'Frame rate', '30 fps', 198);
  metadataRow(info, 'Audio', 'AAC · 48 kHz', 236);
  metadataRow(info, 'Bitrate', '28.4 Mbps', 274);

  createStatusbar(root, 'H.265  •  3840 × 2160  •  30 fps', 'Space to play or pause');
  return screen;
}

function taskListRow(parent, y, title, detail, state, stateColor, selected = false) {
  const row = frame('Task / ' + title, 14, y, 332, 82, selected ? '#242229' : COLORS.surface, 9);
  row.strokes = [fill(selected ? COLORS.accent : COLORS.line, selected ? .42 : 1)];
  row.strokeWeight = 1;
  parent.appendChild(row);
  const thumb = rect('Thumbnail', row, 12, 13, 56, 56, '#263039', 7, COLORS.line);
  artworkFill(thumb);
  text('Title', row, title, 82, 17, 13, COLORS.text, 'semibold', 170, 'LEFT');
  text('Detail', row, detail, 82, 43, 11, COLORS.muted, 'regular', 190, 'LEFT');
  statusBadge(row, 'State', state, 250, 28, stateColor, 70);
  return row;
}

function timelineRow(parent, y, title, detail, time, color, current = false) {
  ellipse('Timeline Mark', parent, 28, y + 3, 14, color);
  if (current) {
    const halo = ellipse('Current Halo', parent, 23, y - 2, 24, color);
    halo.opacity = .14;
  }
  text('Title', parent, title, 58, y, 13, COLORS.text, 'medium');
  text('Detail', parent, detail, 58, y + 22, 11, COLORS.muted, 'regular');
  text('Time', parent, time, 430, y + 3, 11, COLORS.muted, 'regular', 110, 'RIGHT');
  if (y < 260) rect('Connector', parent, 34, y + 18, 1, 52, COLORS.line);
}

function createTaskCenterScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Task Center / Clean Editable', x, 'Task Center', '3 tasks');
  iconButton(toolbar, 'Refresh', 'refresh', 40, 14);
  iconButton(toolbar, 'Search', 'search', 88, 14);
  iconButton(toolbar, 'Open in Inspect', 'focus', 1378, 14);
  iconButton(toolbar, 'Clear Finished', 'clear', 1426, 14, false, COLORS.danger);
  iconButton(toolbar, 'Task Information', 'info', 1474, 14);

  const sidebar = panel(root, '03 / Task List', 0, 128, 360, 847, '#111217');
  text('Heading', sidebar, 'Tasks', 24, 22, 17, COLORS.text, 'semibold');
  text('Caption', sidebar, 'Local and polling Widget tasks', 24, 49, 11, COLORS.muted, 'regular');
  button(sidebar, 'All Filter', 'All', 20, 82, 72, true);
  button(sidebar, 'Running Filter', 'Running', 100, 82, 80);
  button(sidebar, 'Completed Filter', 'Done', 188, 82, 72);
  button(sidebar, 'Failed Filter', 'Failed', 268, 82, 72);
  taskListRow(sidebar, 140, 'Remove Background', 'Just now · input.png', 'Running', COLORS.accent, true);
  taskListRow(sidebar, 232, 'Upscale 2×', '12 min ago · portrait.jpg', 'Done', COLORS.success);
  taskListRow(sidebar, 324, 'Image Caption', 'Yesterday · product.webp', 'Failed', COLORS.danger);

  const detail = panel(root, '04 / Task Detail', 360, 128, 1194, 847, COLORS.surface);
  text('Task Title', detail, 'Remove Background', 32, 25, 18, COLORS.text, 'semibold');
  text('Task Metadata', detail, 'Task 81C4  •  Running', 32, 53, 12, COLORS.accent, 'medium');
  iconButton(detail, 'Show in Inspect', 'focus', 1084, 22);
  iconButton(detail, 'Cancel Task', 'uninstall', 1132, 22, false, COLORS.danger);

  const source = panel(detail, 'Source Preview', 32, 104, 528, 304, COLORS.canvas, 10);
  const sourceArt = rect('Source Image', source, 12, 12, 504, 280, '#263039', 7);
  artworkFill(sourceArt);
  const result = panel(detail, 'Result Preview', 578, 104, 528, 304, COLORS.canvas, 10);
  ellipse('Waiting Indicator', result, 240, 118, 48, COLORS.accentSoft);
  text('Waiting Label', result, 'Waiting for result', 0, 178, 12, COLORS.muted, 'medium', 528, 'CENTER');

  const timeline = panel(detail, 'Timeline', 32, 440, 560, 330, '#141519', 10);
  text('Timeline Heading', timeline, 'Timeline', 24, 20, 13, COLORS.text, 'semibold');
  timelineRow(timeline, 60, 'Task submitted', 'Client uploaded the source image', '14:32:06', COLORS.success);
  timelineRow(timeline, 132, 'Worker claimed', 'GPU worker eu-02', '14:32:08', COLORS.success);
  timelineRow(timeline, 204, 'Processing', 'Polling every 2 seconds', 'Now', COLORS.accent, true);
  timelineRow(timeline, 276, 'Download result', 'Waiting for output file', 'Pending', COLORS.muted);

  const diagnostics = panel(detail, 'Task Details', 612, 440, 494, 330, '#141519', 10);
  text('Heading', diagnostics, 'Task Details', 24, 20, 13, COLORS.text, 'semibold');
  metadataRow(diagnostics, 'Widget', 'Remove Background', 60);
  metadataRow(diagnostics, 'Input', 'input.png', 98);
  metadataRow(diagnostics, 'Worker', 'eu-02', 136);
  metadataRow(diagnostics, 'Progress', '64%', 174);
  metadataRow(diagnostics, 'Polling', '2 seconds', 212);

  createStatusbar(root, '3 tasks  •  1 running', 'Select a task to inspect details', '1 task running');
  return screen;
}

function marketBadge(parent, label, x, y, width = 50) {
  const badge = frame('Widget Badge / ' + label, x, y, width, 19, COLORS.accentSoft, 4);
  parent.appendChild(badge);
  text('Badge Label', badge, label, 0, 4, 9, COLORS.accent, 'semibold', width, 'CENTER');
  return badge;
}

function marketButton(parent, title, x, y, installed = false, width = null) {
  width = width || (installed ? 91 : 76);
  const action = frame(installed ? 'Installed / local registry' : 'Install Widget', x, y,
                       width, 31, installed ? '#1B3029' : COLORS.accent, 8);
  action.strokes = [fill(installed ? COLORS.success : COLORS.accent, .5)];
  action.strokeWeight = 1;
  parent.appendChild(action);
  text('Action Label', action, title, 0, 8, 11,
       installed ? COLORS.success : '#21130D', 'semibold', width, 'CENTER');
  return action;
}

const WIDGET_MARKET_CATALOG = [
  ['RB', 'Remove Background', 'Image', 'Remove backgrounds while preserving fine subject edges.'],
  ['IC', 'Image Caption', 'AI', 'Turn an image into a clear natural-language description.'],
  ['2×', 'Upscale 2×', 'Enhance', 'Increase resolution while recovering texture and detail.'],
  ['FR', 'Face Restore', 'Enhance', 'Repair soft or damaged faces in old photographs.'],
  ['SC', 'Smart Crop', 'Image', 'Create balanced crops for common aspect ratios.'],
  ['OE', 'Object Eraser', 'Image', 'Remove selected objects and reconstruct the background.'],
  ['PR', 'Portrait Relight', 'Enhance', 'Adjust portrait lighting with natural skin tones.'],
  ['PS', 'Product Shadow', 'Commerce', 'Add clean studio shadows beneath product photos.'],
  ['CZ', 'Colorize Photo', 'Enhance', 'Colorize monochrome photographs with restrained color.'],
  ['ST', 'Style Transfer', 'Creative', 'Apply a visual style while preserving composition.'],
  ['TX', 'OCR Extract', 'Text', 'Extract selectable text from images and screenshots.'],
  ['TR', 'Translate Image', 'Text', 'Translate detected text and preserve the source layout.'],
  ['QR', 'QR Reader', 'Utility', 'Read QR codes directly from the current image.'],
  ['BC', 'Barcode Scanner', 'Utility', 'Detect common product and inventory barcodes.'],
  ['EX', 'EXIF Cleaner', 'Privacy', 'Remove private camera and location metadata.'],
  ['FC', 'Format Converter', 'Utility', 'Convert images between modern file formats.'],
  ['BR', 'Batch Rename', 'Workflow', 'Rename a set of media files with reusable patterns.'],
  ['CM', 'Image Compressor', 'Optimize', 'Reduce image size with a visual quality target.'],
  ['PO', 'PNG Optimizer', 'Optimize', 'Shrink PNG files without changing visible pixels.'],
  ['WP', 'WebP Converter', 'Optimize', 'Create efficient WebP copies for web delivery.'],
  ['HC', 'HEIC Converter', 'Utility', 'Convert HEIC photos into broadly compatible formats.'],
  ['64', 'Base64 Toolkit', 'Developer', 'Encode images to Base64 or restore encoded images.'],
  ['PE', 'Palette Extractor', 'Color', 'Build a usable palette from the current image.'],
  ['DC', 'Dominant Color', 'Color', 'Find dominant colors and copy their values.'],
  ['BF', 'Blur Faces', 'Privacy', 'Detect and blur faces before sharing an image.'],
  ['WM', 'Watermark', 'Commerce', 'Apply a reusable text or logo watermark.'],
  ['MC', 'Meme Caption', 'Creative', 'Add readable captions with safe image margins.'],
  ['CS', 'Contact Sheet', 'Workflow', 'Arrange selected images into a contact sheet.'],
  ['PI', 'PDF to Images', 'Document', 'Render PDF pages into individual images.'],
  ['IP', 'Images to PDF', 'Document', 'Combine selected images into one PDF document.'],
  ['KF', 'Video Keyframes', 'Video', 'Extract representative frames from a video.'],
  ['VC', 'Video Caption', 'Video', 'Generate a concise description of a video clip.'],
  ['VS', 'Video Stabilize', 'Video', 'Reduce camera shake in handheld footage.'],
  ['VZ', 'Video Compress', 'Video', 'Reduce video size with a quality target.'],
  ['AT', 'Audio Transcribe', 'Audio', 'Transcribe spoken audio into editable text.'],
  ['SU', 'Subtitle Translate', 'Audio', 'Translate subtitle files while preserving timing.'],
  ['SD', 'Scene Detector', 'Video', 'Split footage into scenes at visual cuts.'],
  ['GM', 'GIF Maker', 'Creative', 'Create a looping GIF from images or video.'],
  ['GO', 'GIF Optimizer', 'Optimize', 'Reduce GIF size and preserve smooth playback.'],
  ['BB', 'Background Blur', 'Image', 'Create a natural lens blur behind the subject.'],
  ['DM', 'Depth Map', '3D', 'Estimate a grayscale depth map from one image.'],
  ['NM', 'Normal Map', '3D', 'Generate a normal map for texture workflows.'],
  ['LA', 'Line Art', 'Creative', 'Convert a photograph into clean line art.'],
  ['SR', 'Sketch Render', 'Creative', 'Render an image with a restrained pencil style.'],
  ['PX', 'Pixel Art', 'Creative', 'Create crisp pixel-art variants at selected scales.'],
  ['MI', 'Metadata Inspector', 'Developer', 'Inspect embedded media metadata in one place.'],
  ['DF', 'Duplicate Finder', 'Workflow', 'Find visually similar and duplicate images.'],
  ['SS', 'Screenshot Stitch', 'Workflow', 'Join overlapping screenshots into one image.'],
  ['CU', 'Cloud Upload', 'Cloud', 'Upload a result and copy a temporary share link.'],
  ['OS', 'OSS Publisher', 'Cloud', 'Publish generated files to configured OSS storage.']
].map((item, index) => ({
  icon: item[0], name: item[1], category: item[2], summary: item[3],
  publisher: index < 12 ? 'Glance Labs' : index % 4 === 0 ? 'Pixel Forge' : 'Glance Community',
  runs: index === 0 ? '12.4K' : ((49 - index) * 0.37 + 1.2).toFixed(1) + 'K',
  rating: index % 7 === 0 ? '4.9' : index % 5 === 0 ? '4.8' : '4.7',
  installed: [0, 2, 10, 17, 21, 45].includes(index),
  update: [2, 17, 31].includes(index),
  selected: index === 0
}));

function marketDenseRow(parent, y, widget, index) {
  const row = frame('Widget ' + String(index + 1).padStart(2, '0') + ' / ' + widget.name,
                    0, y, 444, 84, widget.selected ? '#211C1A' : COLORS.canvas);
  parent.appendChild(row);
  if (widget.selected) rect('Selected Accent', row, 0, 0, 3, 84, COLORS.accent);
  rect('Row Divider', row, 16, 83, 412, 1, COLORS.line);
  const iconColors = ['#342522', '#22312D', '#202C38', '#32273A', '#303022', '#26313A'];
  const icon = frame('Widget Icon', 16, 14, 48, 48, iconColors[index % iconColors.length], 10);
  icon.strokes = [fill(widget.selected ? COLORS.accent : COLORS.line, widget.selected ? .52 : 1)];
  icon.strokeWeight = 1;
  row.appendChild(icon);
  text('Icon Letter', icon, widget.icon, 0, 14, 14,
       widget.selected ? COLORS.accent : COLORS.secondary, 'semibold', 48, 'CENTER');
  text('Widget Name', row, widget.name, 78, 10, 13, COLORS.text, 'semibold', 248);
  if (widget.publisher === 'Glance Labs') ellipse('Verified Publisher', row, 78, 33, 7, COLORS.success);
  text('Publisher', row, widget.publisher, widget.publisher === 'Glance Labs' ? 91 : 78,
       29, 10, COLORS.muted, 'regular', 220);
  text('Summary', row, widget.summary, 78, 47, 10, COLORS.secondary, 'regular', 252);
  text('Usage and Rating', row, '↓ ' + widget.runs + '   ★ ' + widget.rating,
       78, 66, 9, COLORS.muted, 'regular', 174);
  if (widget.update) {
    marketBadge(row, 'UPDATE', 275, 63, 54);
  }
  const actionWidth = widget.installed ? 82 : 68;
  marketButton(row, widget.installed ? 'Installed' : 'Install',
               344, 26, widget.installed, actionWidth);
  return row;
}

function marketFilter(parent, label, count, x, width, selected) {
  const item = frame('Filter / ' + label, x, 0, width, 30,
                     selected ? COLORS.accentSoft : null, 7);
  item.strokes = [fill(selected ? COLORS.accent : COLORS.line, selected ? .44 : 1)];
  item.strokeWeight = 1;
  parent.appendChild(item);
  text('Filter Label', item, label, 10, 8, 10,
       selected ? COLORS.accent : COLORS.secondary, selected ? 'semibold' : 'medium');
  text('Filter Count', item, String(count), width - 31, 8, 10, COLORS.muted,
       'regular', 21, 'RIGHT');
  return item;
}

function createWidgetMarketScreen(x) {
  const board = frame('Widget Market / Install / Clean Editable', x, 0, 1554, 1012, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Review Heading', board, 'Widget Market  /  50-widget catalog', 92, 43,
       18, COLORS.text, 'semibold');
  text('Review Note', board, 'VS Code-inspired search, filters, dense results, and a persistent detail view.',
       92, 70, 11, COLORS.muted);

  const market = panel(board, '01 / Widget Marketplace Window', 92, 104, 1370, 824,
                       COLORS.surface, 16);
  market.effects = [{
    type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .42 },
    offset: { x: 0, y: 20 }, radius: 44, spread: 0,
    visible: true, blendMode: 'NORMAL'
  }];
  const titlebar = frame('Titlebar', 0, 0, 1370, 48, COLORS.chrome);
  market.appendChild(titlebar);
  ellipse('Close', titlebar, 18, 18, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 38, 18, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 58, 18, 12, '#61C554');
  text('Window Title', titlebar, 'Widget Market', 0, 16, 13,
       COLORS.text, 'semibold', 1370, 'CENTER');
  iconButton(titlebar, 'Refresh Catalog', 'refresh', 1274, 5);
  iconButton(titlebar, 'Close Market', 'close', 1318, 5);
  rect('Titlebar Divider', titlebar, 0, 47, 1370, 1, COLORS.line);

  const catalog = frame('02 / Search and Widget List', 0, 48, 448, 776, COLORS.canvas);
  catalog.strokes = [fill(COLORS.line)]; catalog.strokeWeight = 1;
  market.appendChild(catalog);
  text('Catalog Heading', catalog, 'Widgets', 20, 17, 18, COLORS.text, 'semibold');
  text('Catalog Count', catalog, '50 available', 312, 22, 10,
       COLORS.muted, 'medium', 116, 'RIGHT');

  const search = frame('Search Widgets', 16, 53, 416, 38, COLORS.raised, 8);
  search.strokes = [fill(COLORS.accent, .52)]; search.strokeWeight = 1;
  catalog.appendChild(search);
  const searchIcon = figma.createNodeFromSvg(ICONS.search.replaceAll('CURRENT', COLORS.secondary));
  searchIcon.name = 'Search Icon'; searchIcon.resize(18, 18);
  searchIcon.x = 11; searchIcon.y = 10; search.appendChild(searchIcon);
  text('Search Placeholder', search, 'Search 50 widgets', 39, 11, 12, COLORS.secondary);
  text('Search Shortcut', search, '⌘F', 366, 11, 10, COLORS.muted, 'medium', 34, 'RIGHT');

  const filters = frame('Catalog Filters', 16, 103, 416, 30, null);
  catalog.appendChild(filters);
  marketFilter(filters, 'Marketplace', 50, 0, 132, true);
  marketFilter(filters, 'Installed', 6, 140, 116, false);
  marketFilter(filters, 'Updates', 3, 264, 104, false);
  iconButton(filters, 'Sort and Filter', 'settings', 378, -4);
  rect('List Header Divider', catalog, 0, 145, 448, 1, COLORS.line);

  const viewport = frame('03 / Scroll Viewport / 7 of 50 visible', 0, 146, 448, 600, COLORS.canvas);
  viewport.clipsContent = true;
  viewport.overflowDirection = 'VERTICAL_SCROLLING';
  catalog.appendChild(viewport);
  const list = frame('04 / Scroll Content / 50 Widgets', 0, 0, 444,
                     WIDGET_MARKET_CATALOG.length * 84, COLORS.canvas);
  list.clipsContent = false;
  viewport.appendChild(list);
  WIDGET_MARKET_CATALOG.forEach((widget, index) => {
    marketDenseRow(list, index * 84, widget, index);
  });
  rect('Scrollbar Track', viewport, 441, 8, 3, 584, '#34353A', 2).opacity = .72;
  rect('Scrollbar Thumb / top of 50', viewport, 441, 8, 3, 84, COLORS.accent, 2).opacity = .9;
  const listFooter = frame('Catalog Footer', 0, 746, 448, 30, COLORS.chrome);
  listFooter.strokes = [fill(COLORS.line)]; listFooter.strokeWeight = 1;
  catalog.appendChild(listFooter);
  text('Footer Count', listFooter, '50 widgets  •  Marketplace', 16, 9, 10, COLORS.muted);
  text('Footer Hint', listFooter, 'Scroll for more', 316, 9, 10,
       COLORS.muted, 'regular', 116, 'RIGHT');

  const detail = frame('05 / Selected Widget Detail', 448, 48, 922, 776, COLORS.surface);
  market.appendChild(detail);
  const detailIcon = frame('Selected Widget Icon', 32, 30, 72, 72, '#342522', 14);
  detailIcon.strokes = [fill(COLORS.accent, .52)]; detailIcon.strokeWeight = 1;
  detail.appendChild(detailIcon);
  text('Icon Letter', detailIcon, 'RB', 0, 23, 20, COLORS.accent, 'semibold', 72, 'CENTER');
  text('Widget Name', detail, 'Remove Background', 128, 29, 24, COLORS.text, 'semibold');
  ellipse('Verified Publisher', detail, 129, 66, 8, COLORS.success);
  text('Publisher', detail, 'Glance Labs  ·  Verified publisher', 144, 62, 11,
       COLORS.secondary, 'medium');
  text('Version', detail, 'v1.4.2', 128, 84, 10, COLORS.muted);
  marketButton(detail, 'Installed', 778, 32, true, 110);
  text('Selected Summary', detail,
       'Remove image backgrounds while preserving hair, soft edges, and transparent detail.',
       32, 122, 13, COLORS.secondary, 'regular', 720);
  text('Selected Metrics', detail, '↓ 12.4K runs    ★ 4.9    Updated 2 days ago',
       32, 153, 11, COLORS.muted);
  marketBadge(detail, 'IMAGE', 720, 147, 58);
  marketBadge(detail, 'CLOUD', 786, 147, 58);
  marketBadge(detail, 'OFFICIAL', 852, 147, 66);

  const tabs = frame('Detail Tabs', 0, 190, 922, 44, COLORS.chrome);
  tabs.strokes = [fill(COLORS.line)]; tabs.strokeWeight = 1;
  detail.appendChild(tabs);
  text('Overview Tab', tabs, 'Overview', 32, 14, 11, COLORS.accent, 'semibold');
  text('Commands Tab', tabs, 'Commands', 122, 14, 11, COLORS.secondary, 'medium');
  text('Changelog Tab', tabs, 'Changelog', 218, 14, 11, COLORS.secondary, 'medium');
  text('Permissions Tab', tabs, 'Permissions', 318, 14, 11, COLORS.secondary, 'medium');
  rect('Selected Tab Indicator', tabs, 32, 41, 53, 2, COLORS.accent, 1);

  const overview = frame('06 / Overview Content', 0, 234, 922, 542, COLORS.surface);
  detail.appendChild(overview);
  text('About Heading', overview, 'Remove backgrounds without leaving Glance',
       32, 30, 19, COLORS.text, 'semibold');
  paragraph('About Copy', overview,
            'Run the Widget from Image Inspect. The source image stays visible while the result is added beside it with a clear NEW badge.',
            32, 67, 568, 12, COLORS.secondary);
  rect('About Divider', overview, 32, 129, 568, 1, COLORS.line);
  text('Workflow Heading', overview, 'WORKFLOW', 32, 151, 10, COLORS.muted, 'semibold');
  const steps = [
    ['01', 'Choose an image', 'Run from the Widget menu in Image Inspect.'],
    ['02', 'Process securely', 'The source is uploaded to the configured worker.'],
    ['03', 'Review the result', 'A transparent PNG appears beside the source.']
  ];
  steps.forEach((step, index) => {
    const y = 181 + index * 76;
    const number = frame('Step ' + step[0], 32, y, 34, 34, COLORS.raised, 8);
    number.strokes = [fill(COLORS.line)]; number.strokeWeight = 1;
    overview.appendChild(number);
    text('Step Number', number, step[0], 0, 10, 10, COLORS.accent, 'semibold', 34, 'CENTER');
    text('Step Title', overview, step[1], 82, y, 13, COLORS.text, 'semibold');
    text('Step Detail', overview, step[2], 82, y + 24, 11, COLORS.secondary, 'regular', 470);
  });
  rect('Commands Divider', overview, 32, 420, 568, 1, COLORS.line);
  text('Command Heading', overview, 'AVAILABLE COMMAND', 32, 444, 10, COLORS.muted, 'semibold');
  text('Command Name', overview, 'Remove Background', 32, 470, 13, COLORS.text, 'semibold');
  text('Command IO', overview, 'Image  →  PNG with transparency', 32, 494, 11, COLORS.secondary);

  const facts = frame('Widget Information', 634, 30, 256, 482, COLORS.canvas, 10);
  facts.strokes = [fill(COLORS.line)]; facts.strokeWeight = 1;
  overview.appendChild(facts);
  text('Facts Heading', facts, 'Widget information', 20, 18, 13, COLORS.text, 'semibold');
  const factRows = [
    ['Publisher', 'Glance Labs'], ['Version', '1.4.2'], ['Released', 'Aug 18, 2026'],
    ['Category', 'Image'], ['Execution', 'Cloud'], ['Input', 'Image'], ['Output', 'PNG']
  ];
  factRows.forEach((fact, index) => {
    const y = 58 + index * 45;
    text('Fact Label / ' + fact[0], facts, fact[0], 20, y, 10, COLORS.muted);
    text('Fact Value / ' + fact[0], facts, fact[1], 112, y, 11,
         COLORS.secondary, 'medium', 124, 'RIGHT');
    if (index < factRows.length - 1) rect('Fact Divider / ' + fact[0], facts, 20, y + 27, 216, 1, COLORS.line);
  });
  const privacy = frame('Privacy Notice', 20, 389, 216, 69, '#17221F', 8);
  privacy.strokes = [fill(COLORS.success, .32)]; privacy.strokeWeight = 1;
  facts.appendChild(privacy);
  const shield = figma.createNodeFromSvg(ICONS.shield.replaceAll('CURRENT', COLORS.success));
  shield.name = 'Privacy Icon'; shield.resize(18, 18); shield.x = 12; shield.y = 12;
  privacy.appendChild(shield);
  text('Privacy Title', privacy, 'Reviewed permissions', 40, 12, 11,
       COLORS.success, 'semibold');
  text('Privacy Copy', privacy, 'Uploads only the selected image.', 12, 39, 10, COLORS.secondary);
  return board;
}

function trayRow(parent, y, icon, title, opts) {
  opts = opts || {};
  const row = frame('Row / ' + title, 12, y, 276, 40, opts.active ? COLORS.accentSoft : COLORS.surface, 8);
  if (opts.active) { row.strokes = [fill(COLORS.accent, .45)]; row.strokeWeight = 1; }
  parent.appendChild(row);
  const svg = figma.createNodeFromSvg(ICONS[icon].replaceAll('CURRENT', opts.tint || (opts.active ? COLORS.accent : COLORS.secondary)));
  svg.name = 'Icon / ' + icon; svg.resize(18, 18); svg.x = 12; svg.y = 11; row.appendChild(svg);
  text('Label', row, title, 42, 12, 13, opts.tint || (opts.active ? COLORS.accent : COLORS.text), opts.active ? 'semibold' : 'medium');
  if (opts.badge) {
    const badge = frame('Badge', 232, 10, 32, 20, COLORS.accent, 10);
    row.appendChild(badge);
    text('Badge Label', badge, opts.badge, 0, 4, 10, '#21130D', 'semibold', 32, 'CENTER');
  } else if (opts.trailing) {
    text('Trailing', row, opts.trailing, 150, 13, 11, COLORS.muted, 'regular', 114, 'RIGHT');
  }
  return row;
}

function createTrayPopoverScreen(x) {
  const board = frame('Tray Popover / Clean Editable', x, 0, 1554, 1012, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);

  // Faux menu bar hint at the very top.
  const menubar = rect('macOS Menu Bar', board, 0, 0, 1554, 28, '#0C0D11');
  const eye = figma.createNodeFromSvg(ICONS.focus.replaceAll('CURRENT', COLORS.accent));
  eye.name = 'Tray Icon'; eye.resize(16, 16); eye.x = 1430; eye.y = 6; board.appendChild(eye);

  text('Note', board, 'Tray popover — replaces the native gray NSMenu with a Glance-themed panel',
       42, 44, 12, COLORS.muted, 'regular', 900);

  // The popover, anchored under the tray icon.
  const pop = panel(board, '01 / Tray Popover', 1150, 40, 300, 452, COLORS.surface, 16);
  const tint = rect('Warm Glass Tint', pop, 0, 0, 300, 452, '#2B211D'); tint.opacity = .18;

  // Header: brand + preview toggle
  const mark = frame('Glance Mark', 16, 16, 34, 34, COLORS.accentSoft, 9); pop.appendChild(mark);
  const glyph = figma.createNodeFromSvg(ICONS.focus.replaceAll('CURRENT', COLORS.accent));
  glyph.name = 'Icon / focus'; glyph.resize(18, 18); glyph.x = 8; glyph.y = 8; mark.appendChild(glyph);
  text('Brand', pop, 'Glance', 60, 18, 15, COLORS.text, 'semibold');
  text('Brand Sub', pop, 'Preview is on', 60, 38, 10, COLORS.success, 'medium');
  const toggle = frame('Preview Toggle', 250, 22, 38, 21, COLORS.accent, 11); pop.appendChild(toggle);
  ellipse('Knob', toggle, 19, 2, 17, '#21130D');
  rect('Header Divider', pop, 12, 66, 276, 1, COLORS.line);

  // Primary: Open Home
  const home = frame('Open Home', 12, 80, 276, 44, COLORS.accent, 10); pop.appendChild(home);
  const hsvg = figma.createNodeFromSvg(ICONS.focus.replaceAll('CURRENT', '#21130D'));
  hsvg.name = 'Icon / focus'; hsvg.resize(18, 18); hsvg.x = 16; hsvg.y = 13; home.appendChild(hsvg);
  text('Label', home, 'Open Glance Home', 44, 14, 13, '#21130D', 'semibold');

  // Navigation rows
  trayRow(pop, 138, 'tasks', 'Tasks', { badge: '2' });
  trayRow(pop, 182, 'refresh', 'Preview History');
  trayRow(pop, 226, 'settings', 'Preferences', { trailing: '⌘,' });
  rect('Divider 2', pop, 12, 278, 276, 1, COLORS.line);

  // Status rows
  trayRow(pop, 290, 'shield', 'Permissions', { trailing: 'All set' });
  trayRow(pop, 334, 'grid', 'Account', { trailing: 'Signed in' });
  rect('Divider 3', pop, 12, 386, 276, 1, COLORS.line);

  // Footer secondary actions
  text('About', pop, 'About Glance', 24, 400, 12, COLORS.muted, 'regular');
  text('Quit', pop, 'Quit', 0, 400, 12, COLORS.muted, 'regular', 276, 'RIGHT');

  return board;
}

async function generateTrayPopover() {
  await loadFonts();
  await createStyles();
  const name = 'Tray Popover / Clean Editable';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Tray Popover already exists — nothing changed.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createTrayPopoverScreen(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created the Tray Popover screen.' });
  figma.notify('Tray Popover created');
}

async function generateHomeScreen() {
  await loadFonts();
  await createStyles();
  const name = 'Home / Launcher / Clean Editable';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Home / Launcher already exists — nothing changed.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const home = createHomeScreen(maxX + 196);
  figma.currentPage.selection = [home];
  figma.viewport.scrollAndZoomIntoView([home]);
  figma.ui.postMessage({ message: 'Created the Home / Launcher screen.' });
  figma.notify('Home / Launcher created');
}

async function generateHomeFolderScrollStudy() {
  await loadFonts();
  await createStyles();
  const name = 'Home / Folder Scroll / Thin Track Study';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Selected the existing Home folder scroll study.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createHomeFolderScrollStudy(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Home / Folder Scroll / Thin Track Study.' });
  figma.notify('Home folder scroll study created');
}

// Shared scrollbar system for every Glance scroll surface. Components keep the
// visual geometry independent of the example Account window beside them.
async function generateGlanceScrollbarSystem() {
  await loadFonts();
  await createStyles();
  const name = 'Glance / Scrollbar System';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Selected the existing Glance scrollbar system; edits were preserved.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = frame(name, maxX + 196, 0, 1440, 820, COLORS.bg, 12);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Title', board, 'Glance / Scrollbar', 48, 40, 28, COLORS.text, 'semibold');
  text('Subtitle', board, 'One quiet scroll cue for Account, Home, Inspect and every future scrolling surface',
       48, 84, 13, COLORS.secondary, 'regular', 1000);
  rect('Divider', board, 48, 122, 1344, 1, COLORS.line);
  text('Component Section', board, 'COMPONENTS', 48, 154, 11, COLORS.accent, 'semibold');

  function scrollbarComponent(axis, state, x, y) {
    const vertical = axis === 'Vertical';
    const width = vertical ? 12 : 240;
    const height = vertical ? 240 : 12;
    const component = figma.createComponent();
    component.name = `Scrollbar / ${axis} / ${state}`;
    component.x = x;
    component.y = y;
    component.resize(width, height);
    component.fills = [];
    component.clipsContent = false;
    board.appendChild(component);
    const track = rect('Track / 3px / #34353A', component,
      vertical ? 4.5 : 0, vertical ? 0 : 4.5,
      vertical ? 3 : width, vertical ? height : 3, COLORS.line, 1.5);
    track.opacity = .8;
    const thumb = rect('Thumb / 4px / #E8A87C', component,
      vertical ? 4 : 26, vertical ? 26 : 4,
      vertical ? 4 : 80, vertical ? 80 : 4, COLORS.accent, 2);
    thumb.opacity = state === 'Active' ? 1 : .86;
    return component;
  }

  text('Vertical Label', board, 'VERTICAL  ·  12px interaction lane', 48, 188, 12, COLORS.secondary, 'medium');
  scrollbarComponent('Vertical', 'Idle', 78, 226);
  scrollbarComponent('Vertical', 'Active', 228, 226);
  text('Vertical Idle', board, 'Idle', 56, 480, 12, COLORS.text, 'medium', 56, 'CENTER');
  text('Vertical Active', board, 'Hover / drag', 192, 480, 12, COLORS.text, 'medium', 84, 'CENTER');
  text('Horizontal Label', board, 'HORIZONTAL  ·  12px interaction lane', 348, 188, 12, COLORS.secondary, 'medium');
  scrollbarComponent('Horizontal', 'Idle', 348, 258);
  scrollbarComponent('Horizontal', 'Active', 348, 350);
  text('Horizontal Idle', board, 'Idle', 600, 254, 12, COLORS.text, 'medium');
  text('Horizontal Active', board, 'Hover / drag', 600, 346, 12, COLORS.text, 'medium');

  const spec = frame('Usage Rules', 48, 548, 624, 216, COLORS.surface, 12);
  spec.strokes = [fill(COLORS.line)];
  spec.strokeWeight = 1;
  board.appendChild(spec);
  text('Rules Title', spec, 'Usage', 20, 18, 16, COLORS.text, 'semibold');
  text('Rule 1', spec, 'Track 3px · #34353A at 80% · radius 1.5px', 20, 55, 12, COLORS.secondary);
  text('Rule 2', spec, 'Thumb 4px · #E8A87C at 86% idle / 100% active · radius 2px', 20, 82, 12, COLORS.secondary);
  text('Rule 3', spec, 'Keep a 12px hit lane; minimum thumb 34px vertical / 28px horizontal', 20, 109, 12, COLORS.secondary);
  text('Rule 4', spec, 'Overlay content; hide when no overflow; preserve native wheel, drag and accessibility',
       20, 136, 12, COLORS.secondary);
  text('Rule 5', spec, 'Track and thumb follow the viewport and scroll position proportionally',
       20, 163, 12, COLORS.secondary);

  const account = frame('Account / Scrollbar Application', 720, 152, 640, 600, '#0B0C0F', 14);
  account.strokes = [fill('#FFFFFF', .12)];
  account.strokeWeight = 1;
  board.appendChild(account);
  rect('Titlebar Divider', account, 0, 46, 640, 1, COLORS.line);
  text('Window Title', account, 'Glance · 账户', 166, 15, 12, COLORS.secondary, 'medium', 308, 'CENTER');
  text('Account Heading', account, '账户与授权', 64, 108, 25, COLORS.text, 'semibold');
  text('Email', account, 'lin@example.com', 64, 149, 12, COLORS.secondary);
  const card = frame('Account Card', 64, 190, 512, 80, COLORS.surface, 12);
  card.strokes = [fill('#FFFFFF', .12)];
  card.strokeWeight = 1;
  account.appendChild(card);
  text('Pro', card, 'Glance Pro · 已激活', 16, 17, 14, COLORS.accent, 'semibold');
  text('Pro Detail', card, '买断授权，功能更新至 2027 年 10 月 16 日。', 16, 49, 12, COLORS.secondary);
  text('Account Row 1', account, '已激活设备                                      1 / 2 台', 64, 294, 12, COLORS.secondary);
  text('Account Row 2', account, '点数余额                                             192 点', 64, 334, 12, COLORS.secondary);
  text('Account Row 3', account, '离线可用                                             30 天', 64, 374, 12, COLORS.secondary);
  text('Overflow Row', account, '最近订单                                           查看全部', 64, 414, 12, COLORS.secondary);
  rect('Account Scroll Track / 3px', account, 584, 190, 3, 272, COLORS.line, 1.5).opacity = .8;
  rect('Account Scroll Thumb / 4px', account, 583.5, 190, 4, 104, COLORS.accent, 2).opacity = .86;
  text('Account Caption', board, 'ACCOUNT / VERTICAL APPLICATION', 720, 770, 11, COLORS.accent, 'semibold');

  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created reusable Glance scrollbar components and Account application.' });
  figma.notify('Glance scrollbar system created');
}

function createHomeFolderScrollStudy(x) {
  const board = frame('Home / Folder Scroll / Thin Track Study', x, 0, 1080, 720, COLORS.bg, 12);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);

  const titlebar = frame('Titlebar', 0, 0, 1080, 52, COLORS.chrome);
  board.appendChild(titlebar);
  ellipse('Close', titlebar, 20, 20, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 40, 20, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 60, 20, 12, '#61C554');
  text('Title', titlebar, 'Glance', 100, 12, 15, COLORS.text, 'semibold', 880, 'CENTER');
  text('Subtitle', titlebar, 'Open media to inspect', 100, 32, 11, COLORS.muted, 'regular', 880, 'CENTER');

  const open = frame('Open Surface', 0, 52, 700, 638, COLORS.canvas);
  board.appendChild(open);
  text('Welcome', open, 'Open something to inspect', 40, 40, 22, COLORS.text, 'semibold');
  text('Welcome Sub', open, 'Drop images or videos here, or choose files and folders.', 40, 82, 13, COLORS.secondary, 'regular', 620);
  const drop = frame('Drop Zone', 40, 128, 620, 222, '#0C0D11', 12);
  drop.strokes = [fill(COLORS.accent, .42)];
  drop.strokeWeight = 1;
  drop.dashPattern = [7, 6];
  open.appendChild(drop);
  const dropIcon = figma.createNodeFromSvg(ICONS.focus.replaceAll('CURRENT', COLORS.accent));
  dropIcon.name = 'Image Icon';
  dropIcon.resize(40, 40);
  dropIcon.x = 290;
  dropIcon.y = 62;
  drop.appendChild(dropIcon);
  text('Drop Title', drop, 'Drag images, videos or a folder here', 0, 140, 16, COLORS.text, 'semibold', 620, 'CENTER');
  text('Drop Hint', drop, 'PNG · JPEG · HEIC · WebP · MP4 · MOV · WebM', 0, 170, 11, COLORS.muted, 'regular', 620, 'CENTER');
  const openFiles = button(open, 'Open Files', 'Open Files…', 40, 370, 150, true);
  openFiles.fills = [fill(COLORS.accent)];
  openFiles.findOne(node => node.type === 'TEXT').fills = [fill('#21130D')];
  button(open, 'Open Folder', 'Open Folder…', 202, 370, 150);

  text('Folder Path', open, 'FOLDER  ·  ~/Pictures/Iceland', 40, 436, 11, COLORS.muted, 'semibold', 440);
  text('Folder Count', open, '12 images found', 500, 436, 11, COLORS.secondary, 'regular', 160, 'RIGHT');
  const strip = panel(open, 'Folder Thumbnails / Clipped', 40, 462, 620, 108, COLORS.surface, 12);
  strip.clipsContent = true;
  const palettes = [
    ['#24313B', '#8A5F4E', '#26352D'], ['#2E323D', '#A77B72', '#1A2633'],
    ['#24312D', '#7DA67D', '#26352D'], ['#363539', '#926A58', '#26332A'],
    ['#273032', '#B08565', '#36463C'], ['#323644', '#95718A', '#282A34'],
    ['#1B1D24', '#5B7C93', '#181A20']
  ];
  palettes.forEach((palette, index) => {
    const thumbnail = frame('Image ' + (index + 1), 12 + index * 96, 12, 84, 84, COLORS.raised, 6);
    thumbnail.strokes = [fill(COLORS.line)];
    thumbnail.strokeWeight = 1;
    strip.appendChild(thumbnail);
    artworkFill(rect('Preview', thumbnail, 3, 3, 78, 78, null, 4), palette);
  });
  // A slim in-panel track indicates the remaining images without adding
  // AppKit's full-height native scrollbar chrome to the thumbnail row.
  rect('Scroll Track', strip, 12, 102, 596, 3, '#34353A', 2).opacity = .8;
  rect('Draggable Thumb / 6 of 12 visible', strip, 12, 102, 286, 3, COLORS.accent, 2).opacity = .86;
  const next = frame('Next Images', 570, 39, 32, 32, COLORS.chrome, 16);
  next.strokes = [fill(COLORS.line)];
  next.strokeWeight = 1;
  strip.appendChild(next);
  const chevron = figma.createNodeFromSvg(ICONS.chevron.replaceAll('CURRENT', COLORS.text));
  chevron.name = 'Right Chevron';
  chevron.resize(18, 18);
  chevron.x = 7;
  chevron.y = 7;
  next.appendChild(chevron);
  const inspect = button(open, 'Inspect All', 'Inspect all 12 images', 40, 586, 220, true);
  inspect.fills = [fill(COLORS.accent)];
  inspect.findOne(node => node.type === 'TEXT').fills = [fill('#21130D')];

  const recent = frame('Recent Column', 700, 52, 380, 638, COLORS.surface);
  recent.strokes = [fill(COLORS.line)];
  recent.strokeWeight = 1;
  board.appendChild(recent);
  text('Recent Heading', recent, 'Recent', 40, 40, 19, COLORS.text, 'semibold');
  text('Recent Sub', recent, 'Reopen what you inspected before.', 40, 72, 11, COLORS.muted);
  const names = ['input.png', 'portrait.jpg', 'result.png', 'capture.heic'];
  names.forEach((name, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const card = frame('Recent / ' + name, 20 + col * 176, 116 + row * 164, 164, 148, COLORS.raised, 9);
    recent.appendChild(card);
    artworkFill(rect('Preview', card, 5, 5, 154, 106, null, 6), palettes[index]);
    text('Filename', card, name, 10, 120, 11, COLORS.text, 'medium', 144);
  });
  const status = frame('Statusbar', 0, 690, 1080, 30, COLORS.chrome);
  status.strokes = [fill(COLORS.line)];
  status.strokeWeight = 1;
  board.appendChild(status);
  text('Status', status, '12 images ready', 20, 8, 12, COLORS.secondary);
  return board;
}

async function redesignWidgetMarket() {
  await loadFonts();
  await createStyles();
  const name = 'Widget Market / Install / Clean Editable';
  const old = figma.currentPage.children.find(child => child.name === name);
  if (old && old.findOne(node => node.name === '04 / Scroll Content / 50 Widgets')) {
    figma.currentPage.selection = [old];
    figma.viewport.scrollAndZoomIntoView([old]);
    figma.ui.postMessage({ message: 'Widget Market already contains the 50-widget scalable catalog.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const targetX = old ? old.x : maxX + 196;
  const updated = createWidgetMarketScreen(targetX);
  if (old) {
    old.name = 'Widget Market / Install / Previous';
    old.x = Math.max(maxX, targetX + updated.width) + 196;
  }
  figma.currentPage.selection = [updated];
  figma.viewport.scrollAndZoomIntoView([updated]);
  figma.ui.postMessage({ message: 'Updated Widget Market for 50 Widgets. Previous frame kept to the right.' });
  figma.notify('50-widget Market design created');
}

function createCompactShell(name, x, title, windowWidth, windowHeight) {
  const board = frame(name, x, 0, 1554, 1012, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  const wx = Math.round((1554 - windowWidth) / 2);
  const wy = Math.round((1012 - windowHeight) / 2);
  const windowFrame = panel(board, '01 / Glance Window', wx, wy, windowWidth, windowHeight, COLORS.surface, 16);
  const titlebar = frame('Titlebar', 0, 0, windowWidth, 44, COLORS.chrome);
  windowFrame.appendChild(titlebar);
  ellipse('Close', titlebar, 16, 17, 11, '#ED6A5E');
  ellipse('Minimize', titlebar, 34, 17, 11, '#F4BF4F');
  ellipse('Zoom', titlebar, 52, 17, 11, '#61C554');
  text('Window Title', titlebar, title, 0, 13, 12, COLORS.text, 'semibold', windowWidth, 'CENTER');
  return { board, windowFrame, titlebar };
}

function createQuickPreviewScreen(x) {
  const { board, windowFrame, titlebar } = createCompactShell('Quick Preview / Clean Editable', x, 'Glance Preview', 900, 630);
  iconButton(titlebar, 'Pin Preview', 'focus', 850, 4);
  const media = frame('02 / Mixed Media Preview', 0, 44, 522, 532, COLORS.canvas);
  windowFrame.appendChild(media);
  const tiles = [
    { x: 14, y: 14, name: 'input.png', palette: ['#24313B', '#946C58', '#29362F'] },
    { x: 264, y: 14, name: 'portrait.jpg', palette: ['#21302B', '#6B826F', '#2D3B3E'] },
    { x: 14, y: 266, name: 'README.md', palette: ['#1B1C22', '#3C3940', '#20212A'] },
    { x: 264, y: 266, name: 'clip.mov', palette: ['#242C3B', '#766174', '#302D39'] }
  ];
  for (const item of tiles) {
    const tile = panel(media, 'Media / ' + item.name, item.x, item.y, 244, 244, COLORS.raised, 12);
    artworkFill(rect('Preview', tile, 5, 5, 234, 234, null, 8), item.palette);
    rect('Filename Scrim', tile, 5, 205, 234, 34, '#141518', 6).opacity = .72;
    text('Filename', tile, item.name, 14, 214, 11, COLORS.text, 'medium');
  }
  const textPane = panel(windowFrame, '03 / Current Selection', 522, 44, 378, 532, COLORS.surface);
  text('Heading', textPane, 'Current Selection', 22, 23, 16, COLORS.text, 'semibold');
  text('Section Label', textPane, 'MIXED CONTENT', 22, 58, 10, COLORS.muted, 'semibold');
  const lines = ['~/Desktop/project/input.png', 'https://temp.himarts.com/result.png', 'README.md', 'clip.mov'];
  lines.forEach((line, index) => text('Selection / ' + line, textPane, line, 22, 94 + index * 32, 11, COLORS.secondary, 'regular', 330));
  paragraph('Summary', textPane, '2 images, 1 video and 1 document detected. Open the selection to inspect each item in context.', 22, 254, 326, 12);
  text('Shortcut Label', textPane, 'RETURN  Open    SPACE  Inspect', 22, 343, 11, COLORS.muted, 'medium');
  button(textPane, 'Open in Image Inspect', 'Open in Image Inspect', 22, 402, 334);
  iconButton(textPane, 'Copy Resolved URL', 'copy', 22, 454);
  text('Copy Action', textPane, 'Copy resolved URL', 72, 466, 12, COLORS.secondary, 'medium');
  const footer = frame('04 / Actions', 0, 576, 900, 54, COLORS.chrome);
  windowFrame.appendChild(footer);
  text('Item Count', footer, '4 items  •  mixed content', 16, 19, 11, COLORS.muted);
  button(footer, 'Copy', 'Copy', 638, 10, 82);
  const open = button(footer, 'Open Selected', 'Open Selected', 730, 10, 154, true);
  open.fills = [fill(COLORS.accent)];
  open.findOne(n => n.type === 'TEXT').fills = [fill('#21130D')];
  return board;
}

function homeTile(parent, x, y, name, type, palette, selected = false) {
  const card = panel(parent, 'Recent / ' + name, x, y, 214, 176, COLORS.raised, 12);
  if (selected) { card.strokes = [fill(COLORS.accent, .6)]; card.strokeWeight = 2; }
  artworkFill(rect('Preview', card, 6, 6, 202, 128, null, 8), palette);
  text('Filename', card, name, 14, 142, 12, COLORS.text, 'medium', 150);
  text('Type', card, type, 150, 143, 10, COLORS.muted, 'regular', 52, 'RIGHT');
  return card;
}

function homeFolderThumb(parent, x, palette) {
  const item = frame('Folder Image', x, 40, 92, 92, COLORS.raised, 8);
  item.strokes = [fill(COLORS.line)]; item.strokeWeight = 1;
  artworkFill(rect('Preview', item, 5, 5, 82, 82, null, 5), palette);
  parent.appendChild(item);
  return item;
}

function createHomeScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Home / Launcher / Clean Editable', x, 'Glance', 'Open images to inspect');
  iconButton(toolbar, 'Open Files', 'file', 40, 14, true);
  iconButton(toolbar, 'Open Folder', 'folder', 88, 14);
  iconButton(toolbar, 'Tasks', 'tasks', 1378, 14);
  iconButton(toolbar, 'Preferences', 'settings', 1426, 14);
  iconButton(toolbar, 'Information', 'info', 1474, 14);

  // ---- Left: primary open surface ----
  const open = frame('03 / Open Surface', 0, 128, 1000, 847, COLORS.canvas);
  root.appendChild(open);
  text('Welcome', open, 'Open something to inspect', 56, 48, 24, COLORS.text, 'semibold');
  text('Welcome Sub', open, 'Glance works from a file. Drop images here, or pick files and folders — Glance reads every image inside a folder.', 56, 84, 13, COLORS.secondary, 'regular', 700);

  // Drop zone (dashed)
  const drop = frame('Drop Zone', 56, 140, 888, 300, '#0C0D11', 16);
  drop.strokes = [fill(COLORS.accent, .5)]; drop.strokeWeight = 2;
  drop.dashPattern = [8, 6];
  open.appendChild(drop);
  const dropIcon = frame('Drop Icon', 411, 60, 66, 66, COLORS.accentSoft, 16);
  drop.appendChild(dropIcon);
  const dsvg = figma.createNodeFromSvg(ICONS.focus.replaceAll('CURRENT', COLORS.accent));
  dsvg.name = 'Icon / focus'; dsvg.resize(30, 30); dsvg.x = 18; dsvg.y = 18; dropIcon.appendChild(dsvg);
  text('Drop Title', drop, 'Drag images or a folder here', 0, 170, 16, COLORS.text, 'semibold', 888, 'CENTER');
  text('Drop Hint', drop, 'PNG · JPEG · HEIC · WebP · TIFF · RAW  and more', 0, 200, 11, COLORS.muted, 'regular', 888, 'CENTER');
  const openFiles = button(open, 'Open Files Button', 'Open Files…', 274, 456, 150, true);
  openFiles.fills = [fill(COLORS.accent)];
  openFiles.findOne(n => n.type === 'TEXT').fills = [fill('#21130D')];
  button(open, 'Open Folder Button', 'Open Folder…', 440, 456, 150);

  // Folder-loaded state: images read from a chosen folder
  text('Folder Group', open, 'FOLDER  ·  ~/Pictures/Iceland', 56, 528, 11, COLORS.muted, 'semibold');
  text('Folder Count', open, '24 images found', 730, 528, 11, COLORS.secondary, 'regular', 158, 'RIGHT');
  const strip = frame('Folder Images', 56, 556, 888, 132, COLORS.surface, 12);
  strip.strokes = [fill(COLORS.line)]; strip.strokeWeight = 1;
  open.appendChild(strip);
  const palettes = [
    ['#24313B', '#8A5F4E', '#26352D'], ['#2E323D', '#A77B72', '#1A2633'],
    ['#24312D', '#7DA67D', '#26352D'], ['#363539', '#926A58', '#26332A'],
    ['#273032', '#B08565', '#36463C'], ['#323644', '#95718A', '#282A34'],
    ['#1B1D24', '#5B7C93', '#181A20'], ['#2A2320', '#C09A6B', '#2E2A22']
  ];
  palettes.forEach((p, i) => homeFolderThumb(strip, 16 + i * 108, p));
  const more = frame('More Count', 880, 40, 92, 92, COLORS.raised, 8);
  more.strokes = [fill(COLORS.line)]; more.strokeWeight = 1;
  strip.appendChild(more);
  text('More Label', more, '+16', 0, 36, 15, COLORS.secondary, 'semibold', 92, 'CENTER');
  button(open, 'Inspect All Button', 'Inspect all 24 images', 56, 708, 210);

  // ---- Right: recent ----
  const recent = panel(root, '04 / Recent', 1000, 128, 554, 847, COLORS.surface);
  text('Recent Heading', recent, 'Recent', 40, 40, 19, COLORS.text, 'semibold');
  text('Recent Sub', recent, 'Reopen what you inspected before.', 40, 70, 11, COLORS.muted);
  iconButton(recent, 'Search Recent', 'search', 470, 34);
  const recents = [
    ['input.png', 'PNG', ['#24313B', '#8A5F4E', '#26352D'], true],
    ['portrait.jpg', 'JPEG', ['#2E323D', '#A77B72', '#1A2633'], false],
    ['result-remove-bg.png', 'PNG', ['#24312D', '#7DA67D', '#26352D'], false],
    ['product.webp', 'WebP', ['#363539', '#926A58', '#26332A'], false],
    ['capture.heic', 'HEIC', ['#273032', '#B08565', '#36463C'], false],
    ['design.png', 'PNG', ['#323644', '#95718A', '#282A34'], false]
  ];
  recents.forEach(([name, type, palette, sel], i) => {
    homeTile(recent, 40 + (i % 2) * 238, 110 + Math.floor(i / 2) * 200, name, type, palette, sel);
  });
  text('Recent Folder Group', recent, 'RECENT FOLDERS', 40, 716, 11, COLORS.muted, 'semibold');
  const folderRow = frame('Recent Folder', 40, 744, 474, 60, COLORS.raised, 10);
  folderRow.strokes = [fill(COLORS.line)]; folderRow.strokeWeight = 1;
  recent.appendChild(folderRow);
  const fsvg = figma.createNodeFromSvg(ICONS.folder.replaceAll('CURRENT', COLORS.accent));
  fsvg.name = 'Icon / folder'; fsvg.resize(20, 20); fsvg.x = 18; fsvg.y = 20; folderRow.appendChild(fsvg);
  text('Folder Name', folderRow, 'Iceland', 52, 12, 13, COLORS.text, 'medium');
  text('Folder Meta', folderRow, '~/Pictures/Iceland  ·  24 images', 52, 32, 10, COLORS.muted);
  text('Folder Open', folderRow, 'Open', 420, 22, 11, COLORS.accent, 'semibold', 40, 'RIGHT');

  createStatusbar(root, 'No file open  •  Open images to begin', 'Drop files anywhere  •  ⌘O to open  •  ⌘⇧O for a folder');
  return screen;
}

function createContentViewerScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Content Viewer / Clean Editable', x, 'Content Viewer', 'README.md');
  iconButton(toolbar, 'Plain Text', 'file', 40, 14, true);
  iconButton(toolbar, 'Markdown Preview', 'focus', 88, 14);
  iconButton(toolbar, 'Find', 'search', 1366, 14);
  iconButton(toolbar, 'Copy', 'copy', 1414, 14);
  iconButton(toolbar, 'Reveal in Finder', 'folder', 1462, 14);
  const code = frame('03 / Document Content', 0, 128, 1090, 847, COLORS.canvas);
  root.appendChild(code);
  text('Content Type', code, 'MARKDOWN  /  UTF-8', 32, 26, 11, COLORS.muted, 'semibold');
  const source = [
    ['1', '# Widget Worker', COLORS.text], ['2', '', COLORS.text],
    ['3', 'This document opens in the Content Viewer.', COLORS.secondary],
    ['4', 'Media rotation, zoom, and comparison do not appear here.', COLORS.secondary],
    ['5', '', COLORS.text], ['6', '```python', COLORS.accent],
    ['7', 'def process(task):', '#A9C5EF'],
    ['8', '    return {"status": "completed"}', COLORS.success],
    ['9', '```', COLORS.accent]
  ];
  for (const [number, value, color] of source) {
    const rowY = 96 + (Number(number) - 1) * 43;
    text('Line Number ' + number, code, number, 38, rowY, 12, COLORS.muted, 'regular', 32, 'RIGHT');
    if (value) text('Line ' + number, code, value, 92, rowY, 16, color, 'regular', 930);
  }
  const info = panel(root, '04 / Document Information', 1090, 128, 464, 847, COLORS.surface);
  const card = panel(info, 'Content Information / 3:4', 44, 52, 376, 502, COLORS.raised, 12);
  text('Heading', card, 'Content Information', 22, 23, 17, COLORS.text, 'semibold');
  paragraph('Description', card, 'Documents use a dedicated content viewer. File type, encoding, line count and source remain separate from media controls.', 22, 62, 330, 12);
  const infoRows = [['Type', 'Markdown'], ['Encoding', 'UTF-8'], ['Lines', '18'], ['Source', '~/Desktop/project'], ['Modified', 'Today at 14:32']];
  infoRows.forEach(([key, value], index) => {
    const y = 173 + index * 54;
    text('Key / ' + key, card, key, 22, y, 12, COLORS.muted, 'medium');
    text('Value / ' + key, card, value, 136, y, 12, COLORS.text, 'regular', 210, 'RIGHT');
    rect('Divider', card, 22, y + 34, 332, 1, COLORS.line);
  });
  createStatusbar(root, 'README.md  •  UTF-8  •  18 lines', 'Line 1, Column 1');
  return screen;
}

function webStateCard(parent, x, state, title, description, iconName, color, action = '') {
  const card = panel(parent, 'Widget Web / ' + state, x, 225, 450, 397, COLORS.surface, 16);
  ellipse('State Halo', card, 192, 54, 66, color).opacity = .13;
  iconButton(card, 'State Icon', iconName, 206, 68, false, color);
  text('Heading', card, title, 0, 155, 18, COLORS.text, 'semibold', 450, 'CENTER');
  const body = paragraph('Explanation', card, description, 42, 206, 366, 12, COLORS.secondary);
  body.textAlignHorizontal = 'CENTER';
  if (action) button(card, 'Recovery Action', action, 121, 313, 208, state === 'Success');
  return card;
}

function createWidgetWebScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Widget Web / States / Clean Editable', x, 'Widget Result', 'Loading  /  Success  /  Error');
  iconButton(toolbar, 'Reload Widget', 'refresh', 40, 14);
  iconButton(toolbar, 'Tasks', 'tasks', 1378, 14);
  iconButton(toolbar, 'Widget Market', 'grid', 1426, 14);
  iconButton(toolbar, 'Information', 'info', 1474, 14);
  const canvas = frame('03 / Web States', 0, 128, 1554, 847, COLORS.canvas);
  root.appendChild(canvas);
  text('Section Heading', canvas, 'One container. Three clear outcomes.', 56, 68, 22, COLORS.text, 'semibold');
  text('Section Subtitle', canvas, 'Keep the same frosted-dark frame from request through recovery.', 56, 108, 12, COLORS.muted);
  webStateCard(canvas, 39, 'Loading', 'Opening Widget', 'Loading appears only when the request lasts more than 300 ms. The page never flashes white.', 'refresh', COLORS.accent);
  webStateCard(canvas, 552, 'Success', 'Processing complete', 'The result was added beside its source in Image Inspect. Focus stays on the current image.', 'check', COLORS.success, 'View result');
  webStateCard(canvas, 1065, 'Error', 'Widget unavailable', 'The request timed out. Your input is preserved and you can try again without losing context.', 'warning', COLORS.danger, 'Retry loading');
  createStatusbar(root, 'Widget Web  •  transparent dark surface', 'Loading, success and error always include text');
  return screen;
}

function createBase64Screen(x) {
  const { screen, root, toolbar } = createScreenShell('Base64 Toolkit / Clean Editable', x, 'Base64 Toolkit', 'Text to image');
  iconButton(toolbar, 'Paste Base64', 'copy', 40, 14);
  iconButton(toolbar, 'Clear Input', 'clear', 88, 14);
  iconButton(toolbar, 'Information', 'info', 1474, 14);
  const editor = frame('03 / Input Editor', 0, 128, 1100, 847, '#0E0E11');
  root.appendChild(editor);
  text('Heading', editor, 'Base64 to Image', 36, 28, 20, COLORS.text, 'semibold');
  text('Instructions', editor, 'Paste a complete Data URL or a plain Base64 image string.', 36, 65, 12, COLORS.secondary);
  text('Field Label', editor, 'BASE64 CONTENT', 36, 115, 11, COLORS.muted, 'semibold');
  const textarea = panel(editor, 'Multiline Base64 Field', 36, 147, 1028, 560, COLORS.canvas, 12);
  text('Placeholder', textarea, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...', 22, 22, 13, COLORS.muted, 'regular', 962);
  const codeLines = [
    'iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAB7GkOtAAAB',
    'Y0lEQVR4nO3BAQ0AAADCoPdPbQ43oAAAAAAAAAAA',
    'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
  ];
  codeLines.forEach((line, index) => text('Example Base64 ' + (index + 1), textarea, line, 22, 79 + index * 29, 12, COLORS.secondary, 'regular', 962));
  text('Accepted Formats', editor, 'PNG  •  JPEG  •  WebP  •  GIF', 36, 734, 11, COLORS.muted, 'medium');
  button(editor, 'Clear', 'Clear', 746, 720, 92);
  const decode = button(editor, 'Decode and Preview', 'Decode and Preview', 852, 720, 212, true);
  decode.fills = [fill(COLORS.accent)];
  decode.findOne(n => n.type === 'TEXT').fills = [fill('#21130D')];

  const result = panel(root, '04 / Result Preview', 1100, 128, 454, 847, COLORS.surface);
  text('Heading', result, 'Result Preview', 28, 30, 17, COLORS.text, 'semibold');
  const preview = panel(result, 'Image Frame / 3:4', 42, 100, 370, 494, COLORS.canvas, 12);
  const placeholder = frame('Waiting Placeholder', 131, 178, 108, 108, COLORS.raised, 24);
  preview.appendChild(placeholder);
  iconButton(placeholder, 'Image Icon', 'focus', 35, 35);
  text('Waiting Label', result, 'Waiting for input', 0, 623, 12, COLORS.muted, 'medium', 454, 'CENTER');
  text('Detected Format', result, 'Detected format', 42, 694, 11, COLORS.muted, 'medium');
  text('Detected Value', result, 'Not detected', 266, 694, 11, COLORS.secondary, 'regular', 146, 'RIGHT');
  rect('Metadata Divider', result, 42, 720, 370, 1, COLORS.line);
  text('Estimated Size', result, 'Estimated size', 42, 739, 11, COLORS.muted, 'medium');
  text('Size Value', result, '0 KB', 266, 739, 11, COLORS.secondary, 'regular', 146, 'RIGHT');
  createStatusbar(root, 'Base64 Toolkit  •  UTF-8 input', 'Paste, validate and preview without leaving the window');
  return screen;
}

function historyCard(parent, x, y, name, subtitle, palette) {
  const card = panel(parent, 'History / ' + name, x, y, 348, 218, COLORS.raised, 12);
  artworkFill(rect('Preview', card, 6, 6, 336, 171, null, 8), palette);
  text('Filename', card, name, 14, 184, 12, COLORS.text, 'medium', 220);
  text('Type', card, subtitle, 246, 184, 11, COLORS.muted, 'regular', 88, 'RIGHT');
  return card;
}

function createHistoryScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Preview History / Clean Editable', x, 'Preview History', '8 items today');
  iconButton(toolbar, 'Search History', 'search', 40, 14);
  iconButton(toolbar, 'Open in Inspect', 'focus', 1378, 14);
  iconButton(toolbar, 'Clear History', 'clear', 1426, 14, false, COLORS.danger);
  iconButton(toolbar, 'History Information', 'info', 1474, 14);
  const catalog = frame('03 / History Grid', 0, 128, 1554, 847, '#0D0E11');
  root.appendChild(catalog);
  text('Section Title', catalog, 'Today', 32, 26, 19, COLORS.text, 'semibold');
  text('Count', catalog, '8 items', 32, 58, 11, COLORS.muted);
  const search = panel(catalog, 'Search Field', 1196, 24, 322, 40, COLORS.surface, 8);
  iconButton(search, 'Search Icon', 'search', 4, 1);
  text('Placeholder', search, 'Search filename', 54, 12, 12, COLORS.muted);
  const entries = [
    ['input.png', 'PNG', ['#24313B', '#9B705C', '#29382E']],
    ['result-remove-bg.png', 'PNG', ['#24312D', '#7DA67D', '#26352D']],
    ['portrait.jpg', 'JPEG', ['#2E323D', '#A77B72', '#1A2633']],
    ['product.webp', 'WebP', ['#363539', '#926A58', '#26332A']],
    ['clip.mov', 'MOV', ['#171F29', '#766051', '#222F2B']],
    ['README.md', 'Markdown', ['#1B1D24', '#484451', '#181A20']],
    ['design.png', 'PNG', ['#323644', '#95718A', '#282A34']],
    ['capture.jpg', 'JPEG', ['#273032', '#B08565', '#36463C']]
  ];
  entries.forEach(([name, type, palette], index) => {
    historyCard(catalog, 32 + (index % 4) * 374, 110 + Math.floor(index / 4) * 248, name, type, palette);
  });
  text('Keyboard Hint', catalog, 'Select a preview to reopen it  •  Delete history without touching downloaded files', 32, 665, 12, COLORS.muted);
  createStatusbar(root, 'Preview History  •  8 items', 'Search by filename, inspect again with one click');
  return screen;
}

function preferenceRow(parent, x, y, titleValue, subtitle, value = 'on') {
  text('Setting / ' + titleValue, parent, titleValue, x, y, 13, COLORS.text, 'medium');
  text('Explanation', parent, subtitle, x, y + 25, 11, COLORS.muted, 'regular', 644);
  if (value === 'on' || value === 'off') {
    const track = frame('Toggle / ' + titleValue, x + 678, y + 7, 38, 21, value === 'on' ? COLORS.accent : COLORS.raised, 11);
    parent.appendChild(track);
    ellipse('Knob', track, value === 'on' ? 19 : 2, 2, 17, value === 'on' ? '#21130D' : COLORS.secondary);
  } else {
    const dropdown = panel(parent, 'Selection / ' + titleValue, x + 581, y + 1, 135, 32, COLORS.raised, 8);
    text('Value', dropdown, value, 12, 9, 11, COLORS.text, 'medium', 108);
  }
  rect('Row Divider', parent, x, y + 62, 716, 1, COLORS.line);
}

function createPreferencesScreen(x) {
  const { screen, root, toolbar } = createScreenShell('Preferences / Clean Editable', x, 'Glance Preferences', 'General');
  iconButton(toolbar, 'General', 'settings', 40, 14, true);
  iconButton(toolbar, 'Appearance', 'grid', 88, 14);
  iconButton(toolbar, 'Privacy', 'shield', 1366, 14);
  iconButton(toolbar, 'Information', 'info', 1474, 14);
  const nav = panel(root, '03 / Settings Navigation', 0, 128, 286, 847, '#111217');
  const pages = [['General', 'settings'], ['Preview', 'focus'], ['Widgets', 'grid'], ['Privacy & Permissions', 'shield']];
  pages.forEach(([name, icon], index) => {
    const selected = index === 0;
    const row = frame('Tab / ' + name, 16, 27 + index * 58, 254, 44, selected ? COLORS.accentSoft : '#111217', 8);
    if (selected) { row.strokes = [fill(COLORS.accent, .45)]; row.strokeWeight = 1; }
    nav.appendChild(row);
    const svg = figma.createNodeFromSvg(ICONS[icon].replaceAll('CURRENT', selected ? COLORS.accent : COLORS.secondary));
    svg.name = 'Icon / ' + icon; svg.resize(18, 18); svg.x = 13; svg.y = 13; row.appendChild(svg);
    text('Tab Label', row, name, 43, 13, 12, selected ? COLORS.accent : COLORS.secondary, selected ? 'semibold' : 'medium');
  });
  const form = frame('04 / General Settings', 286, 128, 1268, 847, COLORS.surface);
  root.appendChild(form);
  text('Heading', form, 'General', 80, 51, 22, COLORS.text, 'semibold');
  text('Description', form, 'Control startup, language, previews, and the way Glance works in the background.', 80, 92, 12, COLORS.muted);
  text('Startup Group', form, 'STARTUP', 80, 154, 11, COLORS.muted, 'semibold');
  preferenceRow(form, 80, 192, 'Launch Glance at login', 'Keep the menu bar companion ready when macOS starts.');
  preferenceRow(form, 80, 275, 'Remember window position', 'Restore your inspect workspace across displays.');
  text('Language & Appearance Group', form, 'LANGUAGE & APPEARANCE', 80, 372, 11, COLORS.muted, 'semibold');
  preferenceRow(form, 80, 410, 'Interface language', 'Reopen windows to apply the new language.', 'English');
  preferenceRow(form, 80, 493, 'Reduce motion', 'Follow macOS accessibility preferences.', 'off');
  text('Clipboard Group', form, 'CLIPBOARD', 80, 590, 11, COLORS.muted, 'semibold');
  preferenceRow(form, 80, 628, 'Prefer copied images', 'When the clipboard contains both an image and a URL, use the image.');
  createStatusbar(root, 'Glance Preferences', 'Changes are saved automatically');
  return screen;
}

function permissionRow(parent, y, icon, titleValue, description, state, granted = false) {
  const row = frame('Permission / ' + titleValue, 0, y, 468, 70, COLORS.surface);
  parent.appendChild(row);
  const mark = frame('Symbol', 0, 15, 40, 40, COLORS.raised, 10); row.appendChild(mark);
  text('Glyph', mark, icon, 0, 12, 13, COLORS.secondary, 'semibold', 40, 'CENTER');
  text('Permission', row, titleValue, 54, 12, 13, COLORS.text, 'semibold');
  text('Description', row, description, 54, 37, 11, COLORS.muted);
  const action = frame('Status / ' + state, 354, 18, 114, 34, granted ? '#173027' : COLORS.raised, 8);
  row.appendChild(action);
  text('Status Text', action, state, 0, 10, 11, granted ? COLORS.success : COLORS.accent, 'medium', 114, 'CENTER');
  rect('Separator', row, 0, 69, 468, 1, COLORS.line);
}

function createOnboardingScreen(x) {
  const { board, windowFrame } = createCompactShell('Onboarding / Permissions / Clean Editable', x, 'Welcome to Glance', 580, 650);
  const body = frame('02 / Permission Setup', 0, 44, 580, 606, '#0B0C0F');
  windowFrame.appendChild(body);
  const icon = frame('Glance Mark', 256, 32, 68, 68, COLORS.accentSoft, 16);
  body.appendChild(icon);
  iconButton(icon, 'Product Icon', 'focus', 15, 15, true);
  text('Heading', body, 'Set up essential permissions', 0, 125, 20, COLORS.text, 'semibold', 580, 'CENTER');
  const subtitle = paragraph('Explanation', body, 'Glance needs permission to read the current selection and respond to your keyboard shortcut. You can change these settings later.', 75, 164, 430, 12, COLORS.secondary);
  subtitle.textAlignHorizontal = 'CENTER';
  const permissions = frame('Permission List', 56, 230, 468, 240, COLORS.surface);
  body.appendChild(permissions);
  permissionRow(permissions, 0, 'A', 'Accessibility', 'Read the current selection', 'Allowed', true);
  permissionRow(permissions, 80, 'I', 'Input Monitoring', 'Recognize the global shortcut', 'Open Settings');
  permissionRow(permissions, 160, 'F', 'Full Disk Access', 'Preview files in protected locations', 'Optional');
  const continueButton = button(body, 'Continue', 'Continue', 76, 512, 428, true);
  continueButton.fills = [fill(COLORS.accent)];
  continueButton.findOne(n => n.type === 'TEXT').fills = [fill('#21130D')];
  text('Footnote', body, 'Permissions stay under your control in macOS System Settings.', 0, 565, 10, COLORS.muted, 'regular', 580, 'CENTER');
  return board;
}

async function generateProductionScreens() {
  await loadFonts();
  await createStyles();
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const startX = maxX + 196;
  const video = createVideoInspectScreen(startX);
  const tasks = createTaskCenterScreen(startX + 1750);
  const market = createWidgetMarketScreen(startX + 3500);
  figma.currentPage.selection = [video, tasks, market];
  figma.viewport.scrollAndZoomIntoView([video, tasks, market]);
  figma.ui.postMessage({ message: 'Created Video Inspect, Task Center, and Widget Market.' });
  figma.notify('Three Glance production screens created');
}

async function generateRemainingScreens() {
  await loadFonts();
  await createStyles();
  const screens = [
    ['Home / Launcher / Clean Editable', createHomeScreen],
    ['Content Viewer / Clean Editable', createContentViewerScreen],
    ['Widget Web / States / Clean Editable', createWidgetWebScreen],
    ['Base64 Toolkit / Clean Editable', createBase64Screen],
    ['Preview History / Clean Editable', createHistoryScreen],
    ['Preferences / Clean Editable', createPreferencesScreen],
    ['Onboarding / Permissions / Clean Editable', createOnboardingScreen]
  ];
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const created = [];
  const skipped = [];
  for (const [name, create] of screens) {
    if (figma.currentPage.children.some(child => child.name === name)) {
      skipped.push(name);
      continue;
    }
    const node = create(maxX + 196);
    created.push(node);
    maxX = node.x + node.width;
  }
  if (created.length) {
    figma.currentPage.selection = created;
    figma.viewport.scrollAndZoomIntoView(created);
  }
  figma.ui.postMessage({ message: `Created ${created.length} screens; ${skipped.length} already existed.` });
  figma.notify(`${created.length} remaining Glance screens created`);
}

function panel(parent, name, x, y, width, height, color = COLORS.surface, radius = 0) {
  const node = frame(name, x, y, width, height, color, radius);
  node.strokes = [fill(COLORS.line)];
  node.strokeWeight = 1;
  parent.appendChild(node);
  return node;
}

function statusBadge(parent, name, label, x, y, color, width = 76) {
  const badge = frame(name, x, y, width, 26, color, 6);
  badge.opacity = .16;
  parent.appendChild(badge);
  const t = text('Label', parent, label, x, y + 6, 11, color, 'semibold', width, 'CENTER');
  t.opacity = 1;
  return badge;
}

function paragraph(name, parent, value, x, y, width, size = 12, color = COLORS.secondary, weight = 'regular') {
  const node = text(name, parent, value, x, y, size, color, weight, width, 'LEFT');
  node.textAutoResize = 'HEIGHT';
  node.resize(width, node.height);
  return node;
}

function artworkFill(node, colors = ['#24313B', '#8A5F4E', '#26352D']) {
  node.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[0.72, 0.28, 0], [-0.28, 0.72, 0.28]],
    gradientStops: [
      { position: 0, color: { ...rgb(colors[0]), a: 1 } },
      { position: .52, color: { ...rgb(colors[1]), a: 1 } },
      { position: 1, color: { ...rgb(colors[2]), a: 1 } }
    ]
  }];
  return node;
}

function lightIconButton(parent, name, iconName, x, active = false) {
  const node = frame(name, x, 8, 38, 38, active ? '#34251F' : '#1D1E22', 9);
  node.fills = [fill(active ? '#34251F' : '#1D1E22', active ? .96 : .72)];
  node.strokes = [fill(active ? COLORS.accent : '#FFFFFF', active ? .78 : .12)];
  node.strokeWeight = 1;
  parent.appendChild(node);
  const color = active ? COLORS.accent : '#F3F3F3';
  const svg = figma.createNodeFromSvg(ICONS[iconName].replaceAll('CURRENT', color));
  svg.name = 'Icon / ' + iconName;
  svg.resize(18, 18);
  svg.x = 10;
  svg.y = 10;
  node.appendChild(svg);
  return node;
}

function createFloatingSystemControls(parent) {
  const controls = frame('System / Window Controls', 24, 24, 112, 54, null, 15);
  controls.fills = [fill('#161719', .90)];
  controls.strokes = [fill('#FFFFFF', .12)];
  controls.strokeWeight = 1;
  controls.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }];
  parent.appendChild(controls);
  ellipse('Close', controls, 20, 21, 12, '#ED6A5E');
  ellipse('Minimize', controls, 50, 21, 12, '#F4BF4F');
  ellipse('Fullscreen', controls, 80, 21, 12, '#61C554');
  return controls;
}

function createBareSystemControls(parent) {
  const dragRegion = frame('System / Transparent Drag Region', 0, 0, parent.width, 44, null, 0);
  dragRegion.fills = [];
  parent.appendChild(dragRegion);
  const controls = frame('System / Window Controls / Bare', 20, 16, 64, 16, null, 0);
  controls.fills = [];
  parent.appendChild(controls);
  const specs = [
    ['Close', 0, '#ED6A5E'],
    ['Minimize', 26, '#F4BF4F'],
    ['Fullscreen', 52, '#61C554']
  ];
  for (const [name, x, color] of specs) {
    const control = ellipse(name, controls, x, 2, 12, color);
    control.strokes = [fill('#000000', .18)];
    control.strokeWeight = 1;
    control.effects = [{
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: .52 },
      offset: { x: 0, y: 1 },
      radius: 4,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    }];
  }
  return controls;
}

function createFloatingInspectToolbar(parent, width, activeName = 'Focus', focusIcon = 'focus') {
  const toolbar = frame('01 / Floating Toolbar', Math.round((width - 274) / 2), 24, 274, 54, null, 15);
  toolbar.fills = [fill('#161719', .90)];
  toolbar.strokes = [fill('#FFFFFF', .12)];
  toolbar.strokeWeight = 1;
  toolbar.effects = [{
    type: 'BACKGROUND_BLUR',
    radius: 18,
    visible: true
  }, {
    type: 'DROP_SHADOW',
    color: { r: .08, g: .09, b: .10, a: .24 },
    offset: { x: 0, y: 8 },
    radius: 24,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
  parent.appendChild(toolbar);
  lightIconButton(toolbar, 'Focus', focusIcon, 14, activeName === 'Focus');
  lightIconButton(toolbar, 'Compare', 'compare', 66, activeName === 'Compare');
  lightIconButton(toolbar, 'Slider', 'slider', 118, activeName === 'Slider');
  lightIconButton(toolbar, 'Widget', 'grid', 170, activeName === 'Widget');
  lightIconButton(toolbar, 'Information', 'info', 222, activeName === 'Information');
  return toolbar;
}

function createSimpleImageViewerScreen(x, imageHash = null, imageSize = null) {
  const width = imageSize && imageSize.width ? imageSize.width : 1554;
  const height = imageSize && imageSize.height ? imageSize.height : 1012;
  const board = frame('Image Viewer / Simple Operation', x, 0, width, height, null, 16);
  board.strokes = [fill('#D8D1CA')];
  board.strokeWeight = 1;
  if (imageHash) {
    board.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  } else {
    artworkFill(board, ['#D9E2E4', '#C89B7D', '#48685C']);
  }
  figma.currentPage.appendChild(board);
  createFloatingSystemControls(board);
  createFloatingInspectToolbar(board, width);
  return board;
}

function createSimpleVideoViewerScreen(x) {
  const width = 1554;
  const height = 1012;
  const board = frame('Video Inspect / Simple Operation', x, 0, width, height, null, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  artworkFill(board, ['#121C27', '#715041', '#1C2E28']);
  figma.currentPage.appendChild(board);

  const content = frame('03 / Video Content', 0, 0, width, height, null, 16);
  content.fills = [];
  board.appendChild(content);
  createFloatingSystemControls(board);
  createFloatingInspectToolbar(board, width, 'Focus', 'videoFocus');

  const playback = frame('02 / Floating Playback Controls', Math.round((width - 800) / 2), height - 80, 800, 56, null, 15);
  playback.fills = [fill('#161719', .90)];
  playback.strokes = [fill('#FFFFFF', .12)];
  playback.strokeWeight = 1;
  playback.effects = [
    { type: 'BACKGROUND_BLUR', radius: 18, visible: true },
    {
      type: 'DROP_SHADOW', color: { r: .08, g: .09, b: .10, a: .28 },
      offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL'
    }
  ];
  board.appendChild(playback);
  lightIconButton(playback, 'Play', 'play', 8, true);
  rect('Timeline Track', playback, 62, 26, 610, 4, '#4A4B50', 2);
  rect('Timeline Progress', playback, 62, 26, 238, 4, COLORS.accent, 2);
  ellipse('Timeline Knob', playback, 294, 21, 14, COLORS.accent);
  text('Time', playback, '00:37 / 01:42', 688, 20, 11, '#F3F3F3', 'medium', 92, 'RIGHT');
  return board;
}

// Video chrome uses fixed logical sizes in every mode. Only the timeline's
// width flexes; scaling the window must never scale controls or text.
const VIDEO_INSPECT_METRICS = {
  inset: 24, playbackHeight: 64, playbackMaxWidth: 1306,
  captureWidth: 220, captureHeight: 125, captureFooter: 25,
  filmstripSize: 96, filmstripGap: 10
};

function videoStudyGlass(parent, name, x, y, width, height, radius = 15) {
  const node = frame(name, x, y, width, height, null, radius);
  node.fills = [fill('#161719', .90)];
  node.strokes = [fill('#FFFFFF', .12)];
  node.strokeWeight = 1;
  node.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }, {
    type: 'DROP_SHADOW', color: { r: .08, g: .09, b: .10, a: .24 },
    offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL'
  }];
  parent.appendChild(node);
  return node;
}

function videoStudyText(parent, name, value, x, y, width, height = 16) {
  const label = text(name, parent, value, x, y, 12, COLORS.text, 'medium', width, 'CENTER');
  label.textAutoResize = 'NONE';
  label.resize(width, height);
  label.textAlignVertical = 'CENTER';
  return label;
}

function videoStudyArtwork(parent, name, x, y, width, height, aspect, imageHash, alternate = false) {
  const container = frame(name, x, y, width, height, COLORS.canvas);
  parent.appendChild(container);
  const fittedWidth = Math.min(width, height * aspect);
  const fittedHeight = fittedWidth / aspect;
  const media = rect('Full frame / aspect fit', container,
    (width - fittedWidth) / 2, (height - fittedHeight) / 2, fittedWidth, fittedHeight, null);
  if (imageHash) media.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FIT' }];
  else artworkFill(media, alternate ? ['#252C28', '#546C59', '#141C1A'] : ['#121C27', '#715041', '#1C2E28']);
  return container;
}

function createVideoInspectControlsStudy(x, spec, imageHash) {
  const m = VIDEO_INSPECT_METRICS;
  const { width, height, compare, aspect } = spec;
  const board = frame(spec.name, x, 0, width, height, COLORS.canvas, 16);
  board.strokes = [fill('#FFFFFF', .22)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  if (compare) {
    const half = (width - 2) / 2;
    videoStudyArtwork(board, 'Compare / A', 0, 0, half, height, aspect, imageHash);
    videoStudyArtwork(board, 'Compare / B', half + 2, 0, half, height, aspect, imageHash, true);
    rect('Compare / Divider', board, half, 0, 2, height, COLORS.canvas);
  } else {
    videoStudyArtwork(board, 'Focus / Video', 0, 0, width, height, aspect, imageHash);
  }
  createBareSystemControls(board);
  // On a narrow window, place the toolbar below the traffic lights.
  const toolbar = videoStudyGlass(board, '01 / Floating Toolbar',
    (width - 274) / 2, width < 520 ? 56 : 24, 274, 54);
  const tools = [
    ['Capture Frame', 'capture'], ['Focus', 'videoFocus'], ['Compare', 'compare'],
    ['Widget', 'grid'], ['More', 'more']
  ];
  tools.forEach(([name, icon], index) => {
    const tile = lightIconButton(toolbar, name, icon, 14 + index * 52,
      name === (compare ? 'Compare' : 'Focus'));
    tile.strokes = [];
  });

  const barWidth = Math.min(m.playbackMaxWidth, width - m.inset * 2);
  const playback = videoStudyGlass(board, '02 / Floating Playback Controls',
    (width - barWidth) / 2, height - m.inset - m.playbackHeight, barWidth, m.playbackHeight);
  const play = lightIconButton(playback, 'Play / Pause', 'pause', 16, true);
  play.y = 13;
  play.strokes = [];
  const currentX = barWidth - 126;
  const timeline = frame('Timeline / hit area', 70, 20, currentX - 86, 24, null);
  playback.appendChild(timeline);
  const trackWidth = timeline.width - 14;
  rect('Timeline Track', timeline, 7, 10, trackWidth, 4, '#34353A', 2);
  rect('Timeline Progress', timeline, 7, 10, trackWidth * .37, 4, COLORS.accent, 2);
  ellipse('Timeline Knob', timeline, trackWidth * .37, 5, 14, COLORS.accent);
  videoStudyText(playback, 'Current Time', '00:37', currentX, 24, 42);
  videoStudyText(playback, 'Time Separator', '/', currentX + 44, 24, 12);
  videoStudyText(playback, 'Duration', '01:42', barWidth - 68, 24, 52);

  const capture = videoStudyGlass(board, '03 / Captured Frame / fixed 220 × 125',
    width - m.inset - m.captureWidth, playback.y - m.inset - m.captureHeight,
    m.captureWidth, m.captureHeight, 12);
  const imageHeight = m.captureHeight - m.captureFooter;
  if (compare) {
    // Fit the complete side-by-side capture inside the same preview card.
    const fullWidth = Math.min(m.captureWidth, imageHeight * aspect * 2 + 2);
    const paneWidth = (fullWidth - 2) / 2;
    const paneHeight = paneWidth / aspect;
    const left = (m.captureWidth - fullWidth) / 2;
    const top = (imageHeight - paneHeight) / 2;
    videoStudyArtwork(capture, 'Capture / A', left, top, paneWidth, paneHeight, aspect, imageHash);
    videoStudyArtwork(capture, 'Capture / B', left + paneWidth + 2, top,
      paneWidth, paneHeight, aspect, imageHash, true);
  } else {
    videoStudyArtwork(capture, 'Capture / Full Video', 0, 0,
      m.captureWidth, imageHeight, aspect, imageHash);
  }
  const footer = frame('Timecode Footer', 0, imageHeight, m.captureWidth, m.captureFooter, COLORS.chrome);
  capture.appendChild(footer);
  const timecode = videoStudyText(footer, 'Capture Timecode', '00:37', 10, 5, m.captureWidth - 20, 15);
  timecode.textAlignHorizontal = 'LEFT';

  ensureVideoStudyFilmstrip(board, spec, imageHash);
  return board;
}

function ensureVideoStudyFilmstrip(board, spec, imageHash) {
  const name = '04 / Video Filmstrip / fixed 96 × 96';
  if (board.findOne(child => child.name === name)) return;
  const m = VIDEO_INSPECT_METRICS;
  const playback = board.findOne(child => child.name === '02 / Floating Playback Controls');
  const stripWidth = m.filmstripSize * 2 + m.filmstripGap;
  const strip = frame(name, (board.width - stripWidth) / 2,
    playback.y - 20 - m.filmstripSize, stripWidth, m.filmstripSize, null);
  board.appendChild(strip);
  const focusedVideo = board.findOne(child => child.name === 'Focus / Video');
  const focusedArtwork = focusedVideo && focusedVideo.findOne(child => child.name === 'Full frame / aspect fit');
  for (let index = 0; index < 2; index++) {
    const tile = videoStudyArtwork(strip, 'Video ' + (index + 1),
      index * (m.filmstripSize + m.filmstripGap), 0,
      m.filmstripSize, m.filmstripSize, spec.aspect, imageHash, index === 1);
    if (index === 0 && focusedArtwork) {
      tile.findOne(child => child.name === 'Full frame / aspect fit').fills = focusedArtwork.fills;
    }
    const selected = index === (spec.compare ? 1 : 0);
    tile.cornerRadius = 9;
    tile.strokes = [fill(selected ? COLORS.accent : '#FFFFFF', selected ? .8 : .16)];
    tile.strokeWeight = 1;
  }
  // Narrow Focus layouts stack the captured-frame preview above the filmstrip.
  const capture = board.findOne(child => child.name === '03 / Captured Frame / fixed 220 × 125');
  if (capture && capture.x < strip.x + strip.width && capture.x + capture.width > strip.x &&
      capture.y < strip.y + strip.height && capture.y + capture.height > strip.y) {
    capture.y = strip.y - m.inset - capture.height;
  }
}

async function generateVideoInspectControlsStudy(bytes) {
  await loadFonts();
  const specs = [
    { name: 'Video Inspect v4 / Focus / Landscape', width: 1120, height: 700, aspect: 16 / 9 },
    { name: 'Video Inspect v4 / Focus / Portrait', width: 560, height: 900, aspect: 9 / 16 },
    { name: 'Video Inspect v4 / Focus / Narrow', width: 320, height: 568, aspect: 9 / 16 },
    { name: 'Video Inspect v4 / Compare', width: 1554, height: 1012, aspect: 9 / 16, compare: true }
  ];
  const { imageHash } = await resolveStudyImage(bytes, ['Video Inspect / Simple Operation', 'Dark Refresh v2 / Video Inspect']);
  let x = figma.currentPage.children.reduce((right, child) => Math.max(right, child.x + child.width), 0) + 196;
  const boards = [];
  for (const spec of specs) {
    const existing = figma.currentPage.children.find(child => child.name === spec.name);
    const board = existing || createVideoInspectControlsStudy(x, spec, imageHash);
    if (existing) ensureVideoStudyFilmstrip(board, spec, imageHash);
    boards.push(board);
    if (!existing) x += spec.width + 120;
  }
  const noCaptureName = 'Video Inspect v4 / Focus / No Capture';
  let noCapture = figma.currentPage.children.find(child => child.name === noCaptureName);
  if (!noCapture) {
    // Derive the default state from the existing review frame, preserving
    // its artwork and any user edits to the toolbar or playback controls.
    noCapture = boards[0].clone();
    noCapture.name = noCaptureName;
    noCapture.x = x;
    noCapture.y = boards[0].y;
    const preview = noCapture.findOne(child => child.name === '03 / Captured Frame / fixed 220 × 125');
    if (preview) preview.remove();
  }
  ensureVideoStudyFilmstrip(noCapture, specs[0], imageHash);
  boards.push(noCapture);
  figma.currentPage.selection = boards;
  figma.viewport.scrollAndZoomIntoView(boards);
  figma.ui.postMessage({ message: 'Video Inspect v4 ready: Focus filmstrips added, including No Capture. Existing review frames updated in place.' });
}

function createViewerChromeStudyScreen(x, imageHash = null, imageSize = null) {
  const width = imageSize && imageSize.width ? imageSize.width : 1554;
  const height = imageSize && imageSize.height ? imageSize.height : 1012;
  const board = frame('Dark Refresh v3 / Image Viewer / Simple Operation', x, 0, width, height, null, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  if (imageHash) {
    board.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  } else {
    artworkFill(board, ['#D9E2E4', '#C89B7D', '#48685C']);
  }
  figma.currentPage.appendChild(board);
  createBareSystemControls(board);
  createFloatingInspectToolbar(board, width);
  return board;
}

// Compare-mode study: same v3 chrome as Simple Operation (bare traffic controls
// + floating toolbar, Compare active), two images side by side split by a thin
// divider, and — unlike Simple Operation — a VISIBLE window border/frame.
function createCompareChromeStudyScreen(x, imageHash = null, imageSize = null) {
  const width = imageSize && imageSize.width ? imageSize.width : 1554;
  const height = imageSize && imageSize.height ? imageSize.height : 1012;
  const board = frame('Dark Refresh v3 / Image Viewer / Compare Mode', x, 0, width, height, null, 16);
  // The requested window border: a clearly visible 2px framed edge (vs. the
  // borderless Simple Operation), plus a soft outer shadow to read as a window.
  board.fills = [fill('#060709', 1)];
  board.strokes = [fill('#5A5B62', 1)];
  board.strokeWeight = 2;
  board.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: .45 },
    offset: { x: 0, y: 18 },
    radius: 48,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
  figma.currentPage.appendChild(board);

  const gap = 2;
  const halfW = (width - gap) / 2;
  const leftImg = rect('Compare / A', board, 0, 0, halfW, height, null, 0);
  const rightImg = rect('Compare / B', board, halfW + gap, 0, halfW, height, null, 0);
  if (imageHash) {
    leftImg.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    rightImg.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  } else {
    leftImg.fills = [{ type: 'GRADIENT_LINEAR',
      gradientTransform: [[1, 0, 0], [0, 1, 0]],
      gradientStops: [
        { position: 0, color: { ...rgb('#D9E2E4'), a: 1 } },
        { position: 1, color: { ...rgb('#48685C'), a: 1 } }
      ] }];
    rightImg.fills = [{ type: 'GRADIENT_LINEAR',
      gradientTransform: [[1, 0, 0], [0, 1, 0]],
      gradientStops: [
        { position: 0, color: { ...rgb('#E7C9A6'), a: 1 } },
        { position: 1, color: { ...rgb('#8A5F4E'), a: 1 } }
      ] }];
  }
  // Center divider between the two panes.
  rect('Compare / Divider', board, halfW, 0, gap, height, '#0B0C0E');

  // A / B corner chips so the two-up read is unmistakable.
  const chipA = frame('Chip / A', 20, height - 52, 32, 32, null, 8);
  chipA.fills = [fill('#161719', .82)];
  chipA.strokes = [fill('#FFFFFF', .14)]; chipA.strokeWeight = 1;
  chipA.effects = [{ type: 'BACKGROUND_BLUR', radius: 12, visible: true }];
  board.appendChild(chipA);
  text('A', chipA, 'A', 0, 8, 14, '#F3F3F3', 'semibold', 32, 'CENTER');
  const chipB = frame('Chip / B', halfW + gap + 20, height - 52, 32, 32, null, 8);
  chipB.fills = [fill('#161719', .82)];
  chipB.strokes = [fill('#FFFFFF', .14)]; chipB.strokeWeight = 1;
  chipB.effects = [{ type: 'BACKGROUND_BLUR', radius: 12, visible: true }];
  board.appendChild(chipB);
  text('B', chipB, 'B', 0, 8, 14, '#F3F3F3', 'semibold', 32, 'CENTER');

  createBareSystemControls(board);
  createFloatingInspectToolbar(board, width, 'Compare');
  return board;
}

// ---------------------------------------------------------------------------
// Image Compression Flow
// ---------------------------------------------------------------------------

function compressionMenuRow(parent, y, iconName, label, active = false) {
  const row = frame('Row / ' + label, 12, y, 192, 34, active ? COLORS.accentSoft : COLORS.surface, 8);
  if (active) {
    row.strokes = [fill(COLORS.accent, .45)];
    row.strokeWeight = 1;
  }
  parent.appendChild(row);
  const color = active ? COLORS.accent : COLORS.secondary;
  const svg = figma.createNodeFromSvg(ICONS[iconName].replaceAll('CURRENT', color));
  svg.name = 'Icon / ' + iconName; svg.resize(18, 18); svg.x = 12; svg.y = 8; row.appendChild(svg);
  text('Label', row, label, 42, 9, 13, active ? COLORS.accent : COLORS.text, active ? 'semibold' : 'medium');
  return row;
}

function compressionMoreMenu(parent, x, y) {
  const menu = panel(parent, 'More menu', x, y, 216, 160, COLORS.surface, 10);
  menu.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: .45 },
    offset: { x: 0, y: 18 },
    radius: 48,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
  compressionMenuRow(menu, 10, 'copy', 'Copy Image');
  compressionMenuRow(menu, 50, 'folder', 'Save to Documents');
  compressionMenuRow(menu, 90, 'settings', 'Compress Image', true);
  rect('Menu Divider', menu, 12, 128, 192, 1, COLORS.line);
  compressionMenuRow(menu, 132, 'uninstall', 'Delete');
  return menu;
}

function compressionDialog(parent, x, y) {
  const dialog = panel(parent, 'Compression Dialog', x, y, 350, 280, COLORS.surface, 14);
  dialog.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: .45 },
    offset: { x: 0, y: 18 },
    radius: 48,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];

  text('Title', dialog, 'Compress Image', 20, 20, 15, COLORS.text, 'semibold');
  text('Caption', dialog, 'Lower quality means a smaller file.', 20, 44, 12, COLORS.secondary, 'regular', 310);

  text('Quality Label', dialog, 'Quality', 20, 78, 12, COLORS.text, 'medium');
  text('Quality Value / updates with slider', dialog, '70%', 268, 78, 12, COLORS.accent, 'semibold', 62, 'RIGHT');
  rect('Slider Track', dialog, 20, 102, 310, 4, COLORS.line, 2);
  rect('Slider Fill / 70%', dialog, 20, 102, 217, 4, COLORS.accent, 2);
  const knob = ellipse('Slider Knob / draggable', dialog, 20 + 217 - 7, 97, 14, '#F3EEE8');
  knob.effects = [{
    type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .35 },
    offset: { x: 0, y: 2 }, radius: 4, spread: 0, visible: true, blendMode: 'NORMAL'
  }];
  text('Slider Hint', dialog, '10% – 100%', 20, 114, 11, COLORS.muted, 'regular');

  const keepSize = frame('Keep original dimensions / checked', 20, 142, 310, 20, null, 0);
  keepSize.fills = [];
  dialog.appendChild(keepSize);
  const checkbox = frame('Checkbox / checked', 0, 2, 16, 16, COLORS.accent, 4);
  checkbox.strokes = [fill(COLORS.accent)]; checkbox.strokeWeight = 1;
  keepSize.appendChild(checkbox);
  const check = figma.createNodeFromSvg(ICONS.check.replaceAll('CURRENT', '#21130D'));
  check.name = 'Icon / check'; check.resize(12, 12); check.x = 2; check.y = 2; checkbox.appendChild(check);
  text('Checkbox Label', keepSize, 'Keep original dimensions', 26, 2, 12, COLORS.text, 'medium', 284);

  const result = panel(dialog, 'Compressed size / updates with slider', 20, 176, 310, 38, '#111217', 8);
  text('Result Label', result, 'Compressed size', 12, 11, 12, COLORS.secondary, 'medium');
  text('Result Value', result, '2.1 MB', 212, 9, 15, COLORS.text, 'semibold', 86, 'RIGHT');

  const cancel = frame('Cancel Button', 170, 236, 80, 32, '#17181D', 8);
  cancel.strokes = [fill(COLORS.line)]; cancel.strokeWeight = 1; dialog.appendChild(cancel);
  text('Cancel Label', cancel, 'Cancel', 0, 9, 12, COLORS.text, 'medium', 80, 'CENTER');

  const compress = frame('Compress Button', 260, 236, 90, 32, COLORS.accent, 8);
  dialog.appendChild(compress);
  text('Compress Label', compress, 'Compress', 0, 9, 12, '#21130D', 'semibold', 90, 'CENTER');

  return dialog;
}

function compressionSceneBase(name, x) {
  const board = frame(name, x, 0, 1554, 1012, '#060709', 16);
  board.strokes = [fill('#5A5B62')];
  board.strokeWeight = 2;
  board.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: .45 },
    offset: { x: 0, y: 18 },
    radius: 48,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];

  const leftImg = rect('Image / original', board, 0, 0, 1554, 1012, null, 0);
  artworkFill(leftImg, ['#24313B', '#A77B72', '#26352D']);

  const shade = rect('Dim Shade', board, 0, 0, 1554, 1012, '#06070A', 0);
  shade.opacity = 0;

  createBareSystemControls(board);
  createFloatingInspectToolbar(board, 1554, 'Widget');
  return { board, shade };
}

function createCompressionFlowScreen(x, imageHash = null) {
  const flow = frame('Image Compression Flow', x, 0, 5054, 1012, null, 0);
  flow.fills = [];
  figma.currentPage.appendChild(flow);

  // Scene 1: Image Inspect with More menu open
  const scene1 = compressionSceneBase('01 / Image Inspect + More menu', 0);
  flow.appendChild(scene1.board);
  scene1.shade.opacity = 0;
  // More menu anchored below the toolbar right edge with 8 px gap.
  // Toolbar is 274 px wide centered in 1554: x=640, right edge=914.
  compressionMoreMenu(scene1.board, 914 - 216, 24 + 54 + 8);

  // Scene 2: Compression dialog
  const scene2 = compressionSceneBase('02 / Compression Dialog', 1750);
  flow.appendChild(scene2.board);
  scene2.shade.opacity = .48;
  compressionDialog(scene2.board, Math.round((1554 - 350) / 2), Math.round((1012 - 280) / 2));

  // Scene 3: Compare result
  const scene3 = frame('03 / Compare Result', 3500, 0, 1554, 1012, '#060709', 16);
  scene3.strokes = [fill('#5A5B62')]; scene3.strokeWeight = 2;
  scene3.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: .45 },
    offset: { x: 0, y: 18 },
    radius: 48,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
  flow.appendChild(scene3);

  const gap = 2;
  const halfW = (1554 - gap) / 2;
  const paneA = rect('Compare / A', scene3, 0, 0, halfW, 1012, null, 0);
  const paneB = rect('Compare / B', scene3, halfW + gap, 0, halfW, 1012, null, 0);
  if (imageHash) {
    paneA.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    paneB.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  } else {
    artworkFill(paneA, ['#D9E2E4', '#48685C']);
    artworkFill(paneB, ['#E7C9A6', '#8A5F4E']);
  }
  rect('Compare / Divider', scene3, halfW, 0, gap, 1012, '#0B0C0E');

  const chipA = frame('Chip / A', 20, 1012 - 52, 32, 32, null, 8);
  chipA.fills = [fill('#161719', .82)];
  chipA.strokes = [fill('#FFFFFF', .14)]; chipA.strokeWeight = 1;
  chipA.effects = [{ type: 'BACKGROUND_BLUR', radius: 12, visible: true }];
  scene3.appendChild(chipA);
  text('A', chipA, 'A', 0, 8, 14, '#F3F3F3', 'semibold', 32, 'CENTER');

  const chipB = frame('Chip / B', halfW + gap + 20, 1012 - 52, 32, 32, null, 8);
  chipB.fills = [fill('#161719', .82)];
  chipB.strokes = [fill('#FFFFFF', .14)]; chipB.strokeWeight = 1;
  chipB.effects = [{ type: 'BACKGROUND_BLUR', radius: 12, visible: true }];
  scene3.appendChild(chipB);
  text('B', chipB, 'B', 0, 8, 14, '#F3F3F3', 'semibold', 32, 'CENTER');

  createBareSystemControls(scene3);
  createFloatingInspectToolbar(scene3, 1554, 'Compare');

  // Filmstrip overlay
  const strip = frame('05 / Filmstrip Overlay', 16, 1012 - 117, 1522, 96, null, 0);
  strip.fills = [];
  scene3.appendChild(strip);
  const sourceThumb = frame('Source Thumbnail', 390, 0, 96, 96, COLORS.surface, 8);
  sourceThumb.strokes = [fill(COLORS.accent, .6)]; sourceThumb.strokeWeight = 2;
  strip.appendChild(sourceThumb);
  artworkFill(rect('Preview', sourceThumb, 5, 5, 86, 86, null, 6), ['#24313B', '#A77B72', '#26352D']);
  const compThumb = frame('Compressed Thumbnail', 496, 0, 96, 96, COLORS.surface, 8);
  compThumb.strokes = [fill(COLORS.accent, .6)]; compThumb.strokeWeight = 2;
  strip.appendChild(compThumb);
  artworkFill(rect('Preview', compThumb, 5, 5, 86, 86, null, 6), ['#E7C9A6', '#8A5F4E']);

  return flow;
}

async function generateImageCompressionFlow() {
  await loadFonts();
  await createStyles();
  const name = 'Image Compression Flow';
  const existing = figma.currentPage.children.find(child => child.name === name);
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const targetX = existing ? existing.x : maxX + 196;
  if (existing) existing.name = 'Image Compression Flow / Previous';
  const flow = createCompressionFlowScreen(targetX);
  if (existing) {
    existing.x = Math.max(maxX, targetX + flow.width) + 196;
  }
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: existing
    ? 'Updated Image Compression Flow. Previous frame kept to the right.'
    : 'Created Image Compression Flow (3 scenes).' });
  figma.notify('Image Compression Flow created');
}

// ---------------------------------------------------------------------------
// Menu Bar (tray) Icon
// A template glyph for NSStatusItem: 18 pt canvas, 1.5 pt strokes, single
// colour (macOS tints it for light/dark bars). It shows the product's core
// move — compare before/after — as a picture frame split by a slider whose
// handle is the lens dot from the app icon. Running tasks add a 4 pt dot.
// ---------------------------------------------------------------------------

const MENU_BAR_GLYPH = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">'
  + '<rect x="1.75" y="3.25" width="14.5" height="11.5" rx="2.5" stroke="CURRENT" stroke-width="1.5"/>'
  + '<path fill-rule="evenodd" clip-rule="evenodd" fill="CURRENT" d="M4.25 3.25H9V14.75H4.25A2.5 2.5 0 0 1 1.75 12.25V5.75A2.5 2.5 0 0 1 4.25 3.25ZM9 6.5A2.5 2.5 0 1 0 9 11.5A2.5 2.5 0 1 0 9 6.5Z"/>'
  + '<path d="M9 1.5V5.75M9 12.25V16.5" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/>'
  + '<circle cx="9" cy="9" r="2.5" stroke="CURRENT" stroke-width="1.5"/>'
  + '</svg>';

const MENU_BAR_ICON_FRAME = 'Menu Bar Icon';

function menuBarGlyph(parent, name, x, y, size, color, withTaskDot = false) {
  const holder = frame(name, x, y, size, size, null, 0);
  holder.fills = [];
  parent.appendChild(holder);
  const svg = figma.createNodeFromSvg(MENU_BAR_GLYPH.replaceAll('CURRENT', color));
  svg.name = 'Glyph'; svg.resize(size, size); svg.x = 0; svg.y = 0;
  holder.appendChild(svg);
  if (withTaskDot) {
    const dot = size * 4 / 18;
    ellipse('Task Running Dot / 4pt', holder, size - dot - size / 18, size / 18, dot, color);
  }
  return holder;
}

function menuBarSample(parent, name, x, y, barColor, glyphColor, label) {
  const bar = frame(name, x, y, 360, 24, barColor, 6);
  parent.appendChild(bar);
  // Neighbouring system items as neutral blocks: battery and clock stand-ins.
  rect('Neighbour / battery', bar, 300, 7, 26, 10, glyphColor, 2).opacity = .55;
  text('Neighbour / clock', bar, '9:41', 334, 5, 11, glyphColor, 'medium');
  menuBarGlyph(bar, 'Glance / 18pt', 268, 3, 18, glyphColor);
  text('Label', parent, label, x, y + 30, 11, COLORS.muted, 'regular');
  return bar;
}

function createMenuBarIconScreen(x) {
  const board = frame(MENU_BAR_ICON_FRAME, x, 0, 1200, 720, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);

  text('Title', board, 'Menu Bar Icon — compare frame', 40, 36, 22, COLORS.text, 'semibold');
  text('Rationale', board,
       'Glance is the Preview for the AI era: view, fix with AI in place, confirm by comparing. The tray mark shows that last step — '
       + 'a picture frame split by a slider, processed side filled, original side outlined, with the lens dot from the app icon as the handle. '
       + 'Template image: one colour, macOS tints it. Peek no longer defines the icon.',
       40, 70, 12, COLORS.secondary, 'regular', 1120);

  // 1. Construction at 8× on a grid
  text('01 · Construction (18 pt canvas, 8×)', board, '01 · Construction — 18 pt canvas, 1.5 pt strokes, shown at 8×', 40, 130, 12, COLORS.muted, 'medium');
  const zoom = frame('Construction / 8x', 40, 152, 144, 144, '#1D1E22', 12); board.appendChild(zoom);
  for (let i = 1; i < 18; i++) {
    rect(`Grid V ${i}`, zoom, i * 8, 0, 1, 144, '#FFFFFF').opacity = i === 9 ? .18 : .06;
    rect(`Grid H ${i}`, zoom, 0, i * 8, 144, 1, '#FFFFFF').opacity = i === 9 ? .18 : .06;
  }
  menuBarGlyph(zoom, 'Glyph / 18pt @8x', 0, 0, 144, '#F3F3F3');
  const specs = [
    'Canvas 18 × 18 pt (1× = 18 px, 2× = 36 px)',
    'Frame: rounded rect 14.5 × 11.5, radius 2.5, stroke 1.5',
    'Processed half: solid fill from frame left edge to x = 9',
    'Slider: 1.5 pt line, extends 1.75 pt above/below the frame',
    'Handle: ring r = 2.5, stroke 1.5, interior knocked out',
    'Export as template (isTemplate = true); never tint in code'
  ];
  specs.forEach((line, i) => text(`Spec ${i + 1}`, board, '•  ' + line, 210, 156 + i * 22, 12, COLORS.text, 'regular', 520));

  // 2. Actual size on light and dark menu bars
  text('02 · In place', board, '02 · Actual size on light and dark menu bars', 40, 330, 12, COLORS.muted, 'medium');
  menuBarSample(board, 'Menu Bar / Light', 40, 352, '#ECECEC', '#1D1D1F', 'Light menu bar — system tints the template near-black');
  menuBarSample(board, 'Menu Bar / Dark', 430, 352, '#2B2B2E', '#F2F2F2', 'Dark menu bar — system tints it near-white');

  // 3. States at 4×
  text('03 · States', board, '03 · States at 4× — state is a dot, never a colour', 40, 430, 12, COLORS.muted, 'medium');
  const states = [
    ['Default', false, 1],
    ['Task running', true, 1],
    ['Disabled / no account', false, .45]
  ];
  states.forEach(([label, dot, opacity], i) => {
    const tile = frame(`State / ${label}`, 40 + i * 160, 452, 120, 120, '#1D1E22', 12); board.appendChild(tile);
    const glyph = menuBarGlyph(tile, 'Glyph / 18pt @4x', 24, 24, 72, '#F3F3F3', dot);
    glyph.opacity = opacity;
    text('State Label', board, label, 40 + i * 160, 580, 11, COLORS.secondary, 'regular', 120, 'CENTER');
  });

  // 4. Current icon for comparison
  text('04 · Current', board, '04 · Current icon (SF Symbol eye.fill, tinted) for comparison', 560, 430, 12, COLORS.muted, 'medium');
  const current = frame('Current / eye.fill', 560, 452, 120, 120, '#1D1E22', 12); board.appendChild(current);
  const eye = figma.createNodeFromSvg(ICONS.focus.replaceAll('CURRENT', COLORS.accent));
  eye.name = 'Current Glyph'; eye.resize(72, 72); eye.x = 24; eye.y = 24; current.appendChild(eye);
  text('Current Label', board, 'eye.fill · says "Peek", which is now optional', 560, 580, 11, COLORS.secondary, 'regular', 320);

  text('Footer', board, 'Next step after approval: export 18 pt and 36 pt PNGs (or keep the vector) into Assets.xcassets as a template image set and replace eye.fill in StatusBarController.',
       40, 650, 11, COLORS.muted, 'regular', 1120);
  return board;
}

async function generateMenuBarIcon() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === MENU_BAR_ICON_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Menu Bar Icon already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createMenuBarIconScreen(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created the Menu Bar Icon board.' });
  figma.notify('Menu Bar Icon created');
}

// ---------------------------------------------------------------------------
// App Logo
// The menu bar glyph grown into the brand mark: the same 18-unit geometry on
// the app icon's dark squircle, drawn in the amber gradient of the current
// logo.svg. Everything is parametric so the 1024 icon, the size ladder and
// the lockups share one source of truth with the tray icon.
// ---------------------------------------------------------------------------

const APP_LOGO_FRAME = 'App Logo';
const LOGO_DARK_TOP = '#0E0E10';
const LOGO_DARK_BOTTOM = '#070708';
const LOGO_AMBER = ['#E8A87C', '#D4A574', '#C8AA82'];
const LOGO_AMBER_LIGHT = ['#F0B896', '#E8C87C'];

function gradientPaint(hexStops, opacity = 1) {
  const stops = hexStops.map((hex, index) => ({
    position: hexStops.length === 1 ? 0 : index / (hexStops.length - 1),
    color: { ...rgb(hex), a: 1 }
  }));
  // Top-left to bottom-right, matching logo.svg's gradients.
  return { type: 'GRADIENT_LINEAR', gradientTransform: [[0.7, 0.7, 0], [-0.7, 0.7, 0.5]], gradientStops: stops, opacity };
}

/// Draws the compare-frame glyph into `parent` at `size`, on the 18-unit grid.
/// `paint` colours the processed half and the frame; `ringPaint` the handle.
function logoGlyph(parent, name, x, y, size, paint, ringPaint, interiorHex) {
  const u = size / 18;
  const glyph = frame(name, x, y, size, size, null, 0);
  glyph.fills = []; glyph.clipsContent = false;
  parent.appendChild(glyph);
  // Processed (left) half, clipped to the rounded frame.
  const clip = frame('Processed Half / clip', 1.75 * u, 3.25 * u, 14.5 * u, 11.5 * u, null, 2.5 * u);
  clip.fills = []; glyph.appendChild(clip);
  const half = rect('Processed Half', clip, 0, 0, 7.25 * u, 11.5 * u, null, 0);
  half.fills = [paint];
  // Frame outline.
  const outline = rect('Frame Outline', glyph, 1.75 * u, 3.25 * u, 14.5 * u, 11.5 * u, null, 2.5 * u);
  outline.fills = []; outline.strokes = [paint]; outline.strokeWeight = 1.5 * u; outline.strokeAlign = 'CENTER';
  // Slider track above and below the frame.
  rect('Slider / top', glyph, 8.25 * u, 1.5 * u, 1.5 * u, 4.25 * u, null, 0.75 * u).fills = [paint];
  rect('Slider / bottom', glyph, 8.25 * u, 12.25 * u, 1.5 * u, 4.25 * u, null, 0.75 * u).fills = [paint];
  // Handle: knocked-out interior, ring, lens dot.
  ellipse('Handle Interior', glyph, 6.5 * u, 6.5 * u, 5 * u, interiorHex);
  const ring = ellipse('Handle Ring', glyph, 6.5 * u, 6.5 * u, 5 * u, interiorHex);
  ring.fills = []; ring.strokes = [ringPaint]; ring.strokeWeight = 1.5 * u; ring.strokeAlign = 'CENTER';
  const dot = ellipse('Lens Dot', glyph, 8.1 * u, 8.1 * u, 1.8 * u, '#FFFFFF');
  dot.fills = [ringPaint];
  return glyph;
}

/// macOS app icon at `size`: dark squircle, faint amber inner rim (from
/// logo.svg), glyph inside Apple's 824/1024 safe area.
function appIconMark(parent, name, x, y, size) {
  const icon = frame(name, x, y, size, size, null, size * 0.2237);
  icon.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0.7, 0.7, 0], [-0.7, 0.7, 0.5]],
                  gradientStops: [{ position: 0, color: { ...rgb(LOGO_DARK_TOP), a: 1 } },
                                  { position: 1, color: { ...rgb(LOGO_DARK_BOTTOM), a: 1 } }] }];
  icon.cornerSmoothing = 0.6;
  parent.appendChild(icon);
  const rimInset = size * 60 / 1080;
  const rim = rect('Inner Rim', icon, rimInset, rimInset, size - rimInset * 2, size - rimInset * 2, null, (size - rimInset * 2) * 0.2237);
  rim.fills = []; rim.strokes = [gradientPaint(LOGO_AMBER, 0.25)]; rim.strokeWeight = Math.max(1, size * 6 / 1080);
  rim.cornerSmoothing = 0.6;
  const inner = size * 824 / 1024;
  logoGlyph(icon, 'Glyph', (size - inner) / 2, (size - inner) / 2, inner,
            gradientPaint(LOGO_AMBER), gradientPaint(LOGO_AMBER_LIGHT), '#0B0B0D');
  return icon;
}

function logoLockup(parent, name, x, y, dark) {
  const bg = dark ? '#0B0B0D' : '#F6F3EF';
  const tile = frame(name, x, y, 460, 160, bg, 16);
  tile.strokes = [fill(dark ? '#FFFFFF' : '#000000', .08)]; tile.strokeWeight = 1;
  parent.appendChild(tile);
  appIconMark(tile, 'Mark / 96', 32, 32, 96);
  text('Wordmark', tile, 'Glance', 152, 46, 40, dark ? COLORS.text : '#1D1D1F', 'semibold');
  text('Tagline', tile, 'AI 时代的 Preview', 154, 98, 15, dark ? COLORS.secondary : '#6E6A66', 'medium');
  return tile;
}

function createAppLogoScreen(x) {
  const board = frame(APP_LOGO_FRAME, x, 0, 1700, 1200, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);

  text('Title', board, 'App Logo — the compare frame as the brand mark', 40, 36, 22, COLORS.text, 'semibold');
  text('Rationale', board,
       'One geometry, three jobs: menu bar glyph (template), app icon (amber on the dark squircle from the current logo) and wordmark lockup. '
       + 'The frame says "image", the split slider says "compare", the lens dot keeps the current logo\'s focus motif. '
       + 'All sizes below are generated from the same 18-unit grid, so nothing drifts between the tray and the Dock.',
       40, 70, 12, COLORS.secondary, 'regular', 1600);

  // 01 · App icon at 1024 inside the macOS grid safe area.
  text('01', board, '01 · App icon 1024 × 1024 — glyph inside the 824 pt safe area, squircle radius 22.37%', 40, 130, 12, COLORS.muted, 'medium');
  appIconMark(board, 'App Icon / 1024', 40, 152, 1024);

  // 02 · Size ladder.
  text('02', board, '02 · Size ladder — check the handle and slider still read at 32 and 16', 1110, 130, 12, COLORS.muted, 'medium');
  const ladder = [512, 256, 128, 64, 32, 16];
  let ly = 152;
  for (const size of ladder) {
    appIconMark(board, `App Icon / ${size}`, 1110, ly, size);
    text(`Size ${size}`, board, `${size} px`, 1110 + size + 16, ly + size / 2 - 7, 11, COLORS.muted, 'regular');
    ly += size + 20;
  }

  // 03 · Lockups.
  text('03', board, '03 · Lockup — mark + wordmark, dark and light', 1110, 760, 12, COLORS.muted, 'medium');
  logoLockup(board, 'Lockup / Dark', 1110, 782, true);
  logoLockup(board, 'Lockup / Light', 1110, 962, false);

  // 04 · Monochrome marks for favicon / social / print.
  text('04', board, '04 · Monochrome — amber on dark, dark on amber, single colour on white', 40, 1196 - 16, 12, COLORS.muted, 'medium');
  const monoTiles = [
    ['Mono / amber on dark', '#0B0B0D', LOGO_AMBER[0]],
    ['Mono / dark on amber', LOGO_AMBER[0], '#0B0B0D'],
    ['Mono / ink on white', '#FFFFFF', '#1D1D1F']
  ];
  monoTiles.forEach(([name, bg, ink], index) => {
    const tile = frame(name, 40 + index * 180, 1196 + 8, 160, 160, bg, 24);
    board.appendChild(tile);
    logoGlyph(tile, 'Glyph', 20, 20, 120, fill(ink), fill(ink), bg);
  });
  board.resize(1700, 1196 + 8 + 160 + 40);
  return board;
}

async function generateAppLogo() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === APP_LOGO_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'App Logo already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createAppLogoScreen(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created the App Logo board (1024 icon, size ladder, lockups, monochrome).' });
  figma.notify('App Logo created');
}

// ---------------------------------------------------------------------------
// App Logo / Tangible — two skeuomorphic takes on the same frame-and-slider
// skeleton: an object (darkroom slider over a photo print) and a character
// (the lens dot peeking over the frame). Depth comes from gradients, inner
// shadows and highlights, so everything stays editable in Figma.
// ---------------------------------------------------------------------------

const APP_LOGO_TANGIBLE_FRAME = 'App Logo / Tangible';

function shadow(hex, a, y, blur, inner = false) {
  return { type: inner ? 'INNER_SHADOW' : 'DROP_SHADOW', color: { ...rgb(hex), a },
           offset: { x: 0, y }, radius: blur, spread: 0, visible: true, blendMode: 'NORMAL' };
}

function vGradient(hexStops, opacity = 1) {
  const paint = gradientPaint(hexStops, opacity);
  paint.gradientTransform = [[0, 1, 0], [-1, 0, 1]];  // top → bottom
  return paint;
}

function tangibleBody(parent, name, x, y, s) {
  const icon = frame(name, x, y, s, s, null, s * 0.2237);
  icon.cornerSmoothing = 0.6;
  icon.fills = [vGradient(['#1A1B1F', '#0A0A0C'])];
  // A hairline of light on the top edge sells the matte body.
  icon.effects = [shadow('#FFFFFF', .07, s * .004, s * .004, true), shadow('#000000', .6, -s * .006, s * .01, true)];
  parent.appendChild(icon);
  return icon;
}

/// A small landscape so the "photo" reads as a photo: sun, two hills.
function miniScene(parent, w, h, sun, farHill, nearHill) {
  ellipse('Sun', parent, w * .62, h * .18, h * .26, sun);
  const far = ellipse('Hill / far', parent, -w * .15, h * .55, w * .9, farHill);
  far.resize(w * .9, h * .6);
  const near = ellipse('Hill / near', parent, w * .35, h * .7, w * 1.0, nearHill);
  near.resize(w * 1.0, h * .6);
}

// Concept A — object: a darkroom slider knob over a photo print.
function tangibleObjectIcon(parent, name, x, y, s) {
  const icon = tangibleBody(parent, name, x, y, s);
  const px = s * .18, py = s * .24, pw = s * .64, ph = s * .52, pr = s * .055;
  const split = .56;
  // Photo well: inset into the body.
  const well = frame('Photo Well', px - s * .012, py - s * .012, pw + s * .024, ph + s * .024, '#060607', pr + s * .012);
  well.effects = [shadow('#000000', .7, s * .01, s * .02, true)];
  icon.appendChild(well);
  // Undeveloped print (right side shows this).
  const photo = frame('Photo / undeveloped', px, py, pw, ph, '#2B2D33', pr);
  photo.strokes = [fill('#FFFFFF', .10)]; photo.strokeWeight = Math.max(1, s * .004);
  icon.appendChild(photo);
  miniScene(photo, pw, ph, '#4A4C53', '#24262B', '#1B1D21');
  // Developed half, clipped at the slider.
  const dev = frame('Photo / developed', px, py, pw * split, ph, null, 0);
  dev.fills = []; dev.clipsContent = true; icon.appendChild(dev);
  const devPrint = frame('Print', 0, 0, pw, ph, null, pr);
  devPrint.fills = [vGradient(['#F2C9A2', '#C98A62', '#5A3226'])];
  dev.appendChild(devPrint);
  miniScene(devPrint, pw, ph, '#FFE3B8', '#8C4F3A', '#3B221C');
  // Gloss on the print.
  const gloss = rect('Gloss', photo, 0, 0, pw, ph * .45, '#FFFFFF', pr); gloss.opacity = .07;
  // Rail.
  const rx = px + pw * split;
  const rail = rect('Rail', icon, rx - s * .014, py - s * .07, s * .028, ph + s * .14, null, s * .014);
  rail.fills = [gradientPaint(['#8A8C92', '#D9DBE0', '#6D6F75'])];
  rail.effects = [shadow('#000000', .5, s * .006, s * .012)];
  // Knob: brushed amber with a dark grip dot (the brand lens dot).
  const kd = s * .17, ky = py + ph / 2 - kd / 2;
  const knob = ellipse('Knob', icon, rx - kd / 2, ky, kd, LOGO_AMBER[0]);
  knob.fills = [gradientPaint(LOGO_AMBER_LIGHT.concat([LOGO_AMBER[2]]))];
  knob.strokes = [fill('#7A4A2E', .6)]; knob.strokeWeight = Math.max(1, s * .004);
  knob.effects = [shadow('#000000', .5, s * .014, s * .028), shadow('#FFFFFF', .35, s * .004, s * .004, true)];
  const grip = ellipse('Grip', icon, rx - kd * .22, ky + kd * .28, kd * .44, '#0B0B0D');
  grip.effects = [shadow('#000000', .6, s * .003, s * .006, true)];
  ellipse('Grip Dot', icon, rx - kd * .08, ky + kd * .42, kd * .16, LOGO_AMBER_LIGHT[0]);
  const hi = ellipse('Knob Highlight', icon, rx - kd * .34, ky + kd * .08, kd * .3, '#FFFFFF');
  hi.resize(kd * .36, kd * .18); hi.opacity = .35;
  return icon;
}

// Concept B — character: the lens dot as a cute little peeker.
// Cuteness rules applied: big round head, large eyes set low and close
// together, blush, a tiny mouth, soft rounded hands. No accessories.
function tangibleCharacterIcon(parent, name, x, y, s) {
  const icon = tangibleBody(parent, name, x, y, s);
  const fx = s * .15, fy = s * .46, fw = s * .70, fh = s * .40, fr = s * .07;
  const split = .55;

  // Head, behind the frame (bigger and lower than before so it reads as a body).
  const hd = s * .50;
  const hx = s * .5 - hd / 2, hy = s * .17;
  const head = ellipse('Head', icon, hx, hy, hd, LOGO_AMBER[0]);
  head.fills = [gradientPaint(LOGO_AMBER_LIGHT.concat([LOGO_AMBER[1]]))];
  head.effects = [shadow('#000000', .45, s * .02, s * .04), shadow('#FFFFFF', .3, s * .006, s * .008, true)];
  const headHi = ellipse('Head Highlight', icon, hx + hd * .18, hy + hd * .10, hd * .3, '#FFFFFF');
  headHi.resize(hd * .34, hd * .14); headHi.opacity = .35;

  // Eyes: large, low on the face, close together, two glints each.
  const ey = hy + hd * .50, ew = s * .115, eh = s * .135;
  for (const [name, cx] of [['Eye / left', s * .5 - s * .075], ['Eye / right', s * .5 + s * .075]]) {
    const white = ellipse(name, icon, cx - ew / 2, ey - eh / 2, ew, '#FFF8F0');
    white.resize(ew, eh);
    white.effects = [shadow('#000000', .3, s * .003, s * .006, true)];
    const pupil = ellipse(name + ' / pupil', icon, cx - ew * .30, ey - eh * .22, ew * .60, '#15110F');
    pupil.resize(ew * .60, eh * .62);
    ellipse(name + ' / glint', icon, cx - ew * .22, ey - eh * .18, ew * .22, '#FFFFFF');
    ellipse(name + ' / glint small', icon, cx + ew * .06, ey + eh * .12, ew * .10, '#FFFFFF');
  }
  // Blush and a tiny open-mouth smile.
  for (const [name, cx] of [['Blush / left', s * .5 - s * .17], ['Blush / right', s * .5 + s * .17]]) {
    const blush = ellipse(name, icon, cx - s * .045, ey + eh * .25, s * .09, '#F07A6A');
    blush.resize(s * .09, s * .05); blush.opacity = .35;
  }
  const mouth = ellipse('Mouth', icon, s * .5 - s * .022, ey + eh * .55, s * .044, '#2A1614');
  mouth.resize(s * .044, s * .03);
  const tongue = ellipse('Mouth / tongue', icon, s * .5 - s * .012, ey + eh * .55 + s * .013, s * .024, '#E8705F');
  tongue.resize(s * .024, s * .014);

  // Frame with its photo: opaque so the lower head hides behind it.
  const well = frame('Frame Well', fx - s * .012, fy - s * .012, fw + s * .024, fh + s * .024, '#060607', fr + s * .012);
  well.effects = [shadow('#000000', .7, s * .01, s * .02, true)];
  icon.appendChild(well);
  const photo = frame('Photo / undeveloped', fx, fy, fw, fh, '#2B2D33', fr);
  photo.strokes = [fill('#FFFFFF', .10)]; photo.strokeWeight = Math.max(1, s * .004);
  icon.appendChild(photo);
  miniScene(photo, fw, fh, '#4A4C53', '#24262B', '#1B1D21');
  const dev = frame('Photo / developed', fx, fy, fw * split, fh, null, 0);
  dev.fills = []; dev.clipsContent = true; icon.appendChild(dev);
  const devPrint = frame('Print', 0, 0, fw, fh, null, fr);
  devPrint.fills = [vGradient(['#F2C9A2', '#C98A62', '#5A3226'])];
  dev.appendChild(devPrint);
  miniScene(devPrint, fw, fh, '#FFE3B8', '#8C4F3A', '#3B221C');
  const line = rect('Slider', icon, fx + fw * split - s * .006, fy, s * .012, fh, '#FFFFFF', s * .006);
  line.opacity = .85; line.effects = [shadow('#000000', .5, 0, s * .008)];

  // Hands: soft rounded mittens hooked over the frame edge, with finger bumps.
  for (const [name, cx] of [['Hand / left', s * .5 - s * .20], ['Hand / right', s * .5 + s * .20]]) {
    const hand = ellipse(name, icon, cx - s * .06, fy - s * .055, s * .12, LOGO_AMBER[0]);
    hand.resize(s * .12, s * .09);
    hand.fills = [gradientPaint(LOGO_AMBER_LIGHT.concat([LOGO_AMBER[1]]))];
    hand.effects = [shadow('#000000', .4, s * .008, s * .014)];
    for (let i = 0; i < 3; i++) {
      const bump = ellipse(name + ' / finger ' + (i + 1), icon, cx - s * .045 + i * s * .034, fy - s * .005, s * .03, LOGO_AMBER_LIGHT[0]);
      bump.effects = [shadow('#000000', .25, s * .003, s * .006)];
    }
  }
  return icon;
}

function createAppLogoTangibleScreen(x) {
  const board = frame(APP_LOGO_TANGIBLE_FRAME, x, 0, 2240, 1420, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Title', board, 'App Logo / Tangible — two skeuomorphic takes on the compare frame', 40, 36, 22, COLORS.text, 'semibold');
  text('Rationale', board,
       'Same skeleton as the flat mark (a picture split by a slider), now with material: a matte body, an inset photo print that is developed on the left and still grey on the right, '
       + 'and a physical control. A: a darkroom slider knob you could flick. B: the lens dot as a character peeking over the frame, hands on the edge. '
       + 'Pick one; the menu bar keeps the flat template glyph either way.',
       40, 70, 12, COLORS.secondary, 'regular', 2160);

  text('A', board, 'A · Object — darkroom slider over a photo print', 40, 130, 13, COLORS.muted, 'medium');
  tangibleObjectIcon(board, 'Tangible A / Object / 1024', 40, 156, 1024);
  text('B', board, 'B · Character — the lens dot peeks over the frame', 1176, 130, 13, COLORS.muted, 'medium');
  tangibleCharacterIcon(board, 'Tangible B / Character / 1024', 1176, 156, 1024);

  text('Ladder', board, 'Size ladder — faces and knobs must still read at 64; below 32 use the flat mark', 40, 1210, 12, COLORS.muted, 'medium');
  let lx = 40;
  for (const size of [256, 128, 64, 32]) {
    tangibleObjectIcon(board, `Tangible A / ${size}`, lx, 1236 + (256 - size), size);
    lx += size + 24;
  }
  lx = 1176;
  for (const size of [256, 128, 64, 32]) {
    tangibleCharacterIcon(board, `Tangible B / ${size}`, lx, 1236 + (256 - size), size);
    lx += size + 24;
  }
  board.resize(2240, 1236 + 256 + 40);
  return board;
}

async function generateAppLogoTangible() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === APP_LOGO_TANGIBLE_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'App Logo / Tangible already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createAppLogoTangibleScreen(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created App Logo / Tangible: A object (slider knob), B character (peeking lens).' });
  figma.notify('App Logo / Tangible created');
}

// ---------------------------------------------------------------------------
// Menu Bar Icon / Character — concept B as the tray glyph. Single-colour
// template, 18-unit grid: the round head peeks over the frame's top edge with
// two hands on it. Eyes are knocked out of the head with boolean subtract so
// the glyph stays one editable vector. States: default, Peek off (hands over
// the eyes), and a four-frame "looking around" loop for running tasks.
// ---------------------------------------------------------------------------

const MENU_BAR_CHARACTER_FRAME = 'Menu Bar Icon / Character';

/// state: 'default' | 'peek-off' | 'look-left' | 'look-right' | 'blink'
function trayCharacter(parent, name, x, y, size, color, state = 'default') {
  const u = size / 18;
  const g = frame(name, x, y, size, size, null, 0);
  g.fills = []; g.clipsContent = false;
  parent.appendChild(g);
  const paint = fill(color);
  const disc = (n, cx, cy, d, p) => { const e = ellipse(n, p, cx * u - d * u / 2, cy * u - d * u / 2, d * u, color); return e; };

  // Head and the frame's top edge the character peeks over.
  const head = disc('Head', 9, 8, 11, g);
  const bar = rect('Frame Edge', g, 1.5 * u, 12.25 * u, 15 * u, 2.25 * u, color, 1.125 * u);
  let base = figma.union([head, bar], g);
  base.name = 'Silhouette';

  const covered = state === 'peek-off';
  if (!covered) {
    // Eyes: holes in the head. Running frames shift them; blink squints them.
    const dx = state === 'look-left' ? -0.9 : state === 'look-right' ? 0.9 : 0;
    const holes = [];
    for (const cx of [6.8, 11.2]) {
      if (state === 'blink') {
        const lid = rect('Eye', g, (cx + dx) * u - 1.1 * u, 7.3 * u, 2.2 * u, 0.7 * u, color, 0.35 * u);
        holes.push(lid);
      } else {
        holes.push(disc('Eye', cx + dx, 7.6, 2.2, g));
      }
    }
    base = figma.subtract([base, ...holes], g);
    base.name = 'Silhouette';
  }

  // Hands: on the frame edge, or raised over the eyes when Peek is off. A
  // thin knocked-out ring separates each hand from whatever is behind it.
  const hands = covered
    ? [[6.8, 8.0, 4.4], [11.2, 8.0, 4.4]]
    : [[5.2, 12.3, 3.2], [12.8, 12.3, 3.2]];
  const rings = hands.map(([cx, cy, d], i) => disc(`Hand Gap ${i + 1}`, cx, cy, d + 1.0, g));
  base = figma.subtract([base, ...rings], g);
  base.name = 'Silhouette';
  hands.forEach(([cx, cy, d], i) => disc(`Hand / ${i === 0 ? 'left' : 'right'}`, cx, cy, d, g));
  return g;
}

function characterMenuBarSample(parent, name, x, y, barColor, glyphColor, label) {
  const bar = frame(name, x, y, 360, 24, barColor, 6);
  parent.appendChild(bar);
  rect('Neighbour / battery', bar, 300, 7, 26, 10, glyphColor, 2).opacity = .55;
  text('Neighbour / clock', bar, '9:41', 334, 5, 11, glyphColor, 'medium');
  trayCharacter(bar, 'Glance / 18pt', 268, 3, 18, glyphColor);
  text('Label', parent, label, x, y + 30, 11, COLORS.muted, 'regular');
  return bar;
}

function createMenuBarCharacterScreen(x) {
  const board = frame(MENU_BAR_CHARACTER_FRAME, x, 0, 1240, 820, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);

  text('Title', board, 'Menu Bar Icon / Character — the peeker as a template glyph', 40, 36, 22, COLORS.text, 'semibold');
  text('Rationale', board,
       'Concept B reduced to one colour on the 18 pt grid: a round head over the frame edge, hands on the edge, eyes knocked out. '
       + 'Peek off = the hands come up and cover the eyes (no eyes drawn). Task running = a four-frame loop where the eyes glance left, centre, right, then blink — '
       + '"glancing" is the brand. Template image: macOS tints it; the states carry meaning through shape, not colour.',
       40, 70, 12, COLORS.secondary, 'regular', 1160);

  // 01 construction
  text('01', board, '01 · Construction — 18 pt canvas, shown at 8×', 40, 130, 12, COLORS.muted, 'medium');
  const zoom = frame('Construction / 8x', 40, 152, 144, 144, '#1D1E22', 12); board.appendChild(zoom);
  for (let i = 1; i < 18; i++) {
    rect(`Grid V ${i}`, zoom, i * 8, 0, 1, 144, '#FFFFFF').opacity = i === 9 ? .18 : .06;
    rect(`Grid H ${i}`, zoom, 0, i * 8, 144, 1, '#FFFFFF').opacity = i === 9 ? .18 : .06;
  }
  trayCharacter(zoom, 'Glyph / 18pt @8x', 0, 0, 144, '#F3F3F3');
  const specs = [
    'Head: circle ⌀11 at (9, 8); eyes: ⌀2.2 holes at (6.8, 7.6) and (11.2, 7.6)',
    'Frame edge: 15 × 2.25 rounded bar at y 12.25 — the photo the character peeks over',
    'Hands: ⌀3.2 on the edge at (5.2, 12.3) and (12.8, 12.3), 0.5 pt knocked-out gap around each',
    'Peek off: hands ⌀4.4 move to the eyes; eyes are not drawn',
    'Running: eyes shift ±0.9 (look left / right) and squint to 2.2 × 0.7 (blink)',
    'Export as template (isTemplate = true); never tint in code'
  ];
  specs.forEach((line, i) => text(`Spec ${i + 1}`, board, '•  ' + line, 210, 156 + i * 22, 12, COLORS.text, 'regular', 980));

  // 02 states
  text('02', board, '02 · States at 4×', 40, 330, 12, COLORS.muted, 'medium');
  const states = [['Default', 'default'], ['Peek off', 'peek-off']];
  states.forEach(([label, state], i) => {
    const tile = frame(`State / ${label}`, 40 + i * 160, 352, 120, 120, '#1D1E22', 12); board.appendChild(tile);
    trayCharacter(tile, 'Glyph', 24, 24, 72, '#F3F3F3', state);
    text('State Label', board, label, 40 + i * 160, 480, 11, COLORS.secondary, 'regular', 120, 'CENTER');
  });

  // 03 running animation frames
  text('03', board, '03 · Task running — loop 1 → 2 → 3 → 2 at 280 ms, insert frame 4 (blink) once every ~3 s; static Default when Reduce Motion is on', 400, 330, 12, COLORS.muted, 'medium');
  const frames = [['look-left', 'look left'], ['default', 'centre'], ['look-right', 'look right'], ['blink', 'blink']];
  frames.forEach(([state, label], i) => {
    const tile = frame(`Frame ${i + 1}`, 400 + i * 160, 352, 120, 120, '#1D1E22', 12); board.appendChild(tile);
    trayCharacter(tile, 'Glyph', 24, 24, 72, '#F3F3F3', state);
    text('Frame Label', board, `${i + 1} · ${label}`, 400 + i * 160, 480, 11, COLORS.secondary, 'regular', 120, 'CENTER');
  });

  // 04 in place
  text('04', board, '04 · Actual size on light and dark menu bars', 40, 530, 12, COLORS.muted, 'medium');
  characterMenuBarSample(board, 'Menu Bar / Light', 40, 552, '#ECECEC', '#1D1D1F', 'Light menu bar');
  characterMenuBarSample(board, 'Menu Bar / Dark', 430, 552, '#2B2B2E', '#F2F2F2', 'Dark menu bar');

  text('Footer', board,
       'Implementation: one template image set per state (default, peek-off, frames 1–4); StatusBarController swaps button.image on a Timer only while a task is active and stops it when none is.',
       40, 640, 11, COLORS.muted, 'regular', 1160);
  board.resize(1240, 700);
  return board;
}

async function generateMenuBarCharacter() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === MENU_BAR_CHARACTER_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Menu Bar Icon / Character already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createMenuBarCharacterScreen(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Menu Bar Icon / Character: default, Peek off (hands over eyes), 4 running frames.' });
  figma.notify('Menu Bar Icon / Character created');
}

// ---------------------------------------------------------------------------
// Capture Editor — in-app screenshot of what Image / Video Inspect shows:
// freeze the view, dim outside a crop box, pick a ratio from a dropdown,
// press Capture: the image is saved and opens in a new Glance window.
// No annotation tools in this version.
// ---------------------------------------------------------------------------

const CAPTURE_EDITOR_FRAME = 'Capture Editor';
const CAPTURE_RATIOS = ['Free', '1:1', '3:4', '4:3', '9:16', '16:9'];

/// Six-button Inspect toolbar: the existing five plus Capture after Slider.
function captureToolbar(parent, width, active) {
  const w = 274 + 52;
  const toolbar = frame('01 / Floating Toolbar (6)', Math.round((width - w) / 2), 24, w, 54, null, 15);
  toolbar.fills = [fill('#161719', .90)];
  toolbar.strokes = [fill('#FFFFFF', .12)];
  toolbar.strokeWeight = 1;
  toolbar.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }, {
    type: 'DROP_SHADOW', color: { r: .08, g: .09, b: .10, a: .24 },
    offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL'
  }];
  parent.appendChild(toolbar);
  [['Focus', 'focus'], ['Compare', 'compare'], ['Slider', 'slider'], ['Capture', 'screenshot'],
   ['Widget', 'grid'], ['Information', 'info']].forEach(([name, icon], i) =>
    lightIconButton(toolbar, name, icon, 14 + i * 52, name === active));
  return toolbar;
}

function captureSceneBoard(flow, name, x, colors) {
  const board = frame(name, x, 0, 1554, 1012, '#060709', 16);
  board.strokes = [fill('#5A5B62')]; board.strokeWeight = 2;
  flow.appendChild(board);
  // Frozen side-by-side compare: two halves with a 2 pt divider.
  const half = (1554 - 2) / 2;
  artworkFill(rect('Frozen / A', board, 0, 0, half, 1012, null, 0), colors[0]);
  artworkFill(rect('Frozen / B', board, half + 2, 0, half, 1012, null, 0), colors[1]);
  rect('Frozen / Divider', board, half, 0, 2, 1012, '#0B0C0E');
  createBareSystemControls(board);
  return board;
}

/// Dim mask outside the selection, crop frame with handles and thirds,
/// pixel readout above it. `sel` is in board coordinates.
function captureSelection(board, sel, pixelLabel) {
  const dim = '#000000', a = .55;
  const W = board.width, H = board.height;
  [['Mask / top', 0, 0, W, sel.y], ['Mask / bottom', 0, sel.y + sel.h, W, H - sel.y - sel.h],
   ['Mask / left', 0, sel.y, sel.x, sel.h], ['Mask / right', sel.x + sel.w, sel.y, W - sel.x - sel.w, sel.h]]
    .forEach(([n, x, y, w, h]) => { if (w > 0 && h > 0) rect(n, board, x, y, w, h, dim).opacity = a; });
  const box = frame('Crop Box', sel.x, sel.y, sel.w, sel.h, null, 0);
  box.fills = []; box.clipsContent = false;
  box.strokes = [fill('#FFFFFF', .95)]; box.strokeWeight = 1.5;
  board.appendChild(box);
  for (const t of [1, 2]) {
    rect(`Thirds / V${t}`, box, sel.w * t / 3, 0, 1, sel.h, '#FFFFFF').opacity = .28;
    rect(`Thirds / H${t}`, box, 0, sel.h * t / 3, sel.w, 1, '#FFFFFF').opacity = .28;
  }
  const hs = 10;
  [[0, 0], [.5, 0], [1, 0], [0, .5], [1, .5], [0, 1], [.5, 1], [1, 1]].forEach(([fx, fy], i) => {
    const handle = rect(`Handle ${i + 1}`, box, sel.w * fx - hs / 2, sel.h * fy - hs / 2, hs, hs, '#FFFFFF', 2);
    handle.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .45 }, offset: { x: 0, y: 1 }, radius: 3, spread: 0, visible: true, blendMode: 'NORMAL' }];
  });
  const tag = frame('Size Readout', sel.x, Math.max(8, sel.y - 30), 96, 22, null, 6);
  tag.fills = [fill('#161719', .9)]; board.appendChild(tag);
  text('Size', tag, pixelLabel, 0, 4, 11, '#F3F3F3', 'medium', 96, 'CENTER');
  return box;
}

/// Bottom floating bar: a ratio dropdown, Cancel (also Esc) and Capture.
/// Capturing saves the image and opens it in a new Glance window (scene 05).
/// `menuOpen` also draws the dropdown's option list, opening upward.
function captureBar(board, activeRatio, menuOpen = false) {
  const ddW = 132, cancelW = 78, capW = 112;
  const barW = 8 + ddW + 16 + cancelW + 8 + capW + 8;
  const barX = Math.round((board.width - barW) / 2);
  const barY = board.height - 24 - 52;
  const bar = frame('02 / Capture Bar', barX, barY, barW, 52, null, 15);
  bar.fills = [fill('#161719', .92)];
  bar.strokes = [fill('#FFFFFF', .12)]; bar.strokeWeight = 1;
  bar.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }, {
    type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .35 }, offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL'
  }];
  board.appendChild(bar);

  const dd = frame('Ratio Dropdown', 8, 8, ddW, 36, menuOpen ? '#34251F' : '#1D1E22', 9);
  dd.strokes = [fill(menuOpen ? COLORS.accent : '#FFFFFF', menuOpen ? .78 : .12)]; dd.strokeWeight = 1;
  bar.appendChild(dd);
  text('Caption', dd, 'Ratio', 12, 11, 11, COLORS.muted, 'medium');
  text('Value', dd, activeRatio, 50, 10, 12, menuOpen ? COLORS.accent : '#F3F3F3', 'semibold', 56);
  const chev = figma.createNodeFromSvg(ICONS.chevronDown.replaceAll('CURRENT', menuOpen ? COLORS.accent : '#D8D3CE'));
  chev.name = 'Icon / chevronDown'; chev.resize(16, 16); chev.x = ddW - 26; chev.y = 10; dd.appendChild(chev);

  rect('Divider', bar, 8 + ddW + 8, 12, 1, 28, '#FFFFFF').opacity = .12;
  const cancel = frame('Action / Cancel', 8 + ddW + 16, 8, cancelW, 36, '#1D1E22', 9);
  cancel.strokes = [fill('#FFFFFF', .12)]; cancel.strokeWeight = 1;
  bar.appendChild(cancel);
  text('Label', cancel, 'Cancel', 0, 10, 12, '#F3F3F3', 'medium', cancelW, 'CENTER');

  const cap = frame('Action / Capture', 8 + ddW + 16 + cancelW + 8, 8, capW, 36, COLORS.accent, 9);
  bar.appendChild(cap);
  const icon = figma.createNodeFromSvg(ICONS.screenshot.replaceAll('CURRENT', '#21130D'));
  icon.name = 'Icon / capture'; icon.resize(16, 16); icon.x = 18; icon.y = 10; cap.appendChild(icon);
  text('Label', cap, 'Capture', 40, 10, 12, '#21130D', 'semibold', 60);

  if (menuOpen) {
    const rowH = 30, pad = 6;
    const listH = pad * 2 + CAPTURE_RATIOS.length * rowH;
    const list = frame('Ratio Menu', barX + 8, barY - 8 - listH, ddW, listH, null, 10);
    list.fills = [fill('#1C1D21')];
    list.strokes = [fill('#FFFFFF', .10)]; list.strokeWeight = 1;
    list.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .45 }, offset: { x: 0, y: 10 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }];
    board.appendChild(list);
    CAPTURE_RATIOS.forEach((ratio, i) => {
      const on = ratio === activeRatio;
      const row = frame(`Ratio / ${ratio}`, pad, pad + i * rowH, ddW - pad * 2, rowH, '#3D302B', 6);
      row.fills = [fill('#3D302B', on ? .8 : 0)];
      list.appendChild(row);
      text('Label', row, ratio, 10, 8, 12, on ? COLORS.accent : '#EDE8E3', on ? 'semibold' : 'regular', 70);
      if (on) {
        const check = figma.createNodeFromSvg(ICONS.check.replaceAll('CURRENT', COLORS.accent));
        check.name = 'Icon / check'; check.resize(14, 14); check.x = row.width - 24; check.y = 8; row.appendChild(check);
      }
    });
  }
  return bar;
}

/// Largest box of `ratio` (w/h) centred in `area`.
function fitRatio(area, ratio) {
  let w = area.w, h = w / ratio;
  if (h > area.h) { h = area.h; w = h * ratio; }
  return { x: Math.round(area.x + (area.w - w) / 2), y: Math.round(area.y + (area.h - h) / 2), w: Math.round(w), h: Math.round(h) };
}

function createCaptureEditorScreen(x) {
  const gap = 196;
  const flow = frame(CAPTURE_EDITOR_FRAME, x, 0, 1554 * 5 + gap * 4, 1012, null, 0);
  flow.fills = []; flow.clipsContent = false;
  figma.currentPage.appendChild(flow);
  const warm = [['#24313B', '#A77B72', '#26352D'], ['#2F3747', '#C99A7A', '#35444B']];
  // Usable area for the crop box: below the window controls, above the bar.
  const area = { x: 120, y: 92, w: 1554 - 240, h: 1012 - 92 - 116 };

  // 01 — entry point: the six-button toolbar on a live compare.
  const s1 = captureSceneBoard(flow, '01 / Image Inspect / Toolbar 6', 0, warm);
  captureToolbar(s1, 1554, 'Capture');
  text('Note', s1, 'Capture (⌘⇧X) sits after Slider. Clicking it freezes this view and opens the editor.', 40, 960, 12, '#F3F3F3', 'medium', 900);

  // 02 — free crop on a frozen compare, dropdown closed.
  const s2 = captureSceneBoard(flow, '02 / Capture Editor / Image / Free', 1554 + gap, warm);
  captureSelection(s2, { x: 300, y: 170, w: 954, h: 560 }, '2436 × 1430');
  captureBar(s2, 'Free');

  // 03 — 3:4 picked from the open dropdown.
  const s3 = captureSceneBoard(flow, '03 / Capture Editor / Image / 3:4', (1554 + gap) * 2, warm);
  captureSelection(s3, fitRatio(area, 3 / 4), '1080 × 1440');
  captureBar(s3, '3:4', true);

  // 04 — video frame (playback bar hidden).
  const s4 = captureSceneBoard(flow, '04 / Capture Editor / Video', (1554 + gap) * 3,
    [['#121C27', '#715041', '#1C2E28'], ['#1A2430', '#8A6450', '#22362F']]);
  captureSelection(s4, fitRatio(area, 16 / 9), '1920 × 1080');
  captureBar(s4, '16:9');

  // 05 — after Capture: the image is saved, then shown in a new Glance window.
  const s5 = frame('05 / Capture Result / New Window', (1554 + gap) * 4, 0, 1554, 1012, '#2A2C31', 16);
  s5.strokes = [fill('#5A5B62')]; s5.strokeWeight = 2;
  flow.appendChild(s5);
  text('Desktop Note', s5, 'Desktop behind; the editor window has closed.', 40, 40, 12, COLORS.muted, 'regular', 600);
  const winW = 660, winH = 880;
  const win = frame('Glance Window / Capture', Math.round((1554 - winW) / 2), Math.round((1012 - winH) / 2), winW, winH, '#060709', 12);
  win.strokes = [fill('#FFFFFF', .12)]; win.strokeWeight = 1;
  win.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .5 }, offset: { x: 0, y: 24 }, radius: 60, spread: 0, visible: true, blendMode: 'NORMAL' }];
  s5.appendChild(win);
  artworkFill(rect('Captured Image / 3:4', win, 0, 0, winW, winH, null, 0), warm[0]);
  createBareSystemControls(win);
  createFloatingInspectToolbar(win, winW, 'Focus');
  const toast = frame('Toast / Saved', Math.round((winW - 360) / 2), Math.round(winH / 2 - 32), 360, 64, null, 12);
  toast.fills = [fill('#161719', .92)]; toast.strokes = [fill('#FFFFFF', .12)]; toast.strokeWeight = 1;
  win.appendChild(toast);
  text('Title', toast, 'Capture saved ✓', 0, 12, 13, '#F3F3F3', 'semibold', 360, 'CENTER');
  text('Path', toast, '~/Pictures/Glance/photo-capture-1080x1440.png', 0, 36, 11, COLORS.secondary, 'regular', 360, 'CENTER');
  return flow;
}

async function generateCaptureEditor() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === CAPTURE_EDITOR_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Capture Editor already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const flow = createCaptureEditorScreen(maxX + 196);
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Capture Editor: toolbar (6), image Free, 3:4 with dropdown open, video, result window.' });
  figma.notify('Capture Editor created');
}

// ---------------------------------------------------------------------------
// Preview History redesign — media-first. The page used to be one flat grid
// under a single "Today" title with a caption bar over every thumbnail. Now:
// search + type filters on one row, day groups (Today / Yesterday / Earlier),
// clean thumbnails with the name and metadata underneath, and quick actions
// that appear on hover.
// ---------------------------------------------------------------------------

const HISTORY_REDESIGN_FRAME = 'Preview History Redesign';
const HIST = { cardW: 278, thumbH: 188, cardH: 240, gap: 21, margin: 40 };

function historyTextWidth(value, size) { return Math.ceil(String(value).length * size * 0.58); }

function historyFill(node, hex, alpha) { node.fills = [fill(hex, alpha)]; return node; }

function historyStroke(node, hex, alpha, weight = 1) {
  node.strokes = [fill(hex, alpha)];
  node.strokeWeight = weight;
  return node;
}

function historyIcon(parent, iconName, x, y, size, color) {
  const svg = figma.createNodeFromSvg(ICONS[iconName].replaceAll('CURRENT', color));
  svg.name = 'Icon / ' + iconName;
  svg.resize(size, size);
  svg.x = x; svg.y = y;
  parent.appendChild(svg);
  return svg;
}

/// Round 30 pt action that appears on a hovered thumbnail.
function historyHoverAction(parent, name, iconName, x, y) {
  const node = frame(name, x, y, 30, 30, null, 15);
  historyFill(node, '#161719', .84);
  historyStroke(node, '#FFFFFF', .16);
  parent.appendChild(node);
  historyIcon(node, iconName, 7, 7, 16, '#F3F3F3');
  return node;
}

function historyCard(parent, o) {
  const { x, y, name, meta, palette = ['#24313B', '#A77B72', '#26352D'], kind = 'image' } = o;
  const card = frame('History Card / ' + name, x, y, HIST.cardW, HIST.cardH, null, 0);
  card.fills = []; card.clipsContent = false;
  parent.appendChild(card);

  const thumb = frame('Thumbnail', 0, 0, HIST.cardW, HIST.thumbH, '#14151A', 12);
  historyStroke(thumb, '#FFFFFF', o.hover ? .38 : .08, o.hover ? 1.5 : 1);
  if (o.hover) {
    thumb.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .45 }, offset: { x: 0, y: 10 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }];
  }
  card.appendChild(thumb);

  if (kind === 'doc') {
    const tile = frame('Document Tile', (HIST.cardW - 64) / 2, 52, 64, 64, '#202126', 18);
    historyStroke(tile, '#FFFFFF', .08);
    thumb.appendChild(tile);
    historyIcon(tile, 'file', 16, 16, 32, COLORS.secondary);
    text('Extension', thumb, o.ext || 'MD', 0, 126, 11, COLORS.muted, 'semibold', HIST.cardW, 'CENTER');
  } else {
    artworkFill(rect('Artwork', thumb, 0, 0, HIST.cardW, HIST.thumbH, null, 0), palette);
  }
  if (kind === 'video') {
    const scrim = rect('Video Scrim', thumb, 0, 0, HIST.cardW, HIST.thumbH, '#000000', 0);
    scrim.opacity = .18;
    const play = frame('Play Badge', (HIST.cardW - 40) / 2, (HIST.thumbH - 40) / 2, 40, 40, null, 20);
    historyFill(play, '#000000', .5); historyStroke(play, '#FFFFFF', .28);
    thumb.appendChild(play);
    historyIcon(play, 'play', 11, 11, 18, '#F3F3F3');
    const dur = frame('Duration', HIST.cardW - 10 - 46, HIST.thumbH - 10 - 20, 46, 20, null, 6);
    historyFill(dur, '#000000', .62); thumb.appendChild(dur);
    text('Duration Label', dur, o.duration || '0:37', 0, 3, 11, '#F3F3F3', 'medium', 46, 'CENTER');
  }
  if (o.result) {
    const pill = frame('AI Result Pill', 10, 10, 58, 22, null, 11);
    historyFill(pill, '#161719', .8); historyStroke(pill, COLORS.accent, .5);
    thumb.appendChild(pill);
    ellipse('Dot', pill, 10, 8, 6, COLORS.accent);
    text('Label', pill, 'Result', 22, 4, 11, COLORS.accent, 'semibold', 34);
  }
  if (o.hover) {
    const veil = rect('Hover Veil', thumb, 0, 0, HIST.cardW, HIST.thumbH, '#FFFFFF', 0);
    veil.opacity = .05;
    historyHoverAction(thumb, 'Action / Reveal in Finder', 'folder', HIST.cardW - 10 - 68, 10);
    historyHoverAction(thumb, 'Action / Remove from History', 'close', HIST.cardW - 10 - 30, 10);
  }

  // Name (with the search match highlighted) and metadata sit under the thumbnail.
  if (o.match && o.name.toLowerCase().includes(o.match.toLowerCase())) {
    const at = o.name.toLowerCase().indexOf(o.match.toLowerCase());
    const before = o.name.slice(0, at), hit = o.name.slice(at, at + o.match.length), after = o.name.slice(at + o.match.length);
    let cursor = 2;
    [[before, COLORS.text, 'medium'], [hit, COLORS.accent, 'semibold'], [after, COLORS.text, 'medium']].forEach(([part, color, weight]) => {
      if (!part) return;
      const node = text('Filename / ' + weight, card, part, cursor, HIST.thumbH + 10, 13, color, weight);
      cursor += historyTextWidth(part, 13);
    });
  } else {
    text('Filename', card, o.name, 2, HIST.thumbH + 10, 13, COLORS.text, 'medium', HIST.cardW - 4);
  }
  text('Meta', card, meta, 2, HIST.thumbH + 30, 11, COLORS.muted, 'regular', HIST.cardW - 4);
  return card;
}

function historySection(parent, y, title, count) {
  const label = text('Section Title', parent, title, HIST.margin, y, 15, COLORS.text, 'semibold');
  const countX = HIST.margin + historyTextWidth(title, 15) + 10;
  text('Section Count', parent, String(count), countX, y + 2, 12, COLORS.muted, 'regular');
  const lineX = countX + historyTextWidth(String(count), 12) + 16;
  const line = rect('Section Hairline', parent, lineX, y + 10, 1554 - HIST.margin - lineX, 1, '#FFFFFF', 0);
  line.opacity = .07;
  return label;
}

function historyRow(parent, y, items) {
  items.forEach((item, i) => historyCard(parent, Object.assign({}, item, {
    x: HIST.margin + i * (HIST.cardW + HIST.gap), y
  })));
}

/// Title bar, search + filter row and clear button, shared by all three scenes.
function historyWindowChrome(flow, name, x, opts) {
  const screen = frame(name, x, 0, 1554, 1012, '#0B0C0F', 16);
  historyStroke(screen, '#FFFFFF', .12);
  flow.appendChild(screen);
  createBareSystemControls(screen);
  text('Window Title', screen, 'Preview History', 0, 12, 13, COLORS.text, 'semibold', 1554, 'CENTER');
  text('Window Subtitle', screen, opts.subtitle, 0, 31, 11, COLORS.muted, 'regular', 1554, 'CENTER');

  const rowY = 68;
  // Search field.
  const search = frame('Search Field', HIST.margin, rowY, 320, 40, '#14151A', 12);
  historyStroke(search, opts.searching ? COLORS.accent : '#FFFFFF', opts.searching ? .6 : .10);
  screen.appendChild(search);
  historyIcon(search, 'search', 13, 11, 18, opts.searching ? COLORS.accent : COLORS.muted);
  if (opts.query) {
    text('Query', search, opts.query, 40, 12, 13, COLORS.text, 'regular', 220);
    rect('Caret', search, 40 + historyTextWidth(opts.query, 13) + 1, 11, 1.5, 18, COLORS.accent, 1);
    const clear = frame('Clear Query', 320 - 12 - 20, 10, 20, 20, null, 10);
    historyFill(clear, '#FFFFFF', .10); search.appendChild(clear);
    historyIcon(clear, 'close', 4, 4, 12, COLORS.secondary);
  } else {
    text('Placeholder', search, 'Search filename', 40, 12, 13, COLORS.muted, 'regular', 200);
    const kbd = frame('Shortcut Hint', 320 - 12 - 34, 9, 34, 22, null, 6);
    historyFill(kbd, '#FFFFFF', .06); search.appendChild(kbd);
    text('Label', kbd, '⌘F', 0, 4, 11, COLORS.muted, 'medium', 34, 'CENTER');
  }
  if (opts.disabled) search.opacity = .5;

  // Type filters.
  let cx = 384;
  opts.chips.forEach(([label, count, active]) => {
    const w = 14 + historyTextWidth(label, 12) + 7 + historyTextWidth(String(count), 12) + 14;
    const chip = frame('Filter / ' + label, cx, rowY + 4, w, 32, null, 16);
    historyFill(chip, active ? '#34251F' : '#FFFFFF', active ? .96 : .05);
    historyStroke(chip, active ? COLORS.accent : '#FFFFFF', active ? .6 : .08);
    screen.appendChild(chip);
    text('Label', chip, label, 14, 8, 12, active ? COLORS.accent : COLORS.secondary, active ? 'semibold' : 'medium');
    text('Count', chip, String(count), 14 + historyTextWidth(label, 12) + 7, 8, 12, active ? COLORS.accent : COLORS.muted, 'regular');
    if (opts.disabled || count === 0) chip.opacity = .45;
    cx += w + 8;
  });

  // Clear history: quiet danger, right aligned.
  if (!opts.disabled) {
    const clear = frame('Clear History', 1554 - HIST.margin - 132, rowY + 4, 132, 32, null, 16);
    clear.fills = [];
    historyStroke(clear, COLORS.danger, .32);
    screen.appendChild(clear);
    historyIcon(clear, 'clear', 12, 8, 16, COLORS.danger);
    text('Label', clear, 'Clear History', 34, 8, 12, COLORS.danger, 'medium', 90);
  }
  const divider = rect('Header Divider', screen, 0, 124, 1554, 1, '#FFFFFF', 0);
  divider.opacity = .07;
  return screen;
}

function historyBottomFade(screen) {
  const fade = figma.createRectangle();
  fade.name = 'Scroll Fade';
  fade.x = 0; fade.y = 912;
  fade.resize(1554, 100);
  const c = rgb('#0B0C0F');
  fade.fills = [{
    type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [{ position: 0, color: { ...c, a: 0 } }, { position: 1, color: { ...c, a: 1 } }]
  }];
  screen.appendChild(fade);
  const bar = rect('Scrollbar', screen, 1554 - 10, 148, 4, 240, '#FFFFFF', 2);
  bar.opacity = .18;
}

const HISTORY_CHIPS = [['All', 128, true], ['Images', 96, false], ['Videos', 18, false], ['Documents', 14, false]];

function createHistoryRedesign(x) {
  const gap = 196;
  const flow = frame(HISTORY_REDESIGN_FRAME, x, 0, 1554 * 3 + gap * 2, 1012 + 80, null, 0);
  flow.fills = []; flow.clipsContent = false;
  figma.currentPage.appendChild(flow);

  // 01 — populated, day groups, one card hovered.
  const s1 = historyWindowChrome(flow, '01 / Preview History / Populated', 0,
    { subtitle: '128 previews', chips: HISTORY_CHIPS });
  historySection(s1, 148, 'Today', 5);
  historyRow(s1, 184, [
    { name: 'input.png', meta: 'PNG · 2.4 MB · 4:32 PM', palette: ['#24313B', '#9B705C', '#29382E'] },
    { name: 'result-remove-bg.png', meta: 'PNG · 1.1 MB · 4:35 PM', palette: ['#24312D', '#7DA67D', '#26352D'], result: true, hover: true },
    { name: 'portrait.jpg', meta: 'JPEG · 3.8 MB · 2:10 PM', palette: ['#2E323D', '#A77B72', '#1A2633'] },
    { name: 'clip.mov', meta: 'MOV · 48 MB · 11:42 AM', palette: ['#171F29', '#766051', '#222F2B'], kind: 'video', duration: '0:37' },
    { name: 'README.md', meta: 'Markdown · 12 KB · 9:03 AM', kind: 'doc', ext: 'MD' }
  ]);
  historySection(s1, 452, 'Yesterday', 5);
  historyRow(s1, 488, [
    { name: 'product.webp', meta: 'WebP · 640 KB · 9:15 PM', palette: ['#363539', '#926A58', '#26332A'] },
    { name: 'design.png', meta: 'PNG · 5.2 MB · 6:48 PM', palette: ['#323644', '#95718A', '#282A34'] },
    { name: 'result-upscale.png', meta: 'PNG · 8.6 MB · 5:20 PM', palette: ['#2B3340', '#C99A7A', '#35444B'], result: true },
    { name: 'demo.mp4', meta: 'MP4 · 212 MB · 3:02 PM', palette: ['#121C27', '#715041', '#1C2E28'], kind: 'video', duration: '1:12' },
    { name: 'capture.jpg', meta: 'JPEG · 1.9 MB · 10:27 AM', palette: ['#273032', '#B08565', '#36463C'] }
  ]);
  historySection(s1, 756, 'Earlier', 118);
  historyRow(s1, 792, [
    { name: 'hero-banner.png', meta: 'PNG · 3.1 MB · Oct 8', palette: ['#2A3140', '#B78A6E', '#27382F'] },
    { name: 'notes.pdf', meta: 'PDF · 420 KB · Oct 8', kind: 'doc', ext: 'PDF' },
    { name: 'icon-set.png', meta: 'PNG · 880 KB · Oct 7', palette: ['#2D2F3A', '#8E7AA6', '#233034'] },
    { name: 'walkthrough.mov', meta: 'MOV · 96 MB · Oct 7', palette: ['#1C2430', '#8A6450', '#22362F'], kind: 'video', duration: '2:45' },
    { name: 'cover.jpg', meta: 'JPEG · 2.2 MB · Oct 6', palette: ['#303A33', '#C0A27A', '#2A3A44'] }
  ]);
  historyBottomFade(s1);
  text('Note', flow, 'Day groups replace the single "Today" title. Thumbnails are clean; name and metadata sit underneath. Hover (card 2) lightens the thumbnail and reveals Reveal in Finder / Remove. AI results carry a Result pill. Click opens Glance Image / Video Inspect.',
    0, 1030, 12, COLORS.muted, 'regular', 1554);

  // 02 — search narrows the page to a flat result list with the match highlighted.
  const x2 = 1554 + gap;
  const s2 = historyWindowChrome(flow, '02 / Preview History / Search', x2, {
    subtitle: '4 results', searching: true, query: 'result',
    chips: [['All', 4, true], ['Images', 4, false], ['Videos', 0, false], ['Documents', 0, false]]
  });
  historySection(s2, 148, 'Results for “result”', 4);
  historyRow(s2, 184, [
    { name: 'result-remove-bg.png', meta: 'PNG · 1.1 MB · Today 4:35 PM', palette: ['#24312D', '#7DA67D', '#26352D'], result: true, match: 'result' },
    { name: 'result-upscale.png', meta: 'PNG · 8.6 MB · Yesterday', palette: ['#2B3340', '#C99A7A', '#35444B'], result: true, match: 'result' },
    { name: 'result-expand.png', meta: 'PNG · 4.4 MB · Oct 9', palette: ['#2E323D', '#A77B72', '#1A2633'], result: true, match: 'result' },
    { name: 'product-result.webp', meta: 'WebP · 520 KB · Oct 6', palette: ['#363539', '#926A58', '#26332A'], match: 'result' }
  ]);
  text('Note', flow, 'Typing filters live and flattens the day groups; the matched text is highlighted. Filter chips keep their counts for the query, empty types dim. Esc clears the query.',
    x2, 1030, 12, COLORS.muted, 'regular', 1554);

  // 03 — nothing recorded yet.
  const x3 = (1554 + gap) * 2;
  const s3 = historyWindowChrome(flow, '03 / Preview History / Empty', x3, {
    subtitle: '0 previews', disabled: true,
    chips: [['All', 0, true], ['Images', 0, false], ['Videos', 0, false], ['Documents', 0, false]]
  });
  const tile = frame('Empty Illustration', (1554 - 96) / 2, 360, 96, 96, '#14151A', 28);
  historyStroke(tile, '#FFFFFF', .08); s3.appendChild(tile);
  historyIcon(tile, 'focus', 28, 28, 40, COLORS.muted);
  text('Empty Title', s3, 'No previews yet', 0, 484, 20, COLORS.text, 'semibold', 1554, 'CENTER');
  text('Empty Description', s3, 'Select a file path or image link anywhere and use your Glance shortcut.\nEverything you preview shows up here.',
    (1554 - 460) / 2, 520, 13, COLORS.secondary, 'regular', 460, 'CENTER');
  text('Note', flow, 'Search and filters stay visible but disabled; Clear History is hidden when there is nothing to clear.',
    x3, 1030, 12, COLORS.muted, 'regular', 1554);
  return flow;
}

async function generatePreviewHistoryRedesign() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === HISTORY_REDESIGN_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Preview History Redesign already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const flow = createHistoryRedesign(maxX + 196);
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Preview History Redesign: populated, search, empty.' });
  figma.notify('Preview History Redesign created');
}

// ---------------------------------------------------------------------------
// Toast — one notification style for the whole app. The old toast was a
// 12 pt single label in a plain frosted box (and errors were a bare black
// rectangle at the cursor). Now: a glass capsule with an icon badge, a 14 pt
// title and an optional 12 pt detail line (paths, reasons).
// ---------------------------------------------------------------------------

const TOAST_FRAME = 'Toast';
const TOAST_KINDS = {
  success: { icon: 'check', color: '#8FD0AF' },
  info: { icon: 'copy', color: '#F3EEE8' },
  error: { icon: 'warning', color: '#F18B86' }
};

function toastShadow() {
  return [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .45 }, offset: { x: 0, y: 12 }, radius: 32, spread: 0, visible: true, blendMode: 'NORMAL' }];
}

/// Glass toast: [badge 32] [title 14 semibold / detail 12 regular]. 48 pt high
/// with a title only, 64 pt with a detail line; 200–560 pt wide.
function toastCard(parent, name, x, y, kind, title, detail) {
  const spec = TOAST_KINDS[kind];
  const textW = Math.max(historyTextWidth(title, 14), detail ? historyTextWidth(detail, 12) : 0);
  const width = Math.min(560, Math.max(200, 14 + 32 + 12 + textW + 20));
  const height = detail ? 64 : 48;
  const toast = frame(name, x, y, width, height, null, 16);
  toast.fills = [fill('#161719', .94)];
  toast.strokes = [fill('#FFFFFF', .12)]; toast.strokeWeight = 1;
  toast.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }].concat(toastShadow());
  parent.appendChild(toast);

  const badge = frame('Icon Badge', 14, (height - 32) / 2, 32, 32, null, 16);
  badge.fills = [fill(spec.color, kind === 'info' ? .10 : .16)];
  toast.appendChild(badge);
  historyIcon(badge, spec.icon, 7, 7, 18, spec.color);

  if (detail) {
    text('Title', toast, title, 58, 12, 14, COLORS.text, 'semibold', width - 58 - 20);
    text('Detail', toast, detail, 58, 33, 12, COLORS.secondary, 'regular', width - 58 - 20);
  } else {
    text('Title', toast, title, 58, 14, 14, COLORS.text, 'semibold', width - 58 - 20);
  }
  return toast;
}

/// Keyboard Shortcuts: same glass, key chips on the left, meaning on the right.
function toastShortcuts(parent, x, y) {
  const rows = [
    ['← →', 'Previous / next'], ['0', 'Fit to window'], ['1', 'Actual size'], ['+  −', 'Zoom'],
    ['Esc', 'Exit compare / close'], ['⌥ click', 'Compare with'], ['⌘C', 'Copy'], ['⌘S', 'Save'],
    ['⌘L  ⌘R', 'Rotate'], ['⌘I', 'Info'], ['⌘⇧X', 'Capture']
  ];
  const width = 440, rowH = 30, height = 14 + 32 + 12 + rows.length * rowH + 14;
  const toast = frame('Toast / Shortcuts', x, y, width, height, null, 16);
  toast.fills = [fill('#161719', .94)];
  toast.strokes = [fill('#FFFFFF', .12)]; toast.strokeWeight = 1;
  toast.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }].concat(toastShadow());
  parent.appendChild(toast);
  const badge = frame('Icon Badge', 14, 14, 32, 32, null, 16);
  badge.fills = [fill('#F3EEE8', .10)]; toast.appendChild(badge);
  historyIcon(badge, 'info', 7, 7, 18, '#F3EEE8');
  text('Title', toast, 'Keyboard Shortcuts', 58, 21, 14, COLORS.text, 'semibold', 340);
  rows.forEach(([keys, label], i) => {
    const ry = 14 + 32 + 12 + i * rowH;
    const chipW = Math.max(28, historyTextWidth(keys, 11) + 16);
    const chip = frame('Key', 14, ry + 2, chipW, 24, null, 6);
    chip.fills = [fill('#FFFFFF', .08)]; chip.strokes = [fill('#FFFFFF', .08)]; chip.strokeWeight = 1;
    toast.appendChild(chip);
    text('Keys', chip, keys, 0, 5, 11, COLORS.text, 'medium', chipW, 'CENTER');
    text('Meaning', toast, label, 128, ry + 6, 12, COLORS.secondary, 'regular', 290);
  });
  return toast;
}

function createToastBoard(x) {
  const gap = 196;
  const flow = frame(TOAST_FRAME, x, 0, 1554 * 2 + gap, 780, null, 0);
  flow.fills = []; flow.clipsContent = false;
  figma.currentPage.appendChild(flow);

  // 01 — the variants, each on a patch of artwork so the glass reads.
  const sheet = frame('01 / Toast / Variants', 0, 0, 1554, 780, '#0B0C0F', 16);
  historyStroke(sheet, '#FFFFFF', .12); flow.appendChild(sheet);
  text('Heading', sheet, 'Toast', 40, 32, 22, COLORS.text, 'semibold');
  text('Subheading', sheet, 'One style for every confirmation and error. 32 pt badge · 14 pt title · 12 pt detail · radius 16 · glass #161719 94% · hairline white 12% · blur 18',
    40, 66, 12, COLORS.muted, 'regular', 1400);
  const palettes = [['#24313B', '#A77B72', '#26352D'], ['#2F3747', '#C99A7A', '#35444B'],
                    ['#171F29', '#766051', '#222F2B'], ['#2E323D', '#9B705C', '#1A2633']];
  const variants = [
    ['Success · title + path', 'success', 'Capture saved', '~/Pictures/Glance/photo-capture-1080x1440.png'],
    ['Success · title only', 'success', 'Copied', null],
    ['Info · title only', 'info', 'Base64 copied', null],
    ['Error · title + reason', 'error', 'Export failed', 'The disk is full. Free some space and try again.']
  ];
  variants.forEach(([label, kind, title, detail], i) => {
    const y = 120 + i * 156;
    text('Variant Label', sheet, label, 40, y, 11, COLORS.muted, 'medium');
    const patch = frame('Backdrop', 40, y + 22, 640, 112, '#14151A', 12);
    artworkFill(rect('Artwork', patch, 0, 0, 640, 112, null, 0), palettes[i]);
    sheet.appendChild(patch);
    const toast = toastCard(patch, 'Toast / ' + kind + (detail ? ' / detail' : ' / compact'), 0, 0, kind, title, detail);
    toast.x = Math.round((640 - toast.width) / 2); toast.y = Math.round((112 - toast.height) / 2);
  });
  text('Variant Label', sheet, 'Keyboard Shortcuts · shown for 7 s', 714, 120, 11, COLORS.muted, 'medium');
  const helpPatch = frame('Backdrop', 714, 142, 800, 590, '#14151A', 12);
  artworkFill(rect('Artwork', helpPatch, 0, 0, 800, 590, null, 0), ['#2A3140', '#B78A6E', '#27382F']);
  sheet.appendChild(helpPatch);
  const help = toastShortcuts(helpPatch, 0, 0);
  help.x = Math.round((800 - help.width) / 2); help.y = Math.round((590 - help.height) / 2);

  // 02 — in context: centred over the media in Image Inspect.
  const scene = frame('02 / Toast / In Context', 1554 + gap, 0, 1554, 780, '#060709', 16);
  historyStroke(scene, '#FFFFFF', .12); flow.appendChild(scene);
  artworkFill(rect('Image', scene, 0, 0, 1554, 780, null, 0), ['#24313B', '#A77B72', '#26352D']);
  createBareSystemControls(scene);
  createFloatingInspectToolbar(scene, 1554, 'Focus');
  const live = toastCard(scene, 'Toast / success / detail', 0, 0, 'success', 'Saved', '~/Pictures/Glance/photo-capture-1080x1440.png');
  live.x = Math.round((1554 - live.width) / 2); live.y = Math.round((780 - live.height) / 2);

  text('Note', flow, 'Placement: centred over the window it belongs to (as today), non-activating so it never steals focus. Motion: fade in + rise 8 pt over 0.18 s, hold 1.4 s (title only) / 3 s (with detail) / 7 s (shortcuts), fade out 0.2 s. A new toast replaces the current one. Errors use the same toast (red badge) instead of the black tooltip at the cursor.',
    0, 800, 12, COLORS.muted, 'regular', 1554);
  return flow;
}

async function generateToast() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === TOAST_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Toast already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const flow = createToastBoard(maxX + 196);
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Toast: success, info, error, shortcuts and an in-context scene.' });
  figma.notify('Toast created');
}

// ---------------------------------------------------------------------------
// Task Running Motion — "the peeker is working on it". A playable Figma
// prototype (Smart Animate, looping) plus its storyboard. Select the first
// frame and press Present (▶). Click any running frame to see the finish.
//
// Layer names are identical in every frame so Smart Animate can tween them:
// the eyes glance left → centre → right, blink, the hands take turns lifting,
// three sparkles twinkle, the ellipsis counts up and a highlight sweeps along
// the progress track. 6 frames × 350 ms = a 2.1 s loop.
// ---------------------------------------------------------------------------

const TASK_MOTION_FRAME = 'Task Running Motion';
const TASK_MOTION_STEP = 0.35;   // seconds per frame
const SPARK_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 0 9.6 6.4 16 8 9.6 9.6 8 16 6.4 9.6 0 8 6.4 6.4Z" fill="#E8A87C"/></svg>';

// One entry per frame: 0–5 loop, 6 = finished.
const TASK_MOTION_KEYS = [
  { name: '1 · look left',   eye: -0.9, blink: 0, handL: 0,    handR: 0,    lift: 0,   dots: [1, .25, .25], shimmer: -90, shimmerOpacity: 0,
    sparks: [[1, .6], [.35, .4], [.7, .5]] },
  { name: '2 · centre',      eye: 0,    blink: 0, handL: -.7,  handR: 0,    lift: -.3, dots: [1, 1, .25],   shimmer: 0,   shimmerOpacity: 1,
    sparks: [[.4, .5], [1, 1], [.3, .4]] },
  { name: '3 · look right',  eye: 0.9,  blink: 0, handL: 0,    handR: -.7,  lift: 0,   dots: [1, 1, 1],     shimmer: 90,  shimmerOpacity: 1,
    sparks: [[.25, .4], [.5, .6], [1, 1]] },
  { name: '4 · blink',       eye: 0.9,  blink: 1, handL: -.7,  handR: 0,    lift: -.3, dots: [.25, 1, 1],   shimmer: 165, shimmerOpacity: 1,
    sparks: [[.8, .8], [.3, .4], [.5, .5]] },
  { name: '5 · centre',      eye: 0,    blink: 0, handL: 0,    handR: -.7,  lift: 0,   dots: [.25, .25, 1], shimmer: 240, shimmerOpacity: 1,
    sparks: [[1, 1], [.7, .7], [.25, .4]] },
  { name: '6 · glance back', eye: -0.9, blink: 0, handL: -.7,  handR: 0,    lift: -.3, dots: [.25, .25, .25], shimmer: 320, shimmerOpacity: 0,
    sparks: [[.5, .6], [.3, .4], [1, 1]] },
  { name: '7 · done',        eye: 0,    blink: 2, handL: -1.6, handR: -1.6, lift: -.6, dots: [0, 0, 0],     shimmer: 0,   shimmerOpacity: 0,
    sparks: [[1, 1.15], [1, 1.15], [1, 1.15]], done: true }
];

function taskMotionStage(parent, index, x, y, key) {
  const stage = frame('Task Running Motion / ' + key.name, x, y, 420, 160, '#0B0C0F', 16);
  historyStroke(stage, '#FFFFFF', .12);
  parent.appendChild(stage);

  const chip = frame('Chip', 30, 42, 360, 76, null, 20);
  chip.fills = [fill('#18191D', 1)];
  historyStroke(chip, '#FFFFFF', .12);
  chip.effects = toastShadow();
  chip.clipsContent = false;
  stage.appendChild(chip);

  // Peeker, drawn from separate layers (not a flattened glyph) so it can animate.
  const size = 44, u = size / 18;
  const body = frame('Character', 16, 16 + key.lift * u, size, size, null, 0);
  body.fills = []; body.clipsContent = false;
  chip.appendChild(body);
  const ink = '#F3EEE8';
  const disc = (name, cx, cy, d, color) => ellipse(name, body, cx * u - d * u / 2, cy * u - d * u / 2, d * u, color);
  disc('Head', 9, 8, 11, ink);
  rect('Frame Edge', body, 1.5 * u, 12.25 * u, 15 * u, 2.25 * u, ink, 1.125 * u);
  const eyeY = 7.6;
  [['Eye L', 6.8], ['Eye R', 11.2]].forEach(([name, cx]) => {
    const eye = disc(name, cx + key.eye, eyeY, 2.2, '#161719');
    if (key.blink === 1) {          // blink: squash to a sliver
      eye.resize(2.2 * u, 0.6 * u); eye.y = eyeY * u - 0.3 * u;
    } else if (key.blink === 2) {   // happy squint
      eye.resize(2.4 * u, 1.1 * u); eye.y = eyeY * u - 0.55 * u;
    }
  });
  disc('Hand L', 5.2, 12.3 + key.handL, 3.2, key.done ? '#8FD0AF' : COLORS.accent);
  disc('Hand R', 12.8, 12.3 + key.handR, 3.2, key.done ? '#8FD0AF' : COLORS.accent);

  // Sparkles: twinkle by opacity and scale. [opacity, scale]
  [['Spark A', 62, 10], ['Spark B', 6, 8], ['Spark C', 64, 50]].forEach(([name, cx, cy], i) => {
    const [opacity, scale] = key.sparks[i];
    const s = figma.createNodeFromSvg(SPARK_SVG);
    s.name = name;
    const d = 14 * scale;
    s.resize(d, d); s.x = cx - d / 2; s.y = cy - d / 2; s.opacity = opacity;
    chip.appendChild(s);
  });

  text('Title', chip, key.done ? 'Done' : 'Generating', 84, 14, 14, COLORS.text, 'semibold');
  [0, 1, 2].forEach(i => {
    const dot = ellipse('Dot ' + (i + 1), chip, 166 + i * 8, 26, 4, COLORS.text);
    dot.opacity = key.dots[i];
  });
  const check = historyIcon(chip, 'check', 128, 14, 16, '#8FD0AF');
  check.name = 'Check'; check.opacity = key.done ? 1 : 0;
  text('Detail', chip, key.done ? 'Remove Background · 12.4 s' : 'Remove Background', 84, 36, 12, COLORS.secondary, 'regular', 250);

  // Progress track with a sweeping highlight (clipped to the track).
  const track = frame('Track', 84, 60, 252, 4, null, 2);
  track.fills = [fill('#FFFFFF', .08)];
  chip.appendChild(track);
  const shimmer = rect('Shimmer', track, key.shimmer, 0, 90, 4, null, 2);
  shimmer.fills = [{
    type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [{ position: 0, color: { ...rgb(COLORS.accent), a: 0 } },
                    { position: .5, color: { ...rgb(COLORS.accent), a: 1 } },
                    { position: 1, color: { ...rgb(COLORS.accent), a: 0 } }]
  }];
  shimmer.opacity = key.shimmerOpacity;
  const fillBar = rect('Bar Fill', track, 0, 0, 252, 4, '#8FD0AF', 2);
  fillBar.opacity = key.done ? 1 : 0;

  text('Frame Label', stage, key.name + (key.done ? ' · click-through, then back to 1' : ' · ' + Math.round(TASK_MOTION_STEP * 1000) + ' ms'),
    0, 134, 11, COLORS.muted, 'regular', 420, 'CENTER');
  return stage;
}

/// Loop 1→6→1 after 350 ms (Smart Animate); click any running frame for "done",
/// which returns to frame 1 after 1.6 s.
async function setTaskMotionReactions(stages) {
  const go = (target, timeout, trigger, duration) => ({
    trigger: trigger || { type: 'AFTER_TIMEOUT', timeout },
    actions: [{ type: 'NODE', destinationId: target.id, navigation: 'NAVIGATE', preserveScrollPosition: false,
                transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_IN_OUT' }, duration } }]
  });
  const loop = stages.slice(0, 6), done = stages[6];
  const apply = async (node, reactions) => {
    try {
      if (typeof node.setReactionsAsync === 'function') await node.setReactionsAsync(reactions);
      else node.reactions = reactions;
    } catch (error) { console.error('reactions', error); }
  };
  for (let i = 0; i < loop.length; i++) {
    await apply(loop[i], [go(loop[(i + 1) % loop.length], TASK_MOTION_STEP, null, TASK_MOTION_STEP),
                          go(done, 0, { type: 'ON_CLICK' }, 0.4)]);
  }
  await apply(done, [go(loop[0], 1.6, null, 0.4)]);
  try {
    const point = [{ nodeId: loop[0].id, name: 'Task Running' }];
    if (typeof figma.currentPage.setFlowStartingPointsAsync === 'function') await figma.currentPage.setFlowStartingPointsAsync(point);
    else figma.currentPage.flowStartingPoints = point;
  } catch (error) { console.error('flow start', error); }
}

async function generateTaskRunningMotion() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === TASK_MOTION_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Task Running Motion already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);

  const gap = 40, width = 40 + TASK_MOTION_KEYS.length * (420 + gap);
  let holder;
  if (typeof figma.createSection === 'function') {
    holder = figma.createSection();
    holder.name = TASK_MOTION_FRAME;
    holder.x = maxX + 196; holder.y = 0;
    holder.resizeWithoutConstraints(width, 330);
  } else {
    holder = frame(TASK_MOTION_FRAME, maxX + 196, 0, width, 330, null, 0);
    holder.fills = []; holder.clipsContent = false;
    figma.currentPage.appendChild(holder);
  }
  const stages = TASK_MOTION_KEYS.map((key, i) => taskMotionStage(holder, i, 40 + i * (420 + gap), 110, key));
  if (typeof figma.createSection !== 'function') {
    text('Heading', holder, 'Task Running Motion', 40, 24, 20, COLORS.text, 'semibold');
    text('How To Play', holder, 'Select frame 1, press Present (▶). Smart Animate loops 6 frames × 350 ms = 2.1 s. Click a running frame to see "Done".', 40, 58, 12, COLORS.muted, 'regular', 1500);
  } else {
    const heading = figma.createText();
    heading.fontName = fontSemibold; heading.fontSize = 20; heading.characters = 'Task Running Motion';
    heading.fills = [fill(COLORS.text)]; heading.x = 40; heading.y = 24; heading.name = 'Heading'; holder.appendChild(heading);
    const how = figma.createText();
    how.fontName = fontRegular; how.fontSize = 12;
    how.characters = 'Select frame 1, press Present (▶). Smart Animate loops 6 frames × 350 ms = 2.1 s. Click a running frame to see "Done".';
    how.fills = [fill(COLORS.muted)]; how.x = 40; how.y = 58; how.name = 'How To Play'; holder.appendChild(how);
  }
  text('Spec', holder, 'Eyes glance L → C → R and blink on frame 4 · hands take turns lifting 0.7 pt · sparkles twinkle (opacity .25–1, scale .3–1) · ellipsis counts 1→3 · highlight sweeps the track and fades out before it wraps. Ease in-out, 350 ms. Reduce Motion: show frame 1 static with the ellipsis only.',
    40, 290, 11, COLORS.muted, 'regular', 1500);
  await setTaskMotionReactions(stages);
  figma.currentPage.selection = [holder];
  figma.viewport.scrollAndZoomIntoView([holder]);
  figma.ui.postMessage({ message: 'Created Task Running Motion: 6-frame loop + done, with Smart Animate prototype links. Select frame 1 and press Present.' });
  figma.notify('Task Running Motion created');
}

// ---------------------------------------------------------------------------
// Shared pieces for the task-running placement study and the Task Center
// redesign.
// ---------------------------------------------------------------------------

/// The peeker as separate layers at any size (badge, tile overlay, chip).
function peekerBadge(parent, x, y, size, key = TASK_MOTION_KEYS[1]) {
  const u = size / 18;
  const body = frame('Peeker', x, y + key.lift * u, size, size, null, 0);
  body.fills = []; body.clipsContent = false;
  parent.appendChild(body);
  const ink = '#F3EEE8';
  const disc = (name, cx, cy, d, color) => ellipse(name, body, cx * u - d * u / 2, cy * u - d * u / 2, d * u, color);
  disc('Head', 9, 8, 11, ink);
  rect('Frame Edge', body, 1.5 * u, 12.25 * u, 15 * u, 2.25 * u, ink, 1.125 * u);
  disc('Eye L', 6.8 + key.eye, 7.6, 2.2, '#161719');
  disc('Eye R', 11.2 + key.eye, 7.6, 2.2, '#161719');
  disc('Hand L', 5.2, 12.3 + key.handL, 3.2, COLORS.accent);
  disc('Hand R', 12.8, 12.3 + key.handR, 3.2, COLORS.accent);
  return body;
}

/// Highlight sweeping along a thin track (the "working" line).
function sweepTrack(parent, x, y, width, height = 4, sweepX = null) {
  const track = frame('Track', x, y, width, height, null, height / 2);
  track.fills = [fill('#FFFFFF', .10)];
  parent.appendChild(track);
  const w = Math.max(24, Math.round(width * .36));
  const shimmer = rect('Shimmer', track, sweepX === null ? Math.round(width * .3) : sweepX, 0, w, height, null, height / 2);
  shimmer.fills = [{
    type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [{ position: 0, color: { ...rgb(COLORS.accent), a: 0 } },
                    { position: .5, color: { ...rgb(COLORS.accent), a: 1 } },
                    { position: 1, color: { ...rgb(COLORS.accent), a: 0 } }]
  }];
  return track;
}

/// Running chip: full (360×76: peeker, title, detail, sweep) or compact (240×48).
function placementChip(parent, x, y, compact) {
  const w = compact ? 240 : 360, h = compact ? 48 : 76;
  const chip = frame(compact ? 'Running Chip / compact' : 'Running Chip / full', x, y, w, h, null, compact ? 14 : 20);
  chip.fills = [fill('#18191D', .96)];
  historyStroke(chip, '#FFFFFF', .12);
  chip.effects = toastShadow();
  chip.clipsContent = false;
  parent.appendChild(chip);
  if (compact) {
    peekerBadge(chip, 10, 8, 32);
    text('Title', chip, 'Generating', 54, 8, 13, COLORS.text, 'semibold');
    [0, 1, 2].forEach(i => { ellipse('Dot ' + (i + 1), chip, 54 + 70 + i * 7, 19, 3.5, COLORS.text).opacity = [1, 1, .3][i]; });
    sweepTrack(chip, 54, 32, 164, 3);
  } else {
    peekerBadge(chip, 16, 16, 44);
    text('Title', chip, 'Generating', 84, 14, 14, COLORS.text, 'semibold');
    [0, 1, 2].forEach(i => { ellipse('Dot ' + (i + 1), chip, 166 + i * 8, 26, 4, COLORS.text).opacity = [1, 1, .3][i]; });
    text('Detail', chip, 'Remove Background', 84, 36, 12, COLORS.secondary, 'regular', 250);
    sweepTrack(chip, 84, 60, 252, 4);
  }
  return chip;
}

/// A window mock: artwork, traffic lights, toolbar, and the running badge.
function placementWindow(flow, name, x, y, w, h, radius = 12) {
  const win = frame(name, x, y, w, h, '#060709', radius);
  historyStroke(win, '#FFFFFF', .12);
  flow.appendChild(win);
  artworkFill(rect('Image', win, 0, 0, w, h, null, 0), ['#24313B', '#A77B72', '#26352D']);
  createBareSystemControls(win);
  const toolbar = createFloatingInspectToolbar(win, w, 'Focus');
  const scale = Math.min(1, (w - 120) / 326);
  if (scale < 1 && typeof toolbar.rescale === 'function') toolbar.rescale(Math.max(.4, scale));
  const toolbarH = 54 * Math.min(1, Math.max(.4, scale));
  // Breathing frame + the badge that replaces the old green dot.
  const border = rect('Running Border', win, 8, 12, w - 16, h - 24, null, Math.max(8, radius));
  border.strokes = [fill(COLORS.accent, .8)]; border.strokeWeight = 2;
  const bx = w - 24 - 34, by = 24 + toolbarH / 2 - 17;
  const badge = frame('Running Badge', bx, by, 34, 34, null, 17);
  badge.fills = [fill('#161719', .9)]; historyStroke(badge, '#FFFFFF', .12);
  badge.effects = [{ type: 'DROP_SHADOW', color: { ...rgb(COLORS.accent), a: .35 }, offset: { x: 0, y: 0 }, radius: 10, spread: 0, visible: true, blendMode: 'NORMAL' }];
  win.appendChild(badge);
  peekerBadge(badge, 5, 5, 24);
  return win;
}

/// Bottom filmstrip: dark bar + tiles. `running` is the index with a task.
function placementFilmstrip(win, w, h, barH, tile, count, running) {
  const bar = rect('Filmstrip Shade', win, 8, h - 12 - barH, w - 16, barH, '#07080A', 0);
  bar.opacity = .55;
  const gap = Math.max(5, Math.round(tile * .13));
  const total = count * tile + (count - 1) * gap;
  const x0 = Math.round((w - total) / 2), y0 = h - 12 - barH + Math.round((barH - tile) / 2);
  const palettes = [['#24313B', '#9B705C', '#29382E'], ['#2E323D', '#A77B72', '#1A2633'], ['#363539', '#926A58', '#26332A'],
                    ['#323644', '#95718A', '#282A34'], ['#273032', '#B08565', '#36463C']];
  for (let i = 0; i < count; i++) {
    const t = frame('Tile ' + (i + 1) + (i === running ? ' / running' : ''), x0 + i * (tile + gap), y0, tile, tile, '#14151A', Math.max(5, tile * .12));
    historyStroke(t, i === running ? COLORS.accent : '#FFFFFF', i === running ? .9 : .10, i === running ? 2 : 1);
    win.appendChild(t);
    artworkFill(rect('Preview', t, 0, 0, tile, tile, null, 0), palettes[i % palettes.length]);
    if (i === running) {
      rect('Tile Scrim', t, 0, 0, tile, tile, '#000000', 0).opacity = .35;
      const size = Math.max(16, Math.round(tile * .45));
      peekerBadge(t, Math.round((tile - size) / 2), Math.round((tile - size) / 2) - 2, size);
      sweepTrack(t, 4, tile - 7, tile - 8, 2);
      if (tile >= 56) {
        const tag = frame('Percent Tag', tile - 36, 5, 31, 14, '#8FD0AF', 4);
        t.appendChild(tag);
        text('Label', tag, '64%', 0, 1, 9, '#0B2018', 'semibold', 31, 'CENTER');
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Task Running Placement — where the motion lives, by available space.
// ---------------------------------------------------------------------------

const TASK_PLACEMENT_FRAME = 'Task Running Placement';

function createTaskRunningPlacement(x) {
  const flow = frame(TASK_PLACEMENT_FRAME, x, 0, 320 + 480 + 1554 + 1100 + 4 * 120, 1150, null, 0);
  flow.fills = []; flow.clipsContent = false;
  figma.currentPage.appendChild(flow);
  text('Heading', flow, 'Task Running Placement', 0, 0, 22, COLORS.text, 'semibold');
  text('Subheading', flow, 'One peeker, three sizes. The badge is always there; the tile overlay appears with a filmstrip; the chip only when the canvas has room (≥ 520 × 360 full, ≥ 360 wide compact).',
    0, 34, 12, COLORS.muted, 'regular', 1500);

  let cx = 0;
  // A — a small image makes a small window.
  const aW = 320, aH = 240;
  text('Label A', flow, 'A · Small image — window ≈ 320 × 240. Badge + tile overlay + breathing border. No chip.', cx, 82, 11, COLORS.secondary, 'medium', aW + 40);
  const a = placementWindow(flow, 'A / Small window 320 × 240', cx, 120, aW, aH);
  placementFilmstrip(a, aW, aH, 58, 38, 1, 0);
  cx += aW + 120;

  // B — compact window: compact chip above the filmstrip.
  const bW = 480, bH = 360;
  text('Label B', flow, 'B · Compact window — 360 to 520 wide. Compact chip (240 × 48), bottom-centre, above the filmstrip.', cx, 82, 11, COLORS.secondary, 'medium', bW + 60);
  const b = placementWindow(flow, 'B / Compact window 480 × 360', cx, 120, bW, bH);
  placementFilmstrip(b, bW, bH, 58, 38, 4, 1);
  const bc = placementChip(b, 0, 0, true);
  bc.x = Math.round((bW - 240) / 2); bc.y = bH - 12 - 58 - 14 - 48;
  cx += bW + 120;

  // C — standard window: full chip.
  const cW = 1554, cH = 1012;
  text('Label C', flow, 'C · Standard window — ≥ 520 × 360. Full chip (360 × 76), bottom-centre, 16 above the filmstrip; badge top-right; tile overlay.', cx, 82, 11, COLORS.secondary, 'medium', 1400);
  const c = placementWindow(flow, 'C / Standard window 1554 × 1012', cx, 120, cW, cH, 16);
  placementFilmstrip(c, cW, cH, 94, 61, 5, 2);
  const cc = placementChip(c, 0, 0, false);
  cc.x = Math.round((cW - 360) / 2); cc.y = cH - 12 - 94 - 16 - 76;
  cx += cW + 120;

  // D — Task Center rows.
  text('Label D', flow, 'D · Task Center — the placeholder hourglass becomes a mini peeker; state badge gets an animated ellipsis.', cx, 82, 11, COLORS.secondary, 'medium', 900);
  const d = frame('D / Task Center rows', cx, 120, 380, 300, '#0E0F13', 16);
  historyStroke(d, '#FFFFFF', .12); flow.appendChild(d);
  const rows = [['Remove Background', 'Just now · input.png', 'Running', COLORS.accent, true],
                ['Upscale 2×', '12 min ago · portrait.jpg', 'Done', COLORS.success, false],
                ['Image Caption', 'Yesterday · product.webp', 'Failed', COLORS.danger, false]];
  rows.forEach(([title, detail, state, color, running], i) => {
    const row = taskListRow(d, 16 + i * 92, title, detail, running ? 'Running…' : state, color, running);
    if (running) {
      const thumb = row.findOne(n => n.name === 'Thumbnail');
      rect('Thumbnail Scrim', row, thumb.x, thumb.y, 56, 56, '#000000', 7).opacity = .38;
      peekerBadge(row, 12 + 12, 13 + 11, 32);
    }
  });
  return flow;
}

async function generateTaskRunningPlacement() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === TASK_PLACEMENT_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Task Running Placement already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const flow = createTaskRunningPlacement(maxX + 196);
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Task Running Placement: small, compact, standard windows and Task Center rows.' });
  figma.notify('Task Running Placement created');
}

// ---------------------------------------------------------------------------
// Task Center Redesign — one place for each kind of action.
//   list actions (refresh, search, clear finished, filters) live in the list;
//   task actions live in ONE group at the top right of the detail, and change
//   with the task's state. The grey toolbar band and the Info button are gone.
// ---------------------------------------------------------------------------

const TASK_CENTER_REDESIGN_FRAME = 'Task Center Redesign';

function tcGhostIcon(parent, name, iconName, x, y, tint) {
  const node = frame(name, x, y, 32, 32, null, 10);
  node.fills = [fill('#FFFFFF', .05)]; historyStroke(node, '#FFFFFF', .08);
  parent.appendChild(node);
  historyIcon(node, iconName, 8, 8, 16, tint || COLORS.text);
  return node;
}

function tcPill(parent, label, count, x, y, active) {
  const w = 12 + historyTextWidth(label, 12) + 6 + historyTextWidth(String(count), 12) + 12;
  const chip = frame('Filter / ' + label, x, y, w, 30, null, 15);
  historyFill(chip, active ? '#34251F' : '#FFFFFF', active ? .96 : .05);
  historyStroke(chip, active ? COLORS.accent : '#FFFFFF', active ? .6 : .08);
  parent.appendChild(chip);
  text('Label', chip, label, 12, 7, 12, active ? COLORS.accent : COLORS.secondary, active ? 'semibold' : 'medium');
  text('Count', chip, String(count), 12 + historyTextWidth(label, 12) + 6, 7, 12, active ? COLORS.accent : COLORS.muted, 'regular');
  return w;
}

/// The single, right-aligned action group for the selected task. Built from the
/// right edge so it stays aligned whichever buttons the state needs.
function taskActionGroup(parent, rightEdge, y, items) {
  const group = frame('Task Actions', 0, y, 10, 36, null, 0);
  group.fills = []; group.clipsContent = false;
  parent.appendChild(group);
  let x = rightEdge;
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    if (item.separator) {
      x -= 13;
      const line = rect('Separator', parent, x + 6, y + 6, 1, 24, '#FFFFFF', 0); line.opacity = .12;
      continue;
    }
    const iconOnly = !item.label;
    const w = iconOnly ? 36 : 14 + 16 + 8 + historyTextWidth(item.label, 12) + 14;
    x -= w;
    const btn = frame('Action / ' + (item.label || item.name), x, y, w, 36, null, 12);
    const primary = item.kind === 'primary', danger = item.kind === 'danger';
    if (primary) { btn.fills = [fill(COLORS.accent)]; }
    else { btn.fills = [fill(danger ? COLORS.danger : '#FFFFFF', danger ? .08 : .05)]; historyStroke(btn, danger ? COLORS.danger : '#FFFFFF', danger ? .32 : .08); }
    parent.appendChild(btn);
    const tint = primary ? '#21130D' : (danger ? COLORS.danger : COLORS.text);
    if (iconOnly) historyIcon(btn, item.icon, 10, 10, 16, tint);
    else {
      historyIcon(btn, item.icon, 14, 10, 16, tint);
      text('Label', btn, item.label, 38, 10, 12, tint, primary ? 'semibold' : 'medium', w - 52);
    }
    x -= 8;
  }
  group.remove();
  return x;
}

const TC_ROWS = [
  ['Remove Background', 'Just now · input.png', 'Running', COLORS.accent],
  ['Upscale 2×', '12 min ago · portrait.jpg', 'Done', COLORS.success],
  ['Image Caption', 'Yesterday · product.webp', 'Failed', COLORS.danger]
];

function taskCenterScene(flow, name, x, state) {
  const empty = state === 'empty';
  const screen = frame(name, x, 0, 1554, 1012, '#0B0C0F', 16);
  historyStroke(screen, '#FFFFFF', .12); flow.appendChild(screen);
  createBareSystemControls(screen);
  text('Window Title', screen, 'Task Center', 0, 12, 13, COLORS.text, 'semibold', 1554, 'CENTER');
  text('Window Subtitle', screen, empty ? '0 tasks' : '3 tasks · 1 running', 0, 31, 11, COLORS.muted, 'regular', 1554, 'CENTER');

  // List column: list-level actions only.
  const side = frame('Task List', 0, 52, 360, 960, '#0E0F13', 0);
  screen.appendChild(side);
  rect('Edge', side, 359, 0, 1, 960, '#FFFFFF', 0).opacity = .07;
  text('Heading', side, 'Tasks', 24, 22, 17, COLORS.text, 'semibold');
  tcGhostIcon(side, 'Refresh', 'refresh', 360 - 24 - 32 * 2 - 8, 16, COLORS.text);
  const clear = tcGhostIcon(side, 'Clear Finished', 'clear', 360 - 24 - 32, 16, COLORS.danger);
  clear.strokes = [fill(COLORS.danger, .32)];
  const search = frame('Search Field', 24, 68, 312, 36, '#14151A', 12);
  historyStroke(search, '#FFFFFF', .10); side.appendChild(search);
  historyIcon(search, 'search', 12, 9, 18, COLORS.muted);
  text('Placeholder', search, 'Search tasks', 38, 10, 13, COLORS.muted, 'regular', 200);
  let px = 24;
  [['All', empty ? 0 : 3, true], ['Running', empty ? 0 : 1, false], ['Done', empty ? 0 : 1, false], ['Failed', empty ? 0 : 1, false]]
    .forEach(([label, count, active]) => { const pill = tcPill(side, label, count, px, 118, active); px += pill + 8; });

  if (empty) {
    text('Empty List', side, 'No tasks yet', 0, 300, 14, COLORS.secondary, 'medium', 360, 'CENTER');
    text('Empty List Hint', side, 'Run a Widget on an image and it will show up here.', 40, 328, 12, COLORS.muted, 'regular', 280, 'CENTER');
  } else {
    const selected = { running: 0, done: 1, failed: 2 }[state];
    TC_ROWS.forEach(([title, detail, label, color], i) => {
      const row = taskListRow(side, 166 + i * 92, title, detail, label === 'Running' ? 'Running…' : label, color, i === selected);
      if (label === 'Running') {
        const thumb = row.findOne(n => n.name === 'Thumbnail');
        rect('Thumbnail Scrim', row, thumb.x, thumb.y, 56, 56, '#000000', 7).opacity = .38;
        peekerBadge(row, 24, 24, 32);
      }
    });
  }

  // Detail column.
  const detail = frame('Task Detail', 360, 52, 1194, 960, '#0B0C0F', 0);
  screen.appendChild(detail);
  if (empty) {
    const tile = frame('Empty Illustration', (1194 - 96) / 2, 340, 96, 96, '#14151A', 28);
    historyStroke(tile, '#FFFFFF', .08); detail.appendChild(tile);
    historyIcon(tile, 'tasks', 28, 28, 40, COLORS.muted);
    text('Empty Title', detail, 'Select a task', 0, 464, 20, COLORS.text, 'semibold', 1194, 'CENTER');
    text('Empty Hint', detail, 'Its progress, result and timeline appear here.', 0, 500, 13, COLORS.secondary, 'regular', 1194, 'CENTER');
    return screen;
  }

  const meta = { running: ['Remove Background', 'Task 81C4  •  Running  •  64%', COLORS.accent],
                 done: ['Upscale 2×', 'Task 7E20  •  Done  •  12.4 s', COLORS.success],
                 failed: ['Image Caption', 'Task 55B9  •  Failed  •  The worker stopped before returning a result', COLORS.danger] }[state];
  text('Task Title', detail, meta[0], 32, 26, 18, COLORS.text, 'semibold');
  text('Task Metadata', detail, meta[1], 32, 54, 12, meta[2], 'medium', 700);

  const groups = {
    running: [{ label: 'Show Source', icon: 'focus' }, { label: 'Cancel', icon: 'uninstall', kind: 'danger' }],
    done: [{ label: 'Show in Image Inspect', icon: 'focus' }, { label: 'Copy URL', icon: 'copy' }, { label: 'Reveal in Finder', icon: 'folder' },
           { separator: true }, { name: 'Remove', icon: 'clear', kind: 'danger' }],
    failed: [{ label: 'Retry', icon: 'retry', kind: 'primary' }, { separator: true }, { name: 'Remove', icon: 'clear', kind: 'danger' }]
  }[state];
  taskActionGroup(detail, 1194 - 32, 24, groups);

  const source = panel(detail, 'Source Preview', 32, 100, 556, 360, COLORS.canvas, 12);
  artworkFill(rect('Source Image', source, 12, 12, 532, 336, null, 8), ['#24313B', '#9B705C', '#29382E']);
  text('Preview Caption', source, 'Source · input.png', 18, 322, 11, '#F3F3F3', 'medium', 300);
  const result = panel(detail, 'Result Preview', 606, 100, 556, 360, COLORS.canvas, 12);
  if (state === 'running') {
    const chip = placementChip(result, 0, 0, false);
    chip.x = Math.round((556 - 360) / 2); chip.y = Math.round((360 - 76) / 2);
  } else if (state === 'done') {
    artworkFill(rect('Result Image', result, 12, 12, 532, 336, null, 8), ['#24312D', '#7DA67D', '#26352D']);
    const pill = frame('AI Result Pill', 24, 24, 58, 22, null, 11);
    historyFill(pill, '#161719', .8); historyStroke(pill, COLORS.accent, .5); result.appendChild(pill);
    ellipse('Dot', pill, 10, 8, 6, COLORS.accent);
    text('Label', pill, 'Result', 22, 4, 11, COLORS.accent, 'semibold', 34);
  } else {
    const badge = frame('Error Badge', (556 - 56) / 2, 112, 56, 56, null, 28);
    badge.fills = [fill(COLORS.danger, .14)]; result.appendChild(badge);
    historyIcon(badge, 'warning', 14, 14, 28, COLORS.danger);
    text('Error Title', result, 'Task failed', 0, 188, 16, COLORS.text, 'semibold', 556, 'CENTER');
    text('Error Reason', result, 'The worker stopped before returning a result.', 78, 218, 12, COLORS.secondary, 'regular', 400, 'CENTER');
  }

  const timeline = panel(detail, 'Timeline', 32, 490, 556, 400, '#101115', 12);
  text('Timeline Heading', timeline, 'Timeline', 24, 20, 13, COLORS.text, 'semibold');
  const steps = {
    running: [['Task submitted', 'Client uploaded the source image', '14:32:06', COLORS.success], ['Worker claimed', 'GPU worker eu-02', '14:32:08', COLORS.success],
              ['Processing', 'Polling every 2 seconds', 'Now', COLORS.accent, true], ['Download result', 'Waiting for output file', 'Pending', COLORS.muted]],
    done: [['Task submitted', 'Client uploaded the source image', '14:20:01', COLORS.success], ['Worker claimed', 'GPU worker eu-02', '14:20:03', COLORS.success],
           ['Processing', 'Finished in 12.4 s', '14:20:15', COLORS.success], ['Download result', 'Saved next to the source', '14:20:16', COLORS.success]],
    failed: [['Task submitted', 'Client uploaded the source image', 'Yesterday', COLORS.success], ['Worker claimed', 'GPU worker eu-01', 'Yesterday', COLORS.success],
             ['Processing', 'The worker stopped responding', 'Yesterday', COLORS.danger, true], ['Download result', 'Skipped', '—', COLORS.muted]]
  }[state];
  steps.forEach(([t, d, time, color, current], i) => timelineRow(timeline, 60 + i * 72, t, d, time, color, !!current));

  const info = panel(detail, 'Task Details', 606, 490, 556, 400, '#101115', 12);
  text('Heading', info, 'Task Details', 24, 20, 13, COLORS.text, 'semibold');
  const rows = { running: [['Widget', 'Remove Background'], ['Input', 'input.png'], ['Worker', 'eu-02'], ['Progress', '64%'], ['Polling', '2 seconds']],
                 done: [['Widget', 'Upscale 2×'], ['Input', 'portrait.jpg'], ['Worker', 'eu-02'], ['Duration', '12.4 s'], ['Result', 'portrait-2x.png']],
                 failed: [['Widget', 'Image Caption'], ['Input', 'product.webp'], ['Worker', 'eu-01'], ['Progress', 'Stopped at 41%'], ['Error', 'Worker timeout']] }[state];
  rows.forEach(([k, v], i) => metadataRow(info, k, v, 60 + i * 38));
  return screen;
}

function createTaskCenterRedesign(x) {
  const gap = 196;
  const flow = frame(TASK_CENTER_REDESIGN_FRAME, x, 0, 1554 * 4 + gap * 3, 1012 + 90, null, 0);
  flow.fills = []; flow.clipsContent = false;
  figma.currentPage.appendChild(flow);
  const scenes = [['01 / Task Center / Running', 'running', 'Running: Show Source · Cancel. Nothing to copy or reveal yet.'],
                  ['02 / Task Center / Done', 'done', 'Done: Show in Image Inspect · Copy URL · Reveal in Finder | Remove.'],
                  ['03 / Task Center / Failed', 'failed', 'Failed or cancelled: Retry (primary) | Remove.'],
                  ['04 / Task Center / Empty', 'empty', 'Empty: list and detail both explain what to do.']];
  scenes.forEach(([name, state, note], i) => {
    taskCenterScene(flow, name, i * (1554 + gap), state);
    text('Note', flow, note + (i === 0 ? '  List actions (refresh, search, filters, clear finished) live in the list; task actions live only in the detail header. The grey toolbar band and the Info button are removed.' : ''),
      i * (1554 + gap), 1030, 12, COLORS.muted, 'regular', 1554);
  });
  return flow;
}

async function generateTaskCenterRedesign() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === TASK_CENTER_REDESIGN_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Task Center Redesign already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const flow = createTaskCenterRedesign(maxX + 196);
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Task Center Redesign: running, done, failed, empty.' });
  figma.notify('Task Center Redesign created');
}

// ---------------------------------------------------------------------------
// Widget Market Redesign — the 448 × 824 panel, one visual language with the
// Task Center: bare window controls, title + subtitle, search, filter pills,
// card rows. Each row says one thing per line and has exactly one action.
// ---------------------------------------------------------------------------
const WIDGET_MARKET_REDESIGN_FRAME = 'Widget Market Redesign';
const WM = { w: 448, h: 824, margin: 24, rowW: 400, rowH: 84, rowGap: 8, listTop: 166 };

// Live catalog, English display text (localizations.en); state is what the
// installed registry says about each widget.
const WM_CATALOG = [
  { mono: 'BR', name: 'Background Remover Pro', author: 'Glance', official: true, version: '1.0.1', commands: 1, state: 'installed',
    summary: 'Precise background removal that keeps fine edges such as hair.', tint: '#2F2A3A' },
  { mono: 'UP', name: 'Upscale', author: 'Glance', official: true, version: '1.0.1', commands: 1, state: 'update',
    summary: 'Upscale images to higher resolution with sharper detail.', tint: '#22312D' },
  { mono: 'RR', name: 'Redraw & Reframe', author: 'Allan', official: false, version: '0.1.2', commands: 1, state: 'update',
    summary: 'Regenerate the image at the aspect ratio you choose.', tint: '#342522' },
  { mono: 'VW', name: 'Video Watermark Remover', author: 'Allan', official: false, version: '0.2.2', commands: 1, state: 'installed',
    summary: 'Remove watermarks from long videos, segment by segment, in order.', tint: '#202C38' },
  { mono: 'OS', name: 'Outfit Swap', author: 'Allan', official: false, version: '0.1.1', commands: 1, state: 'update',
    summary: 'Dress the person in the first image in the outfit from the second.', tint: '#32273A' },
  { mono: 'EX', name: 'Expand Image', author: 'Allan', official: false, version: '0.1.1', commands: 1, state: 'update',
    summary: 'Extend the canvas beyond the edges with matching content.', tint: '#303022' },
  { mono: 'WR', name: 'Watermark Remover', author: 'Glance', official: false, version: '0.1.3', commands: 1, state: 'update',
    summary: 'Remove watermarks, text and marks from an image.', tint: '#26313A' },
  { mono: 'IP', name: 'Image to Prompt', author: 'Allan', official: false, version: '0.1.2', commands: 1, state: 'install',
    summary: 'Describe an image in words you can reuse as a prompt.', tint: '#2E2A22' },
  { mono: 'FH', name: 'Free Image Host', author: 'Glance', official: true, version: '1.0.2', commands: 1, state: 'installed',
    summary: 'Upload an image or video and get a shareable link.', tint: '#223034' }
];

/// One row action. install / update: accent primary. installed: quiet green.
/// remove: danger ghost, reserved for the Widget detail page.
function wmAction(parent, state, rightEdge, y) {
  const spec = {
    install: ['Install', 76, COLORS.accent, 1, COLORS.accent, 0, '#21130D'],
    update: ['Update', 76, COLORS.accent, 1, COLORS.accent, 0, '#21130D'],
    installed: ['Installed', 88, COLORS.success, .14, COLORS.success, .45, COLORS.success],
    remove: ['Remove', 84, COLORS.danger, .08, COLORS.danger, .32, COLORS.danger]
  }[state];
  const [label, width, fillHex, fillAlpha, strokeHex, strokeAlpha, ink] = spec;
  const node = frame('Action / ' + label, rightEdge - width, y, width, 32, null, 10);
  historyFill(node, fillHex, fillAlpha);
  if (strokeAlpha) historyStroke(node, strokeHex, strokeAlpha);
  parent.appendChild(node);
  text('Label', node, label, 0, 8, 12, ink, 'semibold', width, 'CENTER');
  return node;
}

/// Card row: monogram tile, name, one-line summary and one action.
function wmRow(parent, y, widget, options = {}) {
  const hover = !!options.hover;
  const row = frame('Widget / ' + widget.name, WM.margin, y, WM.rowW, WM.rowH, hover ? '#1C1D22' : COLORS.surface, 9);
  historyStroke(row, hover ? '#FFFFFF' : COLORS.line, hover ? .14 : 1);
  parent.appendChild(row);
  const tile = frame('Icon Tile', 12, 18, 48, 48, widget.tint, 10);
  historyStroke(tile, '#FFFFFF', .08); row.appendChild(tile);
  text('Monogram', tile, widget.mono, 0, 15, 15, COLORS.secondary, 'semibold', 48, 'CENTER');

  const actionState = widget.state;
  const action = wmAction(row, actionState, WM.rowW - 12, 26);
  const textW = action.x - 72 - 12;
  text('Name', row, widget.name, 72, 22, 13, COLORS.text, 'semibold', textW);
  text('Summary', row, widget.summary, 72, 44, 11, COLORS.secondary, 'regular', textW);
  return row;
}

function wmScene(flow, name, x, filter, options = {}) {
  const screen = frame(name, x, 0, WM.w, WM.h, '#0B0C0F', 16);
  historyStroke(screen, '#FFFFFF', .12); flow.appendChild(screen);
  createBareSystemControls(screen);
  const installed = WM_CATALOG.filter(w => w.state !== 'install').length;
  const updates = WM_CATALOG.filter(w => w.state === 'update').length;
  text('Window Title', screen, 'Widget Market', 0, 12, 13, COLORS.text, 'semibold', WM.w, 'CENTER');
  text('Window Subtitle', screen, `${WM_CATALOG.length} available · ${installed} installed · ${updates} updates`,
       0, 31, 11, COLORS.muted, 'regular', WM.w, 'CENTER');
  tcGhostIcon(screen, 'Refresh', 'refresh', WM.w - WM.margin - 32 * 2 - 8, 10, COLORS.text);
  tcGhostIcon(screen, 'Close', 'close', WM.w - WM.margin - 32, 10, COLORS.text);
  rect('Edge', screen, 0, 52, WM.w, 1, '#FFFFFF', 0).opacity = .07;

  const query = options.query || '';
  const search = frame('Search Field', WM.margin, 68, WM.rowW, 36, '#14151A', 12);
  historyStroke(search, query ? COLORS.accent : '#FFFFFF', query ? .6 : .10); screen.appendChild(search);
  historyIcon(search, 'search', 12, 9, 18, query ? COLORS.accent : COLORS.muted);
  if (query) {
    text('Query', search, query, 38, 10, 13, COLORS.text, 'regular', 300);
    const clear = frame('Clear Query', WM.rowW - 10 - 18, 9, 18, 18, null, 9);
    historyFill(clear, '#FFFFFF', .10); search.appendChild(clear);
    historyIcon(clear, 'close', 4, 4, 10, COLORS.secondary);
  } else {
    text('Placeholder', search, `Search ${WM_CATALOG.length} widgets`, 38, 10, 13, COLORS.muted, 'regular', 300);
  }

  let px = WM.margin;
  [['Marketplace', WM_CATALOG.length, 'marketplace'], ['Installed', installed, 'installed'], ['Updates', updates, 'updates']]
    .forEach(([label, count, key]) => { px += tcPill(screen, label, count, px, 118, key === filter) + 8; });
  const sort = tcGhostIcon(screen, 'Sort', 'slider', WM.w - WM.margin - 32, 117, COLORS.secondary);
  sort.name = 'Sort / A–Z';

  const rows = query ? [] : WM_CATALOG.filter(w =>
    filter === 'marketplace' || (filter === 'installed' ? w.state !== 'install' : w.state === 'update'));
  const visible = Math.floor((WM.h - WM.listTop - 30) / (WM.rowH + WM.rowGap));
  rows.slice(0, visible).forEach((widget, i) => {
    wmRow(screen, WM.listTop + i * (WM.rowH + WM.rowGap), widget, { hover: options.hoverIndex === i });
  });
  if (!rows.length) {
    const tile = frame('Empty Illustration', (WM.w - 72) / 2, 300, 72, 72, '#14151A', 22);
    historyStroke(tile, '#FFFFFF', .08); screen.appendChild(tile);
    historyIcon(tile, 'search', 22, 22, 28, COLORS.muted);
    text('Empty Title', screen, 'No matching widgets', 0, 392, 16, COLORS.text, 'semibold', WM.w, 'CENTER');
    text('Empty Hint', screen, 'Try a different search, or clear it to see every widget.', 40, 420, 12, COLORS.muted, 'regular', WM.w - 80, 'CENTER');
  }

  // Footer: what the list is, and that it scrolls.
  const footer = frame('Footer', 0, WM.h - 30, WM.w, 30, '#0B0C0F', 0);
  screen.appendChild(footer);
  rect('Footer Edge', footer, 0, 0, WM.w, 1, '#FFFFFF', 0).opacity = .07;
  const filterLabel = { marketplace: 'Marketplace', installed: 'Installed', updates: 'Updates' }[filter];
  text('Footer Count', footer, `${rows.length} widget${rows.length === 1 ? '' : 's'} · ${filterLabel}`, WM.margin, 8, 11, COLORS.muted, 'regular', 230);
  if (rows.length > visible) text('Footer Hint', footer, 'Scroll for more', WM.w - WM.margin - 126, 8, 11, COLORS.muted, 'regular', 126, 'RIGHT');
  return screen;
}

/// Spec strip: every row state side by side with the rule it follows.
function wmRowStates(flow, x) {
  const strip = frame('Row States', x, 0, WM.rowW + 48, WM.h, '#0B0C0F', 16);
  historyStroke(strip, '#FFFFFF', .12); flow.appendChild(strip);
  text('Heading', strip, 'Row states', 24, 24, 17, COLORS.text, 'semibold');
  text('Rule', strip, 'One action per row, right-aligned, 32 pt tall. Text never runs under it.', 24, 52, 11, COLORS.muted, 'regular', WM.rowW);
  const samples = [
    ['Install', { ...WM_CATALOG[7] }, {}],
    ['Installed', { ...WM_CATALOG[0] }, {}],
    ['Installed · hover keeps status', { ...WM_CATALOG[0] }, { hover: true }],
    ['Update available', { ...WM_CATALOG[1] }, {}],
    ['Community (no official dot)', { ...WM_CATALOG[2] }, {}]
  ];
  samples.forEach(([label, widget, opts], i) => {
    const y = 96 + i * (WM.rowH + 38);
    text('State Label', strip, label, 24, y, 11, COLORS.secondary, 'medium', WM.rowW);
    const row = wmRow(strip, y + 20, widget, opts);
    row.name = 'State / ' + label;
  });
  const y = 96 + samples.length * (WM.rowH + 38);
  text('Anatomy', strip, 'Row 400 × 84, radius 9. Tile 48 at (12, 18) with a two-letter monogram, or the widget icon. Name 13 semibold at (72, 22). Summary 11 at (72, 44), one line, truncates. No publisher, version or command-count metadata. Action at the right edge, 12 pt inset.',
       24, y, 11, COLORS.muted, 'regular', WM.rowW).textAutoResize = 'HEIGHT';
  return strip;
}

function createWidgetMarketRedesign(x) {
  const gap = 120;
  const scenes = [['01 / Widget Market / Marketplace', 'marketplace', {}, 'Default: every published widget. Install, Installed and Update sit in the same slot.'],
                  ['02 / Widget Market / Installed', 'installed', { hoverIndex: 0 }, 'Installed filter. Hover keeps Installed; click the card to manage the Widget.'],
                  ['03 / Widget Market / Updates', 'updates', {}, 'Updates filter: only rows with a newer version; one tap updates.'],
                  ['04 / Widget Market / Search · Empty', 'marketplace', { query: 'caption' }, 'A query with no match: the list explains itself and offers a way back.']];
  const flow = frame(WIDGET_MARKET_REDESIGN_FRAME, x, 0, (WM.w + gap) * scenes.length + WM.rowW + 48, WM.h + 90, null, 0);
  flow.fills = []; flow.clipsContent = false;
  figma.currentPage.appendChild(flow);
  scenes.forEach(([name, filter, opts, note], i) => {
    wmScene(flow, name, i * (WM.w + gap), filter, opts);
    text('Note', flow, note, i * (WM.w + gap), WM.h + 18, 12, COLORS.muted, 'regular', WM.w).textAutoResize = 'HEIGHT';
  });
  wmRowStates(flow, scenes.length * (WM.w + gap));
  return flow;
}

function removeWidgetMarketMetadata(root) {
  let removed = 0;
  const rows = root.findAll(node => node.type === 'FRAME' &&
    (node.name.startsWith('Widget / ') || node.name.startsWith('State / ')) &&
    node.children.some(child => child.name === 'Name'));
  for (const row of rows) {
    const metadata = row.children.filter(child => child.name === 'Meta' || child.name === 'Official');
    const hadMeta = metadata.some(child => child.name === 'Meta');
    for (const node of metadata) { node.remove(); removed++; }
    // Only recenter labels that still use the generator's original positions.
    // Hand-positioned labels and all other manual changes are preserved.
    if (hadMeta) {
      const name = row.children.find(child => child.name === 'Name');
      const summary = row.children.find(child => child.name === 'Summary');
      if (name && name.y === 14) name.y = 22;
      if (summary && summary.y === 36) summary.y = 44;
    }
  }
  for (const node of root.findAll(child => child.type === 'TEXT' && child.name === 'Publisher and Version')) {
    const parent = node.parent;
    node.remove(); removed++;
    const status = parent.children.find(child => child.name === 'Install Status');
    if (status && status.y === 62) status.y = 40;
  }
  return removed;
}

async function hideWidgetMarketVersionInfo() {
  const boards = figma.currentPage.children.filter(child =>
    child.name === WIDGET_MARKET_REDESIGN_FRAME || child.name === WIDGET_MARKET_DETAILS_FRAME);
  let removed = 0;
  for (const board of boards) removed += removeWidgetMarketMetadata(board);
  if (boards.length) {
    figma.currentPage.selection = boards;
    figma.viewport.scrollAndZoomIntoView(boards);
  }
  figma.ui.postMessage({ message: boards.length
    ? `Removed ${removed} Widget metadata layers; other manual edits preserved.`
    : 'No Widget Market boards found. Generate Widget Market Redesign or Widget Details + Loading first.' });
}

async function generateWidgetMarketRedesign() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === WIDGET_MARKET_REDESIGN_FRAME);
  if (existing) {
    removeWidgetMarketMetadata(existing);
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Widget Market Redesign already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const flow = createWidgetMarketRedesign(maxX + 196);
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Widget Market Redesign: marketplace, installed, updates, empty search, row states.' });
  figma.notify('Widget Market Redesign created');
}

// Review-only billing storyboards. No checkout URL, wallet or app is modified.
const PRO_PURCHASE_ENTRY_FRAME = 'Glance Pro / Discover & Purchase / Review';

async function generateProPurchaseEntry() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(node => node.name === PRO_PURCHASE_ENTRY_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Selected existing Pro purchase review. Your edits are preserved.' });
    return;
  }
  const maxX = figma.currentPage.children.reduce((value, node) => Math.max(value, node.x + node.width), 0);
  const board = frame(PRO_PURCHASE_ENTRY_FRAME, maxX + 196, 0, 2016, 2540, null);
  figma.currentPage.appendChild(board);
  text('Review Title', board, 'Glance Pro · 主动发现与购买', 0, 0, 30, COLORS.text, 'semibold', 1200);
  text('Review Scope', board, '审核稿 / 常驻入口，不等待功能拦截。沿用现有深色窗口与杏色强调。人民币为当前正式价格。', 0, 48, 14, COLORS.secondary, 'regular', 1900);
  const links = [];
  const refs = {};
  const home = createHomeScreen(0);
  board.appendChild(home);
  home.x = 0; home.y = 100;
  home.name = 'Pro Entry / Home';
  refs.home = home;
  const root = home.findOne(node => node.name === '03 / Open Surface');
  const entry = billingAction(root, '升级 Pro · ¥29.90 起', 56, 770, 240, true, 'Discover Pro');
  text('Entry Detail', root, '一次买断 · 终身更新', 316, 782, 13, COLORS.secondary, 'regular', 340);
  links.push([entry, 'personal']);
  const notes = panel(board, 'Entry Specification', 1600, 100, 416, 470, COLORS.surface, 14);
  text('Entry Heading', notes, '入口放在哪里？', 24, 24, 20, COLORS.text, 'semibold', 368);
  const noteRows = [
    ['主入口', 'Home 打开区底部常驻「升级 Pro」，\n不遮挡打开文件和最近项目。'],
    ['辅助入口', 'Glance 应用菜单：购买 Glance Pro…\n账户页面：查看 Pro 方案。'],
    ['已经购买', '入口改为「管理 Pro」，不继续促销。\n五人版可在管理页邀请成员。'],
    ['不会打扰', '不自动弹出，不做倒计时。\n免费功能仍然可以继续使用。']
  ];
  noteRows.forEach(([heading, detail], index) => {
    text('Entry Rule ' + index, notes, heading, 24, 78 + index * 92, 13, COLORS.accent, 'semibold', 368);
    const label = text('Entry Explanation ' + index, notes, detail, 24, 102 + index * 92, 13, COLORS.secondary, 'regular', 368);
    label.lineHeight = { unit: 'PIXELS', value: 20 };
  });
  function window(id, title, subtitle, index) {
    const x = (index % 3) * 688, y = 1200 + Math.floor(index / 3) * 680;
    text('Screen Annotation / ' + id, board, title, x, y - 30, 13, COLORS.secondary, 'medium', 640);
    const screen = frame('Pro Purchase / ' + id, x, y, 640, 600, BILLING.surface, 14);
    board.appendChild(screen); historyStroke(screen, '#FFFFFF', .12);
    createBareSystemControls(screen);
    text('Window Title', screen, 'Glance Pro', 166, 14, 12, COLORS.secondary, 'medium', 308, 'CENTER');
    rect('Titlebar Divider', screen, 0, 47, 640, 1, COLORS.line);
    text('Heading', screen, title, 40, 76, 26, COLORS.text, 'semibold', 560, 'CENTER');
    text('Subtitle', screen, subtitle, 40, 116, 13, COLORS.secondary, 'regular', 560, 'CENTER');
    refs[id] = screen;
    return screen;
  }
  function action(screen, label, target, x, y, width, primary = true) {
    const node = billingAction(screen, label, x, y, width, primary);
    if (target) links.push([node, target]);
    return node;
  }
  function offer(id, team, index) {
    const screen = window(id, '让本地图片处理更顺手', '一次买断 · 终身功能更新 · 无订阅', index);
    text('Currency', screen, '人民币 CNY', 40, 158, 12, COLORS.secondary, 'medium', 560, 'RIGHT');
    const choices = [
      ['personal', '个人版', '¥29.90', '1 个账号 · 1 台 Mac'],
      ['team', '五人版', '¥79.90', '5 个独立账号 · 每人 1 台 Mac']
    ];
    choices.forEach(([target, name, price, detail], index) => {
      const selected = team ? index === 1 : index === 0;
      const card = panel(screen, 'Plan / ' + target, 40 + index * 288, 184, 272, 132, selected ? COLORS.accentSoft : COLORS.surface, 12);
      historyStroke(card, selected ? COLORS.accent : COLORS.line, 1);
      text('Plan Name', card, name, 18, 14, 14, COLORS.text, 'semibold', 210);
      if (selected) historyIcon(card, 'check', 234, 14, 18, COLORS.accent);
      text('Plan Price', card, price, 18, 42, 32, COLORS.text, 'semibold', 230);
      text('Plan Detail', card, detail, 18, 94, 12, COLORS.secondary, 'regular', 240);
      links.push([card, target]);
    });
    ['图片缩小与压缩', 'PNG / JPG / WebP / 图标导出', '图片复制与 Base64 工具', '终身功能更新'].forEach((label, index) => {
      const x = 40 + (index % 2) * 288, y = 340 + Math.floor(index / 2) * 34;
      historyIcon(screen, 'check', x, y, 16, COLORS.accent);
      text('Benefit / ' + index, screen, label, x + 24, y, 13, COLORS.text, 'regular', 248);
    });
    text('Credit Separation', screen, 'AI Widget 另按积分计费，不包含在 Pro 内。五人版点数各自独立。', 40, 420, 12, COLORS.secondary, 'regular', 560, 'CENTER');
    text('Gift', screen, '购买 Pro 附赠 100 点，赠点按账户购买规则发放。', 40, 444, 12, COLORS.secondary, 'regular', 560, 'CENTER');
    action(screen, team ? '购买五人版 · ¥79.90' : '购买个人版 · ¥29.90', team ? 'checkoutTeam' : 'login', 120, 486, 400);
    action(screen, '继续免费使用', 'home', 200, 538, 240, false);
    return screen;
  }
  offer('personal', false, 0);
  offer('team', true, 1);
  const login = window('login', '登录后继续购买', '已保留：个人版 · ¥29.90', 2);
  action(login, '使用 Google 登录', 'checkoutPersonal', 140, 196, 360, false);
  text('Email Label', login, '或使用邮箱验证码登录', 140, 258, 13, COLORS.secondary, 'regular', 360, 'CENTER');
  const email = panel(login, 'Email Input', 140, 298, 360, 44, COLORS.surface, 8);
  text('Email Placeholder', email, 'you@example.com', 14, 12, 13, COLORS.secondary, 'regular', 330);
  action(login, '发送验证码', 'checkoutPersonal', 140, 364, 360);
  text('Login Note', login, '登录不会扣款，付款前仍可核对方案与金额。', 80, 430, 13, COLORS.secondary, 'regular', 480, 'CENTER');
  action(login, '返回方案', 'personal', 200, 518, 240, false);
  text('Login Prototype Note', board, '登录为原型跳转；验证码与 Google 授权复用现有流程，不发送真实请求。', 1376, 1812, 12, COLORS.secondary, 'regular', 640);
  for (const [id, team, index] of [['checkoutPersonal', false, 3], ['checkoutTeam', true, 4]]) {
    const screen = window(id, '确认购买', '已登录 · 示例账户', index);
    const rows = [ ['方案', team ? '五人版' : '个人版'], ['授权范围', team ? '5 人，每人 1 台 Mac' : '1 人，1 台 Mac'], ['更新', '终身功能更新'], ['付款方式', '微信支付 · CNY'], ['本次支付（含税）', team ? '¥79.90' : '¥29.90'] ];
    rows.forEach(([key, value], row) => {
      const y = 186 + row * 46;
      text('Order Key / ' + row, screen, key, 64, y, 13, COLORS.secondary, 'regular', 220);
      text('Order Value / ' + row, screen, value, 290, y, row === 4 ? 22 : 13, COLORS.text, row === 4 ? 'semibold' : 'medium', 286, 'RIGHT');
      if (row < 4) rect('Order Divider / ' + row, screen, 64, y + 31, 512, 1, COLORS.line);
    });
    text('Checkout Note', screen, '将在浏览器打开 Waffo 安全收银台。\n付款成功后自动刷新授权；14 天退款规则见退款政策。', 64, 430, 12, COLORS.secondary, 'regular', 512, 'CENTER');
    action(screen, '前往支付', 'owned', 140, 494, 360);
    action(screen, '返回方案', team ? 'team' : 'personal', 200, 546, 240, false);
  }
  const owned = window('owned', 'Glance Pro 已开通', '示例状态：个人版 · 当前 Mac 已激活', 5);
  historyIcon(owned, 'check', 296, 180, 48, COLORS.success);
  text('Owned Summary', owned, '本地 Pro 工具已解锁', 80, 258, 20, COLORS.text, 'semibold', 480, 'CENTER');
  text('Owned Detail', owned, '永久使用 · 终身功能更新\nAI Widget 仍按积分计费', 80, 302, 14, COLORS.secondary, 'regular', 480, 'CENTER');
  action(owned, '开始使用', 'home', 140, 414, 360);
  action(owned, '管理设备与订单', null, 140, 470, 360, false);
  text('Owned Entry Note', owned, 'Home 中「升级 Pro」改为「管理 Pro」。', 80, 540, 12, COLORS.secondary, 'regular', 480, 'CENTER');
  text('Payment Prototype Note', board, '支付与已购为状态示例：正式实现须由服务端确认到账与设备激活后显示成功，不能只根据浏览器回跳。', 0, 2490, 13, COLORS.secondary, 'regular', 2016);
  for (const [source, targetID] of links) {
    const reactions = [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: refs[targetID].id, navigation: 'NAVIGATE', resetScrollPosition: true, transition: null }] }];
    if (typeof source.setReactionsAsync === 'function') await source.setReactionsAsync(reactions);
    else source.reactions = reactions;
  }
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Pro Purchase Entry: Home entry + six editable purchase states. Review only; no payment or app changes.' });
}

const PRICING_FLOW_FRAME = 'Pricing & Credits / Purchase + Usage Flow / Refined';
const BILLING = { w: 640, h: 600, gap: 48, columns: 4, surface: '#0B0C0F' };
// Redesign - preserve: Glance palette/type stay intact. Alignment follows the
// screen's job, rather than one left-aligned template for every state.
// DESIGN_VARIANCE 4 / MOTION_INTENSITY 2 / VISUAL_DENSITY 3.
const billingContexts = new Map();

function billingLayout(spec) {
  if (spec.layout) return spec.layout;
  if (spec.id === 'login' || spec.id === 'loginPro') return 'auth';
  if (spec.id === 'plans') return 'offer';
  if (spec.id.startsWith('topup')) return 'topup';
  if (spec.id.startsWith('ledger')) return 'ledger';
  if (/^(pro|renewedPro|devices|devicesFull|deviceReleased|updateExpired)$/.test(spec.id)) return 'management';
  if (/^(wallet|resumedWallet|spentWallet)/.test(spec.id)) return 'wallet';
  if (/^(orderPro|renewOrder|renewCheckout|checkoutPro|creditsCheckout)/.test(spec.id)) return 'receipt';
  if (/^(quote|resume\d|cancelTask)/.test(spec.id)) return 'task';
  return 'center';
}

function billingContext(node) {
  for (let current = node; current; current = current.parent) {
    if (billingContexts.has(current.id)) return billingContexts.get(current.id);
  }
  return {};
}

function billingText(parent, name, value, size = 13, color = COLORS.text, weight = 'regular', width = 544) {
  if (String(value).split(' · ').length > 2) value = String(value).replaceAll(' · ', '，');
  const node = text(name, parent, value, 0, 0, size, color, weight, width);
  node.textAutoResize = 'HEIGHT';
  node.lineHeight = { unit: 'PIXELS', value: Math.ceil(size * 1.55) };
  node.layoutSizingHorizontal = 'FIXED';
  node.layoutSizingVertical = 'HUG';
  if (billingContext(parent).centerText) node.textAlignHorizontal = 'CENTER';
  return node;
}

function billingStack(parent, name, x, y, width, gap = 12, padding = 0, color = null) {
  const node = frame(name, x, y, width, 1, color, color ? 12 : 0);
  node.layoutMode = 'VERTICAL';
  node.primaryAxisSizingMode = 'AUTO';
  node.counterAxisSizingMode = 'FIXED';
  node.itemSpacing = gap;
  node.paddingTop = node.paddingBottom = padding;
  node.paddingLeft = node.paddingRight = padding;
  node.clipsContent = false;
  parent.appendChild(node);
  return node;
}

function billingCard(parent, title, detail, options = {}) {
  const context = billingContext(parent);
  const width = parent.width - (parent.paddingLeft || 0) - (parent.paddingRight || 0);
  const elevated = context.family === 'management' && options.accent;
  const padding = elevated ? 16 : 0;
  const card = billingStack(parent, 'Card / ' + title, 0, 0, width, 6, padding,
    elevated ? COLORS.surface : null);
  if (elevated) historyStroke(card, '#FFFFFF', .12);
  const innerWidth = width - padding * 2;
  if (context.family === 'offer' && options.large) {
    billingText(card, 'Plan Name', options.planName || 'Glance Pro', 15, COLORS.text, 'semibold', innerWidth);
    billingText(card, 'Card Title', options.price || '¥99', 44, COLORS.text, 'semibold', innerWidth);
  } else billingText(card, 'Card Title', title, options.large ? context.family === 'wallet' ? 48 : 32 : 14,
    options.success ? COLORS.success : options.accent ? COLORS.accent : COLORS.text, 'semibold', innerWidth);
  if (detail) billingText(card, 'Card Detail', detail, 12, COLORS.secondary, 'regular', innerWidth);
  return card;
}

function billingRow(parent, label, value, tint = COLORS.text) {
  const context = billingContext(parent);
  const emphasized = /^(本次支付|应付金额|本次费用)$/.test(label);
  const row = frame('Row / ' + label, 0, 0, parent.width, emphasized ? 38 : context.family === 'ledger' ? 36 : 30, null);
  row.layoutMode = 'HORIZONTAL';
  row.primaryAxisSizingMode = 'FIXED';
  row.counterAxisSizingMode = 'FIXED';
  row.counterAxisAlignItems = 'CENTER';
  row.primaryAxisAlignItems = 'SPACE_BETWEEN';
  parent.appendChild(row);
  const labelNode = billingText(row, 'Label', label, 12, COLORS.secondary, 'regular', Math.round(row.width * .57));
  labelNode.textAlignHorizontal = 'LEFT';
  const val = billingText(row, 'Value', value, emphasized ? 20 : 12, tint, 'medium', Math.round(row.width * .40));
  val.textAlignHorizontal = 'RIGHT';
  return row;
}

function billingAction(parent, label, x, y, width, primary = true, name = label) {
  const action = frame('Action / ' + name, x, y, width, 40,
    primary ? COLORS.accent : COLORS.surface, 8);
  action.layoutMode = 'HORIZONTAL';
  action.primaryAxisAlignItems = 'CENTER';
  action.counterAxisAlignItems = 'CENTER';
  action.primaryAxisSizingMode = action.counterAxisSizingMode = 'FIXED';
  parent.appendChild(action);
  if (!primary) historyStroke(action, '#FFFFFF', .12);
  billingText(action, 'Label', label, 13, primary ? '#21130D' : COLORS.text, 'semibold', width - 16).textAlignHorizontal = 'CENTER';
  return action;
}

function billingWindow(board, spec, x, y) {
  const screen = frame('Screen / ' + spec.id + ' / ' + spec.title, x, y, BILLING.w, BILLING.h, BILLING.surface, 14);
  board.appendChild(screen);
  historyStroke(screen, '#FFFFFF', .12);
  createBareSystemControls(screen);
  text('Window Title', screen, spec.windowTitle || (spec.browser ? 'Glance · 安全结账' : 'Glance · 账户'),
    166, 14, 12, COLORS.secondary, 'medium', 308, 'CENTER');
  rect('Titlebar Divider', screen, 0, 47, 640, 1, '#FFFFFF').opacity = .07;
  const family = billingLayout(spec);
  const centered = !['management', 'task', 'ledger'].includes(family);
  const focus = family === 'center';
  const width = family === 'auth' ? 360 : ['center', 'offer', 'receipt'].includes(family) ? 432 : 512;
  const left = (640 - width) / 2;
  const back = billingAction(screen, '‹  返回', 24, 60, 80, false, 'Back');
  back.fills = []; back.strokes = [];
  if (!spec.back) back.visible = false;
  if (focus) {
    const good = spec.tone ? spec.tone === 'good'
      : /^(paidPro|renewPaid|trial$|creditsPaid|freeCredits|taskDone|trialDone|taskRefund|trialRefund)/.test(spec.id);
    const caution = spec.tone ? spec.tone === 'caution'
      : /^(insufficient|paymentFailed|trialExpired|cancelled)/.test(spec.id);
    const mark = frame('Status Mark', 296, 86, 48, 48,
      good ? '#1A2B23' : caution ? '#30241D' : COLORS.surface, 24);
    screen.appendChild(mark);
    historyIcon(mark, spec.icon || (good ? 'check' : caution ? 'warning' : spec.id.startsWith('email') ? 'file' : spec.id === 'free' ? 'focus' : 'tasks'),
      13, 13, 22, good ? COLORS.success : caution ? COLORS.accent : COLORS.secondary);
  }
  const headingY = focus ? 152 : 110;
  text('Heading', screen, spec.title, centered ? 64 : left, headingY, 25, COLORS.text, 'semibold', centered ? 512 : width,
    centered ? 'CENTER' : 'LEFT');
  const subtitle = text('Subtitle', screen, spec.subtitle || '', centered ? 84 : left, headingY + 40, 12, COLORS.secondary, 'regular', centered ? 472 : width,
    centered ? 'CENTER' : 'LEFT');
  subtitle.textAutoResize = 'HEIGHT'; subtitle.lineHeight = { unit: 'PIXELS', value: 19 };
  const body = billingStack(screen, 'Content', left, focus ? 230 : 191, width, 10);
  billingContexts.set(body.id, { family, centerText: centered && family !== 'receipt' });
  const footer = text('Footer Note', screen, spec.note || '', 40, 578, 11,
    '#AAA4A0', 'regular', 560, centered ? 'CENTER' : 'LEFT');
  footer.textAutoResize = 'HEIGHT'; footer.lineHeight = { unit: 'PIXELS', value: 17 };
  return { screen, body, back, actions: [], family, centered };
}

function billingAuth(ref, spec, links) {
  const { body } = ref;
  body.y = 216; body.itemSpacing = 12;
  const google = billingAction(body, spec.actions[0][0], 0, 0, 360, false);
  links.push([google, spec.actions[0][1]]); ref.actions.push(google);
  billingText(body, 'Email Separator', '或使用邮箱', 11, COLORS.secondary, 'regular', 360);
  const inputGroup = billingStack(body, 'Email Field', 0, 0, 360, 6);
  billingText(inputGroup, 'Email Label', '邮箱地址', 12, COLORS.text, 'medium', 360).textAlignHorizontal = 'LEFT';
  const input = frame('Input / Email', 0, 0, 360, 44, COLORS.surface, 8);
  inputGroup.appendChild(input); historyStroke(input, '#FFFFFF', .18);
  text('Email Placeholder', input, 'you@example.com', 14, 12, 13, COLORS.secondary, 'regular', 332);
  const email = billingAction(body, spec.actions[1][0], 0, 0, 360, true);
  links.push([email, spec.actions[1][1]]); ref.actions.push(email);
  billingText(body, 'Login Helper', spec.id === 'loginPro' ? '登录后继续确认订单，不会立即扣款。' : '首次注册赠送 20 点。', 12, COLORS.secondary, 'regular', 360);
}

function billingFooterActions(ref, spec, links) {
  const centered = ref.centered;
  spec.actions.forEach(([label, target], index) => {
    const primary = index === 0;
    const paired = spec.actions.length > 1;
    // Focused decisions have a single central CTA and a quiet secondary link.
    // Structured desktop forms keep Cancel left, primary action on the right.
    const width = centered ? primary ? 320 : 304 : paired ? primary ? 272 : 224 : 272;
    const x = centered ? (640 - width) / 2 : primary ? 640 - 64 - width : 64;
    const y = centered ? primary ? 500 : 544 : 512;
    const action = billingAction(ref.screen, label, x, y, width, primary);
    if (centered && !primary) {
      action.resize(width, 28); action.fills = []; action.strokes = [];
      action.findOne(child => child.name === 'Label').fills = [fill(COLORS.secondary)];
    }
    ref.actions.push(action); if (target) links.push([action, target]);
  });
}

async function generatePricingFlows() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === PRICING_FLOW_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Pricing + Credits Flow already exists; selected it. Manual edits preserved.' });
    return;
  }
  const specs = [];
  const add = (id, group, title, subtitle, render, actions, extra = {}) => {
    specs.push({ id, group, title, subtitle, render, actions, section: group, ...extra });
  };
  const card = billingCard, row = billingRow;
  const hint = (p, value) => billingText(p, 'Explanation', value, 12, COLORS.secondary, 'regular', p.width);
  const balance = (p, amount, detail = '长期有效 · 同一账户的设备共用') => card(p, amount + ' 点', detail, { large: true, accent: true });
  const account = (p, name, email) => { card(p, name, email); };

  add('free', '01 / 账户与试用', '让 Glance 成为日常工具', '基础预览免费使用，随时体验完整本地工具。', p => {
    card(p, '免费版', '基础图片、视频与文件预览。', { accent: true });
    card(p, '先体验，再决定', '14 天完整 Pro 试用；试用结束后继续使用基础预览。');
    hint(p, '云端 Widget 独立按次计费，免费版也可以充值使用。');
  }, [['开始 14 天试用', 'login'], ['查看 Pro', 'plans']], { note: '基础预览无需登录 · 登录后领取 20 点新用户赠送' });

  add('login', '01 / 账户与试用', '登录 Glance', '同步软件授权、设备和点数钱包。', p => {
    card(p, '欢迎使用 Glance', '首次注册赠送 20 点；每个账户仅领取一次。', { accent: true });
    const email = card(p, '邮箱地址', 'you@example.com');
    email.name = 'Input / Email';
    hint(p, '通过邮件中的安全链接登录。已有账户的点数与任务会自动恢复。');
  }, [['使用 Google 登录', 'trial'], ['发送邮箱登录链接', 'emailSent']], { back: 'free', note: '继续即表示你同意服务条款与隐私政策。' });

  add('emailSent', '01 / 账户与试用', '查看你的邮箱', '登录链接已发送至 you@example.com。', p => {
    card(p, '打开邮件中的登录链接', '完成验证后返回 Glance，继续本次操作。', { accent: true });
    hint(p, '没有收到？检查垃圾邮件，或确认邮箱地址是否正确。');
  }, [['重新发送', 'emailSent'], ['更换邮箱', 'login']], { back: 'login', note: '验证成功后自动返回 Glance。', extraLinks: [['邮件验证完成 →', 'trial']] });

  add('trial', '01 / 账户与试用', 'Pro 试用已开启', '还有 14 天，可以完整体验本地效率工具。', p => {
    card(p, 'Glance Pro · 试用中', '无需绑定支付方式，到期不会自动扣款。', { accent: true });
    row(p, '试用点数', '20 点');
    row(p, '本地 Pro 功能', '不限次数 · 不扣点');
    row(p, '设备数量', '同一用户 2 台 Mac');
    hint(p, '图片对比、批量处理、压缩转换、OCR 与视频增强操作。');
  }, [['¥99 买断 Pro', 'orderPro'], ['继续体验', 'quote20']], { back: 'free', note: '首发前 30 天 ¥99，之后 ¥149。', extraLinks: [['试用到期 →', 'trialExpired']] });

  add('trialExpired', '01 / 账户与试用', '试用结束，文件依然可用', '升级 Pro 继续使用完整本地工具，也可以保留免费版。', p => {
    card(p, '完整本地工具已暂停', '图片对比、批量处理等 Pro 操作需要软件授权。');
    card(p, '基础预览和钱包继续可用', '已有文件、结果与导出不受影响；云端 Widget 仍按点数使用。', { accent: true });
    row(p, '点数余额', '20 点 · 长期有效');
  }, [['¥99 买断 Pro', 'orderPro'], ['继续使用免费版', 'free']], { back: 'free' });

  add('plans', '02 / 软件购买', '一次购买，长期使用', '本地效率工具买断，云端任务按需充值。', p => {
    card(p, 'Glance Pro  ¥99', '首发价 · 前 30 天有效 · 正式价 ¥149', { large: true, accent: true });
    row(p, '完整本地工具 / 2 台 Mac', '包含');
    row(p, '首次功能更新', '12 个月');
    row(p, '购买赠送', '100 点 · 仅赠送一次');
    hint(p, '更新期结束，已有版本继续使用。以后可自愿 ¥59 续购一年功能更新，不自动续费。');
  }, [['¥99 买断 Pro', 'loginPro'], ['免费试用 14 天', 'login']], { back: 'free' });

  add('loginPro', '02 / 软件购买', '登录后购买 Pro', '授权与赠送点数会绑定到你的 Glance 账户。', p => {
    card(p, 'Glance Pro · ¥99', '首发买断价 · 2 台 Mac · 购买赠送 100 点', { accent: true });
    card(p, '邮箱地址', 'you@example.com').name = 'Input / Email';
    hint(p, '登录后回到确认订单；软件授权与点数将保留在同一账户中。');
  }, [['使用 Google 继续', 'orderPro'], ['发送邮箱登录链接', 'emailSentPro']], { back: 'plans', note: '继续即表示你同意服务条款与隐私政策。' });
  add('emailSentPro', '02 / 软件购买', '查看你的邮箱', '登录链接已发送至 you@example.com。', p => {
    card(p, '验证后继续购买 Pro', '完成邮件验证后返回 Glance 的订单确认页。', { accent: true });
    hint(p, '验证邮箱不会扣款；购买前仍需要你确认订单并完成支付。');
  }, [['重新发送', 'emailSentPro'], ['更换邮箱', 'loginPro']], { back: 'loginPro', note: '登录验证成功后自动返回原来的购买流程。', extraLinks: [['邮件验证完成 →', 'orderPro']] });

  const orderBody = (p, renewal = false) => {
    account(p, 'Lin · 已登录', 'lin@example.com');
    row(p, '商品', renewal ? 'Pro 功能更新 · 1 年' : 'Glance Pro · 买断');
    row(p, renewal ? '更新时长' : '包含', renewal ? '付款当天起 12 个月' : '2 台 Mac · 12 个月更新');
    row(p, renewal ? '附赠点数' : '购买赠送', renewal ? '无' : '100 点');
    row(p, '本次支付', renewal ? '¥59' : '¥99', COLORS.accent);
    hint(p, '在浏览器完成支付后，软件授权自动同步到此账户。');
  };
  add('orderPro', '02 / 软件购买', '确认购买 Pro', '一次付费，无自动续费。', p => orderBody(p),
    [['前往浏览器支付 ¥99', 'checkoutPro'], ['暂不购买', 'plans']], { back: 'plans', note: '点数按云端任务消耗；买断授权不包含无限云端用量。' });

  const checkoutBody = (p, item, amount, detail) => {
    card(p, item, detail, { accent: true });
    row(p, '支付账户', 'lin@example.com');
    row(p, '订单状态', '待支付');
    row(p, '应付金额', amount, COLORS.accent);
    hint(p, '完成支付后返回 Glance。支付方式在安全收银台中选择。');
  };
  add('checkoutPro', '02 / 软件购买', '完成你的购买', 'Glance 官方结账', p => checkoutBody(p, 'Glance Pro', '¥99', '买断使用权 · 2 台 Mac · 赠送 100 点'),
    [['继续支付 ¥99', 'paidPro'], ['取消订单', 'cancelled']], { browser: true, back: 'orderPro', note: '设计示意：收银台与支付方式以最终接入渠道为准。', extraLinks: [['支付失败 →', 'paymentFailed'], ['到账确认中 →', 'paymentPending']] });

  add('paidPro', '02 / 软件购买', '支付成功，Pro 已就绪', '授权与赠送点数已同步到 lin@example.com。', p => {
    card(p, 'Glance Pro · 已购买', '一次购买，长期使用已获得的版本。', { success: true });
    row(p, '本次支付', '¥99'); row(p, '购买赠送', '+100 点', COLORS.success);
    row(p, '当前余额', '120 点'); hint(p, '如果没有自动返回，请点击下方按钮打开 Glance。');
  }, [['打开 Glance', 'pro'], ['查看订单', 'pro']], { browser: true, note: '支付确认后再显示成功；返回应用不需要重新登录。' });

  const proBody = (p, renewed = false) => {
    card(p, 'Glance Pro · 已激活', renewed ? '功能更新已续购，当前授权继续有效。' : '买断授权 · lin@example.com', { accent: true });
    row(p, '功能更新', renewed ? '续费日起 12 个月' : '购买日起 12 个月');
    row(p, '已激活设备', '1 / 2 台 Mac'); row(p, '点数余额', '120 点');
    hint(p, '已有版本长期可用；本地操作不限次数，不消耗点数。');
  };
  add('pro', '03 / 授权管理', '账户与授权', '你的软件授权和点数分别管理。', p => proBody(p),
    [['打开点数钱包', 'wallet120'], ['管理设备', 'devices']], { extraLinks: [['更新期已结束 →', 'updateExpired']] });

  add('devices', '03 / 授权管理', '你的 Mac', '同一用户可同时激活 2 台 Mac，可自行释放设备。', p => {
    card(p, 'MacBook Pro · 当前设备', '已激活 · 最近使用：今天', { accent: true });
    card(p, '还有 1 个设备名额', '在另一台 Mac 下载 Glance，登录同一账户即可激活。');
    hint(p, '换机时可自行释放旧设备，不会删除文件或点数。');
  }, [['返回账户', 'pro']], { back: 'pro', extraLinks: [['已激活两台设备 →', 'devicesFull']] });
  add('devicesFull', '03 / 授权管理', '设备名额已用满', '先释放一台旧设备，再激活新的 Mac。', p => {
    card(p, 'MacBook Pro · 当前设备', '已激活 · 最近使用：今天', { accent: true });
    card(p, 'Mac mini', '已激活 · 最近使用：昨天');
    hint(p, '释放设备不删除该设备上的文件，也不影响账户里的点数。');
  }, [['释放 Mac mini', 'deviceReleased'], ['返回账户', 'pro']], { back: 'devices' });
  add('deviceReleased', '03 / 授权管理', '已释放一台设备', '现在可以在另一台 Mac 登录 Glance。', p => {
    card(p, 'MacBook Pro · 当前设备', '已激活', { accent: true }); row(p, '设备名额', '1 / 2 台');
    hint(p, '原 Mac mini 上的本地文件保留，Pro 功能需要重新激活后使用。');
  }, [['完成', 'pro']], { back: 'pro' });
  add('updateExpired', '03 / 授权管理', '继续使用，更新由你决定', '功能更新期已结束，已获得的版本仍可使用。', p => {
    card(p, 'Glance Pro · 买断授权有效', '本地 Pro 功能、现有文件和点数钱包照常使用。', { accent: true });
    card(p, '再获得一年功能更新  ¥59', '从续费当天起计算 12 个月，不补收之前的费用。');
    hint(p, '已购版本的维护与安全修复不要求购买功能更新。');
  }, [['¥59 续购一年更新', 'renewOrder'], ['继续使用当前版本', 'pro']], { back: 'pro' });
  add('renewOrder', '03 / 授权管理', '续购一年功能更新', '自愿购买，不自动续费。', p => orderBody(p, true),
    [['前往浏览器支付 ¥59', 'renewCheckout'], ['暂不续购', 'updateExpired']], { back: 'updateExpired' });
  add('renewCheckout', '03 / 授权管理', '续购功能更新', 'Glance 官方结账', p => checkoutBody(p, 'Pro 功能更新 · 1 年', '¥59', '从付款当天起计算 · 保留买断授权'),
    [['继续支付 ¥59', 'renewPaid'], ['返回 Glance', 'updateExpired']], { browser: true, back: 'renewOrder' });
  add('renewPaid', '03 / 授权管理', '更新期已延长', '授权已同步，可以返回 Glance 获取新功能。', p => {
    card(p, '新增 12 个月功能更新', '从本次续费当天开始计算。', { success: true });
    row(p, '本次支付', '¥59'); row(p, '附赠点数', '无'); hint(p, '软件买断授权和已有点数保持有效。');
  }, [['打开 Glance', 'renewedPro']], { browser: true });
  add('renewedPro', '03 / 授权管理', '账户与授权', '一年功能更新已续购。', p => proBody(p, true),
    [['打开点数钱包', 'wallet120'], ['管理设备', 'devices']], { back: 'pro' });

  // Each selectable package has a matching order, success and balance specimen.
  const wallet = (amount, origin = 'pro') => add('wallet' + amount, '04 / 点数钱包', '点数钱包', '只为你使用的云端任务付费。', p => {
    balance(p, amount);
    card(p, '充值点数长期有效', '软件授权与点数独立。免费版也可以充值、使用 Widget。');
    row(p, '换算', '¥1 = 10 点'); row(p, '本地操作', '不消耗点数');
  }, [['充值点数', amount === 20 ? 'topup20_300' : amount === 120 ? 'topup120_300' : null], ['消费记录', 'ledger' + amount]], { back: amount === 20 || amount === 120 ? origin : null });
  wallet(120); wallet(20, 'trial');
  const topup = (before, pack, afterTarget) => {
    const id = 'topup' + before + '_' + pack;
    add(id, before === 2 ? '06 / 余额不足与恢复' : '04 / 点数钱包', '按需充值，没有订阅', '充值点数长期有效，所有云端 Widget 共用。', (p, refs, register) => {
      row(p, '当前余额', before + ' 点');
      const optionWidth = (p.width - 24) / 3;
      const packs = frame('Recharge Packages', 0, 0, p.width, 124, null);
      packs.layoutMode = 'HORIZONTAL'; packs.itemSpacing = 12;
      packs.primaryAxisSizingMode = packs.counterAxisSizingMode = 'FIXED';
      p.appendChild(packs);
      [100, 300, 1000].forEach(value => {
        const option = billingStack(packs, 'Package / ' + value, 0, 0, optionWidth, 8, 16,
          value === pack ? COLORS.accentSoft : COLORS.surface);
        option.resize(optionWidth, 124); option.primaryAxisSizingMode = 'FIXED';
        option.primaryAxisAlignItems = 'CENTER'; option.counterAxisAlignItems = 'CENTER';
        historyStroke(option, value === pack ? COLORS.accent : '#FFFFFF', value === pack ? .7 : .1);
        billingText(option, 'Points', value.toLocaleString('en-US') + ' 点', 23,
          value === pack ? COLORS.accent : COLORS.text, 'semibold', optionWidth - 32);
        billingText(option, 'Price', '¥' + (value / 10), 14, COLORS.secondary, 'medium', optionWidth - 32);
        register(option, 'topup' + before + '_' + value);
      });
      row(p, '本次充值', '+' + pack + ' 点', COLORS.accent);
      row(p, '到账后余额', (before + pack) + ' 点');
      hint(p, before === 2 ? '付款成功后返回原任务；图片与输入会保留，不会自动提交。' : '按需购买，无自动续费。点数仅在提交云端任务时扣除。');
    }, [['前往浏览器支付 ¥' + (pack / 10), 'creditsCheckout' + before + '_' + pack], ['暂不充值', before === 2 ? 'insufficient' : 'wallet' + before]],
    { back: before === 2 ? 'insufficient' : 'wallet' + before });
    add('creditsCheckout' + before + '_' + pack, before === 2 ? '06 / 余额不足与恢复' : '04 / 点数钱包', '充值 ' + pack + ' 点', 'Glance 官方结账', p => {
      checkoutBody(p, 'Glance 点数 · ' + pack + ' 点', '¥' + (pack / 10), '长期有效 · 到账后余额 ' + (before + pack) + ' 点');
    }, [['继续支付 ¥' + (pack / 10), 'creditsPaid' + before + '_' + pack], ['返回 Glance', id]], { browser: true, back: id });
    add('creditsPaid' + before + '_' + pack, before === 2 ? '06 / 余额不足与恢复' : '04 / 点数钱包', '充值成功，已到账', '点数已同步到 lin@example.com。', p => {
      card(p, '+' + pack + ' 点', '已完成充值 · ¥' + (pack / 10), { large: true, success: true });
      row(p, '充值前余额', before + ' 点'); row(p, '当前余额', (before + pack) + ' 点');
      hint(p, before === 2 ? '返回原任务后，再确认费用并提交。' : '返回 Glance，即可使用云端 Widget。');
    }, [[before === 2 ? '返回原任务' : '打开点数钱包', afterTarget]], { browser: true });
  };
  [100, 300, 1000].forEach(pack => {
    topup(120, pack, 'wallet' + (120 + pack)); wallet(120 + pack);
    add('ledger' + (120 + pack), '04 / 点数钱包', '点数记录', '每一次到账与消耗，都有记录。', p => {
      balance(p, 120 + pack);
      row(p, '今天 · 点数充值 ¥' + pack / 10, '+' + pack, COLORS.success);
      row(p, '今天 · 购买 Pro 赠送', '+100', COLORS.success);
      row(p, '今天 · 新用户赠送', '+20', COLORS.success);
    }, [['返回钱包', 'wallet' + (120 + pack)]], { back: 'wallet' + (120 + pack) });
  });
  // Free accounts use the same packages without purchasing the software first.
  [100, 300, 1000].forEach(pack => topup(20, pack, 'freeCredits' + pack));
  [100, 300, 1000].forEach(pack => add('freeCredits' + pack, '04 / 点数钱包', '点数已准备好', '免费版也可以直接使用云端 Widget。', p => {
    balance(p, 20 + pack); row(p, '软件授权', '免费版');
    hint(p, '本次充值不会购买或开启 Pro；点数仅用于云端任务。');
  }, [['返回账户', 'free']], { back: 'free' }));
  [12, 20, 120, 412].forEach(amount => add('ledger' + amount, '04 / 点数钱包', '点数记录', '赠送、充值与消费分别标记。', p => {
    balance(p, amount);
    if (amount === 120 || amount === 412) row(p, '今天 · 购买 Pro 赠送', '+100', COLORS.success);
    if (amount === 412) row(p, '今天 · 点数充值 ¥30', '+300', COLORS.success);
    if (amount === 412 || amount === 12) row(p, '今天 · 高清放大', '−8');
    row(p, '今天 · 新用户赠送', '+20', COLORS.success);
  }, [['返回钱包', 'wallet' + amount]], { back: 'wallet' + amount }));
  add('ledger', '05 / Widget 扣点与退点', '点数记录', '任务失败退回的点数，会单独显示。', p => {
    balance(p, 420);
    row(p, '高清放大 · 系统失败退点', '+8', COLORS.success);
    row(p, '高清放大 · 任务提交', '−8');
    row(p, '点数充值 · ¥30', '+300', COLORS.success);
    row(p, '购买 Pro / 新用户赠送', '+120', COLORS.success);
  }, [['返回钱包', 'wallet420']], { back: 'wallet420' });

  const quote = (before, target) => add('quote' + before, '05 / Widget 扣点与退点', '提交高清放大任务', '使用当前图片生成高清版本。', p => {
    card(p, '高清放大', '输入：portrait.png · 输出：高清图片');
    row(p, '本次费用', '8 点', COLORS.accent); row(p, '当前余额', before + ' 点');
    row(p, '提交后余额', (before - 8) + ' 点');
    hint(p, '确认提交后扣点。系统失败或超时且无可用结果，自动退回点数。');
  }, [['确认提交 · 8 点', target], ['取消', before === 20 ? 'trial' : 'wallet' + before]], { back: before === 20 ? 'trial' : 'wallet' + before, note: '尚未开始执行的任务可取消退点；开始执行后取消不退点。' });
  quote(420, 'running'); quote(20, 'runningTrial');
  const taskState = (id, before, state, target) => add(id, '05 / Widget 扣点与退点',
    state === 'running' ? '高清放大进行中' : state === 'refund' ? '任务失败，8 点已退回' : '高清图片已生成',
    state === 'running' ? '可以关闭窗口，任务会在后台继续。' : state === 'refund' ? '处理服务暂时不可用，没有产生可用结果。' : '结果已保留，可以返回图片窗口查看。', p => {
      card(p, state === 'running' ? '正在处理 portrait.png' : state === 'refund' ? '点数已自动退回钱包' : 'portrait_upscaled.png',
        state === 'running' ? '已扣 8 点 · 内部重试不重复扣费' : state === 'refund' ? '原扣费与退点均可在记录中查看。' : '本次消耗 8 点', { success: state !== 'running', accent: state === 'running' });
      row(p, '当前余额', (state === 'refund' ? before : before - 8) + ' 点');
      hint(p, state === 'running' ? '任务开始执行后，主动取消不退点。' : state === 'refund' ? '再次提交会作为新任务，重新确认费用。' : '本地查看、比较与导出结果不再扣点。');
    }, state === 'running' ? [['查看完成状态', target + 'Done'], ['查看失败退点', target + 'Refund']] :
      state === 'refund' ? [['重新提交 · 8 点', id === 'trialRefund' ? 'quote20' : 'quote420'], ['查看点数记录', id === 'trialRefund' ? 'ledger20' : 'ledger']] : [['完成', id === 'trialDone' ? 'wallet12' : 'wallet412']],
    { note: state === 'running' ? '你可以继续浏览其他图片，任务会在后台运行。' : '每笔费用与退点都可以在点数记录中查看。' });
  taskState('running', 420, 'running', 'task'); taskState('taskDone', 420, 'success'); taskState('taskRefund', 420, 'refund');
  taskState('runningTrial', 20, 'running', 'trial'); taskState('trialDone', 20, 'success'); taskState('trialRefund', 20, 'refund');
  for (const [id, prefix, amount] of [['running', 'task', 420], ['runningTrial', 'trial', 20]]) {
    const spec = specs.find(item => item.id === id);
    spec.actions = [['返回图片', null], ['取消任务', 'cancelTask' + amount]];
    spec.extraLinks = [['任务完成 →', prefix + 'Done'], ['失败自动退点 →', prefix + 'Refund']];
    add('cancelTask' + amount, '05 / Widget 扣点与退点', '取消正在执行的任务？', '此任务已经开始执行，取消后不会退回 8 点。', p => {
      card(p, '高清放大 · 执行中', '取消后，当前处理结果可能无法保留。');
      row(p, '本次已扣', '8 点'); row(p, '当前余额', (amount - 8) + ' 点');
      hint(p, '如果是系统失败或超时且没有可用结果，系统会自动退点。');
    }, [['继续等待', id], ['确认取消', 'cancelledTask' + amount]], { back: id });
    add('cancelledTask' + amount, '05 / Widget 扣点与退点', '任务已取消', '执行开始后主动取消，本次点数不退回。', p => {
      card(p, '高清放大 · 已取消', '原始图片与任务输入仍保留。');
      row(p, '本次消耗', '8 点'); row(p, '当前余额', (amount - 8) + ' 点');
    }, [['查看钱包', amount === 20 ? 'wallet12' : 'wallet412']]);
  }
  wallet(412); wallet(12, 'trial');
  add('insufficient', '06 / 余额不足与恢复', '还差 6 点', '高清放大需要 8 点，你当前有 2 点。', p => {
    card(p, '任务尚未提交', '图片与输入保留，充值后可回来继续。', { accent: true });
    row(p, '本次费用', '8 点'); row(p, '当前余额', '2 点');
    hint(p, '没有创建任务，也没有扣点。充值完成后仍需要你确认提交。');
  }, [['充值并返回此任务', 'topup2_300'], ['暂不处理', 'free']], { note: '独立状态示例：此账户起始余额为 2 点。' });
  [100, 300, 1000].forEach(pack => {
    topup(2, pack, 'resume' + pack);
    add('resume' + pack, '06 / 余额不足与恢复', '已返回原任务', 'portrait.png 与任务输入已保留。', p => {
      card(p, '高清放大', '准备提交 · 尚未扣点', { accent: true });
      row(p, '当前余额', (2 + pack) + ' 点'); row(p, '本次费用', '8 点'); row(p, '提交后余额', (pack - 6) + ' 点');
      hint(p, '请再次确认费用。充值不会自动执行任务。');
    }, [['确认提交 · 8 点', 'resumedRunning' + pack], ['暂不提交', 'resumedWallet' + pack]]);
    add('resumedRunning' + pack, '06 / 余额不足与恢复', '任务已提交', '高清放大正在后台处理中。', p => {
      card(p, '正在处理 portrait.png', '本次扣除 8 点，不重复扣费。', { accent: true });
      balance(p, pack - 6);
    }, [['查看钱包', 'spentWallet' + pack]]);
    add('resumedWallet' + pack, '06 / 余额不足与恢复', '点数钱包', '任务尚未提交，充值点数已到账。', p => balance(p, pack + 2), [['返回原任务', 'resume' + pack]]);
    add('spentWallet' + pack, '06 / 余额不足与恢复', '点数钱包', '点数已按本次任务费用扣除。', p => {
      balance(p, pack - 6); row(p, '本次充值', '+' + pack, COLORS.success); row(p, '高清放大 · 已提交', '−8');
    }, [['查看任务', 'resumedRunning' + pack]]);
  });

  add('paymentPending', '07 / 支付异常', '正在确认付款结果', '如果已经付款，请勿重复支付。', p => {
    card(p, '订单确认中', '银行或支付渠道的确认可能稍有延迟。', { accent: true });
    row(p, '订单', 'Glance Pro · ¥99');
    hint(p, '确认到账前不会显示已激活。你可以稍后回到这里继续查询。');
  }, [['重新查询付款结果', 'paymentPending'], ['返回账户', 'free']], { browser: true, note: '确认成功后自动更新状态。', extraLinks: [['到账确认成功 →', 'paidPro']] });
  add('paymentFailed', '07 / 支付异常', '支付未完成', '本次没有激活 Pro，也没有发放购买赠送点数。', p => {
    card(p, '请重试支付', '订单保留。已扣款但状态未更新时，先查询付款结果。');
    row(p, '商品', 'Glance Pro'); row(p, '待支付', '¥99');
  }, [['重新支付 ¥99', 'checkoutPro'], ['我已付款，查询结果', 'paymentPending']], { browser: true, back: 'orderPro' });
  add('cancelled', '07 / 支付异常', '已取消本次购买', '可以继续使用 Glance，稍后再决定。', p => {
    card(p, '软件授权保持原状态', '没有新增 Pro 授权，也没有赠送购买点数。');
    hint(p, '如果已完成扣款，请先查询付款结果，避免重复支付。');
  }, [['返回 Glance', 'free'], ['查询付款结果', 'paymentPending']], { browser: true });

  // A readable overview precedes the screen grid. Navigation stays inside Figma.
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const width = BILLING.columns * BILLING.w + (BILLING.columns - 1) * BILLING.gap;
  const board = frame(PRICING_FLOW_FRAME, maxX + 196, 0, width, 800, null);
  board.clipsContent = false; figma.currentPage.appendChild(board);
  text('Board Title', board, 'Glance / 软件买断与点数充值 / Refined', 0, 0, 32, COLORS.text, 'semibold', width);
  text('Board Summary', board, '买断 ¥99（首发）/ ¥149（正式），功能更新自愿续购 ¥59，充值 ¥1 = 10 点。', 0, 56, 16, COLORS.secondary, 'regular', width);
  text('Prototype Guide', board, '从流程入口点击体验。macOS 与浏览器分别标记；金额变体均有对应订单与到账结果。示例 Widget 价格不修改实际定价。',
    0, 92, 13, COLORS.secondary, 'regular', width);
  const routes = [
    ['软件购买', [['了解 Pro', 'plans'], ['登录与确认订单', 'loginPro'], ['浏览器支付', 'checkoutPro'], ['支付成功', 'paidPro'], ['返回 Glance 激活', 'pro']]],
    ['点数充值', [['点数钱包', 'wallet120'], ['选择充值包', 'topup120_300'], ['浏览器支付', 'creditsCheckout120_300'], ['到账确认', 'creditsPaid120_300'], ['返回钱包', 'wallet420']]],
    ['Widget 消费', [['确认费用', 'quote420'], ['提交并扣点', 'running'], ['查看结果', 'taskDone'], ['失败自动退点', 'taskRefund'], ['查看消费记录', 'ledger']]],
    ['余额不足', [['保留图片与输入', 'insufficient'], ['充值点数', 'topup2_300'], ['确认到账', 'creditsPaid2_300'], ['返回任务并确认', 'resume300'], ['提交并扣点', 'resumedRunning300']]]
  ];
  const links = [];
  routes.forEach(([title, steps], i) => {
    const y = 148 + i * 88;
    text('Flow / ' + title, board, title, 0, y + 20, 16, COLORS.accent, 'semibold', 184);
    const stepWidth = (width - 208 - 4 * 32) / 5;
    steps.forEach(([label, target], index) => {
      const x = 208 + index * (stepWidth + 32);
      const step = billingStack(board, 'Flow Step / ' + label, x, y, stepWidth, 0, 16, COLORS.surface);
      historyStroke(step, '#FFFFFF', .09);
      billingText(step, 'Label', label, 14, COLORS.text, 'medium', stepWidth - 32).textAlignHorizontal = 'CENTER';
      if (index < steps.length - 1) historyIcon(board, 'chevron', x + stepWidth + 9, y + 24, 14, COLORS.muted);
      links.push([step, target]);
    });
  });
  text('Review Note', board, '点击流程节点打开对应窗口。完成与失败为不同分支，可用窗口下方的橙色状态入口切换。所有操作均为原型，不会发起真实交易。',
    0, 508, 12, COLORS.muted, 'regular', width);

  const refs = new Map();
  let groupY = 570;
  const groups = [...new Set(specs.map(spec => spec.group))];
  for (const group of groups) {
    const members = specs.filter(spec => spec.group === group);
    text('Group / ' + group, board, group, 0, groupY, 22, COLORS.text, 'semibold', width);
    members.forEach((spec, index) => {
      const x = (index % BILLING.columns) * (BILLING.w + BILLING.gap);
      const y = groupY + 52 + Math.floor(index / BILLING.columns) * (BILLING.h + 64);
      const ref = billingWindow(board, spec, x, y);
      refs.set(spec.id, ref);
      if (ref.family === 'auth') billingAuth(ref, spec, links);
      else spec.render(ref.body, refs, (source, target) => links.push([source, target]));
      if (spec.back) links.push([ref.back, spec.back]);
      if (ref.family !== 'auth') billingFooterActions(ref, spec, links);
      (spec.extraLinks || []).forEach(([label, target], i) => {
        const link = text('Prototype State / ' + spec.id + ' / ' + label, board, label,
          x + 312 + i * 132, y + 612, 10, COLORS.accent, 'medium', 128);
        links.push([link, target]);
      });
      text('Screen Caption / ' + spec.id, board, spec.id + ' · ' + spec.title, x, y + 612, 11, COLORS.muted, 'regular', BILLING.w);
    });
    groupY += 52 + Math.ceil(members.length / BILLING.columns) * (BILLING.h + 64) + 36;
  }
  board.resize(width, groupY);
  for (const [source, targetID] of links) {
    const target = refs.get(targetID);
    if (!target) throw new Error('Pricing prototype target is missing: ' + targetID);
    const reactions = [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: target.screen.id,
      navigation: 'NAVIGATE', resetScrollPosition: true, transition: null }] }];
    if (typeof source.setReactionsAsync === 'function') await source.setReactionsAsync(reactions);
    else source.reactions = reactions;
  }
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Pricing + Credits Flow / Refined: ' + specs.length + ' editable states with centered welcome / pricing / result layouts and structured account / order / ledger layouts. Previous board preserved.' });
}

// PRD v0.4 billing storyboard (docs/glance-pricing-prd.md). Review only: no
// checkout, wallet or app state is modified. Amounts are examples; production
// prices come from Admin.
const PRICING_PRD_FRAME = 'Pricing & Credits / PRD v0.4 Flow';
const PRD_WINDOWS = {
  launch: 'Glance',
  sheet: 'portrait.png · 图片窗口',
  toast: 'portrait.png · 提示',
  tasks: 'Glance · 任务中心',
  account: 'Glance · 账户',
  pancake: 'Pancake 收银台 · 第三方页面',
  web: 'glancepreview.com · 支付返回'
};
const PRD_PACKS = {
  CNY: [['120 点', '¥12'], ['330 点', '¥30'], ['1,200 点', '¥98']],
  USD: [['120 点', '$2.99'], ['330 点', '$4.99'], ['1,200 点', '$14.99']]
};
const PRD_ORDER = 'GL20261016A7K2';

function prdPacks(parent, currency, selected = 1) {
  const width = parent.width;
  const optionWidth = (width - 24) / 3;
  const packs = frame('Recharge Packages', 0, 0, width, 88, null);
  packs.layoutMode = 'HORIZONTAL'; packs.itemSpacing = 12;
  packs.primaryAxisSizingMode = packs.counterAxisSizingMode = 'FIXED';
  packs.clipsContent = false;
  parent.appendChild(packs);
  PRD_PACKS[currency].forEach(([points, price], index) => {
    const active = index === selected;
    const option = billingStack(packs, 'Package / ' + points, 0, 0, optionWidth, 6, 14,
      active ? COLORS.accentSoft : COLORS.surface);
    option.resize(optionWidth, 88); option.primaryAxisSizingMode = 'FIXED';
    option.primaryAxisAlignItems = 'CENTER'; option.counterAxisAlignItems = 'CENTER';
    historyStroke(option, active ? COLORS.accent : '#FFFFFF', active ? .7 : .1);
    billingText(option, 'Points', points, 20, active ? COLORS.accent : COLORS.text, 'semibold', optionWidth - 28)
      .textAlignHorizontal = 'CENTER';
    billingText(option, 'Price', price, 13, COLORS.secondary, 'medium', optionWidth - 28).textAlignHorizontal = 'CENTER';
  });
  return packs;
}

function prdSegmented(parent, name, options, register) {
  const width = parent.width;
  const control = frame('Segmented / ' + name, 0, 0, width, 36, COLORS.surface, 8);
  control.clipsContent = false;
  historyStroke(control, '#FFFFFF', .1);
  parent.appendChild(control);
  const optionWidth = (width - 8) / options.length;
  options.forEach(([label, target, active], index) => {
    const option = frame('Option / ' + label, 4 + index * optionWidth, 4, optionWidth, 28,
      active ? COLORS.accentSoft : COLORS.surface, 6);
    control.appendChild(option);
    text('Label', option, label, 0, 6, 12, active ? COLORS.accent : COLORS.secondary,
      active ? 'semibold' : 'medium', optionWidth, 'CENTER');
    if (target) register(option, target);
  });
  return control;
}

function prdCheckbox(parent, label, checked, target, register) {
  const row = frame('Checkbox / ' + label, 0, 0, parent.width, 24, null);
  row.clipsContent = false;
  parent.appendChild(row);
  const box = frame('Box', 0, 4, 16, 16, checked ? COLORS.accent : COLORS.surface, 4);
  if (!checked) historyStroke(box, '#FFFFFF', .3);
  row.appendChild(box);
  if (checked) historyIcon(box, 'check', 2, 2, 12, '#21130D');
  text('Label', row, label, 26, 3, 12, COLORS.text, 'medium', parent.width - 26);
  if (target) register(row, target);
  return row;
}

function prdLink(parent, label, target, register) {
  const link = billingText(parent, 'Link / ' + label, label, 12, COLORS.accent, 'medium', parent.width);
  if (target) register(link, target);
  return link;
}

function prdAuth(p, register, o) {
  if (o.code) {
    const row = frame('Input / Code', 0, 0, p.width, 52, null);
    row.clipsContent = false; p.appendChild(row);
    '482917'.split('').forEach((digit, index) => {
      const box = frame('Digit ' + (index + 1), index * 60, 0, 48, 52, COLORS.surface, 8);
      historyStroke(box, o.error ? COLORS.danger : '#FFFFFF', o.error ? .8 : .18);
      row.appendChild(box);
      text('Digit', box, digit, 0, 15, 18, COLORS.text, 'semibold', 48, 'CENTER');
    });
    if (o.error) billingText(p, 'Error', o.error, 12, COLORS.danger, 'medium', p.width);
    const verify = billingAction(p, o.primary, 0, 0, p.width, true);
    register(verify, o.primaryTarget);
    prdLink(p, '重新发送验证码（60 秒后可用）', o.resendTarget, register);
    prdLink(p, '更换邮箱', o.changeTarget, register);
    return;
  }
  const google = billingAction(p, o.google, 0, 0, p.width, false);
  register(google, o.googleTarget);
  billingText(p, 'Email Separator', '或使用邮箱验证码', 11, COLORS.secondary, 'regular', p.width);
  const field = billingStack(p, 'Email Field', 0, 0, p.width, 6);
  billingText(field, 'Email Label', '邮箱地址', 12, COLORS.text, 'medium', p.width).textAlignHorizontal = 'LEFT';
  const input = frame('Input / Email', 0, 0, p.width, 44, COLORS.surface, 8);
  field.appendChild(input); historyStroke(input, '#FFFFFF', .18);
  text('Email Placeholder', input, 'you@example.com', 14, 12, 13, COLORS.secondary, 'regular', p.width - 28);
  const send = billingAction(p, '发送验证码', 0, 0, p.width, true);
  register(send, o.sendTarget);
  billingText(p, 'Login Helper', o.helper, 12, COLORS.secondary, 'regular', p.width);
}

function prdSpecs() {
  const specs = [];
  const add = (group, id, title, subtitle, render, actions, extra = {}) =>
    specs.push({ group, id, title, subtitle, render, actions, ...extra });
  const card = billingCard, row = billingRow;
  const hint = (p, value) => billingText(p, 'Explanation', value, 12, COLORS.secondary, 'regular', p.width);
  const locked = '格式转换、压缩、导出、复制图片、编辑、OCR、Base64。';

  // 01 First launch and trial. The trial starts locally with no account.
  const G1 = '01 / 首次启动与试用';
  add(G1, 'launchTrial', '已开启 14 天完整试用', '无需登录，全部功能可用，到期不会扣款。', p => {
    row(p, '试用剩余', '14 天'); row(p, '本地工具', '全部可用'); row(p, '云端 Widget', '登录后按点数使用');
    hint(p, '试用从首次启动开始计算，记录在钥匙串中，重装应用不会重置。');
  }, [['开始看图', null]], { layout: 'center', windowTitle: PRD_WINDOWS.launch, tone: 'good',
    note: '只提示一次，不打断看图。' });
  add(G1, 'trialEnding', '试用还剩 3 天', '到期后查看、对比、截图和 AI Widget 继续可用。', p => {
    card(p, '到期后需要 Pro 的功能', locked);
    row(p, '文件、结果与点数', '全部保留');
  }, [['了解 Pro', 'proOffer'], ['稍后再说', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet,
    icon: 'info', note: '剩余 3 天和 1 天时，由标题栏旁的试用角标各提示一次。' });
  add(G1, 'trialEnded', '试用已结束', '文件、结果和点数都在，免费功能继续可用。', p => {
    card(p, '继续免费使用', '查看、对比、截图，以及按点数使用 AI Widget。', { accent: true });
    card(p, '需要 Pro', locked);
  }, [['了解 Pro', 'proOffer'], ['继续使用免费版', 'freeLocked']], { layout: 'center',
    windowTitle: PRD_WINDOWS.sheet, tone: 'caution', note: '只在试用结束后的下一次启动出现一次。' });
  add(G1, 'freeLocked', '格式转换需要 Pro', '试用已结束。购买 Pro 后立即恢复全部本地工具。', p => {
    row(p, '当前版本', '免费版');
    row(p, '仍可使用', '查看、对比、截图、AI Widget');
    hint(p, '被锁的入口保留并带锁标记，不会隐藏。点击任意被锁操作都会出现这里。');
  }, [['了解 Pro', 'proOffer'], ['取消', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet,
    tone: 'caution', icon: 'shield' });

  // 02 Sign-in only appears when a cloud Widget or a purchase needs an account.
  const G2 = '02 / 登录：首次使用云端 Widget 或购买时';
  add(G2, 'login', '登录后使用 AI Widget', '新账户赠送 100 点，可以直接运行云端 Widget。', (p, refs, register) =>
    prdAuth(p, register, { google: '使用 Google 登录', googleTarget: 'loginDone', sendTarget: 'codeSent',
      helper: '图片与 Widget 参数保留，登录后自动继续。' }), [],
  { layout: 'auth', windowTitle: PRD_WINDOWS.sheet, note: '继续即表示你同意服务条款与隐私政策。' });
  add(G2, 'codeSent', '输入验证码', '六位验证码已发送到 you@example.com，10 分钟内有效。', (p, refs, register) =>
    prdAuth(p, register, { code: true, primary: '验证并登录', primaryTarget: 'loginDone',
      resendTarget: 'codeSent', changeTarget: 'login' }), [],
  { layout: 'auth', windowTitle: PRD_WINDOWS.sheet, back: 'login', extraLinks: [['验证码错误 →', 'codeError']] });
  add(G2, 'codeError', '输入验证码', '六位验证码已发送到 you@example.com，10 分钟内有效。', (p, refs, register) =>
    prdAuth(p, register, { code: true, error: '验证码不正确，还可以再试 4 次。', primary: '验证并登录',
      primaryTarget: 'loginDone', resendTarget: 'codeSent', changeTarget: 'login' }), [],
  { layout: 'auth', windowTitle: PRD_WINDOWS.sheet, back: 'login', extraLinks: [['次数用完或过期 →', 'codeLocked']] });
  add(G2, 'codeLocked', '请重新获取验证码', '验证码已过期，或尝试次数已用完。', p => {
    hint(p, '同一邮箱 60 秒内只能发送一次，每个网络每小时最多 20 次。');
  }, [['重新发送验证码', 'codeSent'], ['更换邮箱', 'login']], { layout: 'center',
    windowTitle: PRD_WINDOWS.sheet, tone: 'caution' });
  add(G2, 'loginDone', '已登录，100 点已到账', '新账户赠送，每个账户只领取一次。', p => {
    row(p, '账户', 'lin@example.com'); row(p, '当前余额', '100 点');
    hint(p, '接下来继续提交你刚才选择的高清放大。');
  }, [['继续', 'firstPaidNotice']], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'good',
    extraLinks: [['已有账户登录 →', 'loginReturning'], ['此 Mac 已领过 →', 'loginNoGift']] });
  add(G2, 'loginNoGift', '已登录', '这台 Mac 已领取过新用户赠送，本次不再发放。', p => {
    row(p, '账户', 'lin@example.com'); row(p, '当前余额', '0 点');
    hint(p, '新用户赠送每个账户一次，每台 Mac 也只发放一次。');
  }, [['充值点数', 'insufficient'], ['取消', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, icon: 'info' });
  add(G2, 'loginReturning', '欢迎回来', '已恢复你的点数、任务与授权。', p => {
    row(p, '账户', 'lin@example.com'); row(p, '当前余额', '100 点');
    hint(p, '赠送点数每个账户只领取一次。已看过付费说明的账户直接提交。');
  }, [['继续', 'taskSubmitted']], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'good' });
  add(G2, 'loginPurchase', '登录后购买 Pro', 'Pro 授权和赠送点数会绑定到你的账户。', (p, refs, register) =>
    prdAuth(p, register, { google: '使用 Google 继续', googleTarget: 'proOfferSignedIn', sendTarget: 'codeSentPurchase',
      helper: '登录后回到 Pro 介绍，确认后才会打开收银台。' }), [],
  { layout: 'auth', windowTitle: PRD_WINDOWS.sheet, back: 'proOffer', note: '继续即表示你同意服务条款与隐私政策。' });
  add(G2, 'codeSentPurchase', '输入验证码', '六位验证码已发送到 you@example.com，10 分钟内有效。', (p, refs, register) =>
    prdAuth(p, register, { code: true, primary: '验证并继续购买', primaryTarget: 'proOfferSignedIn',
      resendTarget: 'codeSentPurchase', changeTarget: 'loginPurchase' }), [],
  { layout: 'auth', windowTitle: PRD_WINDOWS.sheet, back: 'loginPurchase' });

  // 03 Widget billing: charge on acceptance, undo while queued, refund system failures.
  const G3 = '03 / Widget 扣点、撤销与退点';
  add(G3, 'firstPaidNotice', '运行前了解一下', '高清放大每次 8 点，点击即提交并扣点。', p => {
    row(p, '系统失败或排队超时', '自动退回点数');
    row(p, '开始处理前撤销', '全额退回');
    row(p, '开始处理后取消', '不退点');
    hint(p, '此说明每个账户只出现一次。之后不超过确认阈值的 Widget 直接提交。');
  }, [['知道了，提交 · 8 点', 'taskSubmitted'], ['取消', null]], { layout: 'center',
    windowTitle: PRD_WINDOWS.sheet, icon: 'info' });
  add(G3, 'taskSubmitted', '已提交高清放大', '已扣 8 点，当前余额 92 点。', p => {
    card(p, '开始处理前可以撤销', '撤销后 8 点全额退回，图片与参数保留。', { accent: true });
    hint(p, '网络中断时使用同一提交编号重试，不会重复扣点。');
  }, [['撤销', 'taskUndone'], ['查看任务', 'taskQueued']], { layout: 'center', windowTitle: PRD_WINDOWS.toast,
    tone: 'good', note: '任务被领取后，撤销按钮消失。', extraLinks: [['队列已满 →', 'queueFull']] });
  add(G3, 'freeSubmitted', '已提交免费图床', '免费 Widget，不扣点。', p => {
    hint(p, '免费 Widget 也需要登录，任务与结果绑定到你的账户。');
  }, [['查看任务', null]], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good' });
  add(G3, 'taskUndone', '已撤销，8 点已退回', '任务还没开始处理，图片与参数保留。', p => {
    row(p, '退回', '+8 点', COLORS.success); row(p, '当前余额', '100 点');
  }, [['重新提交 · 8 点', 'taskSubmitted'], ['完成', null]], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good' });
  add(G3, 'queueFull', '任务队列已满', '本次没有提交，也没有扣点。', p => {
    hint(p, '请稍后再试，图片与参数已保留。');
  }, [['重试', 'taskSubmitted'], ['取消', null]], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'caution' });
  add(G3, 'highCostConfirm', '确认运行视频去水印', '本次费用超过确认阈值，需要你确认。', p => {
    card(p, '视频去水印', '输入：clip.mp4');
    row(p, '本次费用', '40 点', COLORS.accent); row(p, '当前余额', '92 点'); row(p, '提交后余额', '52 点');
    hint(p, '确认阈值由后台配置，此处示例为 20 点。');
  }, [['确认提交 · 40 点', 'highCostSubmitted'], ['取消', null]], { layout: 'task', windowTitle: PRD_WINDOWS.sheet });
  add(G3, 'highCostSubmitted', '已提交视频去水印', '已扣 40 点，当前余额 52 点。', p => {
    card(p, '开始处理前可以撤销', '撤销后 40 点全额退回。', { accent: true });
  }, [['撤销', null], ['查看任务', null]], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good',
    note: '撤销与任务状态同高清放大示例。' });
  add(G3, 'priceChanged', '价格已更新', '高清放大从 8 点调整为 10 点，尚未扣点。', p => {
    row(p, '原价格', '8 点'); row(p, '本次费用', '10 点', COLORS.accent);
    row(p, '当前余额', '92 点'); row(p, '提交后余额', '82 点');
    hint(p, '价格变化时不会自动按新价扣点，必须由你确认。');
  }, [['按新价提交 · 10 点', 'priceChangedSubmitted'], ['取消', null]], { layout: 'task', windowTitle: PRD_WINDOWS.sheet });
  add(G3, 'priceChangedSubmitted', '已提交高清放大', '已扣 10 点，当前余额 82 点。', p => {
    card(p, '开始处理前可以撤销', '撤销后 10 点全额退回。', { accent: true });
  }, [['撤销', null], ['查看任务', null]], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good',
    note: '撤销与任务状态同高清放大示例。' });
  add(G3, 'taskQueued', '高清放大排队中', '前面还有 2 个任务，预计 1 分钟内开始。', p => {
    card(p, 'portrait.png', '已扣 8 点。开始处理前取消，全额退回。');
    row(p, '最长排队', '30 分钟');
    hint(p, '排队超过 30 分钟会自动取消并退点。');
  }, [['取消并退回 8 点', 'taskUndone'], ['返回图片', null]], { layout: 'task', windowTitle: PRD_WINDOWS.tasks,
    extraLinks: [['开始处理 →', 'taskRunning'], ['排队超时 →', 'taskExpiredRefund']] });
  add(G3, 'taskRunning', '高清放大处理中', '可以关闭窗口，任务会在后台继续。', p => {
    card(p, 'portrait.png', '已扣 8 点。内部重试不重复扣点。');
    row(p, '系统重试', '0 / 3 次');
    hint(p, '开始处理后主动取消不退点。系统失败会自动退点。');
  }, [['取消任务', 'cancelRunningConfirm'], ['返回图片', null]], { layout: 'task', windowTitle: PRD_WINDOWS.tasks,
    extraLinks: [['处理完成 →', 'taskDone'], ['处理失败 →', 'taskFailedRefund']] });
  add(G3, 'cancelRunningConfirm', '取消正在处理的任务？', '任务已开始处理，取消后不退回 8 点。', p => {
    row(p, '本次已扣', '8 点');
    hint(p, '原始图片与参数保留，可以稍后重新提交。');
  }, [['继续等待', 'taskRunning'], ['确认取消', 'taskCancelled']], { layout: 'task', windowTitle: PRD_WINDOWS.tasks });
  add(G3, 'taskCancelled', '任务已取消', '开始处理后主动取消，本次点数不退回。', p => {
    row(p, '本次消耗', '8 点'); row(p, '当前余额', '92 点');
  }, [['完成', null]], { layout: 'center', windowTitle: PRD_WINDOWS.tasks, tone: 'caution' });
  add(G3, 'taskDone', '高清放大完成', '结果已进入对比视图，并保存到下载/Glance。', p => {
    card(p, 'portrait_upscaled.png', '本次消耗 8 点。', { success: true });
    row(p, '当前余额', '92 点');
    hint(p, '查看和对比结果不再扣点。免费版也可以在 Finder 中使用这个文件。');
  }, [['打开对比', null]], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good' });
  add(G3, 'taskFailedRefund', '处理失败，8 点已退回', '服务暂时不可用，没有产生可用结果。', p => {
    row(p, '退回', '+8 点', COLORS.success); row(p, '当前余额', '100 点');
    hint(p, '重新提交会作为新任务，重新扣点。');
  }, [['重新提交 · 8 点', 'taskSubmitted'], ['查看点数记录', 'ledgerAll']], { layout: 'center',
    windowTitle: PRD_WINDOWS.toast, tone: 'good' });
  add(G3, 'taskExpiredRefund', '排队超时，8 点已退回', '任务排队超过 30 分钟，已自动取消。', p => {
    row(p, '退回', '+8 点', COLORS.success); row(p, '当前余额', '100 点');
  }, [['重新提交 · 8 点', 'taskSubmitted'], ['完成', null]], { layout: 'center',
    windowTitle: PRD_WINDOWS.toast, tone: 'good' });

  // Browser payment chain, repeated per context so every step is concrete.
  const payChain = (group, ctx, o) => {
    add(group, 'await' + ctx, '请在浏览器完成支付', '已在浏览器打开 Pancake 收银台。', p => {
      row(p, '订单号', PRD_ORDER); row(p, '订单有效期', '30 分钟');
      hint(p, '付款完成后会自动返回 Glance。关闭收银台不会扣款。');
    }, [['我已完成支付', 'confirming' + ctx], ['放弃本次支付', 'abandon' + ctx]], { layout: 'center',
      windowTitle: o.window || PRD_WINDOWS.sheet, icon: 'tasks',
      extraLinks: [['浏览器中 →', 'pancake' + ctx], ...(o.awaitExtra ? [o.awaitExtra] : [])] });
    add(group, 'pancake' + ctx, o.item, 'Pancake 托管收银台，以下为示意。', p => {
      card(p, o.item, o.detail, { accent: true });
      row(p, '支付方式', o.method); row(p, '应付金额', o.amount, COLORS.accent);
      hint(p, 'Pancake 是销售方，负责税费与支付合规。页面样式以 Pancake 为准。');
    }, [['支付 ' + o.amount, 'return' + ctx], ['关闭收银台', 'await' + ctx]], { layout: 'receipt',
      windowTitle: PRD_WINDOWS.pancake, browser: true, note: '没有取消回跳。关闭后订单在 30 分钟后自动失效。' });
    add(group, 'return' + ctx, '付款完成，正在返回 Glance', 'glancepreview.com/pay/return', p => {
      row(p, '订单号', PRD_ORDER);
      hint(p, '此页面不代表已到账。到账以服务端收到并验证的支付通知为准。');
    }, [['打开 Glance', 'confirming' + ctx]], { layout: 'center', windowTitle: PRD_WINDOWS.web, browser: true,
      tone: 'good', note: '如果没有自动返回，请点击按钮。' });
    add(group, 'confirming' + ctx, '正在确认付款结果', '请勿重复支付，通常几秒内完成。', p => {
      row(p, '订单号', PRD_ORDER); row(p, '状态', '等待支付渠道确认');
      hint(p, '超过 2 分钟仍未确认时，会提示你联系支持。');
    }, [['重新查询', 'confirming' + ctx], ['稍后再看', null]], { layout: 'center',
      windowTitle: o.window || PRD_WINDOWS.sheet, icon: 'refresh', extraLinks: o.confirmLinks });
    add(group, 'abandon' + ctx, '放弃本次支付？', '如果你已经付款，请不要放弃，也不要重复支付。', p => {
      hint(p, '已付款的订单会自动到账。未付款的订单 30 分钟后失效，不会扣款。');
    }, [['我已付款，查询结果', 'confirming' + ctx], ['放弃支付', o.backTarget]], { layout: 'center',
      windowTitle: o.window || PRD_WINDOWS.sheet, tone: 'caution',
      extraLinks: [['放弃后仍到账 →', 'lateCredit']] });
  };

  // 04 Insufficient balance: top up in place, then return to the same task.
  const G4 = '04 / 余额不足：就地充值';
  const topupSheet = (id, currency, auto) => add(G4, id, '还差 6 点', '高清放大需要 8 点，当前余额 2 点。尚未扣点。',
    (p, refs, register) => {
      prdPacks(p, currency);
      prdSegmented(p, 'Payment', [['微信支付 · 人民币', currency === 'USD' ? 'insufficient' : null, currency === 'CNY'],
        ['银行卡 · 美元', currency === 'CNY' ? 'insufficientUSD' : null, currency === 'USD']], register);
      prdCheckbox(p, '到账后自动提交本次任务', auto, auto ? 'insufficientManual' : 'insufficient', register);
      row(p, '到账后余额', '332 点');
    }, [['前往支付 ' + (currency === 'USD' ? '$4.99' : '¥30'), 'awaitTask'], ['暂不充值', null]],
  { layout: 'topup', windowTitle: PRD_WINDOWS.sheet,
    note: currency === 'USD' ? '美元订单可用银行卡、Apple Pay、Google Pay 或微信支付。'
      : '不足以支付本次费用的充值包会置灰。没有创建任务，也没有扣点。' });
  topupSheet('insufficient', 'CNY', true);
  topupSheet('insufficientUSD', 'USD', true);
  topupSheet('insufficientManual', 'CNY', false);
  payChain(G4, 'Task', { item: 'Glance 点数 · 330 点', detail: '长期有效，到账后余额 332 点', method: '微信支付',
    amount: '¥30', backTarget: 'insufficient',
    confirmLinks: [['到账，已勾选 →', 'creditedAutoSubmit'], ['到账，未勾选 →', 'creditedManual']] });
  add(G4, 'creditedAutoSubmit', '330 点已到账，任务已提交', '已按你的选择自动提交高清放大。', p => {
    row(p, '充值', '+330 点', COLORS.success); row(p, '高清放大', '−8 点'); row(p, '当前余额', '324 点');
    hint(p, '充值和扣点在点数记录中分别显示。');
  }, [['查看任务', 'taskQueued'], ['完成', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'good',
    note: '若到账前价格已变化或原窗口已关闭，不自动提交，只提示到账。' });
  add(G4, 'creditedManual', '330 点已到账', '高清放大尚未提交，图片与参数保留。', p => {
    row(p, '当前余额', '332 点'); row(p, '本次费用', '8 点', COLORS.accent); row(p, '提交后余额', '324 点');
  }, [['确认提交 · 8 点', 'resumedSubmitted'], ['暂不提交', 'walletPending']], { layout: 'center',
    windowTitle: PRD_WINDOWS.sheet, tone: 'good' });
  add(G4, 'resumedSubmitted', '已提交高清放大', '已扣 8 点，当前余额 324 点。', p => {
    card(p, '开始处理前可以撤销', '撤销后 8 点全额退回。', { accent: true });
  }, [['查看任务', 'taskQueued']], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good' });
  add(G4, 'walletPending', '点数钱包', '充值已到账，有 1 个任务等待你确认提交。', (p, refs, register) => {
    card(p, '332 点', '长期有效，同一账户的 Mac 共享。', { large: true, accent: true });
    const pending = card(p, '有 1 个任务等待提交', '高清放大，portrait.png。点击返回原窗口确认。');
    register(pending, 'creditedManual');
  }, [['充值点数', 'topup'], ['返回', null]], { layout: 'wallet', windowTitle: PRD_WINDOWS.account,
    note: '原图片窗口关闭后，等待提交的任务一并清除。' });

  // 05 Wallet and voluntary top-up.
  const G5 = '05 / 钱包与主动充值';
  add(G5, 'wallet', '点数钱包', '只为云端 Widget 付费，本地功能不扣点。', p => {
    card(p, '92 点', '长期有效，同一账户的 Mac 共享。', { large: true, accent: true });
    row(p, '今天 · 消耗 · 高清放大', '−8');
    row(p, '今天 · 赠送 · 新用户', '+100', COLORS.success);
  }, [['充值点数', 'topup'], ['全部记录', 'ledgerAll']], { layout: 'wallet', windowTitle: PRD_WINDOWS.account });
  add(G5, 'ledgerAll', '点数记录', '赠送、充值、购买赠送、消耗、退回与调整分别标记。', p => {
    card(p, '422 点', '当前余额', { large: true, accent: true });
    row(p, '充值 · ¥30', '+330', COLORS.success);
    row(p, '退回 · 高清放大系统失败', '+8', COLORS.success);
    row(p, '消耗 · 高清放大', '−8');
    row(p, '赠送 · 新用户', '+100', COLORS.success);
  }, [['返回钱包', 'walletAfter']], { layout: 'ledger', windowTitle: PRD_WINDOWS.account, back: 'walletAfter',
    note: '管理员调整显示为调整，并带备注。退款收回显示为收回。' });
  const topup = (id, currency) => add(G5, id, '充值点数', '按需充值，没有订阅，点数长期有效。', (p, refs, register) => {
    row(p, '当前余额', '92 点');
    prdPacks(p, currency);
    prdSegmented(p, 'Payment', [['微信支付 · 人民币', currency === 'USD' ? 'topup' : null, currency === 'CNY'],
      ['银行卡 · 美元', currency === 'CNY' ? 'topupUSD' : null, currency === 'USD']], register);
    row(p, '到账后余额', '422 点');
  }, [['前往支付 ' + (currency === 'USD' ? '$4.99' : '¥30'), 'awaitWallet'], ['取消', 'wallet']],
  { layout: 'topup', windowTitle: PRD_WINDOWS.account, back: 'wallet',
    note: currency === 'USD' ? '美元价与点数可在后台单独设置。' : '默认币种按地区选择，可以手动切换。',
    extraLinks: currency === 'CNY' ? [['已有待付订单 →', 'pendingOrder']] : [] });
  topup('topup', 'CNY'); topup('topupUSD', 'USD');
  payChain(G5, 'Wallet', { item: 'Glance 点数 · 330 点', detail: '长期有效，到账后余额 422 点', method: '微信支付',
    amount: '¥30', backTarget: 'topup', window: PRD_WINDOWS.account,
    awaitExtra: ['订单失效 →', 'orderExpired'],
    confirmLinks: [['到账 →', 'walletCredited'], ['超过 2 分钟 →', 'confirmTimeout']] });
  add(G5, 'walletCredited', '330 点已到账', '已同步到 lin@example.com。', p => {
    row(p, '充值前余额', '92 点'); row(p, '当前余额', '422 点');
    hint(p, '返回 Glance 即可使用云端 Widget。');
  }, [['返回钱包', 'walletAfter']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'good' });
  add(G5, 'walletAfter', '点数钱包', '只为云端 Widget 付费，本地功能不扣点。', p => {
    card(p, '422 点', '长期有效，同一账户的 Mac 共享。', { large: true, accent: true });
    row(p, '今天 · 充值 · ¥30', '+330', COLORS.success);
    row(p, '今天 · 消耗 · 高清放大', '−8');
  }, [['充值点数', 'topup'], ['全部记录', 'ledgerAll']], { layout: 'wallet', windowTitle: PRD_WINDOWS.account });
  add(G5, 'walletNegative', '点数钱包', '因退款收回点数，付费 Widget 已暂停。', p => {
    card(p, '−40 点', '充值到 0 点以上后自动恢复。', { large: true, accent: true });
    row(p, '今天 · 收回 · Pro 退款赠送', '−100');
    hint(p, '免费 Widget 与本地功能不受影响。');
  }, [['充值点数', 'topup'], ['全部记录', 'ledgerAll']], { layout: 'wallet', windowTitle: PRD_WINDOWS.account });

  // 06 Pro purchase. Prices are Admin values; the sheet shows example values.
  const G6 = '06 / 购买 Pro';
  const offer = (id, currency, signedIn) => add(G6, id, 'Glance Pro', '一次买断本地工具箱。AI Widget 另按点数计费。',
    (p, refs, register) => {
      card(p, 'Glance Pro', currency === 'USD' ? '首发价，原价 $19.99，示例' : '首发价，原价 ¥149，截至 11 月 15 日',
        { large: true, accent: true, planName: 'Glance Pro · 首发价', price: currency === 'USD' ? '$14.99' : '¥99' });
      row(p, '包含', '转换、压缩、导出、编辑、OCR');
      row(p, '更新与设备', '12 个月更新，2 台 Mac');
      row(p, '购买赠送', '100 点');
      if (signedIn) prdSegmented(p, 'Payment', [['微信支付 · 人民币', currency === 'USD' ? 'proOfferSignedIn' : null, currency === 'CNY'],
        ['银行卡 · 美元', currency === 'CNY' ? 'proOfferUSD' : null, currency === 'USD']], register);
    }, [['购买 Pro · ' + (currency === 'USD' ? '$14.99' : '¥99'), signedIn ? 'awaitPro' : 'loginPurchase'], ['暂不购买', null]],
  { layout: 'offer', windowTitle: PRD_WINDOWS.sheet, note: '价格为示例，以后台配置为准。一次付费，不自动续费。',
    extraLinks: signedIn && currency === 'CNY' ? [['首发价刚结束 →', 'proPriceChanged']] : [] });
  offer('proOffer', 'CNY', false);
  offer('proOfferSignedIn', 'CNY', true);
  offer('proOfferUSD', 'USD', true);
  add(G6, 'proPriceChanged', '价格已更新', '首发价已结束，Pro 当前价格为 ¥149。', p => {
    row(p, '你看到的价格', '¥99'); row(p, '本次支付', '¥149', COLORS.accent);
    hint(p, '尚未创建订单，也没有扣款。价格变化时必须由你重新确认。');
  }, [['按新价格购买 · ¥149', 'awaitPro'], ['暂不购买', null]], { layout: 'center',
    windowTitle: PRD_WINDOWS.sheet, tone: 'caution' });
  payChain(G6, 'Pro', { item: 'Glance Pro', detail: '买断授权，2 台 Mac，赠送 100 点', method: '微信支付',
    amount: '¥99', backTarget: 'proOfferSignedIn', awaitExtra: ['微信额度用完 →', 'wechatLimit'],
    confirmLinks: [['到账 →', 'proActivated'], ['超过 2 分钟 →', 'confirmTimeout']] });
  add(G6, 'proActivated', 'Pro 已激活', '全部本地工具已恢复，这台 Mac 已激活。', p => {
    row(p, '购买赠送', '+100 点', COLORS.success); row(p, '当前余额', '192 点');
    row(p, '功能更新至', '2027 年 10 月 16 日'); row(p, '已激活设备', '1 / 2 台');
  }, [['完成', null], ['查看账户', 'account']], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'good',
    note: '试用状态已作废，不再显示剩余天数。' });

  // 07 Account, licence and devices.
  const G7 = '07 / 账户、授权与设备';
  add(G7, 'account', '账户与授权', 'lin@example.com', p => {
    card(p, 'Glance Pro · 已激活', '买断授权，功能更新至 2027 年 10 月 16 日。', { accent: true });
    row(p, '已激活设备', '1 / 2 台'); row(p, '点数余额', '192 点'); row(p, '离线可用', '30 天');
  }, [['管理设备', 'devices'], ['点数钱包', 'wallet']], { layout: 'management', windowTitle: PRD_WINDOWS.account,
    note: '付款 14 天内显示申请退款入口，之后隐藏。',
    extraLinks: [['申请退款 →', 'refundRequest'], ['退出登录 →', 'signOut']] });
  add(G7, 'accountFree', '账户与授权', 'lin@example.com', p => {
    card(p, '免费版', '试用已于 10 月 30 日结束。', { accent: true });
    row(p, '点数余额', '92 点');
    hint(p, '查看、对比、截图与 AI Widget 可用。');
  }, [['了解 Pro', 'proOfferSignedIn'], ['点数钱包', 'wallet']], { layout: 'management', windowTitle: PRD_WINDOWS.account,
    extraLinks: [['充值退款 →', 'refundRequestCredits']] });
  add(G7, 'signOut', '退出登录？', '退出后这台 Mac 回到免费版，设备名额仍然占用。', p => {
    hint(p, '如需换机，请先在设备管理中释放这台 Mac。点数与授权保留在账户中。');
  }, [['取消', 'account'], ['退出登录', 'accountSignedOut']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution' });
  add(G7, 'accountSignedOut', '已退出登录', '这台 Mac 现在是免费版，重新登录即可恢复 Pro。', p => {
    hint(p, '试用不会因退出而重新开始。');
  }, [['重新登录', 'login'], ['完成', null]], { layout: 'center', windowTitle: PRD_WINDOWS.account });
  add(G7, 'devices', '你的 Mac', '同一账户最多同时激活 2 台 Mac。', p => {
    card(p, 'MacBook Pro · 当前设备', '已激活，最近使用：今天', { accent: true });
    card(p, '还有 1 个名额', '在另一台 Mac 登录同一账户即可激活。');
  }, [['返回账户', 'account']], { layout: 'management', windowTitle: PRD_WINDOWS.account, back: 'account',
    extraLinks: [['第三台 Mac 登录 →', 'devicesFull']] });
  add(G7, 'devicesFull', '设备名额已用满', '在这台 iMac 上使用 Pro，需要先释放一台设备。', p => {
    card(p, 'MacBook Pro', '已激活，最近使用：今天');
    card(p, 'Mac mini', '已激活，最近使用：9 月 2 日');
    hint(p, '释放不影响文件与点数。每 30 天最多释放 3 次。');
  }, [['释放 Mac mini', 'deviceReleased'], ['暂不激活', null]], { layout: 'management', windowTitle: PRD_WINDOWS.account,
    note: '暂不激活时，这台 iMac 按免费版使用。', extraLinks: [['释放次数用完 →', 'releaseLimit']] });
  add(G7, 'releaseLimit', '本月释放次数已用完', '每 30 天最多释放 3 次设备，11 月 8 日恢复。', p => {
    hint(p, '这个限制用来防止多人共用一份授权。换机遇到问题请联系支持。');
  }, [['联系支持', null], ['返回账户', 'account']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution' });
  add(G7, 'deviceReleased', '这台 iMac 已激活', 'Mac mini 已释放，下次联网时回到免费版。', p => {
    row(p, '已激活设备', '2 / 2 台');
  }, [['完成', 'account']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'good',
    extraLinks: [['Mac mini 上 →', 'releasedMac']] });
  add(G7, 'releasedMac', '这台 Mac 已被释放', '你的账户在另一台 Mac 上激活了 Pro。', p => {
    hint(p, '文件和点数都在。重新激活需要先释放另一台设备。');
  }, [['重新激活', 'devicesFull'], ['继续使用免费版', null]], { layout: 'center', windowTitle: PRD_WINDOWS.launch, tone: 'caution' });
  add(G7, 'offlineExpired', '请联网验证 Pro', '这台 Mac 已超过 30 天没有联网验证授权。', p => {
    hint(p, '联网后自动恢复，不需要重新登录。免费功能不受影响。');
  }, [['立即验证', 'account'], ['稍后', null]], { layout: 'center', windowTitle: PRD_WINDOWS.launch, tone: 'caution' });

  // 08 Refunds are approved in Admin and applied only after Pancake confirms.
  const G8 = '08 / 退款';
  add(G8, 'refundRequest', '申请退款', '审核通过后由 Pancake 原路退回。', p => {
    row(p, '订单', 'Glance Pro · ¥99'); row(p, '付款时间', '10 月 16 日'); row(p, '可申请至', '10 月 30 日');
    card(p, '退款后', 'Pro 授权撤销，所有设备回到免费版；赠送的 100 点收回。');
  }, [['提交申请', 'refundSubmitted'], ['取消', 'account']], { layout: 'task', windowTitle: PRD_WINDOWS.account, back: 'account' });
  add(G8, 'refundSubmitted', '退款申请已提交', '审核结果会发送到 lin@example.com。', p => {
    hint(p, '退款完成前，授权与点数保持不变。');
  }, [['完成', 'account']], { layout: 'center', windowTitle: PRD_WINDOWS.account, icon: 'tasks',
    extraLinks: [['退款完成 →', 'refundedPro'], ['退款失败 →', 'refundFailed']] });
  add(G8, 'refundedPro', 'Pro 已退款', '¥99 已原路退回，账户回到免费版。', p => {
    row(p, '收回赠送点数', '−100 点'); row(p, '当前余额', '92 点');
    hint(p, '退款后不会重新获得试用。赠送点数已用掉时，余额会变为负数。');
  }, [['完成', 'accountFree']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution',
    extraLinks: [['余额为负 →', 'walletNegative']] });
  add(G8, 'refundFailed', '退款暂未完成', '支付渠道退款失败，授权与点数保持不变。', p => {
    hint(p, '后台会标记为待处理，处理结果通过邮件通知你。');
  }, [['完成', 'account']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution' });
  add(G8, 'refundRequestCredits', '申请退款', '充值包 14 天内且完全未使用时可退。', p => {
    row(p, '订单', '点数 330 点 · ¥30'); row(p, '付款时间', '10 月 16 日'); row(p, '当前余额', '422 点');
    card(p, '退款后', '收回该订单的 330 点。当前余额不少于 330 点即视为未使用。');
  }, [['提交申请', 'refundedCredits'], ['取消', 'accountFree']], { layout: 'task', windowTitle: PRD_WINDOWS.account,
    back: 'accountFree', extraLinks: [['已部分使用 →', 'refundRejectedUsed']] });
  add(G8, 'refundedCredits', '充值已退款', '¥30 已原路退回。', p => {
    row(p, '收回点数', '−330 点'); row(p, '当前余额', '92 点');
  }, [['完成', 'wallet']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'good',
    note: '收到 Pancake 退款成功通知后才收回点数。' });
  add(G8, 'refundRejectedUsed', '这笔充值无法退款', '该订单的点数已部分使用。', p => {
    hint(p, '系统失败的任务已经自动退点。如有其他问题，请联系支持并附订单号。');
  }, [['返回钱包', 'wallet'], ['联系支持', null]], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution' });

  // 09 Shared payment exceptions.
  const G9 = '09 / 支付异常：所有订单通用';
  add(G9, 'confirmTimeout', '付款确认较慢', '如果已经扣款，点数或授权会自动到账，请勿重复支付。', p => {
    row(p, '订单号', PRD_ORDER);
    hint(p, '联系支持时会自动附上订单号。');
  }, [['重新查询', 'confirmingWallet'], ['联系支持', null]], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution' });
  add(G9, 'pendingOrder', '你有一笔订单还没付款', '为避免重复扣款，请先完成或放弃这笔订单。', p => {
    row(p, '订单', '点数 330 点 · ¥30'); row(p, '剩余有效期', '18 分钟');
    hint(p, '同一账户同一商品只保留一笔待付款订单。重复点击支付会打开同一笔订单。');
  }, [['继续支付', 'awaitWallet'], ['查询付款结果', 'confirmingWallet']], { layout: 'center',
    windowTitle: PRD_WINDOWS.account, tone: 'caution' });
  add(G9, 'orderExpired', '订单已失效', '30 分钟内没有完成支付，本次没有扣款。', p => {
    row(p, '订单号', PRD_ORDER);
  }, [['重新充值', 'topup'], ['返回钱包', 'wallet']], { layout: 'center', windowTitle: PRD_WINDOWS.account, tone: 'caution' });
  add(G9, 'wechatLimit', '本月微信支付额度已用完', '微信限制每位买家每月向同一商户支付 ¥1,000。', p => {
    hint(p, '可以改用美元订单，用银行卡、Apple Pay 或 Google Pay 支付。');
  }, [['改用美元支付', 'proOfferUSD'], ['取消', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'caution' });
  add(G9, 'lateCredit', '330 点已到账', '你之前的付款已确认。', p => {
    hint(p, '放弃支付后如果付款仍然成功，到账时用提示告知，不会重复扣款。');
  }, [['查看钱包', 'walletAfter']], { layout: 'center', windowTitle: PRD_WINDOWS.toast, tone: 'good' });

  // 10 Update period (phase 3).
  const G10 = '10 / 功能更新期与续购（第三期）';
  add(G10, 'updateLocked', '此版本需要续购更新', '你的更新期截至 2027 年 10 月 16 日，此版本在之后发布。', p => {
    row(p, '已安装', 'Glance 2.0'); row(p, '可用的最后版本', 'Glance 1.9');
    hint(p, '已购版本长期可用。查看、对比、截图与 AI Widget 不受影响。');
  }, [['续购一年更新', 'renewOffer'], ['下载 1.9 版', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'caution' });
  add(G10, 'renewOffer', '续购功能更新', '从付款当天起 12 个月，不补收空档期。', p => {
    card(p, 'Pro 功能更新', '一年，不自动续费', { large: true, accent: true, planName: 'Pro 功能更新 · 1 年', price: '¥59' });
    row(p, '附赠点数', '无');
  }, [['续购 · ¥59', 'awaitRenew'], ['暂不续购', null]], { layout: 'offer', windowTitle: PRD_WINDOWS.sheet,
    note: '价格为示例，以后台配置为准。' });
  payChain(G10, 'Renew', { item: 'Pro 功能更新 · 1 年', detail: '从付款当天起 12 个月', method: '微信支付',
    amount: '¥59', backTarget: 'renewOffer', confirmLinks: [['到账 →', 'renewDone'], ['超过 2 分钟 →', 'confirmTimeout']] });
  add(G10, 'renewDone', '更新期已延长', '功能更新至 2028 年 11 月 20 日。', p => {
    hint(p, '买断授权与点数保持不变。重新打开 Glance 2.0 即可使用 Pro。');
  }, [['完成', null]], { layout: 'center', windowTitle: PRD_WINDOWS.sheet, tone: 'good' });
  return specs;
}

async function generatePricingPrdFlows() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === PRICING_PRD_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Pricing PRD v0.4 Flow already exists; selected it. Manual edits preserved.' });
    return;
  }
  const specs = prdSpecs();
  const ids = new Set();
  for (const spec of specs) {
    if (ids.has(spec.id)) throw new Error('Duplicate pricing state: ' + spec.id);
    ids.add(spec.id);
    if ((spec.extraLinks || []).length > 2) throw new Error('Too many state links: ' + spec.id);
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const width = BILLING.columns * BILLING.w + (BILLING.columns - 1) * BILLING.gap;
  const board = frame(PRICING_PRD_FRAME, maxX + 196, 0, width, 800, null);
  board.clipsContent = false; figma.currentPage.appendChild(board);
  text('Board Title', board, 'Glance / 付费与点数 / PRD v0.4', 0, 0, 32, COLORS.text, 'semibold', width);
  text('Board Summary', board, '免费：拿图、查看、对比、截图，AI Widget 按点数。Pro：本地工具箱一次买断。点数：¥1 = 10 点，长期有效。',
    0, 56, 16, COLORS.secondary, 'regular', width);
  text('Prototype Guide', board, '对应 docs/glance-pricing-prd.md v0.4。点击流程节点进入；窗口下方橙色入口切换分支。金额均为示例，以后台配置为准。',
    0, 92, 13, COLORS.secondary, 'regular', width);
  const routes = [
    ['首次使用', [['首次启动试用', 'launchTrial'], ['用 Widget 时登录', 'login'], ['输入验证码', 'codeSent'], ['登录送 100 点', 'loginDone'], ['首次付费说明', 'firstPaidNotice']]],
    ['Widget 扣点', [['提交可撤销', 'taskSubmitted'], ['排队中', 'taskQueued'], ['处理中', 'taskRunning'], ['完成进入对比', 'taskDone'], ['失败自动退点', 'taskFailedRefund']]],
    ['余额不足', [['就地充值', 'insufficient'], ['浏览器付款', 'pancakeTask'], ['确认到账', 'confirmingTask'], ['自动提交', 'creditedAutoSubmit'], ['查看任务', 'taskQueued']]],
    ['主动充值', [['点数钱包', 'wallet'], ['选择充值包', 'topup'], ['浏览器付款', 'pancakeWallet'], ['确认到账', 'confirmingWallet'], ['钱包已更新', 'walletAfter']]],
    ['购买 Pro', [['试用结束', 'trialEnded'], ['Pro 介绍', 'proOffer'], ['登录后继续', 'loginPurchase'], ['浏览器付款', 'pancakePro'], ['Pro 已激活', 'proActivated']]],
    ['授权与退款', [['账户与授权', 'account'], ['设备已满', 'devicesFull'], ['释放设备', 'deviceReleased'], ['申请退款', 'refundRequest'], ['退款完成', 'refundedPro']]]
  ];
  const links = [];
  const stepWidth = (width - 208 - 4 * 32) / 5;
  routes.forEach(([title, steps], i) => {
    const y = 148 + i * 88;
    text('Flow / ' + title, board, title, 0, y + 20, 16, COLORS.accent, 'semibold', 184);
    steps.forEach(([label, target], index) => {
      const x = 208 + index * (stepWidth + 32);
      const step = billingStack(board, 'Flow Step / ' + label, x, y, stepWidth, 0, 16, COLORS.surface);
      historyStroke(step, '#FFFFFF', .09);
      billingText(step, 'Label', label, 14, COLORS.text, 'medium', stepWidth - 32).textAlignHorizontal = 'CENTER';
      if (index < steps.length - 1) historyIcon(board, 'chevron', x + stepWidth + 9, y + 24, 14, COLORS.muted);
      links.push([step, target]);
    });
  });
  const rules = [
    '规则 1：首次启动自动开始 14 天试用，无需登录。试用结束后免费版保留查看、对比、截图与 AI Widget。',
    '规则 2：任务被服务端接受时扣点，与创建任务在同一事务。同一提交编号只扣一次。',
    '规则 3：系统失败、超过 3 次重试、排队超过 30 分钟、排队中取消，全额退点；开始处理后主动取消不退。',
    '规则 4：不超过后台确认阈值直接提交；超过阈值或价格变化时必须确认。',
    '规则 5：到账与激活只以服务端验证的 Pancake 通知为准，浏览器跳转不代表到账。',
    '规则 6：人民币订单只能微信支付；美元订单可用银行卡、Apple Pay、Google Pay、微信支付。',
    '规则 7：Pro 14 天内可退；充值包 14 天内且未使用可退；退款完成后才收回权益，余额可变为负数。',
    '规则 8：2 台 Mac，每 30 天最多释放 3 次；离线 30 天；退款或释放后，离线的 Mac 最晚 30 天内失效。',
    '规则 9：新用户赠送每个账户一次、每台 Mac 一次；购买 Pro 后试用作废；退款后不再获得试用。',
    '规则 10：同一商品只保留一笔待付款订单；下单时校验价格，价格变化必须重新确认。'
  ];
  const rulesY = 148 + routes.length * 88 + 8;
  rules.forEach((rule, i) => text('Rule / ' + (i + 1), board, rule, 0, rulesY + i * 22, 13, COLORS.secondary, 'regular', width));
  text('Review Note', board, '所有操作均为原型，不会发起真实交易。Pancake 收银台为第三方页面，仅示意内容与金额。',
    0, rulesY + rules.length * 22 + 12, 12, COLORS.muted, 'regular', width);

  const refs = new Map();
  let groupY = rulesY + rules.length * 22 + 72;
  const groups = [...new Set(specs.map(spec => spec.group))];
  for (const group of groups) {
    const members = specs.filter(spec => spec.group === group);
    text('Group / ' + group, board, group, 0, groupY, 22, COLORS.text, 'semibold', width);
    members.forEach((spec, index) => {
      const x = (index % BILLING.columns) * (BILLING.w + BILLING.gap);
      const y = groupY + 52 + Math.floor(index / BILLING.columns) * (BILLING.h + 64);
      const ref = billingWindow(board, spec, x, y);
      refs.set(spec.id, ref);
      if (ref.family === 'auth') ref.body.y = 216;
      spec.render(ref.body, refs, (source, target) => links.push([source, target]));
      if (spec.back) links.push([ref.back, spec.back]);
      if (spec.actions.length) billingFooterActions(ref, spec, links);
      (spec.extraLinks || []).forEach(([label, target], i) => {
        const link = text('Prototype State / ' + spec.id + ' / ' + label, board, label,
          x + 352 + i * 144, y + 612, 10, COLORS.accent, 'medium', 140);
        links.push([link, target]);
      });
      text('Screen Caption / ' + spec.id, board, spec.id + ' · ' + spec.title, x, y + 612, 11, COLORS.muted, 'regular', 340);
    });
    groupY += 52 + Math.ceil(members.length / BILLING.columns) * (BILLING.h + 64) + 36;
  }
  board.resize(width, groupY);
  for (const [source, targetID] of links) {
    const target = refs.get(targetID);
    if (!target) throw new Error('Pricing prototype target is missing: ' + targetID);
    const reactions = [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: target.screen.id,
      navigation: 'NAVIGATE', resetScrollPosition: true, transition: null }] }];
    if (typeof source.setReactionsAsync === 'function') await source.setReactionsAsync(reactions);
    else source.reactions = reactions;
  }
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Pricing PRD v0.4 Flow: ' + specs.length + ' states across ' + groups.length +
    ' groups. Previous pricing boards preserved.' });
}

// Right-click Widget submenu: one short name and one independent price badge.
const WIDGET_CONTEXT_CREDITS_FRAME = 'Widget Context Menu / Compact Credits';
const WCC = { width: 280, rowH: 28, headerH: 32, padding: 6 };

function wccMenuShell(parent, name, x, y, width, height) {
  const menu = frame(name, x, y, width, height, COLORS.surface, 10);
  historyStroke(menu, '#FFFFFF', .12);
  menu.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .40 },
    offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }];
  parent.appendChild(menu);
  return menu;
}

function wccWidgetRow(parent, y, widget, options = {}) {
  const active = !!options.active && !widget.disabled;
  const row = frame('Widget Item / ' + widget.name, WCC.padding, y,
    WCC.width - WCC.padding * 2, WCC.rowH, active ? COLORS.accent : null, 5);
  parent.appendChild(row);
  const free = widget.cost === 0;
  const value = free ? (options.english ? 'Free' : '免费') : String(widget.cost);
  const badgeW = Math.max(28, Math.ceil(value.length * (free && !options.english ? 11 : 7)) + 16);
  const badge = frame('Credit Badge', row.width - 10 - badgeW, 4, badgeW, 20, null, 5);
  const ink = active ? '#21130D' : widget.disabled ? COLORS.muted : COLORS.text;
  historyFill(badge, active ? '#21130D' : free ? COLORS.success : '#FFFFFF', active ? .09 : free ? .10 : .06);
  row.appendChild(badge);
  const price = text('Credit Value', badge, value, 0, 3, 11,
    active ? '#21130D' : widget.disabled ? COLORS.muted : free ? COLORS.success : COLORS.secondary,
    'semibold', badgeW, 'CENTER');
  price.textAutoResize = 'NONE'; price.resize(badgeW, 14);
  const nameW = badge.x - 10 - 10;
  const name = text('Widget Name', row, widget.name, 10, 6, 13, ink, 'medium', nameW);
  name.textAutoResize = 'NONE'; name.resize(nameW, 16);
  name.textTruncation = 'ENDING'; name.maxLines = 1;
  if (widget.disabled) row.opacity = .55;
  return row;
}

function wccSubmenu(parent, x, y, widgets, options = {}) {
  const listBottom = WCC.headerH + widgets.length * WCC.rowH;
  const menu = wccMenuShell(parent, 'Widget Submenu', x, y, WCC.width, listBottom + 43);
  text('Menu Heading', menu, options.english ? 'Installed' : '已安装', 16, 10, 11, COLORS.secondary, 'medium', 140);
  text('Cost Unit', menu, options.english ? 'pts/task' : '点/次', WCC.width - 108, 10,
    11, COLORS.secondary, 'regular', 92, 'RIGHT');
  widgets.forEach((widget, i) => wccWidgetRow(menu, WCC.headerH + i * WCC.rowH, widget,
    { active: options.activeIndex === i, english: options.english }));
  rect('Market Divider', menu, 12, listBottom + 8, WCC.width - 24, 1, '#FFFFFF').opacity = .09;
  const market = frame('Open Widget Market', 6, listBottom + 14, WCC.width - 12, 24, null, 5);
  menu.appendChild(market);
  text('Label', market, options.english ? 'Widget Market…' : 'Widget 市场…', 10, 4, 12,
    COLORS.secondary, 'regular', market.width - 38);
  historyIcon(market, 'chevron', market.width - 24, 6, 12, COLORS.muted);
  return menu;
}

function wccParentMenu(parent, x, y) {
  const items = [['Widget', true], null, ['复制图片', false, '⌘C'], ['编辑', true],
    ['导出', true], ['工具', true], null, ['在 Finder 中显示'], ['图像信息', false, '⌘I']];
  const height = 12 + items.reduce((sum, item) => sum + (item ? 26 : 9), 0);
  const menu = wccMenuShell(parent, 'Context Menu', x, y, 216, height);
  let rowY = 6;
  for (const item of items) {
    if (!item) {
      rect('Divider', menu, 12, rowY + 4, 192, 1, '#FFFFFF').opacity = .09;
      rowY += 9; continue;
    }
    const active = item[0] === 'Widget';
    const row = frame('Menu Item / ' + item[0], 6, rowY, 204, 26, active ? COLORS.accent : null, 5);
    menu.appendChild(row);
    text('Name', row, item[0], 10, 5, 13, active ? '#21130D' : COLORS.text, 'medium', 160);
    if (item[1]) historyIcon(row, 'chevron', 182, 7, 12, active ? '#21130D' : COLORS.secondary);
    if (item[2]) text('Shortcut', row, item[2], 158, 6, 11, COLORS.muted, 'regular', 34, 'RIGHT');
    rowY += 26;
  }
  return menu;
}

async function generateWidgetContextCredits() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === WIDGET_CONTEXT_CREDITS_FRAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Compact Widget Menu already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = frame(WIDGET_CONTEXT_CREDITS_FRAME, maxX + 196, 0, 1552, 584, null, 0);
  board.clipsContent = false; figma.currentPage.appendChild(board);
  const scene = (name, x, width, title, caption) => {
    const node = frame(name, x, 0, width, 504, '#0B0C0F', 16);
    historyStroke(node, '#FFFFFF', .08); board.appendChild(node);
    text('Study Title', node, title, 24, 24, 17, COLORS.text, 'semibold', width - 48);
    text('Study Caption', node, caption, 24, 54, 11, COLORS.secondary, 'regular', width - 48);
    return node;
  };
  const cascade = scene('01 / Right Click / Widget Submenu', 0, 600, '右键 → Widget', '名称与点数分列；单位只说明一次。');
  const parent = wccParentMenu(cascade, 24, 104);
  wccSubmenu(cascade, parent.x + parent.width + 2, 104,
    ['人物背景分离', '高清放大', '图生图', '视频去水印', 'AI 换装', '智能扩图', '图片去水印', '图片转提示词', '免费图床']
      .map(name => ({ name, cost: 1 })), { activeIndex: 1 });
  const longNames = scene('02 / Long Names / Full Name Hint', 680, 388, '长名称也保持紧凑', '固定 280 pt；名称单行省略，点数始终完整。');
  const fullName = 'Background Remover Pro — Fine Hair & Edge Refinement';
  wccSubmenu(longNames, 24, 160, [
    { name: fullName, cost: 1 }, { name: 'Video Watermark Remover', cost: 1 },
    { name: 'Redraw & Reframe', cost: 1 }, { name: 'Image to Prompt', cost: 1 },
    { name: 'Free Image Host', cost: 0 }
  ], { english: true, activeIndex: 0 });
  const hint = wccMenuShell(longNames, 'Full Name Tooltip / Hover or Focus', 24, 94, 340, 48);
  text('Complete Widget Name', hint, fullName, 12, 10, 12, COLORS.secondary, 'regular', 316).textAutoResize = 'HEIGHT';
  const states = scene('03 / Credit Values / Interaction States', 1148, 404, '费用与状态', '标签随数字扩展，右边缘对齐。');
  wccSubmenu(states, 24, 104, [
    { name: '免费示例', cost: 0 }, { name: '悬停示例', cost: 1 }, { name: '高清放大', cost: 10 },
    { name: '视频处理', cost: 100 }, { name: '高点数示例', cost: 1000000 },
    { name: '任务进行中示例', cost: 1, disabled: true }
  ], { activeIndex: 1 });
  text('Interaction Note', board,
    '28 pt 行高 · 单行名称 · 独立点数标签 · 长名通过悬停或键盘聚焦提示完整显示 · 屏幕右侧空间不足时，子菜单翻到左侧。',
    0, 526, 12, COLORS.secondary, 'regular', 1000).textAutoResize = 'HEIGHT';
  text('Pricing Note', board, '免费与高点数仅为设计状态示例，不修改任何 Widget 的实际定价。',
    0, 558, 11, COLORS.muted, 'regular', 1000);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Compact Widget Menu: cascade, long names, free pricing and interaction states. Design only; client unchanged.' });
}

// Compact drill-in flow. Never replace existing design boards or manual edits.
const WIDGET_MARKET_DETAILS_FRAME = 'Widget Market / Details + Loading';

function wmDetailScene(flow, name, x, widget, options = {}) {
  const screen = frame(name, x, 0, WM.w, WM.h, '#0B0C0F', 16);
  historyStroke(screen, '#FFFFFF', .12); flow.appendChild(screen);
  createBareSystemControls(screen);
  text('Window Title', screen, 'Widget Market', 0, 12, 13, COLORS.text, 'semibold', WM.w, 'CENTER');
  text('Window Subtitle', screen, 'Widget details', 0, 31, 11, COLORS.muted, 'regular', WM.w, 'CENTER');
  tcGhostIcon(screen, 'Refresh', 'refresh', WM.w - WM.margin - 72, 10, COLORS.text);
  tcGhostIcon(screen, 'Close', 'close', WM.w - WM.margin - 32, 10, COLORS.text);
  rect('Header Edge', screen, 0, 52, WM.w, 1, '#FFFFFF', 0).opacity = .07;
  const back = frame('Back to widgets', 24, 68, 400, 32, null, 0);
  screen.appendChild(back);
  const arrow = historyIcon(back, 'chevron', 0, 8, 16, COLORS.secondary);
  arrow.rotation = 180; arrow.x = 16; arrow.y = 24;
  text('Label', back, 'Back to widgets', 24, 8, 12, COLORS.secondary, 'medium', 360);
  const body = frame('Scrollable Details', 24, 110, 400, 614, null, 0);
  screen.appendChild(body);
  const icon = frame('Icon Tile', 0, 8, 64, 64, widget.tint, 10);
  historyStroke(icon, '#FFFFFF', .08); body.appendChild(icon);
  text('Monogram', icon, widget.mono, 0, 23, 15, COLORS.secondary, 'semibold', 64, 'CENTER');
  text('Widget Name', body, widget.name, 84, 8, 18, COLORS.text, 'semibold', 316);
  const installed = widget.state !== 'install';
  text('Install Status', body, installed ? 'Installed' : 'Not installed', 84, 40, 11,
    installed ? COLORS.success : COLORS.muted, 'regular', 316);
  text('Summary', body, widget.summary, 0, 98, 13, COLORS.secondary, 'regular', 400).textAutoResize = 'HEIGHT';
  const price = frame('Task Price', 0, 162, 400, 64, COLORS.surface, 12);
  historyStroke(price, COLORS.line, 1); body.appendChild(price);
  text('Price Label', price, 'Cost per task', 16, 23, 12, COLORS.secondary, 'regular', 180);
  text('Credit Cost', price, options.free ? 'Free' : '1 credit / task', 196, 22, 13, COLORS.text, 'semibold', 188, 'RIGHT');
  text('Commands Heading', body, 'Commands', 0, 254, 12, COLORS.text, 'semibold', 400);
  const command = frame('Command', 0, 278, 400, 96, COLORS.surface, 12);
  historyStroke(command, COLORS.line, 1); body.appendChild(command);
  text('Command Name', command, 'Remove Background', 16, 14, 13, COLORS.text, 'semibold', 368);
  text('Command Description', command, 'Create a transparent-background copy of the selected image.',
    16, 40, 12, COLORS.secondary, 'regular', 368).textAutoResize = 'HEIGHT';
  text('Input', body, 'Input: Image', 0, 392, 12, COLORS.secondary, 'regular', 400);
  text('Output', body, 'Output: Image', 0, 416, 12, COLORS.secondary, 'regular', 400);
  text('Privacy Heading', body, 'Privacy', 0, 466, 12, COLORS.text, 'semibold', 400);
  text('Privacy Notice', body, 'The selected image will be uploaded to Glance for cloud processing.',
    0, 492, 12, COLORS.secondary, 'regular', 400).textAutoResize = 'HEIGHT';
  rect('Action Edge', screen, 24, 724, 400, 1, '#FFFFFF', 0).opacity = .07;
  const paired = widget.state === 'update';
  const actions = [];
  if (widget.state === 'install' || paired) {
    const primary = wmAction(screen, widget.state, paired ? 292 : 424, 748);
    primary.x = 24; primary.resize(paired ? 268 : 400, 40);
    const label = primary.findOne(child => child.name === 'Label');
    label.resize(primary.width, label.height); label.y = 12;
    actions.push(primary);
  }
  if (installed) {
    const remove = wmAction(screen, 'remove', 424, 748);
    remove.x = paired ? 304 : 24; remove.resize(paired ? 120 : 400, 40);
    const label = remove.findOne(child => child.name === 'Label');
    label.resize(remove.width, label.height); label.y = 12;
    actions.push(remove);
  }
  return { screen, back, actions };
}

function wmLoadingScene(flow, x) {
  const screen = wmScene(flow, '06 / Widget Market / Loading', x, 'marketplace');
  screen.findAll(child => child.name.startsWith('Widget / ')).forEach(child => child.remove());
  screen.findOne(child => child.name === 'Window Subtitle').characters = 'Loading…';
  screen.findOne(child => child.name === 'Placeholder').characters = 'Search widgets';
  screen.findOne(child => child.name === 'Footer Count').characters = 'Loading…';
  screen.findAll(child => child.name === 'Footer Hint' || child.name === 'Count').forEach(child => child.remove());
  let pillX = WM.margin;
  for (const pill of screen.children.filter(child => child.name.startsWith('Filter / '))) {
    const label = pill.findOne(child => child.name === 'Label');
    const width = 24 + historyTextWidth(label.characters, 12);
    pill.x = pillX; pill.resize(width, 30); pillX += width + 8;
  }
  const loading = frame('Loading Content', 0, WM.listTop, WM.w, WM.h - WM.listTop - 30, '#0B0C0F', 0);
  screen.appendChild(loading);
  const cy = loading.height / 2;
  historyIcon(loading, 'refresh', (WM.w - 20) / 2, cy - 28, 20, COLORS.secondary);
  text('Loading Label', loading, 'Loading…', 0, cy + 8, 13, COLORS.secondary, 'medium', WM.w, 'CENTER');
  return screen;
}

async function generateWidgetMarketDetails() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === WIDGET_MARKET_DETAILS_FRAME);
  if (existing) {
    removeWidgetMarketMetadata(existing);
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Widget Details + Loading already exists; selected it (manual edits preserved).' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const pitch = WM.w + 100;
  const flow = frame(WIDGET_MARKET_DETAILS_FRAME, maxX + 196, 0, pitch * 6 - 100, WM.h + 100, null, 0);
  flow.clipsContent = false; figma.currentPage.appendChild(flow);
  const list = wmScene(flow, '01 / Widget Market / Browse', 0, 'marketplace', { hoverIndex: 0 });
  const widget = WM_CATALOG[0];
  const installed = wmDetailScene(flow, '02 / Widget Details / Installed', pitch, widget);
  const available = wmDetailScene(flow, '03 / Widget Details / Not Installed', pitch * 2, { ...widget, state: 'install' });
  const update = wmDetailScene(flow, '04 / Widget Details / Update Available', pitch * 3, { ...widget, state: 'update' });
  const free = wmDetailScene(flow, '05 / Widget Details / Free', pitch * 4, widget, { free: true });
  wmLoadingScene(flow, pitch * 5);
  const go = target => [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: target.id,
    navigation: 'NAVIGATE', preserveScrollPosition: false, transition: null }] }];
  const link = async (node, target) => {
    if (typeof node.setReactionsAsync === 'function') await node.setReactionsAsync(go(target));
    else node.reactions = go(target);
  };
  const row = list.findOne(child => child.name === 'Widget / ' + widget.name);
  await link(row, installed.screen);
  await link(row.findOne(child => child.name === 'Action / Installed'), installed.screen);
  for (const detail of [installed, available, update, free]) {
    await link(detail.back, list);
    // Free is a pricing specimen; retain its price rather than linking to the
    // one-credit installation specimens. Back works on every detail page.
    if (detail !== free) for (const action of detail.actions) await link(action, action.name === 'Action / Remove' ? available.screen : installed.screen);
  }
  const notes = ['Hover keeps Installed. Click the card to open details.', 'Remove is shown only on the installed detail page.',
    'The same page offers Install when the Widget is not installed.', 'Update and Remove remain separate actions.',
    'creditCost = 0 is displayed as Free.', 'While fetching, show Loading…; show empty only after a successful empty result.'];
  notes.forEach((note, i) => text('Note', flow, note, i * pitch, WM.h + 20, 12, COLORS.secondary,
    'regular', WM.w).textAutoResize = 'HEIGHT');
  figma.currentPage.selection = [flow];
  figma.viewport.scrollAndZoomIntoView([flow]);
  figma.ui.postMessage({ message: 'Created Widget Details + Loading: 6 screens with clickable card, Back, Install and Remove prototype links.' });
}

// Seven focused Widget screens. The existing image/video input and image
// result flows stay in place; older studies are hidden so edits remain available.
const SIMPLE_WIDGET_NAME = 'Widget / Simple Input + Output / Clean Editable';
const OLD_WIDGET_FLOW_PREFIX = 'Widget Flow v1 / ';
const OLD_WIDGET_PAGE_NAMES = [
  'Widget Input / 01 / Image',
  'Widget Input / 02 / Image + Text',
  'Widget Input / 03 / Image + Text + Mask',
  'Widget Input / 04 / Video',
  'Widget Output / 01 / Image',
  'Widget Output / 02 / Text',
  'Widget Output / 03 / Video',
  'Widget Output / 04 / Audio'
];

function simpleWidgetArt(parent, name, x, y, width, height, imageHash, colors) {
  const art = rect(name, parent, x, y, width, height, null, 8, COLORS.line);
  if (imageHash) art.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  else artworkFill(art, colors);
  return art;
}

function simpleWidgetAction(parent, label, x, y, width, primary = false) {
  const action = frame(label + ' Action', x, y, width, 36,
                       primary ? COLORS.accent : COLORS.raised, 8);
  parent.appendChild(action);
  text('Action Label', action, label, 0, 10, 12,
       primary ? '#21130D' : COLORS.text, 'semibold', width, 'CENTER');
  return action;
}

const WIDGET_PAGE_NAMES = [
  'Widget Input / 02 / Image + Text / Revised',
  'Widget Input / 03 / Image + Text + Mask / Revised',
  'Widget Input / 03B / Image + Mask Only',
  'Widget Input / Draw Mask',
  'Widget Output / 02 / Text in Preview',
  'Widget Output / 03 / Video URL Preview',
  'Widget Output / 04 / Audio URL Player'
];

function widgetPageShell(name, x, y, section, hint) {
  const { screen, root, toolbar } = createScreenShell(name, x, 'Widget', section);
  screen.y = y;
  text('Section', toolbar, section.toUpperCase(), 44, 24, 12, COLORS.accent, 'semibold');
  text('Hint', toolbar, hint, 700, 24, 12, COLORS.secondary,
       'regular', 808, 'RIGHT');
  const body = frame('03 / Widget Canvas', 0, 128, 1554, 847, '#0C0D11');
  root.appendChild(body);
  return { screen, root, body };
}

function widgetPagePanel(body, title, subtitle, x, width) {
  const card = panel(body, '04 / Widget Panel', x, 42, width, 740, COLORS.surface, 14);
  text('Title', card, title, 32, 26, 24, COLORS.text, 'semibold');
  text('Subtitle', card, subtitle, 32, 63, 12, COLORS.secondary);
  rect('Header Divider', card, 32, 94, width - 64, 1, COLORS.line);
  return card;
}

function widgetPromptField(parent, x, y, width, height, value, disabled = false) {
  text('Prompt Label', parent, 'PROMPT', x, y, 11,
       disabled ? COLORS.muted : COLORS.secondary, 'semibold');
  const field = panel(parent, disabled ? 'Prompt Field / disabled' : 'Prompt Field',
                      x, y + 23, width, height,
                      disabled ? '#17181C' : '#101115', 9);
  field.strokes = [fill(disabled ? '#303137' : COLORS.line)];
  field.strokeWeight = 1;
  paragraph(disabled ? 'Prompt Text / disabled' : 'Prompt Text', field, value,
            17, 18, width - 34, 13,
            disabled ? COLORS.muted : COLORS.text);
  return field;
}

function widgetPageImageTextInput(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[0], x, y,
    'Input  ·  Image + text', 'Add a prompt to the selected image');
  const card = widgetPagePanel(body, 'Image and prompt',
    'The prompt tells the Widget what to make or change.', 350, 854);
  simpleWidgetArt(card, 'Selected Image', 32, 113, 790, 339, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  text('Image Filename', card, 'portrait.jpg  ·  6.8 MB', 32, 464, 12, COLORS.secondary);
  widgetPromptField(card, 32, 498, 790, 117,
    'Warm light, natural color, soft background');
  simpleWidgetAction(card, 'Change image', 32, 671, 150);
  simpleWidgetAction(card, 'Run Widget', 616, 671, 206, true);
  createStatusbar(root, 'Input  ·  image + text', 'Prompt and one picture');
  return screen;
}

const WIDGET_MULTI_IMAGE_NAMES = [
  'Widget Input / 04 / Multi Image + Text / Add Image',
  'Widget Input / 04 / Multi Image + Text / Four Images'
];

function widgetMultiImageTile(parent, index, x, imageHash) {
  const names = ['portrait.jpg', 'garden.jpg', 'fabric.png', 'window.jpg'];
  const sizes = ['6.8 MB', '4.2 MB', '2.1 MB', '3.4 MB'];
  const palettes = [
    ['#25323A', '#A47761', '#293B33'],
    ['#172D30', '#6C927F', '#C0AD85'],
    ['#322E31', '#A58776', '#524751'],
    ['#1B2936', '#8A9C9D', '#CEB391']
  ];
  const tile = frame('Image ' + (index + 1) + ' / ' + names[index], x, 146,
                     238, 296, '#101115', 10);
  tile.strokes = [fill(COLORS.line)];
  tile.strokeWeight = 1;
  parent.appendChild(tile);
  simpleWidgetArt(tile, 'Image Preview', 8, 8, 222, 224,
                  index === 0 ? imageHash : null, palettes[index]);
  if (index === 0) {
    const base = frame('Base Image Badge', 18, 18, 56, 24, '#241C19', 6);
    base.strokes = [fill(COLORS.accent, .65)];
    base.strokeWeight = 1;
    tile.appendChild(base);
    text('Base Label', base, 'BASE', 0, 5, 10, COLORS.accent,
         'semibold', 56, 'CENTER');
  }
  const remove = frame('Remove Image ' + (index + 1), 194, 16, 28, 28,
                       '#17181D', 7);
  remove.strokes = [fill(COLORS.line)];
  remove.strokeWeight = 1;
  tile.appendChild(remove);
  const close = figma.createNodeFromSvg(ICONS.close.replaceAll('CURRENT', COLORS.text));
  close.name = 'Remove Icon';
  close.resize(16, 16);
  close.x = 6;
  close.y = 6;
  remove.appendChild(close);
  text('Filename', tile, names[index], 12, 245, 12, COLORS.text,
       'medium', 214);
  text('File Size', tile, sizes[index], 12, 269, 11, COLORS.muted);
  return tile;
}

function widgetMultiImageAddTile(parent) {
  const tile = frame('Add Image / fourth slot', 794, 146, 238, 296,
                     '#111216', 10);
  tile.strokes = [fill(COLORS.accent, .52)];
  tile.strokeWeight = 1.5;
  tile.dashPattern = [7, 5];
  parent.appendChild(tile);
  const circle = frame('Add Icon Circle', 92, 86, 54, 54, COLORS.accentSoft, 27);
  circle.strokes = [fill(COLORS.accent, .45)];
  circle.strokeWeight = 1;
  tile.appendChild(circle);
  rect('Plus / horizontal', circle, 17, 26, 20, 2, COLORS.accent, 1);
  rect('Plus / vertical', circle, 26, 17, 2, 20, COLORS.accent, 1);
  text('Add Image Label', tile, 'Add image', 0, 161, 14,
       COLORS.text, 'semibold', 238, 'CENTER');
  text('Add Image Hint', tile, 'Drop or browse · 1 slot left', 0, 188, 11,
       COLORS.secondary, 'regular', 238, 'CENTER');
  return tile;
}

function widgetPageMultiImageInput(name, x, imageHash, count) {
  const full = count === 4;
  const { screen, root, body } = widgetPageShell(name, x, 0,
    'Input  ·  Up to 4 images + text',
    full ? 'Four images selected · maximum reached' : 'Add one more image or run with three');
  const card = widgetPagePanel(body, 'Images and prompt',
    'Use up to four images. The first image is the base; drag cards to change their order.',
    244, 1066);
  text('Images Label', card, 'IMAGES', 32, 115, 11,
       COLORS.secondary, 'semibold');
  text('Image Count', card, count + ' / 4', 956, 112, 13,
       full ? COLORS.accent : COLORS.text, 'semibold', 76, 'RIGHT');
  for (let index = 0; index < count; index++) {
    widgetMultiImageTile(card, index, 32 + index * 254, imageHash);
  }
  if (!full) widgetMultiImageAddTile(card);
  widgetPromptField(card, 32, 474, 1002, 134,
    'Combine the portrait, garden and fabric references into a warm editorial scene. Keep the face natural and use the fourth image only if needed.');
  text('Prompt Help', card,
       'Describe how the images should work together. Each image keeps its place in the order above.',
       32, 647, 11, COLORS.muted, 'regular', 900);
  if (full) {
    text('Limit Note', card, '4 images maximum · remove one to add another',
         32, 687, 12, COLORS.secondary);
  } else {
    text('Limit Note', card, '1 slot available', 32, 687, 12, COLORS.secondary);
  }
  simpleWidgetAction(card, 'Run Widget', 828, 671, 206, true);
  createStatusbar(root, 'Input  ·  multi-image + text',
                  full ? '4 of 4 images selected' : '3 of 4 images selected');
  return screen;
}

async function generateWidgetMultiImageInput(bytes) {
  await loadFonts();
  await createStyles();
  const page = figma.currentPage;
  const present = WIDGET_MULTI_IMAGE_NAMES.map(name =>
    page.children.find(node => node.name === name));
  if (present.every(Boolean)) {
    page.selection = present;
    figma.viewport.scrollAndZoomIntoView(present);
    figma.ui.postMessage({ message: 'The multi-image Widget input study already exists. Showing both editable states.' });
    return;
  }
  let maxX = 0;
  for (const child of page.children) maxX = Math.max(maxX, child.x + child.width);
  const startX = present[0] ? present[0].x
    : present[1] ? present[1].x - 1750 : maxX + 196;
  const imageHash = bytes && bytes.length
    ? figma.createImage(new Uint8Array(bytes)).hash : null;
  if (!present[0]) widgetPageMultiImageInput(WIDGET_MULTI_IMAGE_NAMES[0],
                                               startX, imageHash, 3);
  if (!present[1]) widgetPageMultiImageInput(WIDGET_MULTI_IMAGE_NAMES[1],
                                               startX + 1750, imageHash, 4);
  const screens = WIDGET_MULTI_IMAGE_NAMES.map(name =>
    page.children.find(node => node.name === name));
  page.selection = screens;
  figma.viewport.scrollAndZoomIntoView(screens);
  figma.ui.postMessage({ message: 'Created the 3/4 and 4/4 multi-image + prompt Widget input states.' });
}

function widgetPageImageMaskInput(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[1], x, y,
    'Input  ·  Image + text + mask', 'The mask selects the area to change');
  const card = widgetPagePanel(body, 'Image, prompt and mask',
    'Choose the image, describe the edit, then add a mask.', 250, 1054);
  simpleWidgetArt(card, 'Selected Image', 32, 113, 470, 488, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  text('Image Filename', card, 'portrait.jpg  ·  6.8 MB', 32, 616, 12, COLORS.secondary);
  widgetPromptField(card, 526, 113, 496, 145,
    'Replace the background with a garden');
  text('Mask Label', card, 'MASK', 526, 318, 11, COLORS.muted, 'semibold');
  const mask = panel(card, 'Mask Field', 526, 342, 496, 223, '#101115', 9);
  simpleWidgetArt(mask, 'Mask Preview', 17, 17, 169, 145, null,
                  ['#24252A', '#E8A87C', '#24252A']);
  text('Mask Help', mask, 'Select the area to change', 204, 31, 12, COLORS.text, 'medium');
  text('Mask File', mask, 'Transparent PNG', 204, 57, 11, COLORS.muted);
  simpleWidgetAction(mask, 'Upload mask', 17, 178, 220);
  simpleWidgetAction(mask, 'Draw mask', 254, 178, 225);
  simpleWidgetAction(card, 'Change image', 32, 671, 150);
  simpleWidgetAction(card, 'Run Widget', 816, 671, 206, true);
  createStatusbar(root, 'Input  ·  image + text + mask',
                  'The mask can be uploaded or drawn');
  return screen;
}

function widgetPageMaskOnlyInput(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[2], x, y,
    'Input  ·  Image + mask', 'This Widget does not accept a prompt');
  const card = widgetPagePanel(body, 'Image and mask',
    'Choose an image, then mark the area to change.', 250, 1054);
  simpleWidgetArt(card, 'Selected Image', 32, 113, 470, 488, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  text('Image Filename', card, 'portrait.jpg  ·  6.8 MB', 32, 616, 12, COLORS.secondary);
  widgetPromptField(card, 526, 113, 496, 98,
    'Prompt unavailable for this Widget', true);
  text('Mask Label', card, 'MASK', 526, 265, 11, COLORS.muted, 'semibold');
  const mask = panel(card, 'Mask Field', 526, 289, 496, 276, '#101115', 9);
  simpleWidgetArt(mask, 'Mask Preview', 17, 17, 169, 198, null,
                  ['#24252A', '#E8A87C', '#24252A']);
  text('Mask Help', mask, 'Select the area to change', 204, 31, 12, COLORS.text, 'medium');
  text('Mask File', mask, 'Transparent PNG', 204, 57, 11, COLORS.muted);
  simpleWidgetAction(mask, 'Upload mask', 17, 231, 220);
  simpleWidgetAction(mask, 'Draw mask', 254, 231, 225);
  simpleWidgetAction(card, 'Change image', 32, 671, 150);
  simpleWidgetAction(card, 'Run Widget', 816, 671, 206, true);
  createStatusbar(root, 'Input  ·  image + mask', 'Prompt disabled by Widget manifest');
  return screen;
}

function widgetPageDrawMask(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[3], x, y,
    'Input  ·  Draw mask', 'Paint the area the Widget should change');
  const editor = panel(body, '04 / Mask Editor', 172, 42, 1210, 740, COLORS.surface, 14);
  text('Title', editor, 'Draw mask', 32, 26, 24, COLORS.text, 'semibold');
  text('Subtitle', editor, 'Paint over the area you want to change.', 32, 63, 12, COLORS.secondary);
  rect('Header Divider', editor, 32, 94, 1146, 1, COLORS.line);
  const canvas = panel(editor, 'Image Canvas', 32, 113, 821, 537, '#101115', 9);
  simpleWidgetArt(canvas, 'Source Image', 10, 10, 801, 517, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  const painted = frame('Painted Mask Overlay', 296, 113, 306, 274, null, 0);
  painted.fills = [];
  canvas.appendChild(painted);
  for (let i = 0; i < 7; i++) {
    const stroke = ellipse('Mask Brush Stroke', painted,
      24 + (i % 3) * 72, 12 + i * 30, 76, '#F4B58E');
    stroke.opacity = .42;
  }
  const controls = panel(editor, 'Mask Tools', 877, 113, 301, 537, '#101115', 9);
  text('Tools Label', controls, 'TOOLS', 20, 22, 11, COLORS.muted, 'semibold');
  simpleWidgetAction(controls, 'Brush', 20, 55, 124, true);
  simpleWidgetAction(controls, 'Erase', 157, 55, 124);
  text('Brush Size Label', controls, 'BRUSH SIZE', 20, 119, 11, COLORS.muted, 'semibold');
  rect('Brush Size Track', controls, 20, 152, 261, 5, COLORS.line, 3);
  rect('Brush Size Fill', controls, 20, 152, 113, 5, COLORS.accent, 3);
  ellipse('Brush Size Knob', controls, 126, 146, 17, '#F3EEE8');
  text('Brush Size Value', controls, '32 px', 20, 173, 11, COLORS.secondary);
  rect('Tools Divider', controls, 20, 210, 261, 1, COLORS.line);
  simpleWidgetAction(controls, 'Undo', 20, 232, 124);
  simpleWidgetAction(controls, 'Clear mask', 157, 232, 124);
  text('Mask Guide', controls, 'Orange shows the selected area.', 20, 291, 12, COLORS.secondary);
  text('Source Guide', controls, 'The source image stays visible while you draw.',
       20, 318, 11, COLORS.muted, 'regular', 260);
  simpleWidgetAction(editor, 'Cancel', 902, 671, 124);
  simpleWidgetAction(editor, 'Use mask', 1038, 671, 140, true);
  text('Canvas Filename', editor, 'portrait.jpg  ·  mask preview', 32, 681, 12, COLORS.secondary);
  createStatusbar(root, 'Input  ·  draw mask', 'Brush · Erase · Undo · Clear');
  return screen;
}

function widgetPageTextOutput(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[4], x, y,
    'Output  ·  Text', 'Read the answer next to the source image');
  const card = widgetPagePanel(body, 'Widget result',
    'The Widget returned a prompt as plain text.', 244, 1066);
  simpleWidgetArt(card, 'Source Image', 32, 113, 380, 535, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  const result = panel(card, 'Output Text Preview', 436, 113, 598, 535, '#101115', 9);
  text('Result Type', result, 'TEXT RESULT', 24, 24, 11, COLORS.accent, 'semibold');
  text('Result Title', result, 'Generated prompt', 24, 56, 20, COLORS.text, 'semibold');
  rect('Result Divider', result, 24, 92, 550, 1, COLORS.line);
  paragraph('Result Text', result,
    'A cinematic portrait in warm afternoon light. Natural skin tones, soft depth of field, muted green background, and calm expression. Shot at eye level with gentle contrast and subtle film grain.',
    24, 121, 550, 15, COLORS.text);
  text('Plain Text Note', result, 'Plain text returned by this Widget',
       24, 468, 11, COLORS.muted);
  text('Source Filename', card, 'portrait.jpg', 32, 681, 12, COLORS.secondary);
  simpleWidgetAction(card, 'Copy text', 886, 671, 148, true);
  createStatusbar(root, 'Output  ·  text', 'Copy the generated prompt');
  return screen;
}

function widgetPageVideoOutput(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[5], x, y,
    'Output  ·  Video URL', 'The video loads from its returned URL');
  const card = widgetPagePanel(body, 'Widget result',
    'Preview the video and keep the link.', 244, 1066);
  simpleWidgetArt(card, 'Source Image', 32, 113, 312, 535, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  const result = panel(card, 'Output Video Preview', 368, 113, 666, 535, '#101115', 9);
  text('Result Type', result, 'VIDEO RESULT  ·  URL', 20, 21, 11, COLORS.accent, 'semibold');
  simpleWidgetArt(result, 'Video Frame', 20, 54, 626, 327, null,
                  ['#182532', '#73584F', '#23312E']);
  iconButton(result, 'Play Output Video', 'play', 311, 197, true);
  iconButton(result, 'Play Control', 'play', 20, 399);
  rect('Timeline Track', result, 76, 418, 444, 4, COLORS.line, 2);
  rect('Timeline Progress', result, 76, 418, 171, 4, COLORS.accent, 2);
  text('Duration', result, '00:05 / 00:12', 536, 410, 11, COLORS.secondary);
  rect('URL Divider', result, 20, 456, 626, 1, COLORS.line);
  text('URL Label', result, 'SOURCE URL', 20, 475, 11, COLORS.muted, 'semibold');
  text('URL Value', result, 'https://cdn.example.com/video/result.mp4',
       20, 497, 12, COLORS.secondary, 'regular', 626);
  text('Source Filename', card, 'portrait.jpg', 32, 681, 12, COLORS.secondary);
  simpleWidgetAction(card, 'Copy URL', 748, 671, 132);
  simpleWidgetAction(card, 'Save video', 892, 671, 142, true);
  createStatusbar(root, 'Output  ·  video URL', 'Play the video or copy its URL');
  return screen;
}

function widgetPageAudioOutput(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(WIDGET_PAGE_NAMES[6], x, y,
    'Output  ·  Audio URL', 'Listen without reading a raw OSS link');
  const card = widgetPagePanel(body, 'Widget result',
    'Play the audio and keep the link.', 244, 1066);
  simpleWidgetArt(card, 'Source Image', 32, 113, 312, 535, imageHash,
                  ['#25323A', '#A47761', '#293B33']);
  const player = panel(card, 'Audio Player', 368, 113, 666, 535, '#101115', 9);
  text('Result Type', player, 'AUDIO RESULT  ·  URL', 24, 24, 11, COLORS.accent, 'semibold');
  text('Audio Filename', player, 'result.m4a', 24, 57, 20, COLORS.text, 'semibold');
  text('Audio Length', player, '00:18  ·  stereo', 24, 91, 12, COLORS.muted);
  for (let i = 0; i < 26; i++) {
    const height = 25 + ((i * 37) % 105);
    rect('Waveform Bar', player, 36 + i * 23, 237 - height / 2,
         9, height, COLORS.accent, 4);
  }
  iconButton(player, 'Play Audio', 'play', 24, 336, true);
  rect('Audio Track', player, 80, 353, 433, 4, COLORS.line, 2);
  rect('Audio Progress', player, 80, 353, 146, 4, COLORS.accent, 2);
  text('Audio Time', player, '00:07 / 00:18', 526, 346, 11, COLORS.secondary);
  rect('URL Divider', player, 24, 425, 618, 1, COLORS.line);
  text('URL Label', player, 'SOURCE URL', 24, 446, 11, COLORS.muted, 'semibold');
  text('URL Value', player, 'https://cdn.example.com/audio/result.m4a',
       24, 470, 12, COLORS.secondary, 'regular', 618);
  text('Source Filename', card, 'portrait.jpg', 32, 681, 12, COLORS.secondary);
  simpleWidgetAction(card, 'Copy URL', 748, 671, 132);
  simpleWidgetAction(card, 'Save audio', 892, 671, 142, true);
  createStatusbar(root, 'Output  ·  audio URL', 'Play the audio or copy its URL');
  return screen;
}

async function generateWidgetFlow(bytes) {
  await loadFonts();
  await createStyles();
  const page = figma.currentPage;
  for (const old of page.children.filter(node =>
    node.name.startsWith(OLD_WIDGET_FLOW_PREFIX) &&
    !node.name.startsWith(OLD_WIDGET_FLOW_PREFIX + 'Archived / '))) {
    old.name = OLD_WIDGET_FLOW_PREFIX + 'Archived / ' +
      old.name.slice(OLD_WIDGET_FLOW_PREFIX.length);
    old.visible = false;
  }
  const onePage = page.children.find(node => node.name === SIMPLE_WIDGET_NAME);
  if (onePage) {
    onePage.name = 'Widget / Archived / Simple Input + Output';
    onePage.visible = false;
  }
  for (const oldName of OLD_WIDGET_PAGE_NAMES) {
    const old = page.children.find(node => node.name === oldName);
    if (!old) continue;
    old.name = 'Widget / Archived / v1 / ' + oldName;
    old.visible = false;
  }
  const present = WIDGET_PAGE_NAMES.map(name =>
    page.children.find(node => node.name === name));
  if (present.every(Boolean)) {
    page.selection = [present[0]];
    figma.viewport.scrollAndZoomIntoView([present[0]]);
    figma.ui.postMessage({ message: 'All 7 revised Widget pages already exist. Showing the first input page.' });
    return;
  }
  const firstIndex = present.findIndex(Boolean);
  let startX;
  if (firstIndex >= 0) {
    startX = present[firstIndex].x - (firstIndex % 4) * 1750;
  } else {
    let maxX = 0;
    for (const child of page.children) maxX = Math.max(maxX, child.x + child.width);
    startX = maxX + 196;
  }
  const imageHash = bytes && bytes.length ? figma.createImage(new Uint8Array(bytes)).hash : null;
  const creators = [widgetPageImageTextInput, widgetPageImageMaskInput,
    widgetPageMaskOnlyInput, widgetPageDrawMask, widgetPageTextOutput,
    widgetPageVideoOutput, widgetPageAudioOutput];
  let created = 0;
  for (let index = 0; index < WIDGET_PAGE_NAMES.length; index++) {
    if (present[index]) continue;
    const x = startX + (index % 4) * 1750;
    const y = index < 4 ? 0 : 1160;
    creators[index](x, y, imageHash);
    created++;
  }
  const first = page.children.find(node => node.name === WIDGET_PAGE_NAMES[0]);
  page.selection = [first];
  figma.viewport.scrollAndZoomIntoView([first]);
  figma.ui.postMessage({ message: 'Created ' + created +
    ' revised Widget pages. Four inputs are above three outputs; showing the first input.' });
  figma.notify('Revised Widget input and output pages created');
}

// Mask input, draw only. A Widget that declares `mask` shows only "Draw mask" (no upload), a Widget without `prompt`
// shows no prompt field at all, and the editor has a single brush (selected by default, no eraser) in Glance's
// accent color; the pointer over the canvas is a circle the size of the brush, not a crosshair.
const MASK_DRAW_ONLY_NAMES = [
  'Widget Input / 03 / Image + Text + Mask / Draw Only',
  'Widget Input / 03B / Image + Mask Only / Draw Only',
  'Widget Input / Draw Mask / Brush Only'
];

// What the mask field shows once an area is drawn: a dark tile with the accent over the selected area.
function maskDrawnPreview(parent, x, y, width, height) {
  rect('Mask Preview', parent, x, y, width, height, '#24252A', 8, COLORS.line);
  const size = Math.round(Math.min(width, height) * .52);
  const blob = ellipse('Mask Preview / selected area', parent, x + Math.round(width * .30), y + Math.round(height * .2), size, COLORS.accent);
  blob.opacity = .55;
}

function widgetPageImageMaskDrawOnly(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(MASK_DRAW_ONLY_NAMES[0], x, y,
    'Input  ·  Image + text + mask', 'Draw the area to change');
  const card = widgetPagePanel(body, 'Image, prompt and mask',
    'Choose the image, describe the edit, then draw the mask.', 250, 1054);
  simpleWidgetArt(card, 'Selected Image', 32, 113, 470, 488, imageHash, ['#25323A', '#A47761', '#293B33']);
  text('Image Filename', card, 'portrait.jpg  ·  6.8 MB', 32, 616, 12, COLORS.secondary);
  widgetPromptField(card, 526, 113, 496, 145, 'Replace the background with a garden');
  text('Mask Label', card, 'MASK', 526, 318, 11, COLORS.muted, 'semibold');
  const mask = panel(card, 'Mask Field', 526, 342, 496, 223, '#101115', 9);
  maskDrawnPreview(mask, 17, 17, 169, 145);
  text('Mask Help', mask, 'Select the area to change', 204, 31, 12, COLORS.text, 'medium');
  text('Mask Hint', mask, 'Paint it on the image.', 204, 57, 11, COLORS.muted);
  simpleWidgetAction(mask, 'Draw mask', 17, 178, 462);
  simpleWidgetAction(card, 'Change image', 32, 671, 150);
  simpleWidgetAction(card, 'Run Widget', 816, 671, 206, true);
  createStatusbar(root, 'Input  ·  image + text + mask', 'The mask is drawn on the image');
  return screen;
}

function widgetPageMaskOnlyDrawOnly(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(MASK_DRAW_ONLY_NAMES[1], x, y,
    'Input  ·  Image + mask', 'This Widget has no prompt');
  const card = widgetPagePanel(body, 'Image and mask',
    'Choose an image, then draw the area to change.', 250, 1054);
  simpleWidgetArt(card, 'Selected Image', 32, 113, 470, 488, imageHash, ['#25323A', '#A47761', '#293B33']);
  text('Image Filename', card, 'portrait.jpg  ·  6.8 MB', 32, 616, 12, COLORS.secondary);
  // No prompt field at all: the mask takes the whole right column.
  text('Mask Label', card, 'MASK', 526, 113, 11, COLORS.muted, 'semibold');
  const mask = panel(card, 'Mask Field', 526, 137, 496, 428, '#101115', 9);
  maskDrawnPreview(mask, 17, 17, 462, 300);
  text('Mask Help', mask, 'Select the area to change', 17, 333, 12, COLORS.text, 'medium');
  text('Mask Hint', mask, 'Paint it on the image.', 17, 355, 11, COLORS.muted);
  simpleWidgetAction(mask, 'Draw mask', 17, 378, 462);
  simpleWidgetAction(card, 'Change image', 32, 671, 150);
  simpleWidgetAction(card, 'Run Widget', 816, 671, 206, true);
  createStatusbar(root, 'Input  ·  image + mask', 'No prompt field: the Widget does not accept one');
  return screen;
}

function widgetPageDrawMaskBrushOnly(x, y, imageHash) {
  const { screen, root, body } = widgetPageShell(MASK_DRAW_ONLY_NAMES[2], x, y,
    'Input  ·  Draw mask', 'Paint the area the Widget should change');
  const editor = panel(body, '04 / Mask Editor', 172, 42, 1210, 740, COLORS.surface, 14);
  text('Title', editor, 'Draw mask', 32, 26, 24, COLORS.text, 'semibold');
  text('Subtitle', editor, 'Paint over the area you want to change.', 32, 63, 12, COLORS.secondary);
  rect('Header Divider', editor, 32, 94, 1146, 1, COLORS.line);
  const canvas = panel(editor, 'Image Canvas', 32, 113, 821, 537, '#101115', 9);
  simpleWidgetArt(canvas, 'Source Image', 10, 10, 801, 517, imageHash, ['#25323A', '#A47761', '#293B33']);
  const painted = frame('Painted Mask Overlay', 296, 113, 306, 274, null, 0);
  painted.fills = [];
  canvas.appendChild(painted);
  for (let i = 0; i < 7; i++) {
    // The brush paints in Glance's accent color.
    const stroke = ellipse('Mask Brush Stroke', painted, 24 + (i % 3) * 72, 12 + i * 30, 76, COLORS.accent);
    stroke.opacity = .42;
  }
  // The pointer over the canvas is a circle the size of the brush (here 32 px), not a crosshair.
  const cursor = ellipse('Brush Cursor (circle, replaces the crosshair)', canvas, 624, 300, 32, '#FFFFFF');
  cursor.fills = [];
  cursor.strokes = [fill('#FFFFFF', .95)];
  cursor.strokeWeight = 1.5;
  cursor.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .55 }, offset: { x: 0, y: 0 },
                      radius: 2, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const controls = panel(editor, 'Mask Tools', 877, 113, 301, 537, '#101115', 9);
  text('Tools Label', controls, 'TOOLS', 20, 22, 11, COLORS.muted, 'semibold');
  // One tool: the brush, selected by default. There is no eraser (Undo and Clear mask cover mistakes).
  simpleWidgetAction(controls, 'Brush', 20, 55, 261, true);
  text('Brush Size Label', controls, 'BRUSH SIZE', 20, 119, 11, COLORS.muted, 'semibold');
  rect('Brush Size Track', controls, 20, 152, 261, 5, COLORS.line, 3);
  rect('Brush Size Fill', controls, 20, 152, 113, 5, COLORS.accent, 3);
  ellipse('Brush Size Knob', controls, 126, 146, 17, '#F3EEE8');
  text('Brush Size Value', controls, '32 px', 20, 173, 11, COLORS.secondary);
  rect('Tools Divider', controls, 20, 210, 261, 1, COLORS.line);
  simpleWidgetAction(controls, 'Undo', 20, 232, 124);
  simpleWidgetAction(controls, 'Clear mask', 157, 232, 124);
  text('Mask Guide', controls, 'The highlighted area will be changed.', 20, 291, 12, COLORS.secondary);
  text('Source Guide', controls, 'The source image stays visible while you draw.', 20, 318, 11, COLORS.muted, 'regular', 260);
  simpleWidgetAction(editor, 'Cancel', 902, 671, 124);
  simpleWidgetAction(editor, 'Use mask', 1038, 671, 140, true);
  text('Canvas Filename', editor, 'portrait.jpg  ·  mask preview', 32, 681, 12, COLORS.secondary);
  createStatusbar(root, 'Input  ·  draw mask', 'Brush · Undo · Clear');
  return screen;
}

async function generateMaskDrawOnlyPages(bytes) {
  await loadFonts();
  await createStyles();
  const page = figma.currentPage;
  const present = MASK_DRAW_ONLY_NAMES.map(name => page.children.find(node => node.name === name));
  if (present.every(Boolean)) {
    page.selection = present;
    figma.viewport.scrollAndZoomIntoView(present);
    figma.ui.postMessage({ message: 'The draw-only mask pages already exist. Showing them without changing your edits.' });
    return;
  }
  const imageHash = bytes && bytes.length ? figma.createImage(new Uint8Array(bytes)).hash : null;
  const firstIndex = present.findIndex(Boolean);
  let startX;
  if (firstIndex >= 0) {
    startX = present[firstIndex].x - firstIndex * 1750;
  } else {
    let maxX = 0;
    for (const child of page.children) maxX = Math.max(maxX, child.x + child.width);
    startX = maxX + 196;
  }
  const creators = [widgetPageImageMaskDrawOnly, widgetPageMaskOnlyDrawOnly, widgetPageDrawMaskBrushOnly];
  creators.forEach((create, index) => { if (!present[index]) create(startX + index * 1750, 0, imageHash); });
  const created = MASK_DRAW_ONLY_NAMES.map(name => page.children.find(node => node.name === name));
  page.selection = created;
  figma.viewport.scrollAndZoomIntoView(created);
  figma.ui.postMessage({ message: 'Created the draw-only mask pages: image + text + mask, image + mask without a prompt field, and the brush-only editor.' });
  figma.notify('Draw-only mask pages created');
}

const WIDGET_OSS_RESULT_SOURCE_NAME = 'Widget Output / Image URL / OSS Result';
const WIDGET_OSS_RESULT_NAME = 'Widget Output / Image URL / OSS Result / Refined';

function createWidgetOSSResultPage(x, imageHash) {
  const screen = frame(WIDGET_OSS_RESULT_NAME, x, 0, 1554, 1012, COLORS.bg, 16);
  screen.strokes = [fill(COLORS.line)];
  screen.strokeWeight = 1;
  figma.currentPage.appendChild(screen);
  const root = frame('Editable Content', 0, 0, 1554, 1012, null, 0);
  root.fills = [];
  screen.appendChild(root);
  const titlebar = frame('01 / Titlebar', 0, 0, 1554, 58, COLORS.chrome);
  root.appendChild(titlebar);
  ellipse('Close', titlebar, 24, 23, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 44, 23, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 64, 23, 12, '#61C554');
  text('Window Title', titlebar, 'Widget', 0, 14, 15,
       COLORS.text, 'semibold', 1554, 'CENTER');
  text('Subtitle', titlebar, 'Widget result  ·  Image', 0, 38, 11,
       COLORS.muted, 'regular', 1554, 'CENTER');
  const body = frame('03 / Widget Canvas', 0, 58, 1554, 954, '#0C0D11');
  root.appendChild(body);

  // The source frame intentionally clips the top of the stage and the bottom
  // of the image. These coordinates match the user's edited Figma layout.
  const stage = panel(body, '06 / Generated Image Stage', 32, -47, 1522, 868,
                      COLORS.canvas, 9);
  const preview = rect('Generated Image Preview', stage, 208, 52, 1073, 942,
                       null, 8, COLORS.line);
  if (imageHash) {
    preview.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FIT' }];
  } else {
    artworkFill(preview, ['#2C3440', '#B27D61', '#2C4136']);
  }
  text('OSS Result Label', stage, 'OSS RESULT',
       20, 58, 12, COLORS.accent, 'semibold');

  const copy = frame('Copy Result URL Action', 1350, 56, 148, 34,
                     COLORS.raised, 8);
  copy.strokes = [fill(COLORS.accent, .72)];
  copy.strokeWeight = 1;
  stage.appendChild(copy);
  const copyIcon = figma.createNodeFromSvg(ICONS.copy.replaceAll('CURRENT', COLORS.accent));
  copyIcon.name = 'Copy URL Icon';
  copyIcon.resize(16, 16);
  copyIcon.x = 14;
  copyIcon.y = 9;
  copy.appendChild(copyIcon);
  text('Copy Result URL Label', copy, 'Copy URL',
       36, 9, 12, COLORS.accent, 'semibold', 100, 'CENTER');

  const strip = frame('07 / Original and Result Filmstrip', 669, 831, 216, 106,
                      null, 0);
  strip.fills = [];
  body.appendChild(strip);
  const original = frame('Original Thumbnail', 0, 0, 96, 96,
                         COLORS.surface, 8);
  original.strokes = [fill(COLORS.line)];
  original.strokeWeight = 1;
  strip.appendChild(original);
  simpleWidgetArt(original, 'Original Image', 4, 4, 88, 88, null,
                  ['#25323A', '#A47761', '#293B33']);
  const originalLabel = frame('Original Label Background', 4, 69, 88, 23,
                              '#101115', 5);
  original.appendChild(originalLabel);
  text('Original Label', originalLabel, 'ORIGINAL',
       0, 6, 10, COLORS.text, 'semibold', 88, 'CENTER');

  const result = frame('Generated Result Thumbnail / selected', 120, 0, 96, 96,
                       COLORS.surface, 8);
  result.strokes = [fill(COLORS.accent)];
  result.strokeWeight = 2;
  strip.appendChild(result);
  simpleWidgetArt(result, 'Result Image', 4, 4, 88, 88, imageHash,
                  ['#2C3440', '#B27D61', '#2C4136']);
  const resultLabel = frame('Result Label Background', 4, 69, 88, 23,
                            '#30231F', 5);
  result.appendChild(resultLabel);
  text('Result Label', resultLabel, 'RESULT · OSS',
       0, 6, 10, COLORS.accent, 'semibold', 88, 'CENTER');
  return screen;
}

function refineWidgetOSSResultControls(screen) {
  const stage = screen.findOne(node => node.name === '06 / Generated Image Stage');
  if (!stage) throw new Error('OSS result page has no generated image stage');
  let copy = stage.findOne(node => node.name === 'Copy Result URL Action');
  const existingLabel = stage.findOne(node => node.name === 'OSS Result Label');
  const copyText = copy && copy.findOne(node => node.name === 'Copy Result URL Label');
  if (existingLabel && copy && copy.width === 148 && copy.height === 34 && copyText) {
    return false;
  }

  const oldBadge = stage.findOne(node => node.name === 'Preview Result Badge');
  if (oldBadge) oldBadge.remove();
  if (!existingLabel) {
    text('OSS Result Label', stage, 'OSS RESULT',
         20, 58, 12, COLORS.accent, 'semibold');
  }

  if (!copy) {
    copy = frame('Copy Result URL Action', 1350, 56, 148, 34,
                 COLORS.raised, 8);
    stage.appendChild(copy);
  }
  copy.x = 1350;
  copy.y = 56;
  copy.resize(148, 34);
  copy.cornerRadius = 8;
  copy.fills = [fill(COLORS.raised)];
  copy.strokes = [fill(COLORS.accent, .72)];
  copy.strokeWeight = 1;
  for (const oldText of stage.findAll(node => node.name === 'Copy Result URL Label')) {
    oldText.remove();
  }
  for (const oldIcon of copy.findAll(node => node.name === 'Copy URL Icon')) {
    oldIcon.remove();
  }
  const copyIcon = figma.createNodeFromSvg(ICONS.copy.replaceAll('CURRENT', COLORS.accent));
  copyIcon.name = 'Copy URL Icon';
  copyIcon.resize(16, 16);
  copyIcon.x = 14;
  copyIcon.y = 9;
  copy.appendChild(copyIcon);
  text('Copy Result URL Label', copy, 'Copy URL',
       36, 9, 12, COLORS.accent, 'semibold', 100, 'CENTER');
  return true;
}

async function generateWidgetOSSResult(bytes) {
  await loadFonts();
  await createStyles();
  const page = figma.currentPage;
  const existing = page.children.find(child => child.name === WIDGET_OSS_RESULT_NAME);
  if (existing) {
    const updated = refineWidgetOSSResultControls(existing);
    page.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: updated
      ? 'Updated OSS result label and compact Copy URL button. Thumbnails left unchanged.'
      : 'Refined OSS result page already exists. Showing it without changing edits.' });
    return;
  }
  let maxX = 0;
  for (const child of page.children) maxX = Math.max(maxX, child.x + child.width);
  const source = page.children.find(child => child.name === WIDGET_OSS_RESULT_SOURCE_NAME);
  let screen;
  if (source) {
    screen = source.clone();
    screen.name = WIDGET_OSS_RESULT_NAME;
    screen.x = maxX + 196;
    screen.y = source.y;
    refineWidgetOSSResultControls(screen);
  } else {
    const imageHash = bytes && bytes.length
      ? figma.createImage(new Uint8Array(bytes)).hash : null;
    screen = createWidgetOSSResultPage(maxX + 196, imageHash);
  }
  page.selection = [screen];
  figma.viewport.scrollAndZoomIntoView([screen]);
  figma.ui.postMessage({ message: source
    ? 'Created refined OSS result page from your edited Figma frame; thumbnails preserved.'
    : 'Created refined OSS result page.' });
  figma.notify('Refined Widget OSS result page created');
}

// A single round icon button used in the Preview-style top chrome bar.
function previewRoundButton(parent, name, iconName, x, y, tint = '#F3F3F3', fillHex = '#2A2B2F') {
  const node = frame(name, x, y, 28, 28, null, 14);
  node.fills = [fill(fillHex, 0.9)];
  node.strokes = [fill('#FFFFFF', 0.1)];
  node.strokeWeight = 1;
  parent.appendChild(node);
  const svg = figma.createNodeFromSvg(ICONS[iconName].replaceAll('CURRENT', tint));
  svg.name = 'Icon / ' + iconName;
  svg.resize(15, 15);
  svg.x = 6.5;
  svg.y = 6.5;
  node.appendChild(svg);
  return node;
}

// A borderless icon slot (no chip), for the flat action icons in the top bar.
function previewFlatIcon(parent, name, iconName, x, y, size = 18, tint = '#C7C7CC') {
  const svg = figma.createNodeFromSvg(ICONS[iconName].replaceAll('CURRENT', tint));
  svg.name = name;
  svg.resize(size, size);
  svg.x = x;
  svg.y = y;
  parent.appendChild(svg);
  return svg;
}

// Preview-style build: a single compact top chrome bar (traffic-adjacent round
// controls on the left, filename in the middle, action icons + "Open with"
// pill on the right), with the image flush to every edge underneath it.
function createPreviewChromeStudyScreen(x, imageHash = null, imageSize = null) {
  const width = imageSize && imageSize.width ? imageSize.width : 654;
  const height = imageSize && imageSize.height ? imageSize.height : 1012;
  const board = frame('Dark Refresh v3 / Image Viewer / Preview Chrome', x, 0, width, height, null, 12);
  board.strokes = [fill('#000000', 0.55)];
  board.strokeWeight = 1;
  if (imageHash) {
    board.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  } else {
    artworkFill(board, ['#C9B39C', '#8C7A66', '#4A4036']);
  }
  figma.currentPage.appendChild(board);

  const barH = 52;
  const bar = frame('01 / Preview Top Bar', 0, 0, width, barH, null, 0);
  bar.fills = [fill('#1B1C1E', 0.94)];
  bar.effects = [{ type: 'BACKGROUND_BLUR', radius: 24, visible: true }];
  board.appendChild(bar);
  // Hairline separating the bar from the image.
  rect('Bar Divider', bar, 0, barH - 1, width, 1, '#000000').opacity = 0.5;

  // Left cluster: close + markup round buttons.
  previewRoundButton(bar, 'Close', 'close', 14, 12, '#F3F3F3', '#3A3B3F');
  previewRoundButton(bar, 'Markup', 'markup', 48, 12, '#F3F3F3', '#2A2B2F');

  // Center-left: info + check status icons, then the filename.
  previewFlatIcon(bar, 'Icon / info', 'info', 92, 17, 18, '#8E8E93');
  previewFlatIcon(bar, 'Icon / check', 'check', 116, 17, 18, '#8E8E93');
  text('Filename', bar, 'input-09672AEE-FC4D-4116-B8F9-20E27300A34F.jpg',
    142, 18, 13, '#F3F3F3', 'semibold');

  // Right cluster (anchored to the right edge): "Open with" pill, share, sidebar.
  const pill = frame('Open with Preview', width - 148, 12, 132, 28, null, 8);
  pill.fills = [fill('#2A2B2F', 0.9)];
  pill.strokes = [fill('#FFFFFF', 0.1)];
  pill.strokeWeight = 1;
  bar.appendChild(pill);
  text('Pill Label', pill, 'Open with Preview', 0, 7, 12, '#F3F3F3', 'medium', 132, 'CENTER');
  previewFlatIcon(bar, 'Icon / share', 'share', width - 182, 17, 18, '#C7C7CC');
  previewFlatIcon(bar, 'Icon / sidebar', 'sidebar', width - 214, 17, 18, '#C7C7CC');

  return board;
}

function createImageInspectChromeStudyScreen(x, imageHash = null) {
  const width = 1554;
  const height = 1012;
  const board = frame('Dark Refresh v3 / Image Inspect / Clean Editable', x, 0, width, height, null, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  if (imageHash) {
    board.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  } else {
    artworkFill(board, ['#24313B', '#A77B72', '#26352D']);
  }
  figma.currentPage.appendChild(board);

  const imageShade = rect('Image / readability shade', board, 0, 0, width, height, '#07080A', 16);
  imageShade.opacity = .08;
  createBareSystemControls(board);
  createFloatingInspectToolbar(board, width, 'Information');

  const info = frame('04 / Image Information / active preview', width - 412, 112, 372, 684, null, 16);
  info.fills = [fill('#161719', .92)];
  info.strokes = [fill('#FFFFFF', .12)];
  info.strokeWeight = 1;
  info.effects = [
    { type: 'BACKGROUND_BLUR', radius: 22, visible: true },
    {
      type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .32 },
      offset: { x: 0, y: 12 }, radius: 28, spread: 0, visible: true, blendMode: 'NORMAL'
    }
  ];
  board.appendChild(info);
  text('Heading', info, 'Image information', 24, 24, 17, '#F3F3F3', 'semibold');
  text('Hint', info, 'Visible when Information is selected', 24, 52, 11, '#B8B8BD', 'regular');
  rect('Header Divider', info, 24, 82, 324, 1, '#FFFFFF').opacity = .12;
  metadataRow(info, 'Name', 'alpine-lake.jpg', 112);
  metadataRow(info, 'Dimensions', '3840 × 2560', 158);
  metadataRow(info, 'Format', 'JPEG', 204);
  metadataRow(info, 'File size', '6.8 MB', 250);
  metadataRow(info, 'Color profile', 'sRGB', 296);
  metadataRow(info, 'Created', 'Mar 14, 2024', 342);
  text('Quick Actions', info, 'QUICK ACTIONS', 24, 414, 10, '#B8B8BD', 'semibold');
  const remove = frame('Remove Background', 24, 442, 324, 42, '#1D1E22', 10);
  remove.strokes = [fill('#FFFFFF', .12)]; remove.strokeWeight = 1; info.appendChild(remove);
  text('Label', remove, 'Remove Background', 16, 13, 12, '#F3F3F3', 'medium');
  const upscale = frame('Upscale 2×', 24, 494, 324, 42, '#1D1E22', 10);
  upscale.strokes = [fill('#FFFFFF', .12)]; upscale.strokeWeight = 1; info.appendChild(upscale);
  text('Label', upscale, 'Upscale 2×', 16, 13, 12, '#F3F3F3', 'medium');

  const task = frame('05 / Processing Toast', 40, height - 112, 404, 64, null, 14);
  task.fills = [fill('#161719', .90)];
  task.strokes = [fill('#FFFFFF', .12)]; task.strokeWeight = 1;
  task.effects = [{ type: 'BACKGROUND_BLUR', radius: 18, visible: true }];
  board.appendChild(task);
  ellipse('Status', task, 18, 27, 10, COLORS.accent);
  text('Task', task, 'Remove Background', 44, 15, 13, '#F3F3F3', 'semibold');
  text('Progress', task, 'Processing · 64%', 44, 35, 11, '#B8B8BD', 'regular');
  return board;
}

function filmstripStudyThumbnail(parent, index, x, selected = false) {
  const palettes = [
    ['#24313B', '#A77B72', '#26352D'], ['#342A32', '#8C6671', '#28343B'],
    ['#24382F', '#6F9B7A', '#28302D'], ['#302A26', '#B08565', '#3B3930'],
    ['#27323C', '#7890A4', '#3A4A42'], ['#352C3A', '#966E8B', '#30333E'],
    ['#293128', '#97A66E', '#3B382B']
  ];
  const item = frame('Thumbnail ' + (index + 1), x, 0, 96, 96, COLORS.raised, 9);
  item.strokes = [fill(selected ? COLORS.accent : COLORS.line, selected ? .9 : 1)];
  item.strokeWeight = selected ? 3 : 2;
  parent.appendChild(item);
  artworkFill(rect('Preview', item, selected ? 2 : 3, selected ? 2 : 3,
                   selected ? 92 : 90, selected ? 92 : 90, null, 6), palettes[index]);
  return item;
}

function createImageFilmstripScrollStudyScreen(x) {
  const board = frame('Image Inspect / Filmstrip Scroll / Review', x, 0, 1554, 1012, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)]; board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Review Heading', board, 'Image Inspect  /  filmstrip after six images', 40, 38,
       18, COLORS.text, 'semibold');
  text('Review Note', board,
       'Six thumbnails stay at 96 × 96. Additional images scroll horizontally without shrinking.',
       40, 68, 12, COLORS.secondary, 'regular', 900);

  const canvas = frame('01 / Image Canvas', 40, 112, 1474, 650, COLORS.canvas, 12);
  canvas.strokes = [fill(COLORS.line)]; canvas.strokeWeight = 1; board.appendChild(canvas);
  artworkFill(rect('Image / full bleed', canvas, 0, 0, 1474, 650, null, 12),
              ['#24313B', '#A77B72', '#26352D']);
  createFloatingInspectToolbar(canvas, 1474, 'Focus');

  const viewportWidth = 6 * 96 + 5 * 10;
  const viewport = frame('02 / Filmstrip Viewport / six visible',
                         Math.round((1554 - viewportWidth) / 2), 794,
                         viewportWidth, 118, '#111217', 12);
  viewport.strokes = [fill(COLORS.line)]; viewport.strokeWeight = 1;
  board.appendChild(viewport);
  const content = frame('Scrollable Thumbnail Content / seven images', 0, 0,
                        7 * 96 + 6 * 10, 96, null, 0);
  content.fills = []; viewport.appendChild(content);
  for (let i = 0; i < 7; i++) filmstripStudyThumbnail(content, i, i * 106, i === 0);

  const scrollbar = frame('03 / Themed Scrollbar', 0, 104, viewportWidth, 6, null, 3);
  scrollbar.fills = []; viewport.appendChild(scrollbar);
  rect('Scrollbar Track', scrollbar, 0, 1.5, viewportWidth, 3, '#34353A', 1.5);
  const thumbWidth = Math.round(viewportWidth * 6 / 7);
  const thumb = rect('Scrollbar Thumb / warm cue', scrollbar, 0, 1, thumbWidth, 4, COLORS.accent, 2);
  thumb.opacity = .82;

  text('Visible Capacity', board, '6 visible', 40, 938, 11, COLORS.accent, 'semibold');
  text('Scroll Behavior', board, 'Trackpad, mouse wheel, or drag the warm thumb', 132, 938,
       11, COLORS.muted, 'regular');
  return board;
}

async function generateImageFilmstripScrollStudy() {
  await loadFonts();
  await createStyles();
  const name = 'Image Inspect / Filmstrip Scroll / Review';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Image Filmstrip Scroll Study already exists.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createImageFilmstripScrollStudyScreen(maxX + 196);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Image Filmstrip Scroll Study.' });
  figma.notify('Image Filmstrip Scroll Study created');
}

// Resolve the photo to fill a study with. Prefer freshly-uploaded bytes (so the
// user can drop in a real picture), otherwise reuse an IMAGE fill already on one
// of the named source frames. Returns { imageHash, imageSize } or nulls.
async function resolveStudyImage(bytes, sourceNames) {
  if (bytes && bytes.length) {
    const image = figma.createImage(new Uint8Array(bytes));
    let imageSize = null;
    if (image.getSizeAsync) {
      try { imageSize = await image.getSizeAsync(); } catch (e) { imageSize = null; }
    }
    return { imageHash: image.hash, imageSize };
  }
  const source = sourceNames
    .map(sourceName => figma.currentPage.children.find(child => child.name === sourceName))
    .find(Boolean);
  const sourceFill = source && Array.isArray(source.fills)
    ? source.fills.find(paint => paint.type === 'IMAGE')
    : null;
  return {
    imageHash: sourceFill ? sourceFill.imageHash : null,
    imageSize: source ? { width: source.width, height: source.height } : null
  };
}

// Match the Focus/Simple-Operation frame under any of the names it may carry.
// The user renamed it to "fouce Mode" and added their own layers, so we match
// on both spellings and NEVER rebuild children.
const FOCUS_FRAME_NAMES = [
  'Dark Refresh v3 / Image Viewer / fouce Mode',
  'Dark Refresh v3 / Image Viewer / Focus Mode',
  'Dark Refresh v3 / Image Viewer / Simple Operation'
];
const COMPARE_FRAME_NAMES = [
  'Dark Refresh v3 / Image Viewer / Compare Mode'
];

function findFrameByNames(names) {
  return names
    .map(n => figma.currentPage.children.find(child => child.name === n))
    .find(Boolean) || null;
}

// Replace ONLY the color-block fill(s) with a real image, preserving every
// other layer and style the user has edited. Non-destructive: no child is
// removed, moved, or restyled.
async function replaceStudyImages(bytes) {
  await loadFonts();
  await createStyles();

  const focus = findFrameByNames(FOCUS_FRAME_NAMES);
  const compare = findFrameByNames(COMPARE_FRAME_NAMES);
  if (!focus && !compare) {
    figma.ui.postMessage({ message: 'Neither the Focus/fouce Mode nor Compare Mode frame was found on this page.' });
    figma.notify('Nothing to update', { error: true });
    return;
  }

  // Determine the image hash. Prefer uploaded bytes; else reuse whatever image
  // one of the frames already carries so the other can be synced to it.
  let imageHash = null;
  if (bytes && bytes.length) {
    imageHash = figma.createImage(new Uint8Array(bytes)).hash;
  } else {
    const carrier = [focus, compare].filter(Boolean);
    for (const frameNode of carrier) {
      const boardFill = Array.isArray(frameNode.fills)
        ? frameNode.fills.find(p => p.type === 'IMAGE') : null;
      if (boardFill) { imageHash = boardFill.imageHash; break; }
      const paneWithImage = frameNode.findOne(n =>
        Array.isArray(n.fills) && n.fills.some(p => p.type === 'IMAGE'));
      if (paneWithImage) {
        imageHash = paneWithImage.fills.find(p => p.type === 'IMAGE').imageHash;
        break;
      }
    }
  }
  if (!imageHash) {
    figma.ui.postMessage({ message: 'No image provided. Choose a Reference image first, then click again.' });
    figma.notify('Pick a reference image', { error: true });
    return;
  }

  const updated = [];
  // Focus frame: the color block is the board's own fill.
  if (focus) {
    focus.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    updated.push(focus);
  }
  // Compare frame: the color blocks are the A / B panes (fall back to the board
  // fill if the panes aren't present because of user restructuring).
  if (compare) {
    const paneA = compare.findOne(n => n.name === 'Compare / A');
    const paneB = compare.findOne(n => n.name === 'Compare / B');
    if (paneA || paneB) {
      if (paneA) paneA.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
      if (paneB) paneB.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    } else {
      compare.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    }
    updated.push(compare);
  }

  figma.currentPage.selection = updated;
  figma.viewport.scrollAndZoomIntoView(updated);
  figma.ui.postMessage({ message: 'Replaced the color blocks with your image (styles untouched): ' +
    updated.map(f => f.name).join(', ') });
  figma.notify('Image applied to ' + updated.length + ' frame(s)');
}

// The original viewer comparison uses two source photos, reused by Focus and
// several thumbnail/motion frames. Swap by Figma image hash so every reuse gets
// the matching landscape while each layer's crop, size and effects remain.
async function replaceViewerBrandImages(beforeBytes, afterBytes) {
  if (!beforeBytes || !beforeBytes.length || !afterBytes || !afterBytes.length) {
    throw new Error('Choose both landscape images before replacing the portraits.');
  }
  const page = figma.currentPage;
  const beforeSource = page.findOne(node => node.id === '38:3354') ||
    page.findOne(node => node.name === 'input-09672AEE-FC4D-4116-B8F9-20E27300A34F 1');
  const afterSource = page.findOne(node => node.id === '38:3356') ||
    page.findOne(node => node.id === '49:3') ||
    page.findOne(node => node.name === 'input-4146ACDB-17EC-42B8-98CE-E7BF4297D9D9 1');
  const sourceHash = node => Array.isArray(node && node.fills)
    ? (node.fills.find(paint => paint.type === 'IMAGE') || {}).imageHash : null;
  const beforeOldHash = sourceHash(beforeSource);
  const afterOldHash = sourceHash(afterSource);
  if (!beforeOldHash || !afterOldHash || beforeOldHash === afterOldHash) {
    throw new Error('The two original viewer photo layers could not be identified safely.');
  }

  const beforeHash = figma.createImage(new Uint8Array(beforeBytes)).hash;
  const afterHash = figma.createImage(new Uint8Array(afterBytes)).hash;
  const beforeName = 'input-09672AEE-FC4D-4116-B8F9-20E27300A34F';
  const afterName = 'input-4146ACDB-17EC-42B8-98CE-E7BF4297D9D9';
  const changed = [];
  for (const node of page.findAll(candidate => Array.isArray(candidate.fills) &&
      candidate.fills.some(paint => paint.type === 'IMAGE' &&
        (paint.imageHash === beforeOldHash || paint.imageHash === afterOldHash ||
         candidate.name.includes(beforeName) || candidate.name.includes(afterName))))) {
    const isBeforeName = node.name.includes(beforeName);
    const isAfterName = node.name.includes(afterName);
    const fills = node.fills.map(paint => {
      if (paint.type !== 'IMAGE') return paint;
      if (paint.imageHash === beforeOldHash || isBeforeName) return { ...paint, imageHash: beforeHash };
      if (paint.imageHash === afterOldHash || isAfterName) return { ...paint, imageHash: afterHash };
      return paint;
    });
    node.fills = fills;
    if (node.name === 'input-09672AEE-FC4D-4116-B8F9-20E27300A34F 1') {
      node.name = 'Landscape / Natural Morning';
    } else if (node.name === 'input-4146ACDB-17EC-42B8-98CE-E7BF4297D9D9 1') {
      node.name = 'Landscape / Warm Sunrise';
    }
    changed.push(node);
  }
  if (!changed.length) throw new Error('No viewer photo layers were updated.');
  const focus = page.findOne(node => node.id === '49:2');
  const compare = page.findOne(node => node.id === '38:3289');
  const shown = [focus, compare].filter(Boolean);
  page.selection = shown.length ? shown : changed.slice(0, 2);
  figma.viewport.scrollAndZoomIntoView(page.selection);
  figma.ui.postMessage({ message: `Replaced ${changed.length} reused portrait layer(s) with the two Glance landscapes.` });
  figma.notify('Viewer photos replaced with landscapes');
}

async function generateViewerChromeStudy(bytes) {
  await loadFonts();
  await createStyles();
  const name = 'Dark Refresh v3 / Image Viewer / Simple Operation';
  const sourceNames = [
    'Dark Refresh v2 / Image Viewer / Simple Operation',
    'Dark Refresh / Image Viewer / Simple Operation',
    'Image Viewer / Simple Operation'
  ];
  const { imageHash, imageSize } = await resolveStudyImage(bytes, sourceNames);

  const existing = findFrameByNames(FOCUS_FRAME_NAMES);
  if (existing) {
    // NON-DESTRUCTIVE: only swap the board's color-block fill. Do not rebuild
    // the toolbar/controls or touch any layer the user added or restyled.
    if (imageHash) {
      existing.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    }
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: imageHash
      ? 'Replaced the color block with your image (' + existing.name + '); styles untouched.'
      : 'Frame already exists — pick a Reference image to replace the color block.' });
    figma.notify('Focus frame updated');
    return;
  }

  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const study = createViewerChromeStudyScreen(maxX + 196, imageHash, imageSize);
  figma.currentPage.selection = [study];
  figma.viewport.scrollAndZoomIntoView([study]);
  figma.ui.postMessage({ message: imageHash
    ? 'Created Simple Operation with your image.'
    : 'Created Viewer Chrome Study with bare macOS window controls.' });
  figma.notify('Viewer Chrome Study created');
}

async function generateCompareChromeStudy(bytes) {
  await loadFonts();
  await createStyles();
  const name = 'Dark Refresh v3 / Image Viewer / Compare Mode';

  // Prefer an uploaded image; else reuse the Simple Operation study's image.
  const sourceNames = [
    'Dark Refresh v3 / Image Viewer / Simple Operation',
    'Dark Refresh v2 / Image Viewer / Simple Operation',
    'Image Viewer / Simple Operation'
  ];
  const { imageHash, imageSize } = await resolveStudyImage(bytes, sourceNames);

  const existing = findFrameByNames(COMPARE_FRAME_NAMES);
  if (existing) {
    // NON-DESTRUCTIVE: only swap the A / B pane color blocks. Never remove or
    // rebuild the frame, so the user's style edits are preserved.
    if (imageHash) {
      const paneA = existing.findOne(n => n.name === 'Compare / A');
      const paneB = existing.findOne(n => n.name === 'Compare / B');
      if (paneA) paneA.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
      if (paneB) paneB.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
      if (!paneA && !paneB) {
        existing.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
      }
    }
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: imageHash
      ? 'Replaced the Compare color blocks with your image; styles untouched.'
      : 'Compare Mode exists — pick a Reference image to replace the color blocks.' });
    figma.notify('Compare Mode updated');
    return;
  }

  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const study = createCompareChromeStudyScreen(maxX + 196, imageHash, imageSize);
  figma.currentPage.selection = [study];
  figma.viewport.scrollAndZoomIntoView([study]);
  figma.ui.postMessage({ message: 'Created Compare Mode study (bordered window, side-by-side).' });
  figma.notify('Compare Mode study created');
}

async function generatePreviewChromeStudy() {
  await loadFonts();
  await createStyles();
  const name = 'Dark Refresh v3 / Image Viewer / Preview Chrome';
  const existing = figma.currentPage.children.find(child => child.name === name);

  // Reuse whatever image the other viewers already carry so the study renders
  // over a real photo at its native aspect ratio.
  const sourceNames = [
    'Dark Refresh v3 / Image Viewer / Simple Operation',
    'Dark Refresh v2 / Image Viewer / Simple Operation',
    'Image Viewer / Simple Operation'
  ];
  const source = sourceNames
    .map(sourceName => figma.currentPage.children.find(child => child.name === sourceName))
    .find(Boolean);
  const sourceFill = source && Array.isArray(source.fills)
    ? source.fills.find(paint => paint.type === 'IMAGE')
    : null;
  const imageHash = sourceFill ? sourceFill.imageHash : null;
  const imageSize = source ? { width: source.width, height: source.height } : null;

  if (existing) {
    // Rebuild the top bar in place so re-running reflects the latest spec.
    for (const child of existing.children.slice()) {
      if (child.name === '01 / Preview Top Bar') child.remove();
    }
    const barH = 52;
    const width = existing.width;
    const bar = frame('01 / Preview Top Bar', 0, 0, width, barH, null, 0);
    bar.fills = [fill('#1B1C1E', 0.94)];
    bar.effects = [{ type: 'BACKGROUND_BLUR', radius: 24, visible: true }];
    existing.appendChild(bar);
    rect('Bar Divider', bar, 0, barH - 1, width, 1, '#000000').opacity = 0.5;
    previewRoundButton(bar, 'Close', 'close', 14, 12, '#F3F3F3', '#3A3B3F');
    previewRoundButton(bar, 'Markup', 'markup', 48, 12, '#F3F3F3', '#2A2B2F');
    previewFlatIcon(bar, 'Icon / info', 'info', 92, 17, 18, '#8E8E93');
    previewFlatIcon(bar, 'Icon / check', 'check', 116, 17, 18, '#8E8E93');
    text('Filename', bar, 'input-09672AEE-FC4D-4116-B8F9-20E27300A34F.jpg',
      142, 18, 13, '#F3F3F3', 'semibold');
    const pill = frame('Open with Preview', width - 148, 12, 132, 28, null, 8);
    pill.fills = [fill('#2A2B2F', 0.9)];
    pill.strokes = [fill('#FFFFFF', 0.1)]; pill.strokeWeight = 1;
    bar.appendChild(pill);
    text('Pill Label', pill, 'Open with Preview', 0, 7, 12, '#F3F3F3', 'medium', 132, 'CENTER');
    previewFlatIcon(bar, 'Icon / share', 'share', width - 182, 17, 18, '#C7C7CC');
    previewFlatIcon(bar, 'Icon / sidebar', 'sidebar', width - 214, 17, 18, '#C7C7CC');
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Refreshed the Preview Chrome top bar.' });
    figma.notify('Preview Chrome refreshed');
    return;
  }

  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const study = createPreviewChromeStudyScreen(maxX + 196, imageHash, imageSize);
  figma.currentPage.selection = [study];
  figma.viewport.scrollAndZoomIntoView([study]);
  figma.ui.postMessage({ message: 'Created Preview Chrome study (macOS Preview-style top bar, tight padding).' });
  figma.notify('Preview Chrome study created');
}

async function generateImageInspectChromeStudy() {
  await loadFonts();
  await createStyles();
  const name = 'Dark Refresh v3 / Image Inspect / Clean Editable';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Image Inspect Chrome Study already exists — nothing changed.' });
    return;
  }
  const sources = [
    'Dark Refresh v3 / Image Viewer / Simple Operation',
    'Dark Refresh v2 / Image Viewer / Simple Operation',
    'Image Viewer / Simple Operation'
  ];
  const source = sources.map(sourceName => figma.currentPage.children.find(child => child.name === sourceName)).find(Boolean);
  const imageFill = source && Array.isArray(source.fills)
    ? source.fills.find(paint => paint.type === 'IMAGE')
    : null;
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const study = createImageInspectChromeStudyScreen(maxX + 196, imageFill ? imageFill.imageHash : null);
  figma.currentPage.selection = [study];
  figma.viewport.scrollAndZoomIntoView([study]);
  figma.ui.postMessage({ message: 'Created v3 Image Inspect with bare window controls and floating information.' });
  figma.notify('Image Inspect Chrome Study created');
}

function applyDarkRefreshTreatment(screen, sourceName) {
  screen.name = 'Dark Refresh v2 / ' + sourceName;
  const chromeNodes = screen.findAll(node =>
    node.type === 'FRAME' && (
      node.name.includes('Toolbar') ||
      node.name === 'Titlebar' ||
      node.name.includes('Titlebar') ||
      node.name === '04 / Actions'
    )
  );
  for (const node of chromeNodes) {
    node.fills = [fill('#161719', .94)];
    node.strokes = [fill('#FFFFFF', .10)];
    node.strokeWeight = 1;
  }
  return screen;
}

async function generateDarkRefreshScreens(bytes) {
  await loadFonts();
  await createStyles();
  const specs = [
    ['Image Viewer / Simple Operation', null],
    ['Video Inspect', createSimpleVideoViewerScreen],
    ['Task Center', createTaskCenterScreen],
    ['Widget Market / Install', createWidgetMarketScreen],
    ['Quick Preview', createQuickPreviewScreen],
    ['Home / Launcher', createHomeScreen],
    ['Content Viewer', createContentViewerScreen],
    ['Widget Web / States', createWidgetWebScreen],
    ['Base64 Toolkit', createBase64Screen],
    ['Preview History', createHistoryScreen],
    ['Preferences', createPreferencesScreen],
    ['Onboarding / Permissions', createOnboardingScreen],
    ['Tray Popover', createTrayPopoverScreen]
  ];
  const existing = new Map(figma.currentPage.children.map(child => [child.name, child]));
  const alreadyGenerated = specs
    .map(([name]) => existing.get('Dark Refresh v2 / ' + name))
    .filter(Boolean);
  if (alreadyGenerated.length === specs.length) {
    figma.currentPage.selection = alreadyGenerated;
    figma.viewport.scrollAndZoomIntoView(alreadyGenerated);
    figma.ui.postMessage({ message: 'All 13 Dark Refresh screens already exist — nothing changed.' });
    return;
  }

  const image = bytes && bytes.length ? figma.createImage(new Uint8Array(bytes)) : null;
  const imageSize = image ? await image.getSizeAsync() : null;
  let maxY = 0;
  for (const child of figma.currentPage.children) maxY = Math.max(maxY, child.y + child.height);
  const startY = maxY + 240;
  const startX = 0;
  const columnWidth = 1750;
  const rowHeight = 1250;
  const created = [];
  const selected = [];

  specs.forEach(([sourceName, create], index) => {
    const targetName = 'Dark Refresh v2 / ' + sourceName;
    const prior = existing.get(targetName);
    if (prior) {
      selected.push(prior);
      return;
    }
    const x = startX + (index % 4) * columnWidth;
    const y = startY + Math.floor(index / 4) * rowHeight;
    const screen = create
      ? create(x)
      : createSimpleImageViewerScreen(x, image ? image.hash : null, imageSize);
    screen.y = y;
    applyDarkRefreshTreatment(screen, sourceName);
    created.push(screen);
    selected.push(screen);
  });

  figma.currentPage.selection = selected;
  figma.viewport.scrollAndZoomIntoView(selected);
  figma.ui.postMessage({ message: `Created ${created.length} Dark Refresh screens; ${13 - created.length} already existed.` });
  figma.notify(`${created.length} Dark Refresh screens created`);
}

async function generateSimpleImageViewer(bytes) {
  await loadFonts();
  await createStyles();
  const name = 'Image Viewer / Simple Operation';
  const existing = figma.currentPage.children.find(child => child.name === name);
  if (existing) {
    if (bytes && bytes.length && 'fills' in existing) {
      const image = figma.createImage(new Uint8Array(bytes));
      const imageSize = await image.getSizeAsync();
      existing.resize(imageSize.width, imageSize.height);
      existing.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FILL' }];
      const toolbar = existing.findOne(child => child.name === '01 / Floating Toolbar');
      if (toolbar) toolbar.x = Math.round((imageSize.width - toolbar.width) / 2);
      figma.currentPage.selection = [existing];
      figma.viewport.scrollAndZoomIntoView([existing]);
      figma.ui.postMessage({ message: 'Updated the Simple Image Viewer image without replacing its layers.' });
      return;
    }
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'Simple Image Viewer already exists — nothing changed.' });
    return;
  }
  const image = bytes && bytes.length
    ? figma.createImage(new Uint8Array(bytes))
    : null;
  const imageSize = image ? await image.getSizeAsync() : null;
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const viewer = createSimpleImageViewerScreen(maxX + 196, image ? image.hash : null, imageSize);
  figma.currentPage.selection = [viewer];
  figma.viewport.scrollAndZoomIntoView([viewer]);
  figma.ui.postMessage({
    message: image
      ? 'Created Simple Image Viewer with the selected image.'
      : 'Created Simple Image Viewer with the built-in preview artwork.'
  });
  figma.notify('Simple Image Viewer created');
}

function metadataRow(parent, key, value, y) {
  text('Key / ' + key, parent, key, 36, y, 13, COLORS.muted, 'medium');
  text('Value / ' + key, parent, value, 174, y, 13, COLORS.text, 'regular', 220, 'LEFT');
  rect('Divider', parent, 36, y + 30, 362, 1, COLORS.line);
}

function thumbnail(parent, name, x, selected = false, tag = null) {
  const item = frame(name, x, 96, 96, 96, COLORS.raised, 9);
  item.strokes = [fill(selected ? COLORS.accent : COLORS.line)];
  item.strokeWeight = selected ? 2 : 1;
  parent.appendChild(item);
  const art = rect('Preview', item, 5, 5, 86, 86, '#30383F', 6);
  art.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[0.72, 0.28, 0], [-0.28, 0.72, 0.28]],
    gradientStops: [
      { position: 0, color: { ...rgb('#24313B'), a: 1 } },
      { position: .52, color: { ...rgb('#8A5F4E'), a: 1 } },
      { position: 1, color: { ...rgb('#26352D'), a: 1 } }
    ]
  }];
  if (tag) {
    rect('Tag', item, 50, 68, 40, 20, '#102018', 5);
    text('Tag Label', item, tag, 51, 71, 9, COLORS.success, 'semibold', 38, 'CENTER');
  }
  return item;
}

async function loadFonts() {
  try {
    const candidates = [
      { regular: { family: 'Inter', style: 'Regular' }, medium: { family: 'Inter', style: 'Medium' }, semibold: { family: 'Inter', style: 'Semi Bold' } },
      { regular: { family: 'SF Pro Text', style: 'Regular' }, medium: { family: 'SF Pro Text', style: 'Medium' }, semibold: { family: 'SF Pro Text', style: 'Semibold' } }
    ];
    for (const candidate of candidates) {
      try {
        await Promise.all([figma.loadFontAsync(candidate.regular), figma.loadFontAsync(candidate.medium), figma.loadFontAsync(candidate.semibold)]);
        fontRegular = candidate.regular;
        fontMedium = candidate.medium;
        fontSemibold = candidate.semibold;
        return;
      } catch (_) {}
    }
  } catch (_) {}
}

async function createStyles() {
  const styles = [
    ['clients/macos/Glance/Color/Canvas', COLORS.canvas],
    ['clients/macos/Glance/Color/Chrome', COLORS.chrome],
    ['clients/macos/Glance/Color/Surface', COLORS.surface],
    ['clients/macos/Glance/Color/Accent', COLORS.accent],
    ['clients/macos/Glance/Color/Text Primary', COLORS.text],
    ['clients/macos/Glance/Color/Text Secondary', COLORS.secondary]
  ];
  const existingStyles = await figma.getLocalPaintStylesAsync();
  for (const [name, color] of styles) {
    const existing = existingStyles.find(s => s.name === name);
    const style = existing || figma.createPaintStyle();
    style.name = name;
    style.paints = [fill(color)];
  }
}

function createScreen(name, x, imageHash = null, pixelMatch = false) {
  const screen = frame(name, x, 0, 1554, 1012, COLORS.bg, 16);
  screen.strokes = [fill(COLORS.line)];
  screen.strokeWeight = 1;
  figma.currentPage.appendChild(screen);

  if (imageHash && pixelMatch) {
    const base = rect('Pixel Reference / Base', screen, 0, 0, 1554, 1012, null, 16);
    base.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FIT' }];
    base.locked = true;
  }

  const editableRoot = frame('Editable Overlay / toggle visibility', 0, 0, 1554, 1012, null, 0);
  editableRoot.fills = [];
  editableRoot.visible = !pixelMatch;
  screen.appendChild(editableRoot);

  const titlebar = frame('01 / Titlebar', 0, 0, 1554, 58, COLORS.chrome);
  editableRoot.appendChild(titlebar);
  ellipse('Close', titlebar, 24, 23, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 44, 23, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 64, 23, 12, '#61C554');
  text('Window Title', titlebar, 'Image Inspect', 0, 14, 15, COLORS.text, 'semibold', 1554, 'CENTER');
  text('Filename', titlebar, 'alpine-lake.jpg', 0, 38, 11, COLORS.muted, 'regular', 1554, 'CENTER');

  const toolbar = frame('02 / Toolbar', 0, 58, 1554, 70, COLORS.raised);
  toolbar.strokes = [fill(COLORS.line)];
  toolbar.strokeWeight = 1;
  editableRoot.appendChild(toolbar);
  button(toolbar, 'Back', '‹', 24, 14, 54);
  button(toolbar, 'Rotate', 'Rotate', 172, 14, 88);
  button(toolbar, 'Flip', 'A  Flip ▾', 286, 14, 128);
  button(toolbar, 'Focus', 'Focus', 578, 14, 96, true);
  button(toolbar, 'Compare', 'Compare', 682, 14, 112);
  button(toolbar, 'Slider', 'Slider', 802, 14, 94);
  button(toolbar, 'Zoom Out', '−', 964, 14, 52);
  text('Zoom Value', toolbar, '100%', 1018, 24, 12, COLORS.secondary, 'medium', 76, 'CENTER');
  button(toolbar, 'Zoom In', '+', 1092, 14, 52);
  button(toolbar, 'Fit', 'Fit', 1152, 14, 76);
  button(toolbar, 'Tasks', '•  Tasks', 1278, 14, 112);
  button(toolbar, 'Widget', 'Widget', 1400, 14, 126);

  const canvas = frame('03 / Canvas', 0, 128, 1120, 808, COLORS.canvas);
  editableRoot.appendChild(canvas);
  const artwork = rect('Image / alpine-lake.jpg', canvas, 16, 0, 1088, 792, '#25313A', 4, COLORS.line);
  artwork.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[0.77, 0.26, 0], [-0.26, 0.77, 0.25]],
    gradientStops: [
      { position: 0, color: { ...rgb('#16212C'), a: 1 } },
      { position: .45, color: { ...rgb('#8A6354'), a: 1 } },
      { position: 1, color: { ...rgb('#20362D'), a: 1 } }
    ]
  }];
  const imageShade = rect('Image Shade', canvas, 16, 526, 1088, 266, '#07080A', 0);
  imageShade.opacity = .34;

  const inspector = frame('04 / Inspector', 1120, 128, 434, 808, COLORS.surface);
  inspector.strokes = [fill(COLORS.line)];
  inspector.strokeWeight = 1;
  editableRoot.appendChild(inspector);
  text('Inspector Title', inspector, 'Image Information', 36, 24, 17, COLORS.text, 'semibold');
  metadataRow(inspector, 'Name', 'alpine-lake.jpg', 84);
  metadataRow(inspector, 'Dimensions', '3840 × 2560', 122);
  metadataRow(inspector, 'Format', 'JPEG', 160);
  metadataRow(inspector, 'File size', '6.8 MB', 198);
  metadataRow(inspector, 'Color profile', 'sRGB IEC61966-2.1', 236);
  metadataRow(inspector, 'Alpha', 'No', 274);
  metadataRow(inspector, 'Created', 'Mar 14, 2024 at 9:41 AM', 312);
  text('Quick Actions Title', inspector, 'QUICK ACTIONS', 36, 386, 11, COLORS.muted, 'semibold');
  button(inspector, 'Remove Background', 'Remove Background', 36, 424, 362);
  button(inspector, 'Upscale 2x', 'Upscale 2x', 36, 488, 362);
  const add = frame('Add Image', 282, 650, 112, 112, COLORS.raised, 9);
  add.strokes = [fill(COLORS.line)]; add.strokeWeight = 1; inspector.appendChild(add);
  text('Plus', add, '+', 0, 20, 34, COLORS.text, 'regular', 112, 'CENTER');
  text('Add Label', add, 'Add', 0, 70, 12, COLORS.secondary, 'medium', 112, 'CENTER');

  const overlay = frame('05 / Task and Filmstrip Overlay', 16, 526, 1088, 266, null, 0);
  overlay.fills = [];
  canvas.appendChild(overlay);
  text('Task Summary', overlay, 'Remove Background  •  Processing', 58, 14, 13, COLORS.text, 'medium');
  ellipse('Task Status', overlay, 26, 17, 10, COLORS.accent);
  const taskCard = frame('Processing Toast', 314, 150, 460, 76, '#1B1D20', 12);
  taskCard.strokes = [fill(COLORS.accent)]; taskCard.strokeWeight = 1; overlay.appendChild(taskCard);
  ellipse('Spinner', taskCard, 20, 22, 30, COLORS.accentSoft);
  text('Processing Title', taskCard, 'Processing...', 66, 18, 14, COLORS.text, 'semibold');
  text('Processing Subtitle', taskCard, 'The source image remains available while the task runs.', 66, 42, 11, COLORS.secondary);
  const source = thumbnail(overlay, 'Source Thumbnail', 54, true);
  source.y = 40;
  const result = thumbnail(overlay, 'Result Thumbnail', 160, false, 'NEW');
  result.y = 40;
  const third = thumbnail(overlay, 'Thumbnail 3', 266);
  third.y = 40;

  const status = frame('06 / Statusbar', 0, 936, 1554, 76, '#1A1B20');
  status.strokes = [fill(COLORS.line)]; status.strokeWeight = 1; editableRoot.appendChild(status);
  text('File Summary', status, '3840 × 2560  •  JPEG  •  6.8 MB', 36, 27, 12, COLORS.secondary);
  text('Interaction Hint', status, 'Scroll to zoom  •  Drag to pan', 0, 27, 12, COLORS.secondary, 'regular', 1554, 'CENTER');
  ellipse('Running Dot', status, 1394, 31, 8, COLORS.accent);
  text('Task Count', status, '1 task running', 1414, 27, 12, COLORS.accent, 'medium');

  if (imageHash) {
    const calibration = rect('Calibration Overlay / toggle visibility', screen, 0, 0, 1554, 1012, null, 16);
    calibration.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FIT' }];
    calibration.opacity = .35;
    calibration.visible = false;
    calibration.locked = true;
  }

  return screen;
}

async function createReference(bytes) {
  if (!bytes || !bytes.length) return null;
  const image = figma.createImage(new Uint8Array(bytes));
  const reference = frame('Reference / image-inspect-ui.png', 0, 0, 1554, 1012, COLORS.bg, 16);
  reference.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FIT' }];
  reference.locked = true;
  figma.currentPage.appendChild(reference);
  return { reference, imageHash: image.hash };
}

async function generate(bytes) {
  await loadFonts();
  await createStyles();
  figma.currentPage.name = 'Glance Production UI';
  const referenceResult = await createReference(bytes);
  const imageHash = referenceResult ? referenceResult.imageHash : null;
  const pixelMatch = createScreen('Image Inspect / Pixel Match', referenceResult ? 1750 : 0, imageHash, true);
  const clean = createScreen('Image Inspect / Clean Editable', referenceResult ? 3500 : 1750, imageHash, false);
  figma.currentPage.selection = [clean];
  figma.viewport.scrollAndZoomIntoView(referenceResult ? [referenceResult.reference, pixelMatch, clean] : [pixelMatch, clean]);
  figma.ui.postMessage({ message: 'Created Pixel Match and Clean Editable designs.' });
  figma.notify('Glance Image Inspect created');
}

function cleanName(value) {
  const result = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return result || 'figma-frame';
}

function serializablePaint(paint) {
  if (!paint || paint === figma.mixed) return null;
  const result = { type: paint.type, visible: paint.visible !== false, opacity: paint.opacity == null ? 1 : paint.opacity };
  if ('color' in paint && paint.color) result.color = paint.color;
  if ('blendMode' in paint) result.blendMode = paint.blendMode;
  if (paint.type === 'GRADIENT_LINEAR' || paint.type === 'GRADIENT_RADIAL' || paint.type === 'GRADIENT_ANGULAR' || paint.type === 'GRADIENT_DIAMOND') {
    result.gradientStops = paint.gradientStops;
    result.gradientTransform = paint.gradientTransform;
  }
  if (paint.type === 'IMAGE') {
    result.imageHash = paint.imageHash;
    result.scaleMode = paint.scaleMode;
    result.imageTransform = paint.imageTransform;
    result.scalingFactor = paint.scalingFactor;
    result.rotation = paint.rotation;
    result.filters = paint.filters;
  }
  return result;
}

function serializableEffect(effect) {
  if (!effect) return null;
  const result = { type: effect.type, visible: effect.visible !== false, radius: effect.radius };
  if ('color' in effect) result.color = effect.color;
  if ('offset' in effect) result.offset = effect.offset;
  if ('spread' in effect) result.spread = effect.spread;
  if ('blendMode' in effect) result.blendMode = effect.blendMode;
  if ('showShadowBehindNode' in effect) result.showShadowBehindNode = effect.showShadowBehindNode;
  return result;
}

function mixedValue(value) {
  return value === figma.mixed ? 'MIXED' : value;
}

function serializeNode(node, rootX, rootY) {
  const absolute = node.absoluteBoundingBox || { x: node.x || 0, y: node.y || 0, width: node.width || 0, height: node.height || 0 };
  const data = {
    id: node.id,
    name: node.name,
    type: node.type,
    visible: node.visible,
    locked: node.locked,
    opacity: 'opacity' in node ? node.opacity : 1,
    blendMode: 'blendMode' in node ? node.blendMode : null,
    x: 'x' in node ? node.x : 0,
    y: 'y' in node ? node.y : 0,
    absoluteX: absolute.x - rootX,
    absoluteY: absolute.y - rootY,
    width: 'width' in node ? node.width : 0,
    height: 'height' in node ? node.height : 0,
    rotation: 'rotation' in node ? node.rotation : 0
  };

  if ('fills' in node) data.fills = mixedValue(node.fills) === 'MIXED' ? 'MIXED' : node.fills.map(serializablePaint).filter(Boolean);
  if ('strokes' in node) data.strokes = mixedValue(node.strokes) === 'MIXED' ? 'MIXED' : node.strokes.map(serializablePaint).filter(Boolean);
  if ('strokeWeight' in node) data.strokeWeight = mixedValue(node.strokeWeight);
  if ('strokeAlign' in node) data.strokeAlign = node.strokeAlign;
  if ('dashPattern' in node) data.dashPattern = node.dashPattern;
  if ('cornerRadius' in node) data.cornerRadius = mixedValue(node.cornerRadius);
  if ('topLeftRadius' in node) {
    data.cornerRadii = [node.topLeftRadius, node.topRightRadius, node.bottomRightRadius, node.bottomLeftRadius].map(mixedValue);
  }
  if ('effects' in node) data.effects = node.effects.map(serializableEffect).filter(Boolean);
  if ('clipsContent' in node) data.clipsContent = node.clipsContent;
  if ('constraints' in node) data.constraints = node.constraints;
  if ('layoutMode' in node) {
    data.autoLayout = {
      layoutMode: node.layoutMode,
      primaryAxisSizingMode: node.primaryAxisSizingMode,
      counterAxisSizingMode: node.counterAxisSizingMode,
      primaryAxisAlignItems: node.primaryAxisAlignItems,
      counterAxisAlignItems: node.counterAxisAlignItems,
      itemSpacing: node.itemSpacing,
      counterAxisSpacing: node.counterAxisSpacing,
      paddingTop: node.paddingTop,
      paddingRight: node.paddingRight,
      paddingBottom: node.paddingBottom,
      paddingLeft: node.paddingLeft,
      layoutWrap: node.layoutWrap
    };
  }
  if (node.type === 'TEXT') {
    data.text = {
      characters: node.characters,
      fontName: mixedValue(node.fontName),
      fontSize: mixedValue(node.fontSize),
      lineHeight: mixedValue(node.lineHeight),
      letterSpacing: mixedValue(node.letterSpacing),
      textAlignHorizontal: node.textAlignHorizontal,
      textAlignVertical: node.textAlignVertical,
      textAutoResize: node.textAutoResize,
      textCase: mixedValue(node.textCase),
      textDecoration: mixedValue(node.textDecoration)
    };
  }
  if ('componentProperties' in node && node.componentProperties) data.componentProperties = node.componentProperties;
  if ('children' in node) data.children = node.children.map(child => serializeNode(child, rootX, rootY));
  return data;
}

async function exportSelection() {
  const selection = figma.currentPage.selection;
  if (selection.length !== 1 || !('exportAsync' in selection[0])) {
    figma.ui.postMessage({ message: 'Select exactly one frame before exporting.' });
    figma.notify('Select exactly one frame', { error: true });
    return;
  }
  const root = selection[0];
  const bounds = root.absoluteBoundingBox || { x: root.x, y: root.y };
  const document = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    source: 'Glance UI Builder',
    frame: serializeNode(root, bounds.x, bounds.y)
  };
  const png = await root.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1 } });
  figma.ui.postMessage({
    type: 'export-ready',
    basename: cleanName(root.name),
    json: JSON.stringify(document, null, 2),
    png: Array.from(png)
  });
  figma.notify('Selected frame exported');
}

async function generateResultBadgeStudy() {
  await loadFonts();
  const studyName = 'Widget Result Badge Study';
  const existing = figma.currentPage.children.find(child => child.name === studyName);
  if (existing) existing.remove();

  const board = frame(studyName, 0, 0, 760, 440, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);

  text('Title', board, 'Widget Result Badge Study', 40, 32, 24, COLORS.text, 'semibold');
  text('Subtitle', board, 'Mint result marker at actual filmstrip size',
       40, 68, 13, COLORS.secondary, 'regular');

  const panel = frame('Image Inspect / Filmstrip Context', 40, 112, 680, 278,
                      COLORS.chrome, 12);
  panel.strokes = [fill(COLORS.line)];
  panel.strokeWeight = 1;
  board.appendChild(panel);
  text('Context Title', panel, 'WIDGET OUTPUT', 24, 22, 11,
       COLORS.secondary, 'semibold');
  text('Size Note', panel, '96 × 96 filmstrip thumbnails', 24, 45, 11,
       COLORS.muted, 'regular');

  function addThumbnail(name, x, y, size, isResult) {
    const scale = size / 96;
    const thumb = frame(name, x, y, size, size, COLORS.surface, 9 * scale);
    thumb.strokes = [fill(COLORS.line)];
    thumb.strokeWeight = scale;
    panel.appendChild(thumb);

    const image = rect('Image / no baked-in label', thumb,
                       3 * scale, 3 * scale, 90 * scale, 90 * scale,
                       null, 6 * scale);
    artworkFill(image, ['#2C3440', '#B27D61', '#2C4136']);

    if (isResult) {
      const badge = frame('NEW Corner Badge / separate layer',
                          48 * scale, 0, 48 * scale, 22 * scale,
                          COLORS.success, 4 * scale);
      thumb.appendChild(badge);
      text('NEW Label', badge, 'NEW', 0, 5 * scale, 10 * scale,
           '#21130D', 'semibold', 48 * scale, 'CENTER');
    }
    return thumb;
  }

  addThumbnail('Original Thumbnail / 96', 24, 88, 96, false);
  addThumbnail('Widget Result Thumbnail / 96', 166, 88, 96, true);
  addThumbnail('Widget Result Thumbnail / 2x detail', 404, 55, 192, true);
  text('Original Caption', panel, 'ORIGINAL', 24, 196, 10,
       COLORS.muted, 'semibold', 96, 'CENTER');
  text('Result Caption', panel, 'WIDGET RESULT', 166, 196, 10,
       COLORS.success, 'semibold', 96, 'CENTER');
  rect('Detail Divider', panel, 338, 69, 1, 170, COLORS.line);
  text('Detail Caption', panel, '2× DETAIL', 404, 254, 10,
       COLORS.muted, 'semibold', 192, 'CENTER');

  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created Widget Result Badge Study' });
  figma.notify('Widget Result Badge Study created');
}

const WIDGET_TASK_RUNNING_FOCUSED = 'Image Inspect / Widget Task Running / Focused Source';
const WIDGET_TASK_RUNNING_BROWSING = 'Image Inspect / Widget Task Running / Browsing Another Image';
const WIDGET_TEXT_RESULT_MAIN = 'Image Inspect / Widget Text Result / Main Image';
const WIDGET_TEXT_RESULT_WINDOW = 'Widget Output / Text / Side Window';

function widgetTaskRunningThumbnail(strip, name, x, imageHash, active, selected, colors) {
  const size = 96 * .8 * .8; // ImageInspectWindow.layoutContent's shared tile size.
  const tile = frame(name, x, 0, size, size, COLORS.raised, 9 * size / 96);
  tile.strokes = [fill(COLORS.accent, active ? .85 : selected ? 1 : .24)];
  tile.strokeWeight = active || selected ? 2 : 1;
  if (active) {
    tile.effects = [{
      type: 'DROP_SHADOW', color: { ...rgb(COLORS.accent), a: .32 },
      offset: { x: 0, y: 0 }, radius: 10, spread: 0,
      visible: true, blendMode: 'NORMAL'
    }];
  }
  strip.appendChild(tile);
  const preview = rect('Image / no status text', tile, 3, 3, size - 6, size - 6, null, 5);
  if (imageHash) preview.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  else artworkFill(preview, colors);
  return tile;
}

function addWidgetTaskRunningFilmstrip(board, imageHash) {
  const barHeight = 117 * .8;
  const bar = frame('Filmstrip Scrim / existing geometry', 8,
                    board.height - 12 - barHeight, board.width - 16, barHeight, null);
  bar.fills = [fill('#07080A', .34)];
  board.appendChild(bar);
  const tile = 96 * .8 * .8;
  const gap = 8;
  const stripWidth = 3 * tile + 2 * gap;
  const strip = frame('Filmstrip / existing 61.44px thumbnails',
                      (board.width - stripWidth) / 2,
                      bar.y + (barHeight - tile) / 2,
                      stripWidth, tile, null);
  strip.fills = [];
  board.appendChild(strip);
  widgetTaskRunningThumbnail(strip, 'Source / task breathing', 0,
                             imageHash, true, false,
                             ['#24313B', '#A77B72', '#26352D']);
  widgetTaskRunningThumbnail(strip, 'Other image / selected', tile + gap,
                             null, false, true,
                             ['#2F3747', '#9F8C78', '#35444B']);
  widgetTaskRunningThumbnail(strip, 'Other image / idle', 2 * (tile + gap),
                             null, false, false,
                             ['#33372C', '#918167', '#273D36']);
}

function createWidgetTaskRunningScreen(x, name, imageHash, isFocusedSource) {
  const board = createViewerChromeStudyScreen(x,
    isFocusedSource ? imageHash : null, { width: 1554, height: 1012 });
  board.name = name;
  if (!isFocusedSource) {
    artworkFill(board, ['#2F3747', '#9F8C78', '#35444B']);
  } else {
    // The artwork stays fully visible. These two independent layers preview
    // the bright phase of a border that animates between .35 and .80 opacity.
    const ring = rect('Main Image / breathing border / pulse peak', board,
                      8, 12, board.width - 16, board.height - 24, null, 12);
    ring.strokes = [fill(COLORS.accent, .80)];
    ring.strokeWeight = 2;
    ring.effects = [{
      type: 'DROP_SHADOW', color: { ...rgb(COLORS.accent), a: .28 },
      offset: { x: 0, y: 0 }, radius: 16, spread: 0,
      visible: true, blendMode: 'NORMAL'
    }];
    const label = frame('Task running / persistent image label',
                        board.width - 24 - 160, 67, 160, 34, COLORS.raised, 8);
    label.strokes = [fill(COLORS.accent, .72)];
    label.strokeWeight = 1;
    board.appendChild(label);
    ellipse('Running Dot / warm apricot', label, 14, 13, 8, COLORS.accent);
    text('Task running text', label, 'Task running', 30, 9, 12,
         COLORS.accent, 'semibold', 118, 'CENTER');
  }
  if (!isFocusedSource) addWidgetTaskRunningFilmstrip(board, imageHash);
  return board;
}

async function generateWidgetTaskRunningStudy(bytes) {
  await loadFonts();
  await createStyles();
  const names = [WIDGET_TASK_RUNNING_FOCUSED, WIDGET_TASK_RUNNING_BROWSING];
  const existing = names.map(name => figma.currentPage.children.find(child => child.name === name));
  if (existing.every(Boolean)) {
    figma.currentPage.selection = existing;
    figma.viewport.scrollAndZoomIntoView(existing);
    figma.ui.postMessage({ message: 'Widget Task Running study already exists. Showing both frames without changing your edits.' });
    return;
  }
  const { imageHash } = await resolveStudyImage(bytes, [...FOCUS_FRAME_NAMES, 'Image Viewer / Simple Operation']);
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const boards = [];
  for (let index = 0; index < names.length; index++) {
    if (existing[index]) { boards.push(existing[index]); continue; }
    const board = createWidgetTaskRunningScreen(maxX + 196, names[index], imageHash, index === 0);
    boards.push(board);
    maxX = board.x + board.width;
  }
  figma.currentPage.selection = boards;
  figma.viewport.scrollAndZoomIntoView(boards);
  figma.ui.postMessage({ message: 'Created Widget Task Running study: focused source with persistent main-image cue, and another image with the source thumbnail breathing.' });
  figma.notify('Widget Task Running study created');
}

// Window placement study. The Image and Video Inspect windows used to grow to 96% of the usable
// screen (`visibleFrame`), so a large or tall image left only ~2% below the menu bar. This study
// proposes a ceiling of 88% of the usable width and height, with the window centered in the usable
// area, so it never touches the menu bar or the Dock. Four scenes: image and video, landscape and
// portrait, each with a real photo. The landscape image window is a clone of the user's Focus frame.
const WINDOW_PLACEMENT_NAMES = {
  imageLandscape: 'Window Placement / Image Inspect / Landscape',
  imagePortrait: 'Window Placement / Image Inspect / Portrait',
  videoLandscape: 'Window Placement / Video Inspect / Landscape',
  videoPortrait: 'Window Placement / Video Inspect / Portrait',
  imageLandscapeBar: 'Window Placement / Image Inspect / Landscape / Top Bar',
  imagePortraitBar: 'Window Placement / Image Inspect / Portrait / Top Bar',
  videoLandscapeBar: 'Window Placement / Video Inspect / Landscape / Top Bar',
  videoPortraitBar: 'Window Placement / Video Inspect / Portrait / Top Bar',
  imageLandscapeBarHidden: 'Window Placement / Image Inspect / Landscape / Top Bar / Toolbar hidden',
  imagePortraitBarHidden: 'Window Placement / Image Inspect / Portrait / Top Bar / Toolbar hidden',
  imageLandscapeBarRunning: 'Window Placement / Image Inspect / Landscape / Top Bar / Task running',
  imagePortraitBarRunning: 'Window Placement / Image Inspect / Portrait / Top Bar / Task running'
};
const WINDOW_TOP_BAR = 28;      // the solid top bar (the chosen height: the standard macOS title bar); the media starts directly beneath it
const WINDOW_BAR_HEIGHT = 54;   // the toolbar's height
const WINDOW_PLACEMENT_SPEC = 'Window Placement / Spec';
const WINDOW_PLACEMENT_RATIO = 0.88;
const WINDOW_CURRENT_RATIO = 0.96;
const DESKTOP_MENU_BAR = 44;
const DESKTOP_DOCK = 84;
const WINDOW_DESIGN = { landscape: [1554, 1012], portrait: [570, 1012] };

function placementMeasure(parent, name, x, y1, y2, label, color, side) {
  rect(name + ' / line', parent, x, y1, 2, y2 - y1, color);
  rect(name + ' / cap top', parent, x - 8, y1, 18, 2, color);
  rect(name + ' / cap bottom', parent, x - 8, y2 - 2, 18, 2, color);
  const chipW = 176;
  const chip = frame(name + ' / label', side === 'right' ? x + 16 : x - 16 - chipW,
                     Math.round((y1 + y2) / 2) - 13, chipW, 26, null, 6);
  chip.fills = [fill('#0B0C0F', .88)];
  chip.strokes = [fill(color)];
  chip.strokeWeight = 1;
  parent.appendChild(chip);
  text('Label', chip, label, 0, 6, 12, color, 'semibold', chipW, 'CENTER');
}

// An Inspect window with a real photo: the same floating window controls and toolbar as the production
// frames; a video also gets its floating playback bar (the timeline is the only part that flexes).
// The toolbar's material, shared by every floating pill so the top bar looks exactly like the toolbar.
function floatingPill(parent, name, x, y, width, height = WINDOW_BAR_HEIGHT) {
  const pill = frame(name, x, y, width, height, null, 15);
  pill.fills = [fill('#161719', .90)];
  pill.strokes = [fill('#FFFFFF', .12)];
  pill.strokeWeight = 1;
  pill.effects = [
    { type: 'BACKGROUND_BLUR', radius: 18, visible: true },
    { type: 'DROP_SHADOW', color: { r: .08, g: .09, b: .10, a: .24 }, offset: { x: 0, y: 8 },
      radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }
  ];
  parent.appendChild(pill);
  return pill;
}

// An Inspect window with a real photo. `options.topBar` adds the solid 56 pt top bar (otherwise only the three
// window controls float over the photo); `options.state` is 'visible', 'hidden' (chrome auto-hidden) or 'running'.
// A video also gets its floating playback bar (the timeline is the only part that flexes).
function createInspectWindowMock(kind, width, height, imageHash, options = {}) {
  const isVideo = kind === 'video';
  const topBar = !!options.topBar;
  const state = options.state || 'visible';
  const portrait = width < height;
  const barH = topBar ? WINDOW_TOP_BAR : 0;
  const board = frame('Inspect Window / ' + kind, 0, 0, width, height, '#0B0C0F', 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  // Without a top bar the photo is the window's own fill and the window controls float over it. With a top bar
  // the photo sits directly below a solid title bar (controls, centered title and filename, hairline).
  const photo = topBar ? rect('Photo', board, 0, barH, width, height - barH, null, 0) : board;
  if (imageHash) photo.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  else artworkFill(photo, ['#121C27', '#715041', '#1C2E28']);

  let bar = null;
  if (topBar) {
    bar = frame('00 / Titlebar', 0, 0, width, barH, COLORS.chrome, 0);
    board.appendChild(bar);
    drawTopBarContent(bar, width, TOP_BAR_VARIANTS.find(variant => variant.height === barH),
      isVideo ? 'clip.mov' : (portrait ? 'portrait.jpg' : 'alpine-lake.jpg'));
  } else {
    createFloatingSystemControls(board);
  }
  // The toolbar floats 24 pt below the top bar (24 pt from the top without one).
  const toolbar = createFloatingInspectToolbar(board, width, 'Focus', isVideo ? 'videoFocus' : 'focus');
  toolbar.y = barH + 24;

  if (state === 'hidden') {
    // The toolbar fades out (0.2 s) when the pointer leaves the window and returns on mouse move. The top bar is always
    // shown: it does not follow the toolbar, and the photo stays full-bleed under it.
    toolbar.opacity = 0;
    const note = floatingPill(board, 'Auto-hide note', Math.round((width - Math.min(width - 48, 470)) / 2), barH + 24,
                              Math.min(width - 48, 470), 44);
    note.fills = [fill('#0B0C0F', .62)];
    note.effects = [];
    text('Auto-hide message', note, 'Pointer away  →  the toolbar fades out, the top bar stays',
         0, 14, 12, COLORS.secondary, 'medium', Math.min(width - 48, 470), 'CENTER');
  }

  if (state === 'running') {
    // The running indicator takes the toolbar row's right end; a wide toolbar slides left to make room.
    const indicatorX = width - 24 - 34;
    const indicator = frame('Task running indicator', indicatorX, barH + 24 + (WINDOW_BAR_HEIGHT - 34) / 2, 34, 34, null, 17);
    indicator.fills = [fill('#161719', .90)];
    indicator.strokes = [fill('#FFFFFF', .12)];
    indicator.strokeWeight = 1;
    indicator.effects = [{ type: 'DROP_SHADOW', color: { r: .91, g: .66, b: .49, a: .35 }, offset: { x: 0, y: 0 },
                           radius: 10, spread: 0, visible: true, blendMode: 'NORMAL' }];
    board.appendChild(indicator);
    ellipse('Peeker', indicator, 9, 9, 16, COLORS.accent);
    toolbar.x = Math.min(toolbar.x, indicatorX - 12 - 274);
    const ring = rect('Main Image / breathing border', board, 4, barH + 4, width - 8, height - barH - 8, null, 12, COLORS.accent);
    ring.strokeWeight = 2;
    ring.strokes = [fill(COLORS.accent, .8)];
    const chipW = Math.min(width - 48, 320);
    const chip = floatingPill(board, 'Task running chip', Math.round((width - chipW) / 2), height - 96, chipW, 48);
    text('Task running text', chip, 'Remove Background  ·  Task running', 0, 15, 13, COLORS.text, 'medium', chipW, 'CENTER');
  }

  if (isVideo) {
    const playW = Math.min(800, width - 48);
    const trackW = playW - 190;
    const progressW = Math.round(trackW * .39);
    const playback = frame('02 / Floating Playback Controls', Math.round((width - playW) / 2), height - 80, playW, 56, null, 15);
    playback.fills = [fill('#161719', .90)];
    playback.strokes = [fill('#FFFFFF', .12)];
    playback.strokeWeight = 1;
    playback.effects = [
      { type: 'BACKGROUND_BLUR', radius: 18, visible: true },
      { type: 'DROP_SHADOW', color: { r: .08, g: .09, b: .10, a: .28 },
        offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }
    ];
    board.appendChild(playback);
    lightIconButton(playback, 'Play', 'play', 8, true);
    rect('Timeline Track', playback, 62, 26, trackW, 4, '#4A4B50', 2);
    rect('Timeline Progress', playback, 62, 26, progressW, 4, COLORS.accent, 2);
    ellipse('Timeline Knob', playback, 62 + progressW - 6, 21, 14, COLORS.accent);
    text('Time', playback, '00:37 / 01:42', playW - 112, 20, 11, '#F3F3F3', 'medium', 92, 'RIGHT');
  }
  return board;
}

function createWindowPlacementDesktop(x, y, name, windowNode, windowName, styleLabel) {
  const winW = Math.round(windowNode.width);
  const winH = Math.round(windowNode.height);
  const visibleH = Math.round(winH / WINDOW_PLACEMENT_RATIO);
  const height = DESKTOP_MENU_BAR + visibleH + DESKTOP_DOCK;
  // An even width keeps the window exactly centered (window widths are even).
  const width = Math.round(Math.max(height * 1.6, winW / .72) / 2) * 2;
  const desktop = frame(name, x, y, width, height, null, 16);
  artworkFill(desktop, ['#0E141B', '#2B2330', '#102019']);
  desktop.strokes = [fill(COLORS.line)];
  desktop.strokeWeight = 1;
  figma.currentPage.appendChild(desktop);

  const bar = frame('Menu Bar', 0, 0, width, DESKTOP_MENU_BAR, null, 0);
  bar.fills = [fill('#0B0C0F', .78)];
  desktop.appendChild(bar);
  text('Menu / App', bar, 'Glance', 28, 13, 15, COLORS.text, 'semibold');
  text('Menu / Items', bar, 'File     Edit     View     Window     Help', 104, 14, 14, COLORS.secondary);
  text('Menu / Clock', bar, 'Fri 13 Nov   14:20', width - 214, 14, 14, COLORS.text, 'medium', 190, 'RIGHT');

  const dockW = 760;
  const dock = frame('Dock', Math.round((width - dockW) / 2), height - DESKTOP_DOCK + 12, dockW, 68, null, 22);
  dock.fills = [fill('#FFFFFF', .14)];
  dock.strokes = [fill('#FFFFFF', .18)];
  dock.strokeWeight = 1;
  desktop.appendChild(dock);
  ['#5B8DEF', '#E8A87C', '#61C554', '#F4BF4F', '#C879E8', '#ED6A5E', '#58C7C7', '#9AA0A6', '#7A86FF']
    .forEach((color, index) => rect('Dock Icon ' + (index + 1), dock, 22 + index * 80, 10, 48, 48, color, 11));

  const usableTop = DESKTOP_MENU_BAR;
  const usable = rect('Usable screen area (visibleFrame)', desktop, 0, usableTop, width, visibleH, null, 0, COLORS.accent);
  usable.dashPattern = [10, 8];
  text('Usable Label', desktop, 'Usable screen area  ·  below the menu bar, above the Dock', 18, usableTop + 10, 11, COLORS.accent, 'medium');
  text('Style Label', desktop, styleLabel, width - 458, usableTop + 10, 12, COLORS.text, 'semibold', 440, 'RIGHT');

  const winX = Math.round((width - winW) / 2);
  const gap = Math.round((visibleH - winH) / 2);
  const winY = usableTop + gap;

  const ghostH = Math.round(visibleH * WINDOW_CURRENT_RATIO);
  const ghostGap = Math.round((visibleH - ghostH) / 2);
  const ghost = rect('Current window ceiling (96%)', desktop, winX, usableTop + ghostGap, winW, ghostH, null, 16, '#E5675A');
  ghost.dashPattern = [8, 6];

  windowNode.name = windowName;
  desktop.appendChild(windowNode);
  windowNode.x = winX;
  windowNode.y = winY;
  windowNode.effects = [{
    type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .45 }, offset: { x: 0, y: 24 },
    radius: 60, spread: 0, visible: true, blendMode: 'NORMAL'
  }];

  const pct = value => Math.round(value / visibleH * 100) + '%';
  placementMeasure(desktop, 'Current top gap', winX - 40, usableTop, usableTop + ghostGap,
                   'Now  ' + ghostGap + ' pt  ·  ' + pct(ghostGap), '#E5675A', 'left');
  placementMeasure(desktop, 'Proposed top gap', winX + winW + 40, usableTop, winY,
                   'Top gap  ' + gap + ' pt  ·  ' + pct(gap), COLORS.accent, 'right');
  placementMeasure(desktop, 'Proposed bottom gap', winX + winW + 40, winY + winH, usableTop + visibleH,
                   'Bottom gap  ' + gap + ' pt  ·  ' + pct(gap), COLORS.accent, 'right');
  return desktop;
}

function createWindowPlacementSpec(x, y, width) {
  const card = frame(WINDOW_PLACEMENT_SPEC, x, y, width, 560, COLORS.surface, 14);
  card.strokes = [fill(COLORS.line)];
  card.strokeWeight = 1;
  figma.currentPage.appendChild(card);
  text('Title', card, 'Image & Video Inspect  ·  window placement', 32, 28, 22, COLORS.text, 'semibold');
  text('Subtitle', card, 'Proposal: leave a margin around the window instead of filling the screen up to the menu bar.', 32, 62, 12, COLORS.secondary);
  rect('Divider', card, 32, 92, width - 64, 1, COLORS.line);
  const lines = [
    ['Size ceiling', 'Window width and height are at most 88% of the usable screen (visibleFrame). Today the ceiling is 96%, which leaves about 2% under the menu bar.'],
    ['Position', 'The window is centered in the usable area, so the top and bottom gaps are equal (about 6%, shown in the scenes above) and it never touches the menu bar or the Dock.'],
    ['Portrait', 'A portrait photo or video is limited by height, so its window stays narrow (here 570 pt) with the same top and bottom gaps; the floating toolbar and playback bar keep their size.'],
    ['Top bar', 'Scenes marked “Top Bar” add a solid 28 pt title bar (the standard macOS height): window controls on the left and just the filename centered (no “Image Inspect” / “Video Inspect” prefix), a hairline below. The photo starts directly under it and the toolbar floats 24 pt below the bar. In the app the window grows by 28 pt so the media keeps its aspect ratio.'],
    ['Display states', 'The top bar is always shown: it does not follow the toolbar. Toolbar hidden: when the pointer leaves the window (or after 3 s without movement) only the toolbar fades out (0.2 s) and returns on mouse move; the bar stays and the photo stays full-bleed under it, edge to edge on the left, right and bottom. Task running: the running indicator takes the toolbar row\'s right end, the toolbar slides left, and the breathing border and the task chip appear.'],
    ['Unchanged', 'The window keeps the media aspect ratio and the 560 × 360 minimum. Only the ceiling changes, and it applies when a window opens or is fitted to a new image.'],
    ['Reading the scenes', 'Orange dashes: usable area. Red dashes: the current 96% ceiling. Orange measures: the proposed gaps. The landscape image window is a clone of your Focus frame; the others use the same window controls and toolbar.']
  ];
  lines.forEach(([label, value], index) => {
    const lineY = 112 + index * 62;
    text('Label ' + (index + 1), card, label.toUpperCase(), 32, lineY + 2, 11, COLORS.muted, 'semibold');
    paragraph('Text ' + (index + 1), card, value, 220, lineY, width - 252, 13, COLORS.text);
  });
  return card;
}

async function generateWindowPlacementStudy(message) {
  await loadFonts();
  await createStyles();
  // Order: the floating-controls scenes first (rows 1-2, the original study), then the top bar scenes (rows 3-4).
  // Order: the floating-controls scenes first (rows 1-2), then the top bar scenes (rows 3-4), then the
  // top bar's auto-hidden and running states for the image window (rows 5-6).
  const keys = Object.keys(WINDOW_PLACEMENT_NAMES);
  const existing = keys.map(key => figma.currentPage.children.find(child => child.name === WINDOW_PLACEMENT_NAMES[key]));
  if (existing.every(Boolean)) {
    figma.currentPage.selection = existing;
    figma.viewport.scrollAndZoomIntoView(existing);
    figma.ui.postMessage({ message: 'Window placement frames already exist. Showing them without changing your edits.' });
    return;
  }
  const input = message || {};
  const photo = bytes => bytes && bytes.length ? figma.createImage(new Uint8Array(bytes)).hash : null;
  const landscapeHash = photo(input.landscape || input.bytes);
  const portraitHash = photo(input.portrait || input.bytes);
  const [landscapeW, landscapeH] = WINDOW_DESIGN.landscape;
  const [portraitW, portraitH] = WINDOW_DESIGN.portrait;

  const makeWindow = {
    imageLandscape: () => {
      const source = findFrameByNames(FOCUS_FRAME_NAMES);
      if (source && landscapeHash) {
        const clone = source.clone();
        clone.fills = [{ type: 'IMAGE', imageHash: landscapeHash, scaleMode: 'FILL' }];
        return clone;
      }
      return source ? source.clone() : createInspectWindowMock('image', landscapeW, landscapeH, landscapeHash);
    },
    imagePortrait: () => createInspectWindowMock('image', portraitW, portraitH, portraitHash),
    videoLandscape: () => createInspectWindowMock('video', landscapeW, landscapeH, landscapeHash),
    videoPortrait: () => createInspectWindowMock('video', portraitW, portraitH, portraitHash),
    imageLandscapeBar: () => createInspectWindowMock('image', landscapeW, landscapeH, landscapeHash, { topBar: true }),
    imagePortraitBar: () => createInspectWindowMock('image', portraitW, portraitH, portraitHash, { topBar: true }),
    videoLandscapeBar: () => createInspectWindowMock('video', landscapeW, landscapeH, landscapeHash, { topBar: true }),
    videoPortraitBar: () => createInspectWindowMock('video', portraitW, portraitH, portraitHash, { topBar: true }),
    imageLandscapeBarHidden: () => createInspectWindowMock('image', landscapeW, landscapeH, landscapeHash, { topBar: true, state: 'hidden' }),
    imagePortraitBarHidden: () => createInspectWindowMock('image', portraitW, portraitH, portraitHash, { topBar: true, state: 'hidden' }),
    imageLandscapeBarRunning: () => createInspectWindowMock('image', landscapeW, landscapeH, landscapeHash, { topBar: true, state: 'running' }),
    imagePortraitBarRunning: () => createInspectWindowMock('image', portraitW, portraitH, portraitHash, { topBar: true, state: 'running' })
  };
  const windowNames = {};
  for (const key of keys) {
    const kind = key.startsWith('video') ? 'Video' : 'Image';
    const orientation = key.includes('Portrait') ? 'Portrait' : 'Landscape';
    const suffix = key.endsWith('BarHidden') ? ' · Top Bar · Toolbar hidden'
      : key.endsWith('BarRunning') ? ' · Top Bar · Task running'
      : key.endsWith('Bar') ? ' · Top Bar' : '';
    windowNames[key] = 'Window / ' + kind + ' Inspect · ' + orientation + suffix;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const firstExisting = existing.find(Boolean);
  const originX = firstExisting ? firstExisting.x : maxX + 240;
  const originY = firstExisting ? existing.filter(Boolean).reduce((top, node) => Math.min(top, node.y), Infinity) : 0;
  const columnStep = Math.round(landscapeW / .72) + 200;
  const rowStep = Math.round(landscapeH / WINDOW_PLACEMENT_RATIO) + DESKTOP_MENU_BAR + DESKTOP_DOCK + 200;
  const desktops = [];
  const spec = figma.currentPage.children.find(child => child.name === WINDOW_PLACEMENT_SPEC);
  // New rows never overlap what is already there (including an earlier spec card).
  let belowExisting = originY;
  for (const node of [...existing.filter(Boolean), spec].filter(Boolean)) belowExisting = Math.max(belowExisting, node.y + node.height + 200);
  keys.forEach((key, index) => {
    if (existing[index]) { desktops.push(existing[index]); return; }
    const column = index % 2;
    const row = Math.floor(index / 2);
    const rowY = row < 2 ? originY + row * rowStep
      : (spec ? belowExisting + (row - 2) * rowStep : originY + row * rowStep);
    const styleLabel = key.endsWith('BarHidden') ? 'B  ·  Top bar  ·  toolbar hidden'
      : key.endsWith('BarRunning') ? 'B  ·  Top bar  ·  task running'
      : key.endsWith('Bar') ? 'B  ·  With top bar (always shown)' : 'A  ·  Floating window controls (current)';
    const desktop = createWindowPlacementDesktop(Math.round(originX + column * columnStep), Math.round(rowY),
      WINDOW_PLACEMENT_NAMES[key], makeWindow[key](), windowNames[key], styleLabel);
    desktops.push(desktop);
  });
  const rowBottom = Math.max(...desktops.map(desktop => desktop.y + desktop.height));
  if (!spec) createWindowPlacementSpec(desktops[0].x, rowBottom + 160, Math.min(1240, desktops[0].width));
  figma.currentPage.selection = desktops;
  figma.viewport.scrollAndZoomIntoView(desktops);
  figma.ui.postMessage({ message: 'Created the window placement scenes: image and video, landscape and portrait, with floating controls (A) and a solid, always-shown top bar (B), plus the toolbar-hidden and task-running states. Existing scenes were left unchanged.' });
  figma.notify('Window placement study created');
}

// Top bar height study: the same window with four bar heights side by side. The media area is identical, so the
// window is exactly the bar's height taller (as in the app); only the bar changes. Tall bars keep the title and the
// filename on two lines; short ones put them on one line.
const TOP_BAR_HEIGHT_STUDY = 'Window Placement / Top Bar Height Study';
const TOP_BAR_VARIANTS = [
  { height: 56, label: '56 pt', note: 'Filename only, centered.' },
  { height: 44, label: '44 pt', note: 'Filename only, centered.' },
  { height: 36, label: '36 pt', note: 'Filename only, centered.' },
  { height: 28, label: '28 pt  ·  chosen (standard macOS title bar height)', note: 'Filename only, centered. No "Image Inspect" prefix.' }
];

// The content of a solid top bar of any height: the three window controls, the filename centered (just the name,
// no "Image Inspect" / "Video Inspect" prefix), and a hairline.
function drawTopBarContent(bar, width, variant, fileText) {
  const barH = variant.height;
  const dotY = Math.round((barH - 12) / 2);
  ellipse('Close', bar, 24, dotY, 12, '#ED6A5E');
  ellipse('Minimize', bar, 44, dotY, 12, '#F4BF4F');
  ellipse('Zoom', bar, 64, dotY, 12, '#61C554');
  text('Filename', bar, fileText, 0, Math.floor((barH - 15) / 2), 12, COLORS.text, 'medium', width, 'CENTER');
  rect('Titlebar Divider', bar, 0, barH - 1, width, 1, COLORS.line);
}

function createTopBarVariantWindow(variant, width, mediaHeight, imageHash) {
  const barH = variant.height;
  const board = frame('Window / Top Bar ' + barH + ' pt', 0, 0, width, mediaHeight + barH, '#0B0C0F', 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  const photo = rect('Photo', board, 0, barH, width, mediaHeight, null, 0);
  if (imageHash) photo.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  else artworkFill(photo, ['#121C27', '#715041', '#1C2E28']);
  const bar = frame('00 / Titlebar', 0, 0, width, barH, COLORS.chrome, 0);
  board.appendChild(bar);
  drawTopBarContent(bar, width, variant, 'alpine-lake.jpg');
  const toolbar = createFloatingInspectToolbar(board, width, 'Focus', 'focus');
  toolbar.y = barH + 24;
  return board;
}

async function generateTopBarHeightStudy(message) {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === TOP_BAR_HEIGHT_STUDY);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'The top bar height study already exists. Showing it without changing your edits.' });
    return;
  }
  const input = message || {};
  const bytes = input.landscape || input.bytes;
  const imageHash = bytes && bytes.length ? figma.createImage(new Uint8Array(bytes)).hash : null;
  const windowW = 760;
  const mediaH = 384;
  const margin = 60;
  const boardW = TOP_BAR_VARIANTS.length * windowW + (TOP_BAR_VARIANTS.length + 1) * margin;
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = frame(TOP_BAR_HEIGHT_STUDY, maxX + 240, 0, boardW, 760, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Title', board, 'Top bar height  ·  same window, only the bar changes', margin, 32, 22, COLORS.text, 'semibold');
  text('Subtitle', board, 'The media area is identical (' + windowW + ' × ' + mediaH + '); the window is exactly the bar\'s height taller. The toolbar floats 24 pt below the bar and shows and hides with it.',
       margin, 66, 12, COLORS.secondary);
  TOP_BAR_VARIANTS.forEach((variant, index) => {
    const x = margin + index * (windowW + margin);
    text('Label ' + variant.height, board, variant.label, x, 118, 14, variant.label.includes('chosen') ? COLORS.accent : COLORS.text, 'semibold');
    const win = createTopBarVariantWindow(variant, windowW, mediaH, imageHash);
    board.appendChild(win);
    win.x = x;
    win.y = 150;
    const delta = variant.height - TOP_BAR_VARIANTS[0].height;
    text('Note ' + variant.height, board, variant.note, x, 150 + win.height + 24, 12, COLORS.secondary, 'regular', windowW);
    text('Size ' + variant.height, board, 'Window ' + windowW + ' × ' + win.height + (delta ? '  ·  ' + delta + ' pt vs 56' : ''),
         x, 150 + win.height + 48, 12, COLORS.muted, 'regular', windowW);
  });
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created the top bar height study: 56, 44, 36 and 28 pt side by side.' });
  figma.notify('Top bar height study created');
}

// Home window "Upgrade to Pro" entry, redesigned. It was a left-aligned 36 pt button (13 pt label) with a gray hint to
// its right that vanished in narrow windows. Now: one centered block with a 44 pt button whose label reads clearly
// (15 pt semibold, dark ink on the accent: 8.9:1) and a centered caption that is always visible. States are shown
// separately: hover, pressed (scale .97) and a keyboard focus ring.
const PRO_ENTRY_NAME = 'Home / Pro Upgrade Entry / Redesign';
const PRO_ACCENT_HOVER = '#F0B58E';
const PRO_ACCENT_PRESSED = '#D7986B';
const PRO_INK = '#21130D';

const PRO_FLAME = '#FF8A4C';

// A flame drawn as a vector, so it looks the same on every system.
function proFlame(parent, x, y, width, height) {
  const flame = figma.createVector();
  flame.name = 'Flame';
  flame.vectorPaths = [{ windingRule: 'NONZERO',
    data: 'M6 0 C6 0 1 4.2 1 8.6 C1 11.6 3.2 14 6 14 C8.8 14 11 11.6 11 8.6 C11 6.8 10 5.4 9 4.4 C8.8 5.9 7.9 6.7 7.1 6.7 C7.1 4 6.4 1.8 6 0 Z' }];
  flame.fills = [fill(PRO_FLAME)];
  parent.appendChild(flame);
  flame.resize(width, height);
  flame.x = x;
  flame.y = y;
  return flame;
}

// The button: "Upgrade to Pro" and, in a dark price pill, a flame, "from" and the price (large, in the accent), so the
// price is the first thing the eye finds. `emoji` swaps the vector flame for the system emoji 🔥 and adds ✨ to the label.
function proUpgradeButton(parent, name, x, y, width, state, emoji = false) {
  const pressed = state === 'pressed';
  const k = pressed ? .97 : 1;
  const w = Math.round(width * k);
  const h = pressed ? 43 : 44;
  const left = x + (width - w) / 2;
  const top = y + (44 - h) / 2;
  if (state === 'focus') {
    const ring = rect(name + ' / focus ring', parent, left - 3, top - 3, w + 6, h + 6, null, 15, COLORS.accent);
    ring.strokes = [fill(COLORS.accent, .65)];
    ring.strokeWeight = 2;
  }
  const button = frame(name, left, top, w, h, state === 'hover' ? PRO_ACCENT_HOVER : state === 'pressed' ? PRO_ACCENT_PRESSED : COLORS.accent, 12);
  if (state !== 'pressed') {
    button.effects = [{ type: 'DROP_SHADOW', color: { r: .91, g: .66, b: .49, a: state === 'hover' ? .34 : .22 },
                        offset: { x: 0, y: 4 }, radius: state === 'hover' ? 20 : 16, spread: 0, visible: true, blendMode: 'NORMAL' }];
  }
  parent.appendChild(button);
  const title = text('Label', button, emoji ? '✨ Upgrade to Pro' : 'Upgrade to Pro', 0, Math.round((h - 18) / 2), 15 * k, PRO_INK, 'semibold');
  const pillH = Math.round(30 * k);
  const pill = frame('Price Pill', 0, Math.round((h - pillH) / 2), 10, pillH, PRO_INK, 9);
  button.appendChild(pill);
  let cursor = 10;
  if (emoji) {
    const glyph = text('Flame Emoji', pill, '🔥', cursor, Math.round(pillH / 2) - 9, 14, PRO_FLAME, 'regular');
    cursor += glyph.width + 4;
  } else {
    proFlame(pill, cursor, Math.round((pillH - 14) / 2), 11, 14);
    cursor += 11 + 5;
  }
  const prefix = text('Price Prefix', pill, 'from', cursor, Math.round(pillH / 2) - 6, 11, '#D9A47E', 'medium');
  cursor += prefix.width + 5;
  const price = text('Price', pill, '$9.99', cursor, Math.round((pillH - 21) / 2), 17 * k, COLORS.accent, 'semibold');
  const pillW = Math.round(cursor + price.width + 11);
  pill.resize(Math.max(pillW, 20), pillH);
  const gap = 14;
  const startX = Math.round((w - (title.width + gap + pillW)) / 2);
  title.x = startX;
  pill.x = startX + title.width + gap;
  return button;
}

// The "Launch price" tag with a flame. It is shown only while a launch price is active.
function proLaunchTag(parent, x, y) {
  const tag = frame('Launch Tag', x, y, 128, 24, null, 12);
  tag.fills = [fill(COLORS.accent, .14)];
  tag.strokes = [fill(COLORS.accent, .55)];
  tag.strokeWeight = 1;
  parent.appendChild(tag);
  proFlame(tag, 11, 5, 11, 14);
  text('Launch Text', tag, 'Launch price', 28, 5, 11, COLORS.accent, 'semibold');
  return tag;
}

// The block: the button and a centered caption under it.
function proUpgradeBlock(parent, centerX, y, state, buttonWidth = 288, emoji = false) {
  proUpgradeButton(parent, 'Upgrade to Pro Button', Math.round(centerX - buttonWidth / 2), y, buttonWidth, state, emoji);
  const captionWidth = 360;
  text('Caption', parent, 'One-time purchase · Lifetime updates', Math.round(centerX - captionWidth / 2), y + 44 + 12, 12,
       COLORS.secondary, 'regular', captionWidth, 'CENTER');
}

// A cut of the Home open surface: the drop zone and the two open actions, as in the app.
function proEntryHomeCut(parent, name, x, y, width, height, label) {
  const panelNode = panel(parent, name, x, y, width, height, COLORS.surface, 14);
  text('Panel Label', parent, label, x, y - 28, 13, COLORS.text, 'semibold');
  const drop = rect('Drop Zone', panelNode, 40, 32, width - 80, 104, null, 12, COLORS.line);
  drop.dashPattern = [8, 6];
  text('Drop Title', panelNode, 'Drop images here', 40, 70, 14, COLORS.text, 'medium', width - 80, 'CENTER');
  text('Drop Hint', panelNode, 'or open files and folders', 40, 94, 12, COLORS.secondary, 'regular', width - 80, 'CENTER');
  simpleWidgetAction(panelNode, 'Open Files…', 40, 156, 150, true);
  simpleWidgetAction(panelNode, 'Open Folder…', 202, 156, 150);
  return panelNode;
}

function createProUpgradeEntryBoard(x) {
  const board = frame(PRO_ENTRY_NAME, x, 0, 1700, 1520, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Title', board, 'Home  ·  Upgrade to Pro entry', 60, 44, 26, COLORS.text, 'semibold');
  text('Subtitle', board, 'Centered block: a larger button, the price in a pill so it is seen at once, and a centered caption that is always visible.', 60, 84, 13, COLORS.secondary);

  // Before: today's entry.
  const before = proEntryHomeCut(board, 'Before / Home cut', 60, 160, 760, 300, 'Before  ·  current');
  const oldButton = frame('Upgrade to Pro Button (current)', 40, 224, 260, 36, COLORS.accent, 9);
  before.appendChild(oldButton);
  text('Label', oldButton, 'Upgrade to Pro · from $9.99', 0, 9, 13, PRO_INK, 'semibold', 260, 'CENTER');
  text('Hint', before, 'One-time purchase · Lifetime updates', 320, 234, 12, COLORS.secondary);
  text('Before Note', board, 'Left-aligned, 36 pt high, 13 pt label; the hint sits far to the right and disappears below 460 pt.', 60, 478, 12, COLORS.muted, 'regular', 760);

  // After: the proposal.
  const after = proEntryHomeCut(board, 'After / Home cut', 880, 160, 760, 300, 'After  ·  proposed');
  proUpgradeBlock(after, 380, 204, 'default');
  text('After Note', board, 'Centered under the actions, 44 pt high, the price in its own pill at 17 pt, caption always shown.', 880, 478, 12, COLORS.muted, 'regular', 760);

  // States.
  text('States Title', board, 'States', 60, 540, 18, COLORS.text, 'semibold');
  const states = [['Default', 'default', 'Accent fill, soft glow.'], ['Hover', 'hover', 'Lighter fill #F0B58E, 120 ms ease-out.'],
                  ['Pressed', 'pressed', 'Darker fill #D7986B, scale 0.97, 160 ms ease-out.'], ['Keyboard focus', 'focus', '2 pt accent ring, 3 pt outside; always visible.']];
  states.forEach(([label, state, note], index) => {
    const cx = 60 + index * 400;
    const card = panel(board, 'State / ' + label, cx, 580, 380, 190, COLORS.surface, 14);
    text('State Label', card, label.toUpperCase(), 24, 22, 11, COLORS.muted, 'semibold');
    proUpgradeBlock(card, 190, 60, state);
    text('State Note', board, note, cx, 784, 12, COLORS.secondary, 'regular', 380);
  });

  // Narrow window: the caption stays.
  text('Compact Title', board, 'Narrow window (420 pt)', 60, 850, 18, COLORS.text, 'semibold');
  const compact = panel(board, 'Compact / Home cut', 60, 890, 420, 220, COLORS.surface, 14);
  proUpgradeBlock(compact, 210, 70, 'default', 288);
  text('Compact Note', board, 'Before, the hint was hidden below 460 pt. The caption now stays under the button.', 60, 1122, 12, COLORS.secondary, 'regular', 420);
  // With a launch price: a flame tag over the button. Only while a launch price is active.
  text('Launch Title', board, 'With a launch price', 500, 850, 18, COLORS.text, 'semibold');
  const launch = panel(board, 'Launch / Home cut', 500, 890, 420, 220, COLORS.surface, 14);
  proLaunchTag(launch, 146, 28);
  proUpgradeBlock(launch, 210, 70, 'default', 288);
  text('Launch Note', board, 'The flame tag appears only while a launch price is active; otherwise the block is as above.', 500, 1122, 12, COLORS.secondary, 'regular', 420);

  // Vector flame or system emoji: the same button both ways, to compare.
  text('Emoji Title', board, 'Flame: vector or system emoji', 60, 1190, 18, COLORS.text, 'semibold');
  const vectorCard = panel(board, 'Flame / Vector', 60, 1230, 420, 220, COLORS.surface, 14);
  text('Vector Label', vectorCard, 'VECTOR FLAME  ·  same on every system', 24, 22, 11, COLORS.muted, 'semibold');
  proUpgradeBlock(vectorCard, 210, 70, 'default', 288);
  const emojiCard = panel(board, 'Flame / Emoji', 500, 1230, 420, 220, COLORS.surface, 14);
  text('Emoji Label', emojiCard, 'SYSTEM EMOJI  ·  🔥 and ✨, drawn by macOS', 24, 22, 11, COLORS.muted, 'semibold');
  proUpgradeBlock(emojiCard, 210, 70, 'default', 288, true);
  text('Emoji Note', board, 'The emoji version is more playful and needs no drawing, but it looks different on each macOS version and cannot take the accent color.', 960, 1230, 12, COLORS.secondary, 'regular', 680);

  // Spec.
  const spec = panel(board, 'Spec', 960, 850, 680, 310, COLORS.surface, 14);
  text('Spec Title', spec, 'Spec', 24, 20, 14, COLORS.text, 'semibold');
  const rows = [
    ['Button', '44 pt high (was 36), 288 pt wide, radius 12, fill #E8A87C. Label 15 pt semibold, ink #21130D (8.9:1).'],
    ['Price', 'A dark price pill (#21130D, radius 9, 30 pt) inside the button: a flame, "from" at 11 pt and the price at 17 pt semibold in the accent (8.9:1). The flame is a vector (#FF8A4C); a system-emoji version (🔥 ✨) is shown to compare.'],
    ['Caption', '12 pt #AAA4A0, centered, 12 pt under the button, always visible.'],
    ['Placement', 'Centered horizontally in the open surface, 24 pt above the bottom edge.'],
    ['States', 'Hover fill 10.4:1, pressed 7.4:1; press scales to 0.97. Focus ring never removed. Reduced motion: no scale.']
  ];
  rows.forEach(([label, value], index) => {
    text('Spec Label ' + (index + 1), spec, label.toUpperCase(), 24, 60 + index * 48, 11, COLORS.muted, 'semibold');
    paragraph('Spec Text ' + (index + 1), spec, value, 130, 58 + index * 48, 526, 12, COLORS.text);
  });
  return board;
}

async function generateProUpgradeEntry() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === PRO_ENTRY_NAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'The Pro upgrade entry board already exists. Showing it without changing your edits.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createProUpgradeEntryBoard(maxX + 240);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created the Pro upgrade entry board: before and after, the four button states, the narrow window and the spec.' });
  figma.notify('Pro upgrade entry created');
}

// Pro entry layout options. The centered block under the actions did not line up with anything: the actions are
// left-aligned and the Recent column sits to the right. Five placements in the same Home window, to choose from.
const PRO_OPTIONS_NAME = 'Home / Pro Entry / Layout Options';
const PRO_OPTION_NAMES = [
  'Option A · Card in the content column', 'Option B · In the action row', 'Option C · Pill in the titlebar',
  'Option D · Card in the Recent column', 'Option E · Footer bar'
];

// The Home window, drawn once and shared by every option. Top-origin coordinates, 1080 × 720.
function proHomeWindow(parent, name, x, y) {
  const win = frame(name, x, y, 1080, 720, '#0E0F12', 14);
  win.strokes = [fill(COLORS.line)];
  win.strokeWeight = 1;
  parent.appendChild(win);
  const titlebar = frame('Titlebar', 0, 0, 1080, 52, COLORS.chrome, 0);
  win.appendChild(titlebar);
  ellipse('Close', titlebar, 24, 20, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 44, 20, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 64, 20, 12, '#61C554');
  text('Window Title', titlebar, 'Glance', 0, 9, 14, COLORS.text, 'semibold', 1080, 'CENTER');
  text('Subtitle', titlebar, 'Image Inspect', 0, 29, 11, COLORS.muted, 'regular', 1080, 'CENTER');
  // Open surface (left, 700 wide).
  text('Welcome', win, 'Welcome to Glance', 40, 84, 26, COLORS.text, 'semibold');
  text('Welcome Sub', win, 'Drop images anywhere, or open files to begin.', 40, 124, 13, COLORS.secondary);
  const drop = rect('Drop Zone', win, 40, 164, 620, 250, null, 12, COLORS.line);
  drop.dashPattern = [8, 6];
  text('Drop Title', win, 'Drop images here', 40, 268, 15, COLORS.text, 'medium', 620, 'CENTER');
  text('Drop Hint', win, 'or use the buttons below', 40, 294, 12, COLORS.secondary, 'regular', 620, 'CENTER');
  simpleWidgetAction(win, 'Open Files…', 40, 434, 150, true);
  simpleWidgetAction(win, 'Open Folder…', 202, 434, 150);
  // Recent column (right, 380 wide).
  rect('Column Divider', win, 700, 52, 1, 638, COLORS.line);
  text('Recent Title', win, 'Recent', 724, 76, 16, COLORS.text, 'semibold');
  text('Recent Sub', win, 'Reopen what you inspected before.', 724, 100, 12, COLORS.secondary);
  const palettes = [['#25323A', '#A47761', '#293B33'], ['#2E323D', '#A77B72', '#1A2633'], ['#21302B', '#6B826F', '#2D3B3E'], ['#33293A', '#B58B6B', '#26323A']];
  palettes.forEach((colors, index) => {
    const tile = rect('Recent Tile ' + (index + 1), win, 724 + (index % 2) * 184, 136 + Math.floor(index / 2) * 164, 168, 148, null, 10, COLORS.line);
    artworkFill(tile, colors);
  });
  const status = frame('Statusbar', 0, 690, 1080, 30, '#1A1B20', 0);
  win.appendChild(status);
  text('Status', status, 'No file open  •  Open images to begin', 20, 8, 12, COLORS.secondary);
  text('Status Hint', status, 'Drop files anywhere  •  ⌘O to open  •  ⌘⇧O for a folder', 0, 8, 12, COLORS.muted, 'regular', 1080, 'CENTER');
  return win;
}

function proPrice(parent, x, y, size) {
  const group = frame('Price', x, y, 10, size + 6, null, 0);
  group.fills = [];
  parent.appendChild(group);
  proFlame(group, 0, Math.round(size * .12), Math.round(size * .6), Math.round(size * .72));
  const prefix = text('Price Prefix', group, 'from', Math.round(size * .6) + 6, Math.round(size * .42), 11, COLORS.secondary, 'medium');
  const price = text('Price', group, '$9.99', Math.round(size * .6) + 6 + prefix.width + 5, 0, size, COLORS.accent, 'semibold');
  group.resize(Math.round(size * .6) + 6 + prefix.width + 5 + price.width, size + 6);
  return group;
}

function proOptionCaption(board, x, y, title, note, suggested) {
  text('Option Title', board, title, x, y, 16, suggested ? COLORS.accent : COLORS.text, 'semibold');
  text('Option Note', board, note, x, y + 26, 12, COLORS.secondary, 'regular', 1080);
}

function createProOptionsBoard(x) {
  const board = frame(PRO_OPTIONS_NAME, x, 0, 2400, 3040, COLORS.bg, 16);
  board.strokes = [fill(COLORS.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Title', board, 'Home  ·  Where the Pro entry goes', 60, 44, 28, COLORS.text, 'semibold');
  text('Subtitle', board, 'The centered block under the actions lined up with nothing. Five placements in the same window; each one lines up with something that is already there.', 60, 88, 13, COLORS.secondary, 'regular', 1800);
  const columns = [60, 1260];
  const rowY = [190, 1090, 1990];
  const options = [
    ['Lines up with the content edges (40 pt) and the drop zone above it. Reads as an offer, not a button. Uses the most height.', true],
    ['Same row as Open Files and Open Folder, right-aligned to the drop zone. The most compact; the caption sits under the button.', false],
    ['A small pill at the right of the titlebar, always visible. Nothing is added to the body, so the window stays calm.', false],
    ['A card at the bottom of the Recent column, at the same width as the tiles. Keeps the left column for opening files.', false],
    ['A slim bar above the status bar, full width of the open surface. Quiet, but it is the easiest to overlook.', false]
  ];
  const wins = PRO_OPTION_NAMES.map((name, index) => {
    const x0 = columns[index % 2];
    const y0 = rowY[Math.floor(index / 2)];
    proOptionCaption(board, x0, y0, name, options[index][0], options[index][1]);
    return proHomeWindow(board, 'Home / ' + name, x0, y0 + 64);
  });

  // A · a card in the content column, aligned to the 40 pt edges.
  const cardA = frame('Pro Card', 40, 510, 620, 92, '#16171B', 14);
  cardA.strokes = [fill(COLORS.accent, .38)];
  cardA.strokeWeight = 1;
  wins[0].appendChild(cardA);
  const badge = frame('Pro Badge', 20, 20, 38, 20, COLORS.accent, 6);
  cardA.appendChild(badge);
  text('Badge Label', badge, 'PRO', 0, 4, 10, PRO_INK, 'semibold', 38, 'CENTER');
  text('Card Title', cardA, 'Upgrade to Pro', 70, 18, 16, COLORS.text, 'semibold');
  text('Card Caption', cardA, 'One-time purchase · Lifetime updates', 20, 52, 12, COLORS.secondary);
  proPrice(cardA, 360, 30, 24);
  const upgradeA = simpleWidgetAction(cardA, 'Upgrade', 500, 26, 100, true);

  // B · in the action row, right-aligned to the drop zone's right edge.
  proUpgradeButton(wins[1], 'Upgrade to Pro Button', 660 - 288, 430, 288, 'default');
  text('Caption', wins[1], 'One-time purchase · Lifetime updates', 660 - 288, 430 + 44 + 10, 12, COLORS.secondary, 'regular', 288, 'CENTER');

  // C · a pill in the titlebar.
  const pill = frame('Pro Pill', 1080 - 24 - 176, 12, 176, 28, null, 14);
  pill.fills = [fill(COLORS.accent, .14)];
  pill.strokes = [fill(COLORS.accent, .55)];
  pill.strokeWeight = 1;
  wins[2].appendChild(pill);
  proFlame(pill, 12, 7, 11, 14);
  text('Pill Label', pill, 'Pro', 30, 6, 12, COLORS.text, 'semibold');
  const pillPrice = text('Pill Price', pill, 'from $9.99', 56, 6, 12, COLORS.accent, 'semibold');

  // D · a card at the bottom of the Recent column.
  const cardD = frame('Pro Card', 724, 500, 332, 150, '#16171B', 14);
  cardD.strokes = [fill(COLORS.accent, .38)];
  cardD.strokeWeight = 1;
  wins[3].appendChild(cardD);
  text('Card Title', cardD, 'Upgrade to Pro', 20, 18, 16, COLORS.text, 'semibold');
  text('Card Caption', cardD, 'One-time purchase · Lifetime updates', 20, 44, 12, COLORS.secondary);
  proUpgradeButton(cardD, 'Upgrade to Pro Button', 22, 80, 288, 'default');

  // E · a slim footer bar above the status bar.
  const bar = frame('Pro Footer Bar', 0, 638, 700, 52, '#14151A', 0);
  wins[4].appendChild(bar);
  rect('Hairline', bar, 0, 0, 700, 1, COLORS.line);
  proFlame(bar, 40, 18, 11, 14);
  text('Bar Title', bar, 'Glance Pro', 60, 17, 13, COLORS.text, 'semibold');
  text('Bar Caption', bar, 'One-time purchase · Lifetime updates', 144, 18, 12, COLORS.secondary);
  proPrice(bar, 470, 12, 20);
  simpleWidgetAction(bar, 'Upgrade', 570, 8, 90, true);

  // Spec: how to choose.
  const spec = panel(board, 'Spec', 1260, 1990 + 64 + 740, 1080, 260, COLORS.surface, 14);
  text('Spec Title', spec, 'How the options compare', 24, 20, 14, COLORS.text, 'semibold');
  const rows = [
    ['A', 'Card in the content column. Aligned with the drop zone; the clearest offer, and it keeps the price pill, caption and a button.'],
    ['B', 'In the action row. The least height and the least noise; the caption is small under the button.'],
    ['C', 'Pill in the titlebar. Always visible and takes no space from the content; it is small, so the benefits are not stated.'],
    ['D', 'Card in the Recent column. Separates "open files" from "buy"; it competes with the recent tiles for attention.'],
    ['E', 'Footer bar. Quiet and aligned to the status bar; the easiest to miss.']
  ];
  rows.forEach(([key, value], index) => {
    text('Spec Key ' + key, spec, key, 24, 62 + index * 38, 13, COLORS.accent, 'semibold');
    paragraph('Spec Text ' + key, spec, value, 56, 62 + index * 38, 980, 12, COLORS.text);
  });
  return board;
}

async function generateProOptions() {
  await loadFonts();
  await createStyles();
  const existing = figma.currentPage.children.find(child => child.name === PRO_OPTIONS_NAME);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'The Pro entry layout options already exist. Showing them without changing your edits.' });
    return;
  }
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = createProOptionsBoard(maxX + 240);
  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created five layout options for the Pro entry in the same Home window.' });
  figma.notify('Pro entry layout options created');
}

function ensureWidgetTextResultInputPreview(result, imageHash) {
  let preview = result.findOne(node => node.name === 'Input Image Preview');
  const added = !preview;
  if (!preview) {
    preview = rect('Input Image Preview', result, 28, 126, 128, 96, null, 9, COLORS.line);
    if (imageHash) preview.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
    else artworkFill(preview, ['#25323A', '#A47761', '#293B33']);
  } else if (imageHash) {
    preview.fills = [{ type: 'IMAGE', imageHash, scaleMode: 'FILL' }];
  }

  if (!result.findOne(node => node.name === 'Input Image Label')) {
    text('Input Image Label', result, 'INPUT IMAGE', 176, 132, 10,
         COLORS.muted, 'semibold');
  }
  let filename = result.findOne(node =>
    node.name === 'Input Filename' || node.name === 'Source Context');
  if (filename) {
    filename.name = 'Input Filename';
    filename.characters = 'portrait.jpg';
    filename.x = 176;
    filename.y = 157;
    filename.fontSize = 13;
    filename.fontName = fontMedium;
    filename.fills = [fill(COLORS.text)];
  } else {
    filename = text('Input Filename', result, 'portrait.jpg', 176, 157, 13,
                    COLORS.text, 'medium');
  }
  if (!result.findOne(node => node.name === 'Input Image Metadata')) {
    text('Input Image Metadata', result, '2048 × 1365  ·  JPEG',
         176, 183, 11, COLORS.muted);
  }

  const divider = result.findOne(node => node.name === 'Content Divider');
  if (divider) divider.y = 250;
  const body = result.findOne(node => node.name === 'Result Text / direct content');
  if (body) body.y = 280;
  return added;
}

function createWidgetTextResultWindow(x, y, imageHash) {
  const width = 456;
  const height = 720;
  const result = frame(WIDGET_TEXT_RESULT_WINDOW, x, y, width, height, COLORS.surface, 16);
  result.strokes = [fill('#FFFFFF', .14)];
  result.strokeWeight = 1;
  result.effects = [{
    type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .42 },
    offset: { x: 0, y: 18 }, radius: 42, spread: 0,
    visible: true, blendMode: 'NORMAL'
  }];
  figma.currentPage.appendChild(result);

  const titlebar = frame('01 / Result Window Titlebar', 0, 0, width, 58, COLORS.chrome, 0);
  result.appendChild(titlebar);
  ellipse('Close', titlebar, 18, 23, 12, '#ED6A5E');
  ellipse('Minimize', titlebar, 38, 23, 12, '#F4BF4F');
  ellipse('Zoom', titlebar, 58, 23, 12, '#61C554');
  text('Window Title', titlebar, 'Widget Result', 0, 20, 13,
       COLORS.text, 'semibold', width, 'CENTER');
  const copy = frame('Copy Text', 354, 13, 82, 32, COLORS.raised, 8);
  copy.strokes = [fill(COLORS.line)];
  copy.strokeWeight = 1;
  titlebar.appendChild(copy);
  const copyIcon = figma.createNodeFromSvg(ICONS.copy.replaceAll('CURRENT', COLORS.accent));
  copyIcon.name = 'Icon / copy';
  copyIcon.resize(15, 15);
  copyIcon.x = 11;
  copyIcon.y = 8.5;
  copy.appendChild(copyIcon);
  text('Copy Label', copy, 'Copy', 28, 9, 11, COLORS.accent, 'semibold');
  rect('Titlebar Divider', titlebar, 0, 57, width, 1, '#000000').opacity = .5;

  text('Widget Name', result, '图片反推文字', 28, 82, 17, COLORS.text, 'semibold');
  text('Source Context', result, 'portrait.jpg', 28, 111, 11, COLORS.muted);
  ellipse('Text Result Status', result, 351, 88, 8, COLORS.success);
  text('Result Type', result, 'TEXT RESULT', 367, 84, 10,
       COLORS.success, 'semibold', 61, 'RIGHT');
  rect('Content Divider', result, 28, 143, width - 56, 1, COLORS.line);

  const body = paragraph('Result Text / direct content', result,
    'A cinematic portrait in warm afternoon light. Natural skin tones, soft depth of field, and a muted green background create a calm, intimate mood. The subject is photographed at eye level with gentle contrast, clean facial detail, and subtle film grain. The composition feels editorial while remaining natural and understated.',
    28, 174, width - 56, 15, COLORS.text, 'regular');
  body.lineHeight = { unit: 'PIXELS', value: 24 };

  rect('Footer Divider', result, 28, height - 67, width - 56, 1, COLORS.line);
  text('Output Format', result, 'Plain text', 28, height - 43, 11, COLORS.muted);
  text('Character Count', result, '326 characters', 286, height - 43, 11,
       COLORS.muted, 'regular', 142, 'RIGHT');
  ensureWidgetTextResultInputPreview(result, imageHash);
  return result;
}

async function generateWidgetTextResultWindow(bytes) {
  await loadFonts();
  await createStyles();
  const page = figma.currentPage;
  const existingMain = page.children.find(child => child.name === WIDGET_TEXT_RESULT_MAIN);
  const existingResult = page.children.find(child => child.name === WIDGET_TEXT_RESULT_WINDOW);
  const { imageHash } = await resolveStudyImage(bytes,
    [WIDGET_TEXT_RESULT_MAIN, ...FOCUS_FRAME_NAMES,
     WIDGET_TASK_RUNNING_FOCUSED, 'Image Viewer / Simple Operation']);
  if (existingMain && existingResult) {
    const addedInputPreview = ensureWidgetTextResultInputPreview(existingResult, imageHash);
    page.selection = [existingMain, existingResult];
    figma.viewport.scrollAndZoomIntoView([existingMain, existingResult]);
    figma.ui.postMessage({ message: addedInputPreview
      ? 'Updated the existing text result window with its input image preview.'
      : 'Widget text result side-window study already includes the input image. Showing both windows.' });
    return;
  }

  let maxX = 0;
  for (const child of page.children) maxX = Math.max(maxX, child.x + child.width);
  const startX = existingMain ? existingMain.x : existingResult
    ? existingResult.x - 1554 - 16 : maxX + 196;
  const main = existingMain || createViewerChromeStudyScreen(
    startX, imageHash, { width: 1554, height: 1012 });
  main.name = WIDGET_TEXT_RESULT_MAIN;
  const result = existingResult || createWidgetTextResultWindow(
    main.x + main.width + 16, main.y + 84, imageHash);
  if (existingResult) ensureWidgetTextResultInputPreview(existingResult, imageHash);

  page.selection = [main, result];
  figma.viewport.scrollAndZoomIntoView([main, result]);
  figma.ui.postMessage({ message: 'Created Widget text result study: the source image keeps its full window, and the right window shows both the input image and direct plain-text output.' });
  figma.notify('Widget text result side window created');
}

// Reverse-radius feet let the selected tab flow into the document at the baseline.
function roundActiveFileTab(tab) {
  tab.topLeftRadius = tab.topRightRadius = 12;
  tab.bottomLeftRadius = tab.bottomRightRadius = 0;
  tab.clipsContent = false;
  for (const [name, x, path] of [
    ['Tab foot / left', -9, 'M0 9 C4.97 9 9 4.97 9 0 L9 9 Z'],
    ['Tab foot / right', tab.width, 'M0 0 C0 4.97 4.03 9 9 9 L0 9 Z']
  ]) {
    let foot = tab.children.find(child => child.type === 'VECTOR' && child.name === name);
    if (!foot) {
      foot = figma.createVector();
      foot.name = name;
      tab.appendChild(foot);
    }
    foot.vectorPaths = [{ windingRule: 'NONZERO', data: path }];
    foot.fills = tab.fills;
    foot.strokes = [];
    foot.x = x;
    foot.y = tab.height - 9;
  }
}

// Editable top-level prototype destinations on each appearance's Content Viewer page.
async function openFileTabPreview() {
  const files = ['glance-parity-typecheck.sh', 'glance-parity-debug-final.log'];
  const references = await Promise.all(['30:4453', '21:957'].map(id => figma.getNodeByIdAsync(id)));
  if (references.some(ref => !ref || ref.type !== 'FRAME' || !ref.parent || ref.parent.type !== 'PAGE')) {
    throw new Error('请在 Glance · 静 Shizuka 原设计文件中运行。');
  }
  await loadFonts();
  let mono = fontRegular;
  for (const family of ['SF Mono', 'IBM Plex Mono', 'Roboto Mono']) {
    const font = { family, style: 'Regular' };
    try { await figma.loadFontAsync(font); mono = font; break; } catch (_) {}
  }
  const created = [];
  const startFrames = [];
  try {
    for (const [theme, ref] of references.entries()) {
      const page = ref.parent;
      await figma.setCurrentPageAsync(page);
      const light = theme === 0;
      const paper = light ? '#FFFEFC' : '#201F1E';
      const strip = light ? '#EEECE7' : '#2D2B29';
      const ink = light ? '#25231F' : '#EEEAE4';
      const quiet = light ? '#69645B' : '#B0AAA0';
      const line = light ? '#DDD9D1' : '#403D39';
      const accent = light ? '#90612F' : '#DBB184';
      const names = files.map(file => 'Content Viewer · File tabs / ' + file);
      const states = names.map(name => page.children.find(n => n.type === 'FRAME' && n.name === name));
      for (const [active, state] of states.entries()) {
        if (!state) continue;
        const tab = state.children.find(child => child.type === 'FRAME' && child.name === 'Tab / ' + files[active]);
        if (!tab) throw new Error('找不到原型中的选中标签。');
        roundActiveFileTab(tab);
      }
      if (states.every(Boolean)) { startFrames.push(states[1]); continue; }
      const y = Math.max(0, ...page.children.map(n => n.y + n.height)) + 120;
      for (let active = 0; active < files.length; active++) {
        if (states[active]) continue;
        const width = 864, height = 580;
        const root = frame(names[active], ref.x + active * (width + 64), y, width, height, paper, 12);
        page.appendChild(root);
        states[active] = root;
        created.push(root);
        root.strokes = [fill(line)];
        rect('Tab strip', root, 0, 0, width, 46, strip);
        rect('Toolbar rule', root, 0, 45, width, 1, line);
        text('Close window', root, '×', 16, 10, 20, quiet);
        files.forEach((file, index) => {
          const selected = index === active;
          const tab = frame('Tab / ' + file, 46 + index * 234, 7, 234, 39, selected ? paper : null, 9);
          root.appendChild(tab);
          tab.bottomLeftRadius = 0;
          tab.bottomRightRadius = 0;
          if (selected) roundActiveFileTab(tab);
          const icon = frame('File type icon', 12, 10, 22, 19, index === 0 ? '#596E69' : '#647083', 4);
          tab.appendChild(icon);
          text('Type', icon, index === 0 ? 'SH' : 'LOG', 0, 4, 8, '#FFFFFF', 'semibold', 22, 'CENTER');
          text('Filename', tab, file, 42, 11, 12, selected ? ink : quiet, selected ? 'semibold' : 'regular');
        });
        text('Save · disabled', root, '保存', 742, 16, 12, quiet).opacity = 0.55;
        previewFlatIcon(root, 'Find', 'search', 790, 15, 17, quiet);
        previewFlatIcon(root, 'Show in Finder', 'folder', 825, 15, 17, quiet);
        const lines = active === 0 ? [
          '#!/bin/bash', 'set -eu', '', 'cd clients/macos/Glance', '',
          'list=DerivedData/Build/Intermediates.noindex/Glance.build', '',
          'xcrun swiftc -typecheck -D DEBUG "$@" '+String.fromCharCode(92),
          '  -swift-version 5 '+String.fromCharCode(92), '  -target arm64-apple-macos12.3'
        ] : [
          'AppDelegate.swift:578:46: warning:', "‘weak’ ownership of capture ‘self’ differs from implicitly-captured",
          'strong reference in outer scope [#ImplicitStrongCapture]', '',
          '551 | let resolver = fileNameResolver', '552 | let history = recentCopiedFiles',
          '553 | DispatchQueue.global(qos: .userInitiated).async {', '',
          '578 |     DispatchQueue.main.async { [weak self] in', '    |                                              ^', '',
          'AuthManager.swift:324:48: warning:', '‘kSecUseAuthenticationUIFail’ was deprecated in macOS 11.0.'
        ];
        lines.forEach((value, row) => {
          if (!value) return;
          const label = text('Line ' + (row + 1), root, value, 24, 73 + row * 21, 13,
                             value.includes('warning:') || value.startsWith('#!') ? accent : ink);
          label.fontName = mono;
        });
        rect('Status separator', root, 0, height - 32, width, 1, line);
        text('File path', root, '/private/tmp/' + files[active], 18, height - 23, 11, quiet);
        text('File details', root, active ? 'LOG · 17 KB' : 'SH · 537 字节',
             width - 155, height - 23, 11, quiet, 'regular', 136, 'RIGHT');
      }
      for (const [active, state] of states.entries()) {
        const other = 1 - active;
        const tab = state.children.find(child => child.name === 'Tab / ' + files[other]);
        if (!tab) throw new Error('找不到文件标签，无法连接原型。');
        const reactions = [{ trigger: { type: 'ON_CLICK' }, actions: [
          { type: 'NODE', destinationId: states[other].id, navigation: 'NAVIGATE', transition: null }
        ] }];
        if (typeof tab.setReactionsAsync === 'function') await tab.setReactionsAsync(reactions);
        else tab.reactions = reactions;
      }
      startFrames.push(states[1]);
    }
  } catch (error) {
    for (const screen of created) screen.remove();
    throw error;
  }
  await figma.setCurrentPageAsync(references[0].parent);
  figma.currentPage.selection = [startFrames[0]];
  figma.viewport.scrollAndZoomIntoView([startFrames[0]]);
  figma.ui.postMessage({ message: '已打开顶部文件标签。点击 Present，再点击文件标签切换脚本和日志。' });
}

async function openPeekOverflow(photos) {
  const page = await figma.getNodeByIdAsync('71:1148');
  if (!page || page.type !== 'PAGE') throw new Error('请在 Glance · 静 Shizuka 原设计文件中运行。');
  await figma.setCurrentPageAsync(page);
  const name = 'Peek Mini · Six images';
  let board = page.children.find(n => n.name === name);
  if (!board) {
    await loadFonts();
    const sources = await Promise.all(['72:1244', '73:1285'].map(id => figma.getNodeByIdAsync(id)));
    if (sources.some(row => !row || row.name !== 'items' || row.children.length !== 3)) {
      throw new Error('未找到原稿中的三张缩略图。');
    }
    const y = Math.max(0, ...page.children.map(n => n.y + n.height)) + 120;
    const images = photos.map(bytes => figma.createImage(bytes).hash);
    board = frame(name, 0, y, 768, 740, null);
    try {
      for (const [index, source] of sources.entries()) {
        const light = index === 1;
        const panel = frame(light ? 'Washi · Light' : 'Sumi · Dark', index * 384, 0, 384, 740,
                            light ? '#EDEAE4' : '#222225');
        board.appendChild(panel);
        text('Appearance', panel, panel.name, 40, 28, 14, light ? '#504B44' : '#D1CEC8', 'medium');
        const card = source.parent.clone();
        panel.appendChild(card);
        card.x = 40;
        card.y = 70;
        const labels = card.findOne(n => n.name === 'info').findAll(n => n.type === 'TEXT');
        for (const [i, value] of ['alpine-after.jpg', '1 of 6  ·  ~/Pictures'].entries()) {
          await figma.loadFontAsync(labels[i].fontName);
          labels[i].characters = value;
        }
        const grid = card.clone();
        panel.appendChild(grid);
        grid.name = 'Six visible images';
        grid.x = 40;
        grid.y = 70;
        const row = grid.findOne(n => n.name === 'items');
        const gap = 4;
        const secondY = row.y + row.height + gap;
        const extraHeight = row.height + gap;
        grid.layoutMode = 'NONE';
        grid.resize(grid.width, grid.height + extraHeight);
        for (const child of grid.children) {
          if (child !== row && child.y >= row.y + row.height - 1) child.y += extraHeight;
        }
        const second = frame('Images 4–6', row.x, secondY, row.width, row.height, null);
        grid.appendChild(second);
        images.forEach((hash, i) => {
          const tile = row.children[i];
          const photo = rect('Image ' + (4 + i), second, tile.x, 0, tile.width, tile.height, null, 6);
          photo.fills = [{ type: 'IMAGE', imageHash: hash, scaleMode: 'FILL' }];
        });
        card.y = 482;
        text('Compact comparison', panel, 'Compact · 3 + 3 more', 40, 448, 14,
             light ? '#504B44' : '#D1CEC8', 'medium');
        const tile = card.findOne(n => n.name === 'items').children[2];
        const badge = frame('More images · 3 remaining', 0, 0, 30, 20, '#201F1E', 10);
        tile.appendChild(badge);
        if (tile.layoutMode !== 'NONE') badge.layoutPositioning = 'ABSOLUTE';
        badge.x = Math.round(tile.width - badge.width - 5);
        badge.y = Math.round(tile.height - badge.height - 5);
        badge.fills = [fill('#171615', 0.84)];
        const count = text('Remaining count', badge, '+3', 0, 0, 12, '#FFFFFF', 'semibold', 30, 'CENTER');
        count.y = Math.round((badge.height - count.height) / 2);
      }
    } catch (error) {
      board.remove();
      throw error;
    }
  }
  page.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: '已打开深浅两版 Peek Mini 多图预览。' });
}

async function openShizukaGuide() {
  const page = await figma.getNodeByIdAsync('30:2346');
  const peek = await figma.getNodeByIdAsync('71:1148');
  if (!page || page.name !== 'Washi · Light' || !peek || peek.name !== 'Peek · Mini') {
    throw new Error('请在 Glance · 静 Shizuka 原设计文件中运行。');
  }
  await figma.setCurrentPageAsync(page);
  const title = 'Shizuka · macOS 新功能设计规范';
  let guide = page.children.find(n => n.type === 'SPEC_BLOCK' && n.name === title);
  const ref = 'https://www.figma.com/design/3oIkv5jBJpRUORxliJZdHl/?node-id=';
  const original = `# Shizuka · macOS 新功能设计规范

用户打开 Glance，是为了看清一份内容。设计新功能时，先写下用户正在看什么、接下来需要做什么，再决定哪些控件值得占据画面。Home 给「打开」留出空间，Inspect 把中央区域交给图像，Peek 让用户看一眼文件后继续读原文。

## 从哪张画板开始

| 用户意图 | 起点 | 新功能放在哪里 |
| --- | --- | --- |
| 从其他应用确认选中的文件 | [Peek Mini · Terminal](${ref}71-1149) | 选区旁的小浮层。继续细看时进入 Inspect。 |
| 打开文件或回到最近项目 | [Home](${ref}30-2347) | 主区承接打开和拖入，最近项目留在右栏。 |
| 查看、比较或检查媒体 | [Focus](${ref}30-2603) · [Compare](${ref}30-3183) | 保留中央媒体区。视图切换进顶栏，文件信息和缩略图沿底部排列。 |
| 输入参数并执行处理 | [Widget Input](${ref}30-3630) · [Task states](${ref}30-6206) | 在输入面呈现必要参数和执行动作，长任务可回到任务中心查看。 |
| 修改持久偏好 | [Preferences](${ref}30-2887) | 找到相应设置组，沿用相邻行的标签、控件和说明位置。 |

## 间、墨、线、朱如何落到界面

**间 · 用距离表达关系。** 先把文件名和属性排成一组，再把这一组与下一项任务拉开。Home 中，标题与说明之间留 10 pt，说明至拖放区留 40 pt，拖放区至文件夹区域留 56 pt。连续文件沿同一列对齐，共享背景。

**墨 · 用明度分配注意力。** Washi 的窗口像暖白纸面，主文字和主操作使用深墨色。照片保留自己的色彩。先用字重、色阶和留白区分层次；打开文件这类主动作采用深色实底，同排次动作使用轻描边。

**线 · 在关系改变处划界。** Home 的工作区与 Recent 之间只有一条 1 pt 竖线。相邻区域共用一条边界。文件列表用对齐和行距维持节奏，选择时只改变当前行底色。

**朱 · 把强调留给一个小位置。** Peek 的缺失态以小圆点搭配「File not found」；文字说明具体情况，颜色只帮助定位。状态色的面积应小到不会与缩略图争夺第一眼。

## Washi 基础值

| 用途 | 原稿值 |
| --- | --- |
| 暖色表面 ink/0 → ink/4 | #EFEDE6 · #FAF9F5 · #F3F1EB · #EAE7DF · #DDD9CF |
| 主文至弱文 text/1 → text/4 | #1C1B19 · #5C5952 · #8D897F · #B6B2A8 |
| 边界与语义色 | line/strong #D5D1C6 · ai #476780 · moss #5D7046 · shu #B5462E |
| 标题 | Shippori Mincho 28–34，仅用于页面标题 |
| 操作与说明 | Inter Medium 13–15 用于控件，Inter Regular 12 用于辅助说明 |
| 文件属性与快捷键提示 | 元数据使用 Geist Mono 11；按键与动作的组合排法沿用对应参考帧 |
| 间距与圆角 | 间距阶梯 4 / 8 / 12 / 16 / 24 / 32 / 56 pt；缩略图 3、控件 6、窗口与浮层 12 pt |

基础值用于创建同族界面。已有组件按实例的实际尺寸和状态复用。深色 Peek 从同状态的深色原稿取值，两种外观共享信息顺序。[Foundations](${ref}30-3049) · [深色 Peek](${ref}72-1156) · [Washi Peek](${ref}73-1231)

## 尺寸跟着任务走

**Home。** 1440 × 900 参考帧中，标题栏操作使用 28 × 28 pt 的 IconButton，间隔 4 pt；拖放区按钮高 32 pt，间隔 8 pt。最近文件复用 56 pt 高的 FileRow。首页文件夹缩略图为 72 × 72 pt，间隔 8 pt。进入 Inspect 后改用该视图的 filmstrip；选中和新结果标记叠在原缩略图上，保持排列稳定。

**Peek Mini。** 宽 304 pt，高度随内容变化。上方显示媒体或状态，中段放文件名、属性和适用操作，底部放键盘提示。图片支持回车进入 Inspect、⌘C 复制、Esc 关闭；视频增加空格播放，多匹配切换成候选文件，加载显示正在准备，缺失显示文件名和恢复动作。每个状态只列出当下有效的按键。[五种状态](${ref}72-1156)

**选区定位。** ⌥K 唤起 Peek。优先在选区下方左对齐，间隔 8 pt；下方不足时翻到上方，右侧不足时向左收，距屏幕边缘留 12 pt。取不到选区边界时才使用指针附近的位置。同一时间保留一个浮层，Esc、点外部或选区改变即收起。此定位规则专用于选区预览。[Placement](${ref}72-1319)

## 新功能示例 · 在 Inspect 增加「提取色板」

这是用于推演的例子。用户已经在看一张图，从 Inspect 的更多菜单启动「提取色板」。处理期间保留原图与当前缩略图，在既有任务位置显示「正在提取色板」。完成后，结果侧窗显示色样和等宽色值，主要动作是「复制色值」。色样属于用户内容，可以有饱和色；窗口、按钮和文件信息沿用 Washi 色阶。失败时保留原图，给出已知原因和可行的下一步；涉及积分时显示服务端已确认的退还状态。[更多菜单](${ref}30-4776) · [运行中](${ref}30-6022) · [结果侧窗](${ref}30-6177) · [失败](${ref}30-3906)

## 交稿时让下一位 agent 能复核

- 在新画板描述里写下用户任务、沿用的参考帧链接、复用的组件，以及因新任务而改变的部分。
- 按实际流程给出空、就绪、进行中、成功、失败及恢复状态。标出主动作、能用的快捷键、退出后的去向。成功态应能打开或使用结果。
- 对交互控件标注实际用到的默认、悬停、选中、禁用和焦点状态。核对长文件名、窗口边缘和连续列表下的截断与对齐。
- 对照目标外观逐项检查文字框、行高、对齐、间距、圆角与分隔线。AppKit 实现时按原稿文本框换算坐标，复用项目 PanelStyle 和对应滚动条组件。`;
  const revisions = [
    { oldText: `用户打开 Glance，是为了看清一份内容。`, newText: `Sumi · Dark 与 Washi · Light 共享任务流程、组件、字号、间距和键盘行为。每个新功能一起交付两种外观；颜色按同名语义角色切换，照片、视频和结果色样保留原色。

用户打开 Glance，是为了看清一份内容。` },
    { oldText: `Washi 的窗口像暖白纸面，主文字和主操作使用深墨色。照片保留自己的色彩。先用字重、色阶和留白区分层次；打开文件这类主动作采用深色实底，同排次动作使用轻描边。`, newText: `Washi 在暖白纸面上用深墨实底承载「打开文件」；Sumi 在暖黑窗口上用浅墨白实底和深字承载同一个动作。两者的次按钮都使用轻描边，Recent 的选中行都用底色区分。切换外观时，最先被看到的仍应是同一项内容或操作。` },
    { oldText: `## Washi 基础值

| 用途 | 原稿值 |
| --- | --- |
| 暖色表面 ink/0 → ink/4 | #EFEDE6 · #FAF9F5 · #F3F1EB · #EAE7DF · #DDD9CF |
| 主文至弱文 text/1 → text/4 | #1C1B19 · #5C5952 · #8D897F · #B6B2A8 |
| 边界与语义色 | line/strong #D5D1C6 · ai #476780 · moss #5D7046 · shu #B5462E |
`, newText: `## 明暗色值对照

| 角色 | Sumi · Dark | Washi · Light |
| --- | --- | --- |
| ink/0 | #0F0F0E | #EFEDE6 |
| ink/1 | #151514 | #FAF9F5 |
| ink/2 | #1B1B1A | #F3F1EB |
| ink/3 | #242422 | #EAE7DF |
| ink/4 | #2E2E2B | #DDD9CF |
| line/strong | #34342F | #D5D1C6 |
| text/1 | #EAE7E0 | #1C1B19 |
| text/2 | #A19D94 | #5C5952 |
| text/3 | #6B6862 | #8D897F |
| text/4 | #47453F | #B6B2A8 |
| accent/ai | #6F8AA0 | #476780 |
| accent/moss | #8C9C72 | #5D7046 |
| accent/shu | #C65A40 | #B5462E |

从同名组件当前状态读取填充、描边、文字与透明度，再使用该外观下对应的值。深色窗口靠相邻暖黑层次区分画布、控件和选中行。浅色窗口靠暖白与浅灰区分这些层次。两种外观的失败标记都使用少量朱色，旁边保留可读的原因与动作。

## 共享的排版与几何

| 用途 | 两种外观共用 |
| --- | --- |
` },
    { oldText: `[Peek Mini · Terminal](${ref}71-1149)`, newText: `Peek Mini · Terminal（[深](${ref}71-1149) / [浅](${ref}73-1184)）` },
    { oldText: `[Home](${ref}30-2347)`, newText: `Home（[深](${ref}4-16) / [浅](${ref}30-2347)）` },
    { oldText: `[Focus](${ref}30-2603)`, newText: `Focus（[深](${ref}5-207) / [浅](${ref}30-2603)）` },
    { oldText: `[Compare](${ref}30-3183)`, newText: `Compare（[深](${ref}10-386) / [浅](${ref}30-3183)）` },
    { oldText: `[Widget Input](${ref}30-3630)`, newText: `Widget Input（[深](${ref}12-575) / [浅](${ref}30-3630)）` },
    { oldText: `[Task states](${ref}30-6206)`, newText: `Task states（[深](${ref}26-1619) / [浅](${ref}30-6206)）` },
    { oldText: `[Preferences](${ref}30-2887)`, newText: `Preferences（[深](${ref}7-345) / [浅](${ref}30-2887)）` },
    { oldText: `[Foundations](${ref}30-3049)`, newText: `Foundations（[深](${ref}8-386) / [浅](${ref}30-3049)）` },
    { oldText: `[更多菜单](${ref}30-4776)`, newText: `更多菜单（[深](${ref}23-1072) / [浅](${ref}30-4776)）` },
    { oldText: `[运行中](${ref}30-6022)`, newText: `运行中（[深](${ref}26-1435) / [浅](${ref}30-6022)）` },
    { oldText: `[结果侧窗](${ref}30-6177)`, newText: `结果侧窗（[深](${ref}26-1536) / [浅](${ref}30-6177)）` },
    { oldText: `[失败](${ref}30-3906)`, newText: `失败（[深](${ref}13-652) / [浅](${ref}30-3906)）` },
    { oldText: `[Placement](${ref}72-1319)`, newText: `Placement（[深](${ref}72-1319) / [浅](${ref}73-1370)）` },
    { oldText: `[五种状态](${ref}72-1156)`, newText: `五种状态（[深](${ref}72-1156) / [浅](${ref}73-1231)）` },
    { oldText: `窗口、按钮和文件信息沿用 Washi 色阶`, newText: `窗口、按钮和文件信息跟随 Sumi 或 Washi 的同名色阶，复制出的色值在两种外观下相同` },
    { oldText: `对照目标外观逐项检查`, newText: `并排交付同一内容、同一状态的 Sumi 与 Washi 帧，逐项检查主次动作的辨识度、选中行、焦点、错误提示及图像原色。对照各自参考帧检查` }
  ];
  if (!figma.spec || !figma.spec.createOnCanvasAsync) {
    throw new Error('当前 Figma 插件环境未提供原生规范文档 API。');
  }
  if (guide) {
    const { markdown } = await figma.spec.getContent({ specNodeId: guide.id });
    const edits = revisions.filter(edit => !markdown.includes(edit.newText) && markdown.includes(edit.oldText));
    if (edits.length) await figma.spec.editContent({ specNodeId: guide.id, edits });
  } else {
    const left = Math.min(0, ...page.children.map(n => n.x));
    const content = revisions.reduce((draft, edit) => draft.replace(edit.oldText, edit.newText), original);
    const result = await figma.spec.createOnCanvasAsync({ title, content });
    guide = await figma.getNodeByIdAsync(result.specNodeId);
    guide.x = left - guide.width - 120;
    guide.y = 0;
  }
  const verified = await figma.spec.getContent({ specNodeId: guide.id });
  if (!verified.markdown.includes('明暗色值对照') || !verified.markdown.includes('#0F0F0E')) {
    throw new Error('现有规范的色表已被编辑，请核对明暗色值章节。');
  }
  page.selection = [guide];
  figma.viewport.scrollAndZoomIntoView([guide]);
  figma.ui.postMessage({ message: title });
}

// ---- Windows installer: custom install progress ------------------------------------------------
// GlanceWin is light only, so the installer uses the GlanceWin palette (clients/GlanceWin/src/Glance.App/Theme/Tokens.xaml),
// not the dark macOS COLORS. One 560 × 392 window, six states, plus the progress bar states and a spec.
const INSTALLER_BOARD = 'Windows Installer / Install Progress';
const INSTALLER_W = 560;
const INSTALLER_H = 392;
const INSTALLER_TITLEBAR_H = 32;
const INSTALLER_FOOTER_H = 64;
const INSTALLER_PAD = 40;
const INSTALLER_BAR_W = INSTALLER_W - INSTALLER_PAD * 2;
const WIN = {
  canvas: '#F4F2EF',
  surface: '#FBFAF8',
  overlay: '#FFFFFF',
  chrome: '#F1EFEC',
  text: '#1F1B18',
  secondary: '#5F5853',
  tertiary: '#8E8781',
  accent: '#E8A87C',
  accentInk: '#21130D',
  accentText: '#B5662F',
  success: '#2E8B62',
  failure: '#C9473F',
  info: '#3D6FB8',
  track: '#EAE7DF',
  line: '#E7E4DC',
  lineStrong: '#D5D1C6',
  disabled: '#B6B2A8'
};

const INSTALLER_SCREENS = [
  { key: 'ready', name: 'Installer / 01 Ready', label: '01 · Ready to install' },
  { key: 'installing', name: 'Installer / 02 Installing', label: '02 · Installing (42%)' },
  { key: 'updating', name: 'Installer / 03 Updating', label: '03 · Updating an open Glance' },
  { key: 'cancel', name: 'Installer / 04 Cancel Confirm', label: '04 · Cancel asks first' },
  { key: 'done', name: 'Installer / 05 Done', label: '05 · Done' },
  { key: 'failed', name: 'Installer / 06 Failed', label: '06 · Failed, with a way forward' }
];

// A text box whose frame is fixed (rule 14): exact width and height, centered both ways.
function installerLabel(name, parent, value, x, y, width, height, size, color, weight = 'regular', align = 'CENTER') {
  const node = text(name, parent, value, x, y, size, color, weight, width, align);
  node.resize(width, height);
  node.textAlignVertical = 'CENTER';
  return node;
}

function installerButton(parent, name, label, x, y, width, kind = 'secondary') {
  const primary = kind === 'primary';
  const disabled = kind === 'disabled';
  const node = frame(name, x, y, width, 32, primary ? WIN.accent : disabled ? WIN.chrome : WIN.overlay, 6);
  if (!primary) {
    node.strokes = [fill(disabled ? WIN.line : WIN.lineStrong)];
    node.strokeWeight = 1;
  }
  parent.appendChild(node);
  installerLabel('Label', node, label, 0, 0, width, 32, 13, primary ? WIN.accentInk : disabled ? WIN.disabled : WIN.text,
                 primary ? 'semibold' : 'medium');
  return node;
}

// A check mark drawn at the box size (vectors are not resized, so the stroke keeps its shape), centered in the box.
function installerCheck(parent, name, boxSize, color, weight = 1.8) {
  const k = boxSize / 16;
  const check = figma.createVector();
  check.name = name;
  check.vectorPaths = [{ windingRule: 'NONE', data: 'M0 ' + (3.2 * k) + ' L' + (3.1 * k) + ' ' + (6 * k) + ' L' + (9 * k) + ' 0' }];
  check.fills = [];
  check.strokes = [fill(color)];
  check.strokeWeight = weight;
  check.strokeCap = 'ROUND';
  check.strokeJoin = 'ROUND';
  parent.appendChild(check);
  check.x = (boxSize - 9 * k) / 2;
  check.y = (boxSize - 6 * k) / 2;
  return check;
}

function installerCloseGlyph(parent, x, y) {
  const glyph = figma.createVector();
  glyph.name = 'Close Glyph';
  glyph.vectorPaths = [{ windingRule: 'NONE', data: 'M0 0 L10 10 M10 0 L0 10' }];
  glyph.fills = [];
  glyph.strokes = [fill(WIN.secondary)];
  glyph.strokeWeight = 1;
  parent.appendChild(glyph);
  glyph.x = x;
  glyph.y = y;
  return glyph;
}

function installerCheckbox(parent, name, label, x, y, checked) {
  const row = frame(name, x, y, INSTALLER_BAR_W, 20, null, 0);
  parent.appendChild(row);
  const box = frame('Box', 0, 2, 16, 16, checked ? WIN.accent : WIN.overlay, 4);
  if (!checked) {
    box.strokes = [fill(WIN.lineStrong)];
    box.strokeWeight = 1;
  }
  row.appendChild(box);
  if (checked) installerCheck(box, 'Check', 16, WIN.accentInk);
  installerLabel('Label', row, label, 26, 0, INSTALLER_BAR_W - 26, 20, 13, WIN.text, 'regular', 'LEFT');
  return row;
}

// The progress bar. `state`: determinate | indeterminate | done | failed.
function installerProgressBar(parent, name, x, y, width, fraction, state = 'determinate') {
  const bar = frame(name, x, y, width, 6, WIN.track, 3);
  parent.appendChild(bar);
  const color = state === 'failed' ? WIN.failure : state === 'done' ? WIN.success : WIN.accent;
  if (state === 'indeterminate') {
    rect('Indeterminate Segment', bar, Math.round(width * .32), 0, Math.round(width * .28), 6, WIN.accent, 3);
  } else if (fraction > 0) {
    rect('Fill', bar, 0, 0, Math.max(6, Math.round(width * fraction)), 6, color, 3);
  }
  return bar;
}

// "Copying files ……… 42%", the bar and a detail line under it.
function installerProgress(parent, y, step, percent, detail, state = 'determinate') {
  const block = frame('Progress', INSTALLER_PAD, y, INSTALLER_BAR_W, 52, null, 0);
  parent.appendChild(block);
  installerLabel('Step', block, step, 0, 0, INSTALLER_BAR_W - 60, 18, 13, state === 'failed' ? WIN.failure : WIN.text, 'medium', 'LEFT');
  if (percent !== null) {
    installerLabel('Percent', block, percent + '%', INSTALLER_BAR_W - 60, 0, 60, 18, 13,
                   state === 'failed' ? WIN.failure : WIN.text, 'semibold', 'RIGHT');
  }
  installerProgressBar(block, 'Progress Bar', 0, 26, INSTALLER_BAR_W, (percent || 0) / 100, state);
  if (detail) installerLabel('Detail', block, detail, 0, 38, INSTALLER_BAR_W, 14, 11, WIN.tertiary, 'regular', 'LEFT');
  return block;
}

// Three steps with done / active / waiting markers, so the percentage has a plain-language meaning.
function installerSteps(parent, y, steps) {
  const list = frame('Steps', INSTALLER_PAD, y, INSTALLER_BAR_W, steps.length * 24, null, 0);
  parent.appendChild(list);
  steps.forEach((step, index) => {
    const row = frame('Step / ' + step.label, 0, index * 24, INSTALLER_BAR_W, 20, null, 0);
    list.appendChild(row);
    if (step.state === 'done') {
      const dot = frame('Marker / done', 2, 3, 14, 14, WIN.success, 7);
      row.appendChild(dot);
      installerCheck(dot, 'Check', 14, '#FFFFFF', 1.6);
    } else if (step.state === 'active') {
      const ring = ellipse('Marker / active', row, 2, 3, 14, WIN.overlay);
      ring.strokes = [fill(WIN.accent)];
      ring.strokeWeight = 2;
      ellipse('Marker / active dot', row, 6, 7, 6, WIN.accent);
    } else {
      const ring = ellipse('Marker / waiting', row, 2, 3, 14, WIN.overlay);
      ring.strokes = [fill(WIN.lineStrong)];
      ring.strokeWeight = 1.5;
    }
    installerLabel('Label', row, step.label, 26, 0, INSTALLER_BAR_W - 26, 20, 13,
                   step.state === 'waiting' ? WIN.tertiary : WIN.text, step.state === 'active' ? 'medium' : 'regular', 'LEFT');
  });
  return list;
}

function installerNotice(parent, name, y, height, tone, title, body) {
  const color = tone === 'failure' ? WIN.failure : WIN.info;
  const card = frame(name, INSTALLER_PAD, y, INSTALLER_BAR_W, height, null, 8);
  card.fills = [fill(color, .07)];
  card.strokes = [fill(color, .28)];
  card.strokeWeight = 1;
  parent.appendChild(card);
  rect('Tone Bar', card, 0, 0, 3, height, color, 0);
  installerLabel('Title', card, title, 16, 10, INSTALLER_BAR_W - 32, 18, 13, tone === 'failure' ? WIN.failure : WIN.text, 'semibold', 'LEFT');
  const bodyNode = text('Body', card, body, 16, 32, 12, WIN.secondary, 'regular', INSTALLER_BAR_W - 32, 'LEFT');
  bodyNode.resize(INSTALLER_BAR_W - 32, height - 42);
  bodyNode.textAlignVertical = 'TOP';
  return card;
}

function installerKeycap(parent, label, x, y) {
  const key = frame('Key / ' + label, x, y, label.length > 1 ? 40 : 28, 26, WIN.overlay, 5);
  key.strokes = [fill(WIN.lineStrong)];
  key.strokeWeight = 1;
  key.effects = [{ type: 'DROP_SHADOW', color: { r: .12, g: .1, b: .09, a: .12 }, offset: { x: 0, y: 1 }, radius: 0, spread: 0,
                   visible: true, blendMode: 'NORMAL' }];
  parent.appendChild(key);
  installerLabel('Label', key, label, 0, 0, key.width, 26, 12, WIN.text, 'semibold');
  return key;
}

// Window chrome shared by every state: Win11 title bar (icon, "Glance Setup", minimize + close), header, footer.
function installerWindow(screen, x, y, title, subtitle) {
  const win = frame(screen.name, x, y, INSTALLER_W, INSTALLER_H, WIN.surface, 8);
  win.strokes = [fill('#000000', .10)];
  win.strokeWeight = 1;
  win.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .14 }, offset: { x: 0, y: 8 }, radius: 32, spread: 0,
                   visible: true, blendMode: 'NORMAL' }];

  const bar = frame('00 / Titlebar', 0, 0, INSTALLER_W, INSTALLER_TITLEBAR_H, WIN.surface, 0);
  win.appendChild(bar);
  appIconMark(bar, 'App Icon / 16', 12, 8, 16);
  installerLabel('Window Title', bar, 'Glance Setup', 36, 0, 200, INSTALLER_TITLEBAR_H, 12, WIN.secondary, 'regular', 'LEFT');
  const minimize = frame('Minimize', INSTALLER_W - 92, 0, 46, INSTALLER_TITLEBAR_H, null, 0);
  bar.appendChild(minimize);
  rect('Minimize Glyph', minimize, 18, 16, 10, 1, WIN.secondary, 0);
  const close = frame('Close', INSTALLER_W - 46, 0, 46, INSTALLER_TITLEBAR_H, null, 0);
  bar.appendChild(close);
  installerCloseGlyph(close, 18, 11);

  appIconMark(win, 'App Icon / 56', INSTALLER_PAD, 56, 56);
  installerLabel('Title', win, title, 112, 58, INSTALLER_W - 112 - INSTALLER_PAD, 26, 20, WIN.text, 'semibold', 'LEFT');
  installerLabel('Subtitle', win, subtitle, 112, 86, INSTALLER_W - 112 - INSTALLER_PAD, 20, 13, WIN.secondary, 'regular', 'LEFT');

  const footer = frame('99 / Footer', 0, INSTALLER_H - INSTALLER_FOOTER_H, INSTALLER_W, INSTALLER_FOOTER_H, WIN.chrome, 0);
  win.appendChild(footer);
  rect('Hairline', footer, 0, 0, INSTALLER_W, 1, WIN.line, 0);
  return { win, footer };
}

// Footer buttons, right-aligned with 8 pt gaps, the last one rightmost. Each item: [label, width, kind].
function installerFooterButtons(footer, items) {
  let right = INSTALLER_W - 24;
  for (let i = items.length - 1; i >= 0; i--) {
    const [label, width, kind] = items[i];
    right -= width;
    installerButton(footer, 'Button / ' + label, label, right, 16, width, kind);
    right -= 8;
  }
}

function installerFooterNote(footer, value, color = WIN.tertiary) {
  return installerLabel('Footer Note', footer, value, 24, 16, 260, 32, 12, color, 'regular', 'LEFT');
}

function createInstallerScreen(screen, x, y) {
  const content = 136;
  if (screen.key === 'ready') {
    const { win, footer } = installerWindow(screen, x, y, 'Install Glance 0.1.0', 'Select a path, image or link, then press Alt + Q.');
    installerLabel('Location Label', win, 'Install to', INSTALLER_PAD, content, 200, 18, 12, WIN.secondary, 'medium', 'LEFT');
    const field = frame('Location Field', INSTALLER_PAD, content + 24, INSTALLER_BAR_W - 104, 32, WIN.overlay, 6);
    field.strokes = [fill(WIN.lineStrong)];
    field.strokeWeight = 1;
    win.appendChild(field);
    installerLabel('Path', field, 'C:\\Users\\you\\AppData\\Local\\Programs\\Glance', 10, 0, field.width - 20, 32, 12, WIN.text, 'regular', 'LEFT');
    installerButton(win, 'Button / Change', 'Change…', INSTALLER_PAD + INSTALLER_BAR_W - 96, content + 24, 96);
    installerCheckbox(win, 'Option / Desktop shortcut', 'Create a desktop shortcut', INSTALLER_PAD, content + 76, true);
    installerCheckbox(win, 'Option / Start with Windows', 'Start Glance with Windows (stays in the notification area)', INSTALLER_PAD, content + 104, false);
    installerLabel('No Admin', win, 'Installs for you only. No administrator permission needed.', INSTALLER_PAD, content + 140, INSTALLER_BAR_W, 16, 11, WIN.tertiary, 'regular', 'LEFT');
    installerFooterNote(footer, 'Needs 182 MB · 24.6 GB free on C:');
    installerFooterButtons(footer, [['Cancel', 88, 'secondary'], ['Install', 104, 'primary']]);
    return win;
  }
  if (screen.key === 'installing') {
    const { win, footer } = installerWindow(screen, x, y, 'Installing Glance…', 'About a minute. You can keep working.');
    installerProgress(win, content + 4, 'Copying files', 42, '112 of 268 files · Glance.Core.dll');
    installerSteps(win, content + 76, [
      { label: 'Check space and the install folder', state: 'done' },
      { label: 'Copy files', state: 'active' },
      { label: 'Create shortcuts and finish', state: 'waiting' }
    ]);
    installerFooterNote(footer, 'Cancelling removes everything Setup added.');
    installerFooterButtons(footer, [['Cancel', 88, 'secondary'], ['Install', 104, 'disabled']]);
    return win;
  }
  if (screen.key === 'updating') {
    const { win, footer } = installerWindow(screen, x, y, 'Updating Glance to 0.1.1', 'Your settings, history and sign-in are kept.');
    installerNotice(win, 'Notice / Glance is open', content, 64, 'info', 'Glance is open, so Setup is closing it',
                    'It reopens when the update is finished. Nothing you were previewing is lost.');
    installerProgress(win, content + 80, 'Closing Glance', null, 'Waiting for Glance to quit…', 'indeterminate');
    installerFooterButtons(footer, [['Cancel', 88, 'secondary'], ['Update', 104, 'disabled']]);
    return win;
  }
  if (screen.key === 'cancel') {
    const { win, footer } = installerWindow(screen, x, y, 'Installing Glance…', 'About a minute. You can keep working.');
    installerProgress(win, content + 4, 'Copying files — paused', 42, '112 of 268 files');
    const scrim = rect('Scrim', win, 0, 0, INSTALLER_W, INSTALLER_H, '#1F1B18', 0);
    scrim.opacity = .28;
    const dialog = frame('Dialog / Stop installing', 80, 96, INSTALLER_W - 160, 184, WIN.overlay, 12);
    dialog.strokes = [fill('#000000', .08)];
    dialog.strokeWeight = 1;
    dialog.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: .18 }, offset: { x: 0, y: 12 }, radius: 40, spread: 0,
                        visible: true, blendMode: 'NORMAL' }];
    win.appendChild(dialog);
    installerLabel('Title', dialog, 'Stop installing Glance?', 24, 22, dialog.width - 48, 22, 15, WIN.text, 'semibold', 'LEFT');
    const body = text('Body', dialog, 'Setup will remove the files it already copied. Nothing else on your PC changes, and you can run Setup again any time.',
                      24, 52, 12, WIN.secondary, 'regular', dialog.width - 48, 'LEFT');
    body.resize(dialog.width - 48, 52);
    installerButton(dialog, 'Button / Stop', 'Stop and undo', dialog.width - 24 - 136 - 8 - 120, 128, 120);
    installerButton(dialog, 'Button / Keep installing', 'Keep installing', dialog.width - 24 - 136, 128, 136, 'primary');
    installerFooterButtons(footer, [['Cancel', 88, 'disabled'], ['Install', 104, 'disabled']]);
    return win;
  }
  if (screen.key === 'done') {
    const { win, footer } = installerWindow(screen, x, y, 'Glance is ready', 'Installed in 48 seconds.');
    const badge = frame('Done Badge', INSTALLER_PAD + 40, 96, 20, 20, WIN.success, 10);
    badge.strokes = [fill(WIN.surface)];
    badge.strokeWeight = 2;
    win.appendChild(badge);
    installerCheck(badge, 'Check', 20, '#FFFFFF', 2);
    installerProgressBar(win, 'Progress Bar', INSTALLER_PAD, content, INSTALLER_BAR_W, 1, 'done');
    const tip = frame('Tip / Hotkey', INSTALLER_PAD, content + 22, INSTALLER_BAR_W, 72, WIN.overlay, 8);
    tip.strokes = [fill(WIN.line)];
    tip.strokeWeight = 1;
    win.appendChild(tip);
    installerKeycap(tip, 'Alt', 16, 23);
    installerLabel('Plus', tip, '+', 56, 23, 20, 26, 13, WIN.tertiary);
    installerKeycap(tip, 'Q', 76, 23);
    installerLabel('Tip Title', tip, 'Select anything, then press Alt + Q', 124, 16, INSTALLER_BAR_W - 140, 20, 13, WIN.text, 'semibold', 'LEFT');
    installerLabel('Tip Body', tip, 'Glance previews the file, image or link right where you are.', 124, 38, INSTALLER_BAR_W - 140, 18, 12, WIN.secondary, 'regular', 'LEFT');
    installerCheckbox(win, 'Option / Open Glance now', 'Open Glance now', INSTALLER_PAD, content + 114, true);
    installerFooterButtons(footer, [['Finish', 104, 'primary']]);
    return win;
  }
  // failed
  const { win, footer } = installerWindow(screen, x, y, 'Glance wasn\'t installed', 'Nothing was changed on your PC.');
  installerProgress(win, content - 4, 'Stopped while copying files', 37, null, 'failed');
  installerNotice(win, 'Notice / Not enough space', content + 38, 100, 'failure', 'Not enough disk space on C:',
                  'Glance needs 182 MB, but only 41 MB is free.\nFree up at least 141 MB, or choose a folder on another drive, then select Retry.');
  installerLabel('Details Link', win, 'Copy error details', INSTALLER_PAD, content + 148, 160, 18, 12, WIN.accentText, 'medium', 'LEFT');
  installerFooterButtons(footer, [['Close', 80, 'secondary'], ['Choose folder…', 128, 'secondary'], ['Retry', 88, 'primary']]);
  return win;
}

// Every progress bar state, at full width, for the component sheet.
function createInstallerBarStates(board, x, y) {
  const states = [
    ['Indeterminate · preparing, closing Glance', 0, 'indeterminate'],
    ['Determinate · 0%', 0, 'determinate'],
    ['Determinate · 42%', .42, 'determinate'],
    ['Done · 100%', 1, 'done'],
    ['Failed · frozen where it stopped', .37, 'failed']
  ];
  text('Bar States Title', board, 'Progress bar · 6 pt, radius 3, track #EAE7DF', x, y, 14, WIN.text, 'semibold');
  states.forEach(([label, fraction, state], index) => {
    const rowY = y + 36 + index * 40;
    installerLabel('Bar State / ' + label, board, label, x, rowY, 300, 18, 12, WIN.secondary, 'regular', 'LEFT');
    installerProgressBar(board, 'Bar / ' + label, x + 310, rowY + 6, INSTALLER_BAR_W, fraction, state);
  });
}

const INSTALLER_SPEC = [
  'Window 560 × 392, radius 8, light only (GlanceWin Tokens.xaml). Title bar 32, footer 64 (#F1EFEC, hairline #E7E4DC).',
  'Header: 56 pt app icon at x 40 / y 56; title 20 semibold; subtitle 13 regular #5F5853. Content starts at y 136, 40 pt side margins.',
  'Buttons 32 high, radius 6, labels centered both ways. Primary: accent #E8A87C, ink #21130D. Footer buttons sit right, 8 pt apart, 24 pt from the edge.',
  'Progress: step name on the left, percentage on the right, a detail line under the bar. The percentage only moves forward.',
  'Updating: Setup closes the running Glance first (indeterminate bar) and says so; settings, history and sign-in are kept.',
  'Cancel never stops at once: a dialog asks first, and stopping undoes the files already copied.',
  'Failure says what failed, why, and what to do next, keeps the chosen options, and offers Retry and another folder. Retry is not offered when it cannot help.',
  'Done: the bar turns green, a check joins the icon, and the Alt + Q tip teaches the one thing to remember.'
];

async function generateInstallerProgress() {
  await loadFonts();
  const existing = figma.currentPage.children.find(child => child.name === INSTALLER_BOARD);
  if (existing) {
    figma.currentPage.selection = [existing];
    figma.viewport.scrollAndZoomIntoView([existing]);
    figma.ui.postMessage({ message: 'The installer progress board already exists. Showing it without changing your edits.' });
    return;
  }
  const margin = 60;
  const gapX = 48;
  const rowH = INSTALLER_H + 72;
  const columns = 3;
  const boardW = margin * 2 + columns * INSTALLER_W + (columns - 1) * gapX;
  const screensTop = 120;
  const barsTop = screensTop + 2 * rowH + 24;
  const boardH = barsTop + 36 + 5 * 40 + margin;
  let maxX = 0;
  for (const child of figma.currentPage.children) maxX = Math.max(maxX, child.x + child.width);
  const board = frame(INSTALLER_BOARD, maxX + 240, 0, boardW, boardH, WIN.canvas, 16);
  board.strokes = [fill(WIN.line)];
  board.strokeWeight = 1;
  figma.currentPage.appendChild(board);
  text('Title', board, 'Glance for Windows · Install progress', margin, 32, 22, WIN.text, 'semibold');
  text('Subtitle', board, 'Custom Setup window (replaces the default Inno Setup wizard look). Six states, the progress bar states and a spec.',
       margin, 66, 12, WIN.secondary);

  INSTALLER_SCREENS.forEach((screen, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = margin + col * (INSTALLER_W + gapX);
    const y = screensTop + row * rowH;
    text('Label / ' + screen.label, board, screen.label, x, y, 13, screen.key === 'failed' ? WIN.failure : WIN.text, 'semibold');
    const win = createInstallerScreen(screen, x, y + 28);
    board.appendChild(win);
  });

  createInstallerBarStates(board, margin, barsTop);
  const specX = margin + 310 + INSTALLER_BAR_W + 80;
  text('Spec Title', board, 'Spec', specX, barsTop, 14, WIN.text, 'semibold');
  const spec = text('Spec', board, INSTALLER_SPEC.map(line => '•  ' + line).join('\n'), specX, barsTop + 36, 12, WIN.secondary, 'regular',
                    boardW - specX - margin, 'LEFT');
  spec.lineHeight = { unit: 'PIXELS', value: 20 };

  figma.currentPage.selection = [board];
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.ui.postMessage({ message: 'Created the Windows installer progress board: 6 states, bar states and a spec.' });
  figma.notify('Installer progress board created');
}

figma.ui.onmessage = async message => {
  if (message.type === 'close') {
    figma.closePlugin();
    return;
  }
  if (message.type === 'get-editor-mode') {
    figma.ui.postMessage({ type: 'editor-mode', editorType: figma.editorType || 'figma' });
    return;
  }
  if (figma.editorType === 'dev') {
    figma.ui.postMessage({ message: 'Plugin imported. Switch to Design Mode before generating editable screens.' });
    return;
  }
  if (message.type === 'open-file-tab-preview') {
    try { await openFileTabPreview(); }
    catch (error) { figma.ui.postMessage({ message: String(error) }); }
    return;
  }
  if (message.type === 'open-peek-overflow') {
    try { await openPeekOverflow(message.photos); }
    catch (error) { figma.ui.postMessage({ message: String(error) }); }
    return;
  }
  if (message.type === 'open-shizuka-guide') {
    try {
      await openShizukaGuide();
    } catch (error) {
      figma.ui.postMessage({ message: String(error) });
    }
    return;
  }
  if (message.type === 'generate') {
    try {
      await generate(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Generation failed', { error: true });
    }
  }
  if (message.type === 'generate-simple-image-viewer') {
    try {
      await generateSimpleImageViewer(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Simple viewer generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Simple viewer generation failed', { error: true });
    }
  }
  if (message.type === 'generate-dark-refresh-screens') {
    try {
      await generateDarkRefreshScreens(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Dark Refresh generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Dark Refresh generation failed', { error: true });
    }
  }
  if (message.type === 'generate-viewer-chrome-study') {
    try {
      await generateViewerChromeStudy(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Viewer Chrome Study failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Viewer Chrome Study failed', { error: true });
    }
  }
  if (message.type === 'generate-preview-chrome-study') {
    try {
      await generatePreviewChromeStudy();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Preview Chrome Study failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Preview Chrome Study failed', { error: true });
    }
  }
  if (message.type === 'generate-compare-chrome-study') {
    try {
      await generateCompareChromeStudy(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Compare Mode Study failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Compare Mode Study failed', { error: true });
    }
  }
  if (message.type === 'replace-study-images') {
    try {
      await replaceStudyImages(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Image replace failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Image replace failed', { error: true });
    }
  }
  if (message.type === 'replace-viewer-brand-images') {
    try {
      await replaceViewerBrandImages(message.beforeBytes, message.afterBytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Viewer photo replacement failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Viewer photo replacement failed', { error: true });
    }
  }
  if (message.type === 'generate-image-inspect-chrome-study') {
    try {
      await generateImageInspectChromeStudy();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Image Inspect Chrome Study failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Image Inspect Chrome Study failed', { error: true });
    }
  }
  if (message.type === 'generate-image-filmstrip-scroll-study') {
    try {
      await generateImageFilmstripScrollStudy();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Image Filmstrip Scroll Study failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Image Filmstrip Scroll Study failed', { error: true });
    }
  }
  if (message.type === 'generate-video-inspect-controls-study') {
    try {
      await generateVideoInspectControlsStudy(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Video Inspect study failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'generate-production-screens') {
    try {
      await generateProductionScreens();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Screen generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Screen generation failed', { error: true });
    }
  }
  if (message.type === 'generate-remaining-screens') {
    try {
      await generateRemainingScreens();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Remaining screens failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Remaining screens failed', { error: true });
    }
  }
  if (message.type === 'generate-home') {
    try {
      await generateHomeScreen();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Home generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Home generation failed', { error: true });
    }
  }
  if (message.type === 'generate-home-folder-scroll-study') {
    try {
      await generateHomeFolderScrollStudy();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Home folder scroll study failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Home folder scroll study failed', { error: true });
    }
  }
  if (message.type === 'generate-glance-scrollbar-system') {
    try {
      await generateGlanceScrollbarSystem();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Glance scrollbar system failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Glance scrollbar system failed', { error: true });
    }
  }
  if (message.type === 'generate-tray') {
    try {
      await generateTrayPopover();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Tray popover generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Tray popover generation failed', { error: true });
    }
  }
  if (message.type === 'redesign-widget-market') {
    try {
      await redesignWidgetMarket();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Market redesign failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Market redesign failed', { error: true });
    }
  }
  if (message.type === 'generate-task-running-placement') {
    try {
      await generateTaskRunningPlacement();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Task Running Placement failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Task Running Placement failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-market-redesign') {
    try {
      await generateWidgetMarketRedesign();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Widget Market Redesign failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Widget Market Redesign failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-market-details') {
    try {
      await generateWidgetMarketDetails();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Widget Details + Loading failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'hide-widget-market-version-info') {
    try {
      await hideWidgetMarketVersionInfo();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Remove Widget Version Info failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'generate-pricing-prd-flows') {
    try {
      await generatePricingPrdFlows();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Pricing PRD v0.4 Flow failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'generate-pro-purchase-entry') {
    try {
      await generateProPurchaseEntry();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Pro Purchase Entry failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'generate-pricing-flows') {
    try {
      await generatePricingFlows();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Pricing + Credits Flow failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'generate-widget-context-credits') {
    try {
      await generateWidgetContextCredits();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Compact Widget Menu failed: ' + (error && error.message ? error.message : String(error)) });
    }
  }
  if (message.type === 'generate-task-center-redesign') {
    try {
      await generateTaskCenterRedesign();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Task Center Redesign failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Task Center Redesign failed', { error: true });
    }
  }
  if (message.type === 'generate-task-running-motion') {
    try {
      await generateTaskRunningMotion();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Task Running Motion failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Task Running Motion failed', { error: true });
    }
  }
  if (message.type === 'generate-installer-progress') {
    try {
      await generateInstallerProgress();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Installer progress board failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Installer progress board failed', { error: true });
    }
  }
  if (message.type === 'generate-toast') {
    try {
      await generateToast();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Toast failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Toast failed', { error: true });
    }
  }
  if (message.type === 'generate-preview-history-redesign') {
    try {
      await generatePreviewHistoryRedesign();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Preview History Redesign failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Preview History Redesign failed', { error: true });
    }
  }
  if (message.type === 'generate-capture-editor') {
    try {
      await generateCaptureEditor();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Capture Editor failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Capture Editor failed', { error: true });
    }
  }
  if (message.type === 'generate-menu-bar-icon-character') {
    try {
      await generateMenuBarCharacter();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Menu Bar Icon / Character failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Menu Bar Icon / Character failed', { error: true });
    }
  }
  if (message.type === 'generate-app-logo-tangible') {
    try {
      await generateAppLogoTangible();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'App Logo / Tangible failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('App Logo / Tangible failed', { error: true });
    }
  }
  if (message.type === 'generate-app-logo') {
    try {
      await generateAppLogo();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'App Logo failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('App Logo failed', { error: true });
    }
  }
  if (message.type === 'generate-menu-bar-icon') {
    try {
      await generateMenuBarIcon();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Menu Bar Icon failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Menu Bar Icon failed', { error: true });
    }
  }
  if (message.type === 'generate-image-compression-flow') {
    try {
      await generateImageCompressionFlow();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Image Compression Flow failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Image Compression Flow failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-flow') {
    try {
      await generateWidgetFlow(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Widget flow generation failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Widget flow generation failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-multi-image-input') {
    try {
      await generateWidgetMultiImageInput(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Multi-image Widget input generation failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Multi-image Widget input generation failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-oss-result') {
    try {
      await generateWidgetOSSResult(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Widget OSS result generation failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Widget OSS result generation failed', { error: true });
    }
  }
  if (message.type === 'generate-result-badge-study') {
    try {
      await generateResultBadgeStudy();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Result badge study failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Result badge study failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-task-running-study') {
    try {
      await generateWidgetTaskRunningStudy(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Widget Task Running study failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Widget Task Running study failed', { error: true });
    }
  }
  if (message.type === 'generate-pro-options') {
    try {
      await generateProOptions();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Pro entry layout options failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Pro entry layout options failed', { error: true });
    }
  }
  if (message.type === 'generate-pro-upgrade-entry') {
    try {
      await generateProUpgradeEntry();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Pro upgrade entry failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Pro upgrade entry failed', { error: true });
    }
  }
  if (message.type === 'generate-mask-draw-only') {
    try {
      await generateMaskDrawOnlyPages(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Draw-only mask pages failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Draw-only mask pages failed', { error: true });
    }
  }
  if (message.type === 'generate-top-bar-height-study') {
    try {
      await generateTopBarHeightStudy(message);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Top bar height study failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Top bar height study failed', { error: true });
    }
  }
  if (message.type === 'generate-window-placement-study') {
    try {
      await generateWindowPlacementStudy(message);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Window placement study failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Window placement study failed', { error: true });
    }
  }
  if (message.type === 'generate-widget-text-result-window') {
    try {
      await generateWidgetTextResultWindow(message.bytes);
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Widget text result side window failed: ' +
        (error && error.message ? error.message : String(error)) });
      figma.notify('Widget text result side window failed', { error: true });
    }
  }
  if (message.type === 'export-selection') {
    try {
      await exportSelection();
    } catch (error) {
      console.error(error);
      figma.ui.postMessage({ message: 'Export failed: ' + (error && error.message ? error.message : String(error)) });
      figma.notify('Export failed', { error: true });
    }
  }
};
