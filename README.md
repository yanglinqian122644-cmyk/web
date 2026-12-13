# 屿见 · YUJIAN ISLAND

一个关于海岛慢游的六页网站，以及一段带中文旁白的网站介绍视频。

## 页面

| 文件 | 页面 | 内容 |
| --- | --- | --- |
| `index.html` | 首页 | 全屏插画、岛屿来信、数据、路线预览、影像预览 |
| `routes.html` | 漫游路线 | 三条路线、逐时时间轴、装备建议 |
| `places.html` | 岛上来处 | 八个地点、分类筛选、详情弹窗 |
| `gallery.html` | 影像志 | 八幅插画瀑布流、全屏灯箱、键盘翻页 |
| `about.html` | 关于屿见 | 品牌故事、价值观、时间线、团队 |
| `contact.html` | 上岛之前 | 联系表单校验、渡轮时刻表、FAQ 折叠 |

## 使用

直接用浏览器打开 `index.html` 即可。所有素材、样式和脚本均为本地文件，不依赖网络。

建议在 1440×900 或更大的窗口浏览；页面同时适配平板与手机。

## 交互

- 固定导航 + 移动端全屏菜单
- 滚动 reveal 动效与数字计数
- 首页插画视差与微动效
- 地点分类筛选、详情弹窗（支持键盘打开）
- 影像灯箱（左右方向键翻页、Esc 关闭）
- FAQ 手风琴
- 联系表单前端校验与成功状态

## 视频

成片位于 `video/屿见-网站介绍.mp4`，1280×720、H.264 + AAC、约 1 分 53 秒；
封面为 `video/屿见-网站介绍-封面.jpg`。

## 课程报告

按 `大作业模板/大作业模板内容.txt` 的 Java EE 课程封面整理，正文参照学校本科毕业论文模板的版式：

- `《Java EE程序设计》考查课程大作业-屿见海岛慢游指南.docx`
- `《Java EE程序设计》考查课程大作业-屿见海岛慢游指南.pdf`
- `《Java EE程序设计》考查课程大作业-屿见海岛慢游指南.doc`

报告共 6 章，含 8 幅运行截图、1 幅视频封面、1 幅视频分镜图，以及系统架构、
功能需求、数据表、测试用例等表格。

视频由 `tools/video-builder.html` 在无头 Chrome 中实时绘制，并通过 MediaRecorder 录制：

- 画面：六个页面的实际运行截图，配合纵向平移、缩放与转场
- 旁白：Windows 中文语音合成（Microsoft Huihui），脚本 `tools/narration.ps1`
- 音乐：Web Audio API 实时合成的柔和和弦与钟琴音色
- 录制服务：`tools/record.js`
- 后期：录制后统一为 48 kHz AAC，并将整体响度标准化到 -16 LUFS

重新生成视频（Windows）：

```powershell
powershell -ExecutionPolicy Bypass -File tools\narration.ps1
Get-Content tools\record.js -Raw | node -
```

## 素材

站内八幅海岛插画、Logo 与 favicon 均由 `tools/make-art.js` 以 SVG 代码生成，
不包含任何外部图片或第三方素材。字体使用系统中文字体回退：
宋体用于标题，微软雅黑用于正文。
