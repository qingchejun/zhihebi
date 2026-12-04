/* B17 立体图形：柱体、锥体和球体 · 讲解视频分镜 v1（L1 补充第十七课，课型 concept：认识三样，不说「招」）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：积木盒、茶叶罐、冰淇淋筒、皮球 —— 哪些上下一样粗？哪个一头尖？哪个能滚？
 * 知识地图：① 分一分（柱体、锥体、球体）② 数一数（几个面）③ 展开看（展开图）。
 * ① 柱体上下一样粗（躺着也是）；锥体一头尖、一头平；球体随意滚动；起名字看底面；你来试：找不同（题库 fenlei 规则核过）。
 * ② 冲突「看得见的面只有 3 个」→ 藏着的也要数：柱体 2 个底面 + 侧面，锥体 1 个底面 + 侧面；你来试：三棱锥 4 个面。
 * ③ 剪开铺平，每一块是一个面：圆柱 2 圆 + 长方形，圆锥 圆 + 扇形；例题三棱柱展开图；小心三棱锥全是三角形；你来试：圆锥展开图。
 * 挑战：四棱锥展开图 → 是什么体、几个面（锥体、5 个面）。口诀 → 地图 → 想一想（六棱柱、六棱锥几个面）→ 去练习纸。
 * 立体图形的画法和题库 js/aoshu-topic-liti.js 一样（SOL、NET 由 gensol.js 从题库导出）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥']
  var D = {"sol":{"cube":"<line x1=\"40.74\" y1=\"61.96\" x2=\"90.1\" y2=\"73.51\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"9.9\" y1=\"80.45\" x2=\"40.74\" y2=\"61.96\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"40.74\" y1=\"8\" x2=\"40.74\" y2=\"61.96\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"90.1\" y1=\"73.51\" x2=\"59.26\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"59.26\" y1=\"92\" x2=\"9.9\" y2=\"80.45\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"40.74\" y1=\"8\" x2=\"90.1\" y2=\"19.55\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"90.1\" y1=\"19.55\" x2=\"59.26\" y2=\"38.04\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"59.26\" y1=\"38.04\" x2=\"9.9\" y2=\"26.49\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"9.9\" y1=\"26.49\" x2=\"40.74\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"90.1\" y1=\"73.51\" x2=\"90.1\" y2=\"19.55\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"59.26\" y1=\"92\" x2=\"59.26\" y2=\"38.04\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"9.9\" y1=\"80.45\" x2=\"9.9\" y2=\"26.49\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","cuboid":"<line x1=\"27.09\" y1=\"49.21\" x2=\"92\" y2=\"64.4\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"8\" y1=\"60.65\" x2=\"27.09\" y2=\"49.21\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"27.09\" y1=\"24.16\" x2=\"27.09\" y2=\"49.21\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"92\" y1=\"64.4\" x2=\"72.91\" y2=\"75.84\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.91\" y1=\"75.84\" x2=\"8\" y2=\"60.65\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"27.09\" y1=\"24.16\" x2=\"92\" y2=\"39.35\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"92\" y1=\"39.35\" x2=\"72.91\" y2=\"50.79\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.91\" y1=\"50.79\" x2=\"8\" y2=\"35.6\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"8\" y1=\"35.6\" x2=\"27.09\" y2=\"24.16\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"92\" y1=\"64.4\" x2=\"92\" y2=\"39.35\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.91\" y1=\"75.84\" x2=\"72.91\" y2=\"50.79\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"8\" y1=\"60.65\" x2=\"8\" y2=\"35.6\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","cuboidT":"<line x1=\"42.71\" y1=\"73.93\" x2=\"74.87\" y2=\"81.46\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"25.13\" y1=\"84.47\" x2=\"42.71\" y2=\"73.93\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"42.71\" y1=\"8\" x2=\"42.71\" y2=\"73.93\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"74.87\" y1=\"81.46\" x2=\"57.29\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"57.29\" y1=\"92\" x2=\"25.13\" y2=\"84.47\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"42.71\" y1=\"8\" x2=\"74.87\" y2=\"15.53\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"74.87\" y1=\"15.53\" x2=\"57.29\" y2=\"26.07\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"57.29\" y1=\"26.07\" x2=\"25.13\" y2=\"18.54\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"25.13\" y1=\"18.54\" x2=\"42.71\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"74.87\" y1=\"81.46\" x2=\"74.87\" y2=\"15.53\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"57.29\" y1=\"92\" x2=\"57.29\" y2=\"26.07\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"25.13\" y1=\"84.47\" x2=\"25.13\" y2=\"18.54\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","triprism":"<line x1=\"23.93\" y1=\"92\" x2=\"45.99\" y2=\"74.22\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"45.99\" y1=\"74.22\" x2=\"76.07\" y2=\"90.26\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"45.99\" y1=\"74.22\" x2=\"45.99\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"76.07\" y1=\"90.26\" x2=\"23.93\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"23.93\" y1=\"25.78\" x2=\"45.99\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"45.99\" y1=\"8\" x2=\"76.07\" y2=\"24.04\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"76.07\" y1=\"24.04\" x2=\"23.93\" y2=\"25.78\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"23.93\" y1=\"25.78\" x2=\"23.93\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"76.07\" y1=\"90.26\" x2=\"76.07\" y2=\"24.04\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","triprismL":"<line x1=\"79.02\" y1=\"24.01\" x2=\"66.04\" y2=\"51.97\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"66.04\" y1=\"51.97\" x2=\"92\" y2=\"63.43\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"8\" y1=\"64.53\" x2=\"66.04\" y2=\"51.97\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"20.98\" y1=\"36.57\" x2=\"8\" y2=\"64.53\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"8\" y1=\"64.53\" x2=\"33.96\" y2=\"75.99\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"33.96\" y1=\"75.99\" x2=\"20.98\" y2=\"36.57\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"92\" y1=\"63.43\" x2=\"79.02\" y2=\"24.01\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"79.02\" y1=\"24.01\" x2=\"20.98\" y2=\"36.57\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"33.96\" y1=\"75.99\" x2=\"92\" y2=\"63.43\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","hexprism":"<line x1=\"18.28\" y1=\"83.16\" x2=\"27.46\" y2=\"71.42\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"27.46\" y1=\"71.42\" x2=\"59.17\" y2=\"68.53\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"59.17\" y1=\"68.53\" x2=\"81.72\" y2=\"77.37\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"27.46\" y1=\"71.42\" x2=\"27.46\" y2=\"10.89\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"59.17\" y1=\"68.53\" x2=\"59.17\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"72.54\" y1=\"89.11\" x2=\"40.83\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"40.83\" y1=\"92\" x2=\"18.28\" y2=\"83.16\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"81.72\" y1=\"77.37\" x2=\"72.54\" y2=\"89.11\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.54\" y1=\"28.58\" x2=\"40.83\" y2=\"31.47\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"40.83\" y1=\"31.47\" x2=\"18.28\" y2=\"22.63\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"18.28\" y1=\"22.63\" x2=\"27.46\" y2=\"10.89\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"27.46\" y1=\"10.89\" x2=\"59.17\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"59.17\" y1=\"8\" x2=\"81.72\" y2=\"16.84\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"81.72\" y1=\"16.84\" x2=\"72.54\" y2=\"28.58\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"40.83\" y1=\"92\" x2=\"40.83\" y2=\"31.47\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.54\" y1=\"28.58\" x2=\"72.54\" y2=\"89.11\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"18.28\" y1=\"83.16\" x2=\"18.28\" y2=\"22.63\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"81.72\" y1=\"77.37\" x2=\"81.72\" y2=\"16.84\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","pentprism":"<line x1=\"18.76\" y1=\"78.62\" x2=\"48.09\" y2=\"69.13\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"48.09\" y1=\"69.13\" x2=\"81.24\" y2=\"76.65\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"48.09\" y1=\"69.13\" x2=\"48.09\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"72.4\" y1=\"90.78\" x2=\"33.78\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"33.78\" y1=\"92\" x2=\"18.76\" y2=\"78.62\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"81.24\" y1=\"76.65\" x2=\"72.4\" y2=\"90.78\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.4\" y1=\"29.65\" x2=\"33.78\" y2=\"30.87\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"33.78\" y1=\"30.87\" x2=\"18.76\" y2=\"17.49\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"18.76\" y1=\"17.49\" x2=\"48.09\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"48.09\" y1=\"8\" x2=\"81.24\" y2=\"15.52\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"81.24\" y1=\"15.52\" x2=\"72.4\" y2=\"29.65\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"33.78\" y1=\"92\" x2=\"33.78\" y2=\"30.87\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"72.4\" y1=\"29.65\" x2=\"72.4\" y2=\"90.78\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"18.76\" y1=\"78.62\" x2=\"18.76\" y2=\"17.49\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"81.24\" y1=\"76.65\" x2=\"81.24\" y2=\"15.52\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","cylinder":"<path d=\"M22.28 82.58 A27.72 9.42 0 0 1 77.72 82.58\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-dasharray=\"4.5 3.5\"/><path d=\"M77.72 82.58 A27.72 9.42 0 0 1 22.28 82.58\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/><line x1=\"22.28\" y1=\"17.42\" x2=\"22.28\" y2=\"82.58\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"77.72\" y1=\"17.42\" x2=\"77.72\" y2=\"82.58\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"17.42\" rx=\"27.72\" ry=\"9.42\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/>","cylinderL":"<path d=\"M19.05 26.06 A8.95 23.94 0 0 1 19.05 73.94\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-dasharray=\"4.5 3.5\"/><path d=\"M19.05 73.94 A8.95 23.94 0 0 1 19.05 26.06\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/><line x1=\"19.05\" y1=\"26.06\" x2=\"80.95\" y2=\"26.06\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"19.05\" y1=\"73.94\" x2=\"80.95\" y2=\"73.94\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><ellipse cx=\"80.95\" cy=\"50\" rx=\"8.95\" ry=\"23.94\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/>","cylinderF":"<path d=\"M20.6 63.23 A29.4 10 0 0 1 79.4 63.23\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-dasharray=\"4.5 3.5\"/><path d=\"M79.4 63.23 A29.4 10 0 0 1 20.6 63.23\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/><line x1=\"20.6\" y1=\"36.77\" x2=\"20.6\" y2=\"63.23\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"79.4\" y1=\"36.77\" x2=\"79.4\" y2=\"63.23\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"36.77\" rx=\"29.4\" ry=\"10\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/>","cone":"<path d=\"M18.45 78.49 A31.92 10.85 0 0 1 81.55 78.49\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-dasharray=\"4.5 3.5\"/><path d=\"M81.55 78.49 A31.92 10.85 0 1 1 18.45 78.49\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/><line x1=\"50\" y1=\"9\" x2=\"81.55\" y2=\"78.49\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"50\" y1=\"9\" x2=\"18.45\" y2=\"78.49\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","tripyr":"<line x1=\"16.73\" y1=\"68.05\" x2=\"83.27\" y2=\"72.78\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"39.05\" y1=\"92\" x2=\"16.73\" y2=\"68.05\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"83.27\" y1=\"72.78\" x2=\"39.05\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"16.73\" y1=\"68.05\" x2=\"46.35\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"46.35\" y1=\"8\" x2=\"39.05\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"83.27\" y1=\"72.78\" x2=\"46.35\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","sqpyr":"<line x1=\"40.3\" y1=\"60.31\" x2=\"92\" y2=\"72.41\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"8\" y1=\"79.68\" x2=\"40.3\" y2=\"60.31\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"50\" y1=\"8.22\" x2=\"40.3\" y2=\"60.31\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"92\" y1=\"72.41\" x2=\"59.7\" y2=\"91.78\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"59.7\" y1=\"91.78\" x2=\"8\" y2=\"79.68\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"92\" y1=\"72.41\" x2=\"50\" y2=\"8.22\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"59.7\" y1=\"91.78\" x2=\"50\" y2=\"8.22\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"8\" y1=\"79.68\" x2=\"50\" y2=\"8.22\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","pentpyr":"<line x1=\"13.4\" y1=\"76.32\" x2=\"47.76\" y2=\"65.2\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"47.76\" y1=\"65.2\" x2=\"86.6\" y2=\"74.01\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"47.76\" y1=\"65.2\" x2=\"51\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-linecap=\"round\" stroke-dasharray=\"4.5 3.5\"/><line x1=\"76.24\" y1=\"90.57\" x2=\"31\" y2=\"92\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"31\" y1=\"92\" x2=\"13.4\" y2=\"76.32\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"86.6\" y1=\"74.01\" x2=\"76.24\" y2=\"90.57\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"31\" y1=\"92\" x2=\"51\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"51\" y1=\"8\" x2=\"76.24\" y2=\"90.57\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"13.4\" y1=\"76.32\" x2=\"51\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/><line x1=\"86.6\" y1=\"74.01\" x2=\"51\" y2=\"8\" stroke=\"#2b2420\" stroke-width=\"2.88\" stroke-linecap=\"round\"/>","sphere":"<circle cx=\"50\" cy=\"50\" r=\"36.96\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/><path d=\"M13.04 50 A36.96 12.57 0 0 1 86.96 50\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.92\" stroke-dasharray=\"4.5 3.5\"/><path d=\"M86.96 50 A36.96 12.57 0 0 1 13.04 50\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.88\"/>"},"net":{"cube":"<g transform=\"translate(4 15.5) scale(1.64)\"><polygon points=\"0,14 14,14 14,28 0,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"14,14 28,14 28,28 14,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"28,14 42,14 42,28 28,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"42,14 56,14 56,28 42,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"14,0 28,0 28,14 14,14\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"14,28 28,28 28,42 14,42\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/></g>","cuboid":"<g transform=\"translate(4 26.21) scale(1.13)\"><polygon points=\"0,14 14,14 14,28 0,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.11\" stroke-linejoin=\"round\"/><polygon points=\"14,14 40.6,14 40.6,28 14,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.11\" stroke-linejoin=\"round\"/><polygon points=\"40.6,14 54.6,14 54.6,28 40.6,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.11\" stroke-linejoin=\"round\"/><polygon points=\"54.6,14 81.2,14 81.2,28 54.6,28\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.11\" stroke-linejoin=\"round\"/><polygon points=\"14,0 40.6,0 40.6,14 14,14\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.11\" stroke-linejoin=\"round\"/><polygon points=\"14,28 40.6,28 40.6,42 14,42\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"2.11\" stroke-linejoin=\"round\"/></g>","triprism":"<g transform=\"translate(10.33 4) scale(1.64)\"><polygon points=\"0,14.01 16.1,14.01 16.1,42.01 0,42.01\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"16.1,14.01 32.2,14.01 32.2,42.01 16.1,42.01\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"32.2,14.01 48.3,14.01 48.3,42.01 32.2,42.01\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"16.1,14.01 32.2,14.01 24.15,0\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/><polygon points=\"16.1,42.01 32.2,42.01 24.15,56.01\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.46\" stroke-linejoin=\"round\"/></g>","sqpyr":"<g transform=\"translate(4 4) scale(1.51)\"><polygon points=\"20.58,20.58 40.18,20.58 40.18,40.18 20.58,40.18\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.58\" stroke-linejoin=\"round\"/><polygon points=\"20.58,20.58 40.18,20.58 30.38,0\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.58\" stroke-linejoin=\"round\"/><polygon points=\"20.58,40.18 40.18,40.18 30.38,60.76\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.58\" stroke-linejoin=\"round\"/><polygon points=\"20.58,20.58 20.58,40.18 0,30.38\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.58\" stroke-linejoin=\"round\"/><polygon points=\"40.18,20.58 40.18,40.18 60.76,30.38\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.58\" stroke-linejoin=\"round\"/></g>","tripyr":"<g transform=\"translate(4 10.16) scale(1.83)\"><polygon points=\"25.2,0 0,43.65 50.4,43.65\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.31\" stroke-linejoin=\"round\"/><polygon points=\"12.6,21.82 37.8,21.82 25.2,43.65\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.31\" stroke-linejoin=\"round\"/></g>","cylinder":"<g transform=\"translate(15.32 4) scale(1.31)\"><circle cx=\"26.39\" cy=\"11.2\" r=\"11.2\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.82\"/><polygon points=\"0,22.4 52.78,22.4 52.78,47.6 0,47.6\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.82\" stroke-linejoin=\"round\"/><circle cx=\"26.39\" cy=\"58.8\" r=\"11.2\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.82\"/></g>","cone":"<g transform=\"translate(4 5.74) scale(1.58)\"><path d=\"M29.1 0 L58.2 16.8 A33.6 33.6 0 0 1 0 16.8 Z\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.52\" stroke-linejoin=\"round\"/><circle cx=\"29.1\" cy=\"44.8\" r=\"11.2\" fill=\"none\" stroke=\"#2b2420\" stroke-width=\"1.52\"/></g>"}}
  var SOL = D.sol, NET = D.net

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: o.overlapOk !== undefined ? o.overlapOk : true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at } }
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M14 14 L106 106 M106 14 L14 106" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - 60, y - 60, 120, 120, html, at, { draw: true, dur: 0.5, out: (o || {}).out })
  }
  /* 立体图形：k 是 SOL 的名字，(cx, cy) 中心，s 边长 */
  function solid(k, cx, cy, s, at, o) {
    o = o || {}
    return svg(cx - s / 2, cy - s / 2, s, s, '<svg viewBox="0 0 100 100" width="' + s + '" height="' + s + '">' + SOL[k] + '</svg>', at, { anim: o.anim || 'pop', glow: o.glow, glow2: o.glow2, dim: o.dim, out: o.out, move: o.move })
  }
  function net(k, cx, cy, s, at, o) {
    o = o || {}
    return svg(cx - s / 2, cy - s / 2, s, s, '<svg viewBox="0 0 100 100" width="' + s + '" height="' + s + '">' + NET[k] + '</svg>', at, { anim: o.anim || 'pop', glow: o.glow, glow2: o.glow2, dim: o.dim, out: o.out })
  }
  function num(cx, y, i, at) { return lbl(cx, y, CIRC[i], INK, at, { size: 50, font: 'num' }) }
  function f(x) { return Math.round(x * 10) / 10 }
  /* 展开图的一块：多边形，填色可选 */
  function piece(pts, at, o) {
    o = o || {}
    var xs = pts.map(function (p) { return p[0] }), ys = pts.map(function (p) { return p[1] })
    var x0 = Math.min.apply(null, xs) - 6, y0 = Math.min.apply(null, ys) - 6, w = Math.max.apply(null, xs) - x0 + 6, h = Math.max.apply(null, ys) - y0 + 6
    var html = '<polygon points="' + pts.map(function (p) { return f(p[0] - x0) + ',' + f(p[1] - y0) }).join(' ') + '" fill="' + (o.fill || 'none') + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>'
    return svg(x0, y0, w, h, html, at, { anim: o.anim || 'fade', glow: o.glow, glow2: o.glow2, out: o.out })
  }
  function circleP(cx, cy, r, at, o) {
    o = o || {}
    return svg(cx - r - 6, cy - r - 6, 2 * r + 12, 2 * r + 12, '<circle cx="' + (r + 6) + '" cy="' + (r + 6) + '" r="' + r + '" fill="' + (o.fill || 'none') + '" stroke="' + INK + '" stroke-width="7"/>', at, { anim: o.anim || 'fade', glow: o.glow, glow2: o.glow2, out: o.out })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来认识立体图形！', say: '今天，我们来认识立体图形！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · L1 补充 · B17', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '立体图形：柱体、锥体和球体', size: 92, at: [0, 0.2] },
      solid('cube', 560, 620, 220, [1, '立体'], {}),
      solid('cylinder', 820, 620, 220, [1, '立体', 0.15], {}),
      solid('cone', 1080, 620, 220, [1, '立体', 0.3], {}),
      solid('sphere', 1340, 620, 220, [1, '立体', 0.45], {})
    ]
  })

  /* ---------- 1 先想一想 ---------- */
  var HX = [330, 750, 1170, 1590]
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '积木盒、茶叶罐、冰淇淋筒、皮球，', say: '积木盒、茶叶罐、冰淇淋筒、皮球，' },
      { sub: '都能拿在手里、占地方，是立体图形。', say: '都能拿在手里、占地方，是立体图形。' },
      { sub: '哪些上下一样粗？哪个一头是尖的？', say: '哪些上下一样粗？哪个一头是尖的？', rate: '-6%' },
      { sub: '哪个能随便滚？', say: '哪个能随便滚？', rate: '-6%', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      solid('cuboid', HX[0], 420, 300, [0, '积木盒'], { glow: [2, '一样粗'] }), lbl(HX[0], 640, '积木盒', INK, [0, '积木盒'], { size: 46 }),
      solid('cylinder', HX[1], 420, 300, [0, '茶叶罐'], { glow: [2, '一样粗', 0.3] }), lbl(HX[1], 640, '茶叶罐', INK, [0, '茶叶罐'], { size: 46 }),
      solid('cone', HX[2], 420, 300, [0, '冰淇淋'], { glow: [2, '尖的'] }), lbl(HX[2], 640, '冰淇淋筒', INK, [0, '冰淇淋'], { size: 46 }),
      solid('sphere', HX[3], 420, 300, [0, '皮球'], { glow: [3, '滚'] }), lbl(HX[3], 640, '皮球', INK, [0, '皮球'], { size: 46 })
    ]
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [420, 960, 1500]
  function mapEls(at, lit) {
    return [
      node(960, 210, 380, '认识立体图形', INK, at, { size: 50 }),
      line2(960, 252, MX[0], 360, lit ? at : [0, '分一分']),
      line2(960, 252, MX[1], 360, lit ? at : [0, '数一数']),
      line2(960, 252, MX[2], 360, lit ? at : [0, '展开']),
      node(MX[0], 405, 360, '分一分', BLUE, lit ? at : [0, '分一分'], { size: 44 }),
      node(MX[1], 405, 360, '数一数', RED, lit ? at : [0, '数一数'], { size: 44 }),
      node(MX[2], 405, 360, '展开看', GREEN, lit ? at : [0, '展开'], { size: 44 }),
      flowArrow(MX[0], 452, 540, lit ? at : [1, '柱体']),
      flowArrow(MX[1], 452, 540, lit ? at : [1, '几个面']),
      flowArrow(MX[2], 452, 540, lit ? at : [1, '展开图']),
      node(MX[0], 595, 420, '① 柱体 锥体 球体', BLUE, lit ? at : [1, '柱体'], { size: 38 }),
      node(MX[1], 595, 420, '② 有几个面', RED, lit ? at : [1, '几个面'], { size: 38 }),
      node(MX[2], 595, 420, '③ 展开图', GREEN, lit ? at : [1, '展开图'], { size: 38 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天认识三样：分一分、数一数、展开看。', say: '今天认识三样：分一分、数一数、展开看。' },
      { sub: '柱体锥体球体，有几个面，还有展开图。', say: '柱体、锥体、球体，有几个面，还有展开图。' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 ① 柱体 ---------- */
  var ZX = [300, 620, 940, 1260, 1600]
  S.push({
    tag: '分一分 | 柱体',
    beats: [
      { sub: '先分一分。上下一样粗的，叫柱体。', say: '先分一分。上下一样粗的，叫柱体。' },
      { sub: '正方体、长方体、三棱柱、圆柱，都是柱体。', say: '正方体、长方体、三棱柱、圆柱，都是柱体。' },
      { sub: '圆柱躺下来，还是柱体吗？', say: '圆柱躺下来，还是柱体吗？', rate: '-6%' },
      { sub: '竖起来看，上下一样粗：还是柱体！', say: '竖起来看，上下一样粗：还是柱体！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      lbl(960, 170, '柱体：上下一样粗', BLUE, [0, '柱体'], { size: 60 }),
      solid('cube', ZX[0], 450, 260, [1, '正方体'], { glow: [1, '正方体'] }), lbl(ZX[0], 640, '正方体', INK, [1, '正方体'], { size: 42 }),
      solid('cuboidT', ZX[1], 450, 260, [1, '长方体'], { glow: [1, '长方体'] }), lbl(ZX[1], 640, '长方体', INK, [1, '长方体'], { size: 42 }),
      solid('triprism', ZX[2], 450, 260, [1, '三棱柱'], { glow: [1, '三棱柱'] }), lbl(ZX[2], 640, '三棱柱', INK, [1, '三棱柱'], { size: 42 }),
      solid('cylinder', ZX[3], 450, 260, [1, '圆柱'], { glow: [1, '圆柱'] }), lbl(ZX[3], 640, '圆柱', INK, [1, '圆柱'], { size: 42 }),
      solid('cylinderL', ZX[4], 450, 280, [2, '躺下来'], { glow: [3, '一样粗'] }), lbl(ZX[4], 640, '躺着的圆柱', INK, [2, '躺下来'], { size: 42 }),
      { t: 'stamp', x: ZX[4], y: 760, s: '柱体', color: RED, size: 64, rot: -4, at: [3, '还是柱体'] }
    ]
  })

  /* ---------- 4 ① 锥体、球体 ---------- */
  S.push({
    tag: '分一分 | 锥体和球体',
    beats: [
      { sub: '一头尖、一头平的，叫锥体：', say: '一头尖、一头平的，叫锥体：' },
      { sub: '三棱锥、四棱锥、圆锥。', say: '三棱锥、四棱锥、圆锥。' },
      { sub: '圆圆的、能随意滚动的，叫球体，也叫球。', say: '圆圆的、能随意滚动的，叫球体，也叫球。' },
      { sub: '小心：圆是平平的，球是立体的，不一样！', say: '小心：圆是平平的，球是立体的，不一样！', pause: 0.6 }
    ],
    els: [
      lbl(620, 170, '锥体：一头尖、一头平', RED, [0, '锥体'], { size: 56 }),
      solid('tripyr', 300, 440, 250, [1, '三棱锥'], { glow: [1, '三棱锥'] }), lbl(300, 620, '三棱锥', INK, [1, '三棱锥'], { size: 42 }),
      solid('sqpyr', 620, 440, 250, [1, '四棱锥'], { glow: [1, '四棱锥'] }), lbl(620, 620, '四棱锥', INK, [1, '四棱锥'], { size: 42 }),
      solid('cone', 940, 440, 250, [1, '圆锥'], { glow: [1, '圆锥'] }), lbl(940, 620, '圆锥', INK, [1, '圆锥'], { size: 42 }),
      lbl(1500, 170, '球体：随意滚动', GREEN, [2, '球体'], { size: 56 }),
      solid('sphere', 1380, 440, 250, [2, '圆圆的'], { glow: [3, '球是'] }), lbl(1380, 620, '球（立体）', INK, [2, '也叫球'], { size: 42 }),
      circleP(1680, 440, 95, [3, '圆是'], { anim: 'pop', glow: [3, '平平的'] }), lbl(1680, 620, '圆（平面）', INK, [3, '圆是'], { size: 42 })
    ]
  })

  /* ---------- 5 ① 起名字 ---------- */
  S.push({
    tag: '分一分 | 起名字',
    beats: [
      { sub: '名字怎么起？看下面的底面是几边形。', say: '名字怎么起？看下面的底面是几边形。' },
      { sub: '底面是三角形的柱体，叫三棱柱；', say: '底面是三角形的柱体，叫三棱柱；' },
      { sub: '底面是四边形的锥体，叫四棱锥。', say: '底面是四边形的锥体，叫四棱锥。', pause: 0.6 }
    ],
    els: [
      solid('triprism', 560, 430, 340, [1, '三角形'], { glow: [1, '三角形'] }),
      lbl(560, 660, '底面三角形 → 三棱柱', BLUE, [1, '三棱柱'], { size: 48 }),
      solid('sqpyr', 1360, 430, 340, [2, '四边形'], { glow: [2, '四边形'] }),
      lbl(1360, 660, '底面四边形 → 四棱锥', RED, [2, '四棱锥'], { size: 48 })
    ]
  })

  /* ---------- 6 ① 你来试：找不同 ---------- */
  var TX = [340, 700, 1060, 1420]
  var T6 = ['cube', 'cylinderL', 'sqpyr', 'hexprism']
  var els6 = []
  T6.forEach(function (k, i) {
    els6.push(solid(k, TX[i], 380, 260, [0, 0.3 + 0.15 * i], { glow: i === 2 ? [2, '三号'] : undefined }))
    els6.push(num(TX[i], 560, i, [0, 0.3 + 0.15 * i]))
  })
  S.push({
    tag: '分一分 | 你来试',
    beats: [
      { sub: '你来试：哪一个和别的不是同一类？', say: '你来试：哪一个和别的，不是同一类？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '③ 四棱锥，一头尖，是锥体；别的都是柱体！', say: '三号四棱锥，一头尖，是锥体；别的都是柱体！', pause: 1 }
    ],
    els: els6.concat([
      { t: 'slot', id: 'q6', x: 1720, y: 380, size: 200, at: [0, '不是同一类'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q6' },
      fill('q6', [2, '三号'], '③')
    ])
  })

  /* ---------- 8 ② 数面：冲突 ---------- */
  S.push({
    tag: '数一数 | 有几个面',
    beats: [
      { sub: '正方体有几个面？看得见的，只有 3 个。', say: '正方体有几个面？看得见的，只有三个。' },
      { sub: '虚线是藏在后面的棱：下面、后面、左面，', say: '虚线是藏在后面的棱：下面、后面、左面，' },
      { sub: '还藏着 3 个面！一共 **6** 个面。', say: '还藏着三个面！一共六个面。', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      solid('cube', 620, 450, 460, [0, '正方体'], { glow: [0, '看得见'], glow2: [1, '虚线'] }),
      lbl(1300, 330, '看得见：3 个', BLUE, [0, '三个'], { size: 56 }),
      lbl(1300, 450, '藏起来：3 个', RED, [2, '还藏着'], { size: 56 }),
      { t: 'stamp', x: 1300, y: 620, s: '6 个面', color: RED, size: 72, rot: -4, at: [2, '一共'] }
    ]
  })

  /* ---------- 9 ② 数面：柱体、锥体 ---------- */
  S.push({
    tag: '数一数 | 底面加侧面',
    beats: [
      { sub: '数面有窍门。柱体：上下 2 个底面，再加侧面。', say: '数面有窍门。柱体：上下两个底面，再加侧面。', tts: '蜀面有窍门。柱体：上下两个底面，再加侧面。' },
      { sub: '三棱柱 3 个侧面：2 加 3，5 个面；', say: '三棱柱三个侧面：二加三，五个面；' },
      { sub: '圆柱只有 1 个弯弯的侧面：3 个面。', say: '圆柱只有一个弯弯的侧面：三个面。' },
      { sub: '锥体：下面 1 个底面，再加侧面。', say: '锥体：下面一个底面，再加侧面。' },
      { sub: '四棱锥 1 加 4，5 个面；圆锥 2 个面；', say: '四棱锥一加四，五个面；圆锥两个面；' },
      { sub: '球只有 1 个面。', say: '球，只有一个面。', pause: 0.6 }
    ],
    els: [
      lbl(560, 160, '柱体：2 个底面 + 侧面', BLUE, [0, '柱体'], { size: 46 }),
      solid('triprism', 380, 400, 250, [1, '三棱柱'], { glow: [1, '二加三'] }), lbl(380, 580, '2 + 3 = 5', INK, [1, '五个面'], { size: 50 }),
      solid('cylinder', 740, 400, 250, [2, '圆柱'], { glow: [2, '弯弯'] }), lbl(740, 580, '2 + 1 = 3', INK, [2, '三个面'], { size: 50 }),
      lbl(1380, 160, '锥体：1 个底面 + 侧面', RED, [3, '锥体'], { size: 46 }),
      solid('sqpyr', 1140, 400, 230, [4, '四棱锥'], { glow: [4, '一加四'] }), lbl(1140, 580, '1 + 4 = 5', INK, [4, '五个面'], { size: 50 }),
      solid('cone', 1440, 400, 230, [4, '圆锥'], { glow: [4, '圆锥'] }), lbl(1440, 580, '1 + 1 = 2', INK, [4, '两个面'], { size: 50 }),
      solid('sphere', 1720, 400, 200, [5, '球'], { glow: [5, '一个面'] }), lbl(1720, 580, '1', INK, [5, '一个面'], { size: 50 })
    ]
  })

  /* ---------- 10 ② 你来试：三棱锥 ---------- */
  S.push({
    tag: '数一数 | 你来试',
    beats: [
      { sub: '你来试：三棱锥有几个面？', say: '你来试：三棱锥有几个面？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '1 个底面，加 3 个侧面：**4** 个面！', say: '一个底面，加三个侧面：四个面！', pause: 1 }
    ],
    els: [
      solid('tripyr', 560, 400, 400, [0, '三棱锥'], { glow: [2, '三个侧面'] }),
      { t: 'slot', id: 'q10', x: 1400, y: 400, size: 220, at: [0, '几个面'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' },
      fill('q10', [2, '四个面'], '4')
    ]
  })

  /* ---------- 12 ③ 展开图 ---------- */
  /* 圆柱展开：两个圆 + 长方形（自己画，好一块块亮） */
  S.push({
    tag: '展开看 | 展开图',
    beats: [
      { sub: '把立体图形剪开、铺平，就是展开图。', say: '把立体图形剪开、铺平，就是展开图。' },
      { sub: '每一块，都是它的一个面。', say: '每一块，都是它的一个面。' },
      { sub: '圆柱：上下 2 个圆，侧面是长方形；', say: '圆柱：上下两个圆，侧面是一块长方形；' },
      { sub: '圆锥：1 个圆，侧面是扇形。', say: '圆锥：一个圆，侧面是扇形。', pause: 0.6 }
    ],
    els: [
      solid('cylinder', 260, 440, 260, [0, '剪开'], {}),
      { t: 'harrow', x1: 400, x2: 500, y: 440, color: GREY, at: [0, '铺平'] },
      circleP(700, 230, 70, [0, '铺平'], { glow: [2, '两个圆'] }),
      piece([[540, 305], [860, 305], [860, 575], [540, 575]], [0, '铺平'], { glow: [2, '长方形'] }),
      circleP(700, 650, 70, [0, '铺平'], { glow: [2, '两个圆'] }),
      solid('cone', 1080, 440, 260, [3, '圆锥'], {}),
      { t: 'harrow', x1: 1220, x2: 1320, y: 440, color: GREY, at: [3, '圆锥'] },
      svg(1350, 200, 360, 330, (function () {
        var O = [180, 10], R = 300, a0 = (90 - 58) * Math.PI / 180, a1 = (90 + 58) * Math.PI / 180
        var p0 = [O[0] + R * Math.cos(a0), O[1] + R * Math.sin(a0)], p1 = [O[0] + R * Math.cos(a1), O[1] + R * Math.sin(a1)]
        return '<path d="M' + O[0] + ' ' + O[1] + ' L' + f(p0[0]) + ' ' + f(p0[1]) + ' A' + R + ' ' + R + ' 0 0 1 ' + f(p1[0]) + ' ' + f(p1[1]) + ' Z" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>'
      })(), [3, '扇形'], { anim: 'fade', glow: [3, '扇形'] }),
      circleP(1530, 600, 70, [3, '一个圆'], { glow: [3, '一个圆'] }),
      lbl(700, 790, '圆柱', BLUE, [2, '圆柱'], { size: 46 }),
      lbl(1530, 790, '圆锥', RED, [3, '圆锥'], { size: 46 })
    ]
  })

  /* ---------- 13 ③ 例题：三棱柱展开图 ---------- */
  var tw = 130, th = 112, rh = 240, nx = 180, ny = 170
  var tri1 = [[nx + tw, ny + th], [nx + 2 * tw, ny + th], [nx + 1.5 * tw, ny]]
  var tri2 = [[nx + tw, ny + th + rh], [nx + 2 * tw, ny + th + rh], [nx + 1.5 * tw, ny + 2 * th + rh]]
  var rects = [0, 1, 2].map(function (j) { return [[nx + j * tw, ny + th], [nx + (j + 1) * tw, ny + th], [nx + (j + 1) * tw, ny + th + rh], [nx + j * tw, ny + th + rh]] })
  var OX = [1060, 1360, 1660]
  S.push({
    tag: '展开看 | 例题',
    beats: [
      { sub: '这个展开图，能围成哪个立体图形？', say: '这个展开图，能围成哪个立体图形？', rate: '-6%' },
      { sub: '数一数：2 个三角形，3 个长方形。', say: '数一数：两个三角形，三个长方形。' },
      { sub: '上下 2 个三角形，侧面 3 个长方形：三棱柱！', say: '上下两个三角形，侧面三个长方形：三棱柱！', pitch: '+5Hz' },
      { sub: '小心：三棱锥的面全是三角形，不是它。', say: '小心：三棱锥的面，全是三角形，不是它。', pause: 1 }
    ],
    els: [
      piece(tri1, [0, 0.2], { glow: [1, '两个三角形'] }), piece(tri2, [0, 0.2], { glow: [1, '两个三角形'] }),
      piece(rects[0], [0, 0.2], { glow: [1, '三个长方形'] }), piece(rects[1], [0, 0.2], { glow: [1, '三个长方形'] }), piece(rects[2], [0, 0.2], { glow: [1, '三个长方形'] }),
      solid('tripyr', OX[0], 400, 250, [0, 0.5], {}), lbl(OX[0], 580, 'A', INK, [0, 0.5], { size: 52, font: 'num' }),
      solid('triprism', OX[1], 400, 250, [0, 0.65], { glow: [2, '三棱柱'] }), lbl(OX[1], 580, 'B', INK, [0, 0.65], { size: 52, font: 'num' }),
      solid('cuboid', OX[2], 400, 250, [0, 0.8], {}), lbl(OX[2], 580, 'C', INK, [0, 0.8], { size: 52, font: 'num' }),
      cross(OX[0], 400, [3, '不是它']),
      { t: 'stamp', x: 1360, y: 720, s: '答：三棱柱', color: RED, size: 60, rot: -3, at: [2, '三棱柱'] }
    ]
  })

  /* ---------- 14 ③ 你来试：圆锥展开图 ---------- */
  S.push({
    tag: '展开看 | 你来试',
    beats: [
      { sub: '你来试：这个展开图，能围成哪一个？', say: '你来试：这个展开图，能围成哪一个？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '1 个圆、1 个扇形：B 圆锥！圆柱有 2 个圆。', say: '一个圆、一个扇形：B，圆锥！圆柱有两个圆。', pause: 1 }
    ],
    els: [
      net('cone', 330, 380, 380, [0, '展开图'], { glow: [2, '扇形'] }),
      solid('cylinder', 820, 380, 240, [0, 0.4], {}), lbl(820, 550, 'A', INK, [0, 0.4], { size: 52, font: 'num' }),
      solid('cone', 1120, 380, 240, [0, 0.55], { glow: [2, '圆锥'] }), lbl(1120, 550, 'B', INK, [0, 0.55], { size: 52, font: 'num' }),
      solid('sqpyr', 1420, 380, 240, [0, 0.7], {}), lbl(1420, 550, 'C', INK, [0, 0.7], { size: 52, font: 'num' }),
      { t: 'slot', id: 'q14', x: 1700, y: 380, size: 180, at: [0, '哪一个'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q14' },
      fill('q14', [2, '圆锥'], 'B')
    ]
  })

  /* ---------- 16 挑战：四棱锥展开图 ---------- */
  S.push({
    tag: '挑战 | 是什么体，几个面？',
    beats: [
      { sub: '挑战：这个展开图围起来，是柱体还是锥体？', say: '挑战：这个展开图围起来，是柱体，还是锥体？', rate: '-6%' },
      { sub: '有几个面？', say: '有几个面？', rate: '-6%', pause: 5 },
      { sub: '1 个正方形做底面，4 个三角形围上去，', say: '一个正方形做底面，四个三角形围上去，' },
      { sub: '尖尖的：是四棱锥，锥体，**5** 个面！', say: '尖尖的：是四棱锥，锥体，五个面！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      net('sqpyr', 520, 420, 480, [0, 0.2], { glow: [2, '正方形'], glow2: [2, '三角形'] }),
      { t: 'slot', id: 'q16a', x: 1300, y: 330, size: 190, at: [0, '柱体'] },
      { t: 'slot', id: 'q16b', x: 1560, y: 330, size: 190, at: [1, '几个面'] },
      lbl(1300, 470, '什么体', GREY, [0, '柱体'], { size: 40 }),
      lbl(1560, 470, '几个面', GREY, [1, '几个面'], { size: 40 }),
      { t: 'think', x: 960, y: 790, at: [1, '几个面', 0.5], from: 5, pulse: 'q16b' },
      solid('sqpyr', 1430, 640, 220, [3, '四棱锥'], {}),
      fill('q16a', [3, '锥体'], '<span style="font-size:58%">锥体</span>'),
      fill('q16b', [3, '五个面'], '5')
    ]
  })

  /* ---------- 17 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：上下一样粗是柱体，', say: '记住口诀：上下一样粗是柱体，', rate: '-10%' },
      { sub: '一头尖尖是锥体，随意滚动是球体；', say: '一头尖尖是锥体，随意滚动是球体；', rate: '-10%' },
      { sub: '柱体两个底，锥体一个底，侧面加上就是面；', say: '柱体两个底，锥体一个底，侧面加上就是面；', rate: '-10%' },
      { sub: '展开图上数形状，平面立体要分清。', say: '展开图上数形状，平面立体要分清。', tts: '展开图上蜀形状，平面立体要分清。', rate: '-10%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1700, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 290, s: '上下一样粗是柱体，', color: BLUE, size: 52, at: [0, '上下'] },
      { t: 'chant', x: 960, y: 410, s: '一头尖尖是锥体，随意滚动是球体；', color: BLUE, size: 50, at: 1 },
      { t: 'chant', x: 960, y: 530, s: '柱体两个底，锥体一个底，侧面加上就是面；', color: RED, size: 48, at: 2 },
      { t: 'chant', x: 960, y: 650, s: '展开图上数形状，平面立体要分清。', color: GREEN, size: 50, at: 3 }
    ]
  })

  /* ---------- 18 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天认识了三样，都学会了！', say: '今天认识了三样，都学会了！' },
      { sub: '想一想：六棱柱有几个面？六棱锥呢？', say: '想一想：六棱柱有几个面？六棱锥呢？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 236, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 236, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 236, y: 590, at: 0, sfx: false },
      lbl(960, 760, '六棱柱有几个面？六棱锥呢？', RED, [1, '想一想'], { size: 52, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var moves = e.slice(-3)
    var sits = e.slice(4, 7)
    moves.forEach(function (m, k) {
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 236, y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['分一分学会了！还有两样。', '数一数也学会了！还剩展开图。', '三样都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 柱体 4 锥体球体 5 起名字 6 你来试 | 7 数面 8 底面加侧面 9 你来试 | 10 展开图 11 例题 12 你来试 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(3))
  S.splice(10, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · L1 补充 · B17 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '立体图形：柱体、锥体和球体', size: 96, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '上下一样粗是柱体，一头尖尖是锥体', size: 54, color: RED, font: 'kl', at: 0 },
      solid('cuboid', 330, 680, 300, 0, {}), lbl(330, 880, '柱体', BLUE, 0, { size: 52 }),
      solid('cylinder', 740, 680, 300, 0, {}), lbl(740, 880, '柱体', BLUE, 0, { size: 52 }),
      solid('cone', 1150, 680, 300, 0, {}), lbl(1150, 880, '锥体', RED, 0, { size: 52 }),
      solid('sphere', 1560, 680, 300, 0, {}), lbl(1560, 880, '球体', GREEN, 0, { size: 52 })
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
