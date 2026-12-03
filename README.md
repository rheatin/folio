# Folio — 每日阅读

一个自用的 Chrome 新标签页扩展（Chrome 123+）：把喜欢的 RSS / Atom 来源排成一份安静、可读的每日版面。

![Folio 新标签页](store/screenshot-1.png)

## 安装

1. 打开 `chrome://extensions`。
2. 右上角开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择本目录（`folio/`）。
4. 新开一个标签页即可看到 Folio。

> 如果你还在用 Best Tab Ever，先在同一页面停用它，避免两个扩展同时接管新标签页。
> 首次打开需要联网抓取默认来源；之后每次打开新标签页会先显示本地缓存，再在后台刷新所有栏目与天气。

## 默认栏目

| 栏目 | 来源 |
| --- | --- |
| 视觉 | Colossal、Creative Boom |
| 科技 | The Verge、Hacker News、少数派、Chiphell |
| 今日 | BBC World、The New York Times、NPR |

## 功能

- 多栏目新标签页；每栏最小 360px，放不下时横向滚动，窄屏自动纵向堆叠。
- 列表版式：头条、摘要、缩略图、来源图标与相对时间。
- 画报版式：首图 + 双列瀑布流，悬停显示标题。
- 添加 / 编辑 / 删除栏目；每栏可放多个来源。
- 栏目菜单内可直接向左/右移动（窄屏为向上/下移动），顺序会持久化。
- 来源选择：内置 28 个精选来源，支持 Feedly 搜索发现，或直接粘贴 RSS / Atom 地址。
- 每次打开新标签页都会在后台刷新所有栏目与天气；先显示本地缓存，再更新内容。
- 标题栏显示「更新于」时间；也可以手动刷新全部或单栏；部分来源失败时保留旧内容。
- 跟随系统的深浅色主题，可手动切换。
- 天气：首次使用自动请求定位（可拒绝），也可手动搜索城市；顶部直接显示天气状态、城市与温度，Open-Meteo 提供高低温。
- 所有请求都在本地扩展页发起，无自有服务端、无统计、无账号；天气、反向地理编码与来源搜索分别使用 Open-Meteo、BigDataCloud、Feedly 的公开接口。
- 来源图标通过 Google 的公开 favicon 服务加载；抓取不到时回退为字母标记。

## 同步与天气

- **配置同步**：栏目、来源、主题、天气城市写入 `chrome.storage.sync`，登录 Chrome 账号后跨设备同步；同时保留一份本地镜像，同步不可用时仍可保存。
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
