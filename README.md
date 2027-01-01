# GBY-Keyword Heat · 关键词热度图

让关键词跟着趋势走，直接拖动数据点。

**[下载 GBY-Keyword Heat v0.1.10（ZIP）](https://github.com/22646998/GBY-Keyword-Heat/releases/download/v0.1.10/GBY-Keyword-Heat-0.1.10.zip)**　·　适用于 macOS 上的 Sketch

![GBY-Keyword Heat v0.1.10 · 关键词热度图面板与示例](preview.png)

**支持二次编辑。** 可在 Sketch 中单独修改关键词标签。选中整组后，还可以重新调整热度数值、曲线和标签样式，再原位更新。

## 安装

1. 下载上方的 ZIP 文件并解压。
2. 双击 `GBY-Keyword Heat.sketchplugin`，在 Sketch 中确认安装。
3. 打开 Sketch 的「插件」菜单，选择「GBY-Keyword Heat」中的「关键词热度表侧栏」。

选择「插件 → GBY-Keyword Heat → 关闭面板」可关闭这个插件的面板。双箭头可收起面板，其他插件和设计稿保持打开。

## 版本更新

从 v0.1.10 起，Sketch 会根据[版本信息](appcast.json)检查更新，并在有新版时提示安装。使用早期版本的用户，请先手动安装一次本页的 ZIP。

## 使用

1. 输入关键词和热度值，或将多行数据粘贴到数据区。
2. 在预览中拖动数据点调整热度，设置标签、曲线和坐标轴样式。
3. 生成图表后可以编辑文字。重新选中整组即可更新。

## 从源码构建

插件源码可二次编辑。修改后可自行重新打包。

[main.js](main.js) 负责与 Sketch 通信，[panel.html](panel.html) 是插件界面，[manifest.json](manifest.json) 定义菜单和命令。

下载完整仓库后，在仓库目录下运行以下命令。构建脚本只使用 Python 3 标准库。

```sh
python3 build.py
```

生成的安装包位于 `dist/GBY-Keyword-Heat-0.1.10.zip`。

构建时还会生成 dist/appcast.json。发布新版时，先将 ZIP 上传到对应的 GitHub Release，再用构建生成的 JSON 更新仓库根目录的 appcast.json。如果在自己的仓库发布，请同时修改 manifest.json 中的 homepage 和 appcast 地址。
