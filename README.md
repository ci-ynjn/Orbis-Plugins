# Orbis Plugins

个人维护的非官方 Orbis 连接器。包含插件代码，不包含媒体、账号和登录凭证。请按各站点的访问条件使用，安装前核对网络域名。

## 订阅

在 Orbis 的「我的 → 来源管理 → 订阅源目录 → 仓库」中添加下方地址，刷新后选择需要的插件。

`https://raw.githubusercontent.com/ci-ynjn/Orbis-Plugins/catalog/index.json`

刷新目录，选择插件并确认权限。请保留原有插件，先核对名称和版本。不要将整个项目 ZIP 作为单个插件导入。请使用 catalog 分支 dist 目录中的最新安装包。

## 插件清单

| 名称 | 版本 | 类别 |
|---|---|---|
| GiriGiriLove | 0.2.0 | 动漫 |
| 文库8 | 0.1.2 | 轻小说 |
| 轻之国度 | 0.1.1 | 轻小说 |
| 哔哩轻小说 | 0.1.0 | 书目与试读 |
| 虎牙 · DANK1NG 直播 | 0.2.3 | 直播（10188，测试版） |

GiriGiriLove 默认简体优先，可在插件设置的「字幕偏好」改为繁体优先。选集时可选择可用线路，播放时还可切换同集来源。字幕版本和线路数量以站点实际提供为准。

DANK1NG 0.2.3 为直播跳转增加 https://*.mobgslb.tbcache.com 域名权限。优先使用虎牙原始播放地址，检测 HLS 直播清单，支持自动、仅 HLS 和仅 FLV。保留弹幕版和仅看直播两个入口，弹幕连接 cdnws.api.huya.com。清单检测不能保证分片能够播放。

## 更新

修改 plugins 中对应的 index.js，保留 manifest.json 的 id 并递增 version。使用 Node.js 22 和 zip 命令，在根目录执行以下命令后提交到 main。catalog 分支由工作流维护，请勿手动编辑。仅向可信维护者开放写权限。

```sh
node market/build-index.mjs
node market/validate-index.mjs index.json --verify-dist
```

market 下的构建脚本和 sdk 校验器来自 [Orbis Open Connector SDK](https://github.com/Hi-Orbis/orbis-connector-starter)，许可见 LICENSE-SDK。各插件许可见自己的 manifest.json。
