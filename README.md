# 月见便利店 · 雨夜街角

**[在线逛街角](https://ma-jt.github.io/tsukimi-mart/)**　·　**[下载单文件 HTML](https://github.com/Ma-Jt/tsukimi-mart/releases/latest/download/Tsukimi-Mart.html)**　·　[版本记录](https://github.com/Ma-Jt/tsukimi-mart/releases)

[![雨中的月見マート，店前的灯光倒映在斑马线上](showcase/cover.jpg)](https://ma-jt.github.io/tsukimi-mart/)

雨夜，青波町三丁目。橱窗里摆着刚出炉的面包，贩卖机旁的红伞下睡着一只橘猫。转到店后，能看到沿墙铺开的管线和亮着灯的侧巷。

**轻点一次画面，就能听见雨声。** 屋檐落水的间隔、轻重和方位会变化。点一下正面的玻璃门，两扇门滑开，店里响起一声双音提示，片刻后自动合拢。

| 想做什么 | 鼠标和键盘 | 触摸屏 |
| --- | --- | --- |
| 环绕、俯视 | 按住左键拖动 | 单指拖动 |
| 拉近、拉远 | 滚轮或触控板捏合 | 双指捏合 |
| 平移 | 右键拖动或按住 Shift 拖动 | 双指同向滑动 |
| 打开店门 | 单击玻璃门 | 轻点玻璃门 |
| 回到全景 | 双击 | 双点 |
| 静音或恢复声音 | 按 M | 调节设备音量 |

## 带走这座街角

把 [Tsukimi-Mart.html](https://github.com/Ma-Jt/tsukimi-mart/releases/latest/download/Tsukimi-Mart.html) 存到电脑，用支持 WebGL 2 和 Web Audio 的浏览器打开。整个模型、雨幕、积水反光和音效都在同一个文件里。可以直接把它发给朋友。聊天软件的文件预览可能不执行网页脚本，遇到这种情况请先下载，再用浏览器打开。

## 构建与验证

工程基于 Three.js。几何体、插画和招牌由 `src/` 中的代码生成。雨声、檐滴与原创门铃音效由 Sound 生成并剪辑，运行时使用 Web Audio 混音。Three.js 许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。

安装 Node.js 和 npm 后，在仓库根目录执行以下命令。浏览成品无需这些工具。测试需要本机已安装 Chrome。

```sh
npm install
npm run build
npm test
```

构建输出为 `docs/index.html`，可单独移动或重命名。测试覆盖底座边界、离线渲染、触摸手势、开门与自动关门、音效触发和静音恢复。
