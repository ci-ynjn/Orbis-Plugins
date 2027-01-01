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
| 文库8 | 0.3.2 | 轻小说 |
| 轻之国度 | 0.3.2 | 轻小说 |
| 哔哩轻小说 | 0.3.1 | 书目与试读 |
| 虎牙 · DANK1NG 直播 | 0.2.5 | 直播（10188，测试版） |

文库8 0.3.2 将搜索间隔与 HTTP 429 分开处理。内存缓存列表 1 分钟、详情 5 分钟、目录 2 分钟，同一实例并发的相同书目请求只发一次。

轻之国度 0.3.2 将超过 15 万字的合辑分段显示。上游仍会一次返回整章，超过默认 8 MiB 限制时，可在核对插件后仅对轻之国度开启信任模式（章节请求最高 32 MiB），或使用原站。公开免费章节的分段在内存中最多缓存 15 分钟。

发现页默认显示「热门」。文库8采用人气排行，轻之国度采用热门推荐，哔哩轻小说采用月榜。可手动切换到「最近更新」。

三个小说源会向 api.bgm.tv 发送书名查询 Bangumi 小说评分。每页优先查询前三本，其他条目可在详情页查询。命中后在简介首行显示分数和人数，评分缓存 6 小时。少于 20 人时提示样本较少。支持简繁字形、括号内译名、别名和可用的原名。近似匹配仅限作者吻合、书名高度相似且候选明确的详情页，会标注「近似匹配」。字形词表改编自 [OpenCC 1.1.9](https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary)，Apache 2.0 许可及改动说明附在各插件 index.js 末尾。详情页未匹配到评分或查询失败时，在原简介前注明状态。

GiriGiriLove 默认简体优先，可在插件设置的「字幕偏好」改为繁体优先。选集时可选择可用线路，播放时还可切换同集来源。字幕版本和线路数量以站点实际提供为准。

DANK1NG 0.2.5 在本地生成直播分组和选集。搜索「直达直播」只使用一条已返回清单的 HLS 线路，也支持通过 resolveShareUrl 解析 https://www.huya.com/10188 。常规直播间保留弹幕与画质选项，点击后检查房间状态和权限。可搜索「仅看直播」进入独立入口。优先使用已成功返回 HLS 清单的 HTTPS 最终地址，保留原线路及仅看直播入口。搜索「虎牙诊断」可查看房间和清单状态，诊断不测试视频分片、FLV 或弹幕，不显示完整播放链接。

## 更新

修改 plugins 中对应的 index.js，保留 manifest.json 的 id 并递增 version。使用 Node.js 22 和 zip 命令，在根目录执行以下命令后提交到 main。catalog 分支由工作流维护，请勿手动编辑。仅向可信维护者开放写权限。

```sh
node market/build-index.mjs
node market/validate-index.mjs index.json --verify-dist
```

market 下的构建脚本和 sdk 校验器来自 [Orbis Open Connector SDK](https://github.com/Hi-Orbis/orbis-connector-starter)，许可见 LICENSE-SDK。各插件许可见自己的 manifest.json。
