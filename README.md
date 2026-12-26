# 星河予你 · 圣诞星谷

**Christmas Star Valley** is a 3D winter playground built with Three.js and cannon-es. Walk through a castle, fly a reindeer sleigh and explore an aurora-lit amusement park on one continuous map. The game includes keyboard, mouse and landscape touch controls. The interface is in Simplified Chinese.

![极光乐园的星树、摩天轮和城堡](docs/valley.jpg)

## 快速开始

安装 Node.js 20 或更高版本，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
```

- 电脑端直接打开 `dist/index.html`。
- 手机端使用 `dist/mobile.html`。可以把这个文件放在静态网站上，用手机浏览器横屏打开。
- 两个文件分别包含运行所需的脚本、贴图、相册和音频。构建后可离线运行，浏览器需要支持 WebGL 2。

执行 `npm test` 会重新构建两份页面，检查资源、许可声明和手机操作界面。

## 第一趟旅程

从初雪坡出发，穿过金环开始计时，或打开地图选择城堡大厅。驯鹿会带你飞到城堡附近，降落后沿红毯走进大厅。找到五个礼盒，收集玩偶后可以保存一张圣诞合影。

从城堡出发，还能步行前往极光乐园，乘坐列车、旋转木马和摩天轮，试试星树魔法、星空邮差和雪地挑战。导入相册的照片只在当前页面里展示。

![手机横屏操作与初雪坡](docs/controls.jpg)

| 操作 | 电脑 | 手机横屏 |
| --- | --- | --- |
| 移动 | WASD，按住 Shift 加速 | 左侧摇杆，推到外圈奔跑 |
| 环顾 | 鼠标移动，C 锁定，Esc 释放 | 右侧滑动，双指缩放 |
| 起飞、降落、跳跃 | 空格 | 右下动作键 |
| 飞行高度 | Q 上升，E 下降 | 按住上升或下降 |
| 下车、乘坐、拆礼盒 | F | 靠近后点金色互动键 |
| 坐下或站起 | X | 坐下或站起来 |
| 切换视角 | V | 右上相机图标 |
| 地图与操作说明 | M、H | 左上地图、右上菜单 |

## 项目结构

- `src/valley/atlas.js` 连接场景、物理模拟、输入和渲染循环。
- `src/valley/roam.js`、`physics.js`、`sleigh.js` 控制步行、碰撞和飞行。
- `src/valley/fair/` 和 `wonder.js` 实现极光乐园及互动玩法。
- `src/pocket/` 处理手机横屏、摇杆、多点触控和情境按钮。
- `build.cjs` 使用 esbuild 打包两份独立网页。修改源码后重新运行构建即可。

## 许可与致谢

本项目原创代码采用 [MIT 许可](LICENSE)。乐园的部分代码改编自玛卡巴卡的 [3D-Christmas-Tree](https://github.com/oxomkbk/3D-Christmas-Tree/tree/be84415ec01ba1533150f6f9eaf78ba3f1737d74)。感谢上游作者。

[第三方声明](THIRD_PARTY_NOTICES.md)列出了依赖、素材和许可范围。
