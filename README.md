# Folio — 每日阅读

官网与产品页：<https://arvel.bond>

一个自用的 Chrome 新标签页扩展（Chrome 123+）：把喜欢的 RSS / Atom 来源排成一份安静、可读的每日版面。

> 界面语言跟随浏览器：默认英文，浏览器语言以 `zh` 开头时显示中文。文案在 `i18n.js`，Chrome 商店的扩展名与描述在 `_locales/`。

![Folio 新标签页](store/screenshot-1.png)

## 安装

1. 打开 `chrome://extensions`。
2. 右上角开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择本目录（`folio/`）。
4. 新开一个标签页即可看到 Folio。

> 如果你还在用 Best Tab Ever，先在同一页面停用它，避免两个扩展同时接管新标签页。
> 首次打开需要联网抓取默认来源；之后打开新标签页会先显示本地缓存。缓存超过 5 分钟时在后台检查，发现新内容会自动更新；顶栏会保留一个回退按钮，可一键回到本次刷新前的内容。

## 默认栏目

| 栏目 | 来源 |
| --- | --- |
| 视觉 | Colossal、Creative Boom |
| 科技 | The Verge、Hacker News、少数派、Chiphell |
| 今日 | BBC World、The New York Times、NPR |

## 功能

- 多栏目新标签页；每栏默认最小 360px，可设为窄 320px 或宽 460px，放不下时横向滚动；Shift+滚轮可在页面任意位置横向切换栏目，栏目内部只纵向滚动。
- 页面左右保留可见外边距，卡片之间保持窄间距，不再贴边。
- 免费版最多显示 3 个栏目；配置中超过 3 栏时只显示前 3 栏，数据会保留，升级 Pro 后显示全部。Folio Pro 解锁无限栏目和任意栏目画报版式。
- 列表版式：头条、摘要、缩略图、来源图标与相对时间。
- 画报版式：首图 + 双列瀑布流，悬停显示标题。
- 添加 / 编辑 / 删除栏目；每栏可放多个来源。
- 栏目菜单内可直接向左/右移动（窄屏为向上/下移动），顺序会持久化。
- 来源选择：内置 28 个精选来源，支持 Feedly 搜索发现，或直接粘贴 RSS / Atom 地址。
- 新标签页打开时保留上次缓存；缓存超过 5 分钟才后台检查更新，发现新文章自动应用，并可一键回到刷新前的内容。
- 手动刷新按钮刷新全部栏目和天气；栏目菜单可刷新单栏；部分来源失败时保留旧内容。
- 外观：5 个强调色、3 套字体组合、每栏 10 / 20 / 34 条、舒适 / 紧凑密度、隐藏已读；设置随配置同步。
- 每栏可选时间范围（全部 / 6 小时 / 24 小时 / 3 天），并支持按关键词屏蔽标题和摘要。
- 订阅管理：配置可导入导出，也支持 OPML 导入导出，方便从其他阅读器迁移。
- 更新检查间隔可选 5 / 15 / 30 / 60 分钟。
- 阅读记录：点击文章即标记已读，记录只保存在本机，上限 3000 条自动清理。
- 快捷键：1–9 跳转栏目，R 刷新全部，Esc 关闭弹窗。
- 天气优先使用本地缓存，只有手动刷新全部时才更新；首次没有天气缓存时才请求。
- 跟随系统的深浅色主题，可手动切换。
- 天气：首次使用自动请求定位（可拒绝），也可手动搜索城市；顶部直接显示天气状态、城市与温度，Open-Meteo 提供高低温。
- 所有请求都在本地扩展页发起，无自有服务端、无统计、无 Folio 账号；天气、反向地理编码与来源搜索分别使用 Open-Meteo、BigDataCloud、Feedly 的公开接口。Pro License 激活时向 Dodo Payments 校验，不经过自有服务端。
- 来源图标通过 Google 的公开 favicon 服务加载；抓取不到时回退为字母标记。

## Folio Pro / License

- 免费版最多显示 3 个栏目。配置中超过 3 栏时只显示前 3 栏，数据保留；默认的「视觉」画报可保留；新增栏目或把其他栏目切为画报需要 Pro。
- 免费版导入配置允许超过 3 栏，但只显示前 3 栏；超过 1 个画报栏目会拒绝导入并保留当前配置。
- Pro：**$0.99 一次买断**，解锁无限栏目和画报版式。已有超过 3 栏的配置不会被截断；新增栏目和切换到画报时才检查 Pro。
- 后续新增的 Pro 功能免费包含。
- 购买：Pro 弹窗里点「购买 Folio Pro」进入 [arvel.bond](https://arvel.bond/#pricing)，结账由 Dodo Payments 处理；付款后 Dodo 会把 License key 发到邮箱。
- 在右上角钥匙按钮打开 Pro 弹窗，粘贴 License key 激活；扩展把 key、激活 ID 与状态保存在当前设备的 `chrome.storage.local`。
- key 由 Dodo Payments 签发和校验：激活需要联网，永不过期，默认 3 次激活；Dodo 后台可以吊销单个 key。
- key 不可转让、不可转售，仅供个人使用。
- 使用条款：[TERMS.md](TERMS.md)。

### 管理 Dodo License key

签发、吊销和审核用的 key 都在 Dodo Payments 后台或 API 完成，扩展里没有任何私钥。流程见 [store/license-ops.md](store/license-ops.md)。

1.4.0 起不再接受旧的 `FOLIO1` 离线 key；1.3.x 的旧 key 只在 1.3.x 版本里有效。

## 同步与天气

- **配置同步**：栏目、来源、主题、天气城市写入 `chrome.storage.sync`，登录同一 Chrome 账号并开启扩展同步后跨设备同步；同时保留一份本地镜像，同步不可用时仍可保存。
- **两台设备必须是同一个扩展 ID**：本地加载（Load unpacked）时，Chrome 用扩展目录路径或 manifest 里的 `key` 生成 ID。本仓库固定了 `key`，两台设备加载同一版本会得到同一个 ID；只登录同一个账号、但加载的是不同路径的旧版，ID 不同，`chrome.storage.sync` 不会共享。
- **手动迁移**：编辑栏目弹窗里有「导出配置 / 导入配置」；导出的 JSON 只含栏目、来源、主题、天气城市，不含缓存。换 ID 或换设备时可以先导入，再让 Chrome 同步。
- 如果配置没有同步，先看两台设备 `chrome://extensions` 里的扩展 ID 是否一致，再确认 `chrome://settings/syncSetup` 已开启扩展/设置同步。Chrome 同步不是实时推送，新开标签页会读取最新配置。
- **发布到 Chrome Web Store**：完整提交清单见 [store/README.md](store/README.md)。manifest 里的 `key` 只用于本地开发时固定 ID；商店会上传后分配自己的 item ID 和 public key。正确顺序是：首次上传一个**不带 `key`** 的包 → 在 Dashboard 的 Package → View public key 复制商店 public key → 写回本地 manifest 的 `key`，这样本地开发版 ID 才会和商店安装版一致。之后的商店包由商店签名，不要再用开发 key 覆盖商店 ID。
- **缓存不同步**：RSS 内容与天气缓存只存在当前设备的 `chrome.storage.local`，不会占用同步额度，也不会把阅读记录带到别的设备。
- 未采用 WebDAV：配置只有几 KB，WebDAV 需要额外保存地址与密码、处理冲突和失败重试；Chrome 账号同步更少配置面。
- 天气数据来自 [Open-Meteo](https://open-meteo.com/)；自动定位使用浏览器 Geolocation，坐标会先四舍五入到两位小数，城市名来自 BigDataCloud 的反向地理编码。

## 文件

```
manifest.json      MV3 清单
newtab.html        新标签页入口
styles.css         全部样式
feed.js            来源目录、RSS/Atom 解析、Feedly 搜索
app.js             状态、缓存、界面与交互
i18n.js            中英文文案（跟随浏览器语言）
_locales/          Chrome 扩展名与描述（en / zh_CN）
tools/license.mjs  仅用于 1.3.x 的离线 key（1.4.0 起不再校验）
fonts/             本地打包的 Newsreader / Instrument Serif（OFL，许可证在同目录）
icons/             扩展图标
```

## 说明

- 需要 `storage` 权限用于配置与缓存，`geolocation` 用于可选的天气自动定位；内置订阅源的域名在安装时声明，自定义 RSS 地址在添加时按域名请求权限，并可一键允许所有网站。
- 未实现 Twitter 列表与 Are.na 板集成；当前版本以 RSS / Atom 为核心。
- ChipHell 的 RSS（取自 Best Tab Ever 配置）：`https://www.chiphell.com/forum.php?mod=rss&auth=0`
- 来源内容版权归原发布方所有；Folio 只做阅读排版，不存储全文。

## 隐私

见 [PRIVACY.md](PRIVACY.md)。
