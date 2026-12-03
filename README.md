# Folio — 每日阅读

一个自用的 Chrome 新标签页扩展（Chrome 123+）：把喜欢的 RSS / Atom 来源排成一份安静、可读的每日版面。

![Folio 新标签页](store/screenshot-1.png)

## 安装

1. 打开 `chrome://extensions`。
2. 右上角开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择本目录（`folio/`）。
4. 新开一个标签页即可看到 Folio。

> 如果你还在用 Best Tab Ever，先在同一页面停用它，避免两个扩展同时接管新标签页。
> 首次打开需要联网抓取默认来源；之后打开新标签页会先显示本地缓存。缓存超过 5 分钟时才在后台检查是否有新内容，且不会自动替换；发现新内容时右上角刷新按钮会显示「有新内容」，点击它才应用更新。

## 默认栏目

| 栏目 | 来源 |
| --- | --- |
| 视觉 | Colossal、Creative Boom |
| 科技 | The Verge、Hacker News、少数派、Chiphell |
| 今日 | BBC World、The New York Times、NPR |

## 功能

- 多栏目新标签页；每栏最小 360px，放不下时横向滚动，Shift+滚轮可在页面任意位置横向切换栏目；栏目内部只纵向滚动。
- 页面左右保留可见外边距，卡片之间保持窄间距，不再贴边。
- 列表版式：头条、摘要、缩略图、来源图标与相对时间。
- 画报版式：首图 + 双列瀑布流，悬停显示标题。
- 添加 / 编辑 / 删除栏目；每栏可放多个来源。
- 栏目菜单内可直接向左/右移动（窄屏为向上/下移动），顺序会持久化。
- 来源选择：内置 28 个精选来源，支持 Feedly 搜索发现，或直接粘贴 RSS / Atom 地址。
- 新标签页打开时保留上次缓存；缓存超过 5 分钟才后台检查更新，发现新文章不自动替换内容。
- 发现新内容时右上角刷新按钮会显示「有新内容」，点击它应用更新；没有新内容时刷新按钮刷新全部栏目和天气；栏目菜单可刷新单栏；部分来源失败时保留旧内容。
- 天气优先使用本地缓存，只有手动刷新全部时才更新；首次没有天气缓存时才请求。
- 跟随系统的深浅色主题，可手动切换。
- 天气：首次使用自动请求定位（可拒绝），也可手动搜索城市；顶部直接显示天气状态、城市与温度，Open-Meteo 提供高低温。
- 所有请求都在本地扩展页发起，无自有服务端、无统计、无账号；天气、反向地理编码与来源搜索分别使用 Open-Meteo、BigDataCloud、Feedly 的公开接口。
- 来源图标通过 Google 的公开 favicon 服务加载；抓取不到时回退为字母标记。

## 同步与天气

- **配置同步**：栏目、来源、主题、天气城市写入 `chrome.storage.sync`，登录同一 Chrome 账号并开启扩展同步后跨设备同步；同时保留一份本地镜像，同步不可用时仍可保存。
- **两台设备必须是同一个扩展 ID**：本地加载（Load unpacked）时，Chrome 用扩展目录路径或 manifest 里的 `key` 生成 ID。本仓库固定了 `key`，两台设备加载同一版本会得到同一个 ID；只登录同一个账号、但加载的是不同路径的旧版，ID 不同，`chrome.storage.sync` 不会共享。
- **手动迁移**：编辑栏目弹窗里有「导出配置 / 导入配置」；导出的 JSON 只含栏目、来源、主题、天气城市，不含缓存。换 ID 或换设备时可以先导入，再让 Chrome 同步。
- 如果配置没有同步，先看两台设备 `chrome://extensions` 里的扩展 ID 是否一致，再确认 `chrome://settings/syncSetup` 已开启扩展/设置同步。Chrome 同步不是实时推送，新开标签页会读取最新配置。
- **发布到 Chrome Web Store**：manifest 里的 `key` 用于固定本地/开发版 ID。首次上架时上传带 `key` 的包，商店会采用同一个 ID，安装版与本地版才能共享同步数据；item 创建后由商店管理密钥，后续商店包应移除 `key`。如果首包不带 `key`，商店会分配另一个 ID，现有配置需要重新导入。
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
fonts/             本地打包的 Newsreader / Instrument Serif（OFL，许可证在同目录）
icons/             扩展图标
```

## 说明

- 需要 `storage` 权限用于配置与缓存，`geolocation` 用于可选的天气自动定位，`host_permissions` 用于从任意 RSS 地址抓取内容。
- 未实现 Twitter 列表与 Are.na 板集成；当前版本以 RSS / Atom 为核心。
- ChipHell 的 RSS（取自 Best Tab Ever 配置）：`https://www.chiphell.com/forum.php?mod=rss&auth=0`
- 来源内容版权归原发布方所有；Folio 只做阅读排版，不存储全文。

## 隐私

见 [PRIVACY.md](PRIVACY.md)。
