# 为方言地图启用高德 JS API

[现在打开地图](https://longmaogithub.github.io/geoai-dialect-atlas/)。默认使用高德官方[嵌入地图视野](https://lbs.amap.com/api/uri-api/guide/embedded-map/map-view)，无需注册或填写任何密钥。方言图层和检索可直接使用。切换到 JS API 后，拖动时由高德引擎连续更新底图，页面入口和操作保持一致。

## 1　申请 Web 端 Key

1. 登录[高德开放平台](https://lbs.amap.com/)，按页面提示注册成为开发者。进入右上角「控制台」，打开「应用管理」中的「我的应用」。
2. 选择「创建新应用」，应用名填「方言地图」，应用类型按实际的课程项目选择。
3. 在新应用下选择「添加 Key」。名称可填「方言地图网页」，服务平台选 **Web 端（JS API）**。选择 Web 服务会得到其他类型的 Key。
4. 域名白名单填写 `longmaogithub.github.io`，去掉协议、路径和末尾的斜杠。若另有独立站点，再单独填写对应的域名。
5. 在应用下查看 **Key** 和 **安全密钥**。前者会被网页使用，后者用来配置代理。安全密钥不要发到聊天、Issue、仓库或网页源代码，截图时也应遮挡。

[高德申请步骤及界面图](https://lbs.amap.com/api/javascript-api-v2/prerequisites)

## 2　把安全密钥保存在代理服务器

[GitHub Pages 是静态托管](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)，无法替网页安全保存运行时的私密参数。通过构建脚本把 GitHub Secret 写入公开 JS 也会使它可见。

如果已有学校或自己的 HTTPS 服务器，可以按[高德官方的代理配置示例](https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode)配置 Nginx。没有可用服务器时，保持第 3 步的两个参数为空就能继续使用免密钥地图。

- 在自己管理的 HTTPS 域名下设置路径 `/_AMapService/`。按官方示例去掉这个前缀，转发给固定的 `https://restapi.amap.com/`。安全密钥由服务端加入转发参数 `jscode`，从服务器私有配置读取。不要记录带密钥的请求地址。
- 限定接受本项目的 Web Key、允许的请求路径及请求速率。代理和网页分属两个域名时，在代理端允许来源 `https://longmaogithub.github.io`，并按需处理跨域预检。避免将该服务开放为任意 URL 代理。
- 本项目使用默认样式。如果以后增加高德自定义样式，按官方示例在普通路径前增加 `/_AMapService/v4/map/styles` 专用路径。

## 3　告诉网页使用哪个 Key 和服务器

打开仓库中的 [amap-base.js](../amap-base.js)，点铅笔图标，修改开头的两个空字符串。下方网址是示例，需要换成已经配置成功的 HTTPS 代理地址。

```js
window.ATLAS_AMAP = {
  webKey: "高德后台的 Web 端 Key",
  serviceHost: "https://你的代理域名/_AMapService"
};
```

`serviceHost` 的末尾是 `/_AMapService`，最后没有斜杠。此处永远不填写安全密钥。保存到 main，等 [Actions](https://github.com/longmaogithub/geoai-dialect-atlas/actions) 中对应的 Deploy static atlas 成功。

## 4　确认已启用

在首页按 Ctrl + F5。按 F12 打开「网络」面板，刷新后搜索 `webapi.amap.com/maps`。地图脚本请求应使用 v2.0，主页无第二张地图。搜索“波罗盖”，再点南京词例进行定位，检查放大和拖动是否流畅。

- 如果提示 `INVALID_USER_DOMAIN`，核对 Web 端 Key 的域名白名单和实际访问域名。
- 如果出现鉴权或跨域错误，先检查平台类型、Key 与密钥是否成对，再核对代理路径、证书与允许来源。
- 如果要恢复免密钥方式，把两个参数都改回空字符串并保存。地图数据、词汇检索和时间轴不受影响。

