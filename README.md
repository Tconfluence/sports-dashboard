# 赛事中枢

**v1.7.2** · 单文件体育赛事看板，源码按功能拆分维护。双击 `index.html` 即可运行，也可访问 GitHub Pages 在线版：<https://tconfluence.github.io/sports-dashboard/>。

涵盖五大足球联赛、欧冠 / 欧联、国家队、NBA、德甲乒乓球（TTBL）、斯诺克和天气。支持关注球队、赛程浏览、实时比分、NBA 球队荣誉统计及球员薪资信息。

数据来自 ESPN、FIFA、TTBL 官方公开数据和 wttr.in，仅供个人学习与观赛参考；赛事名称、队徽和相关数据权利归原权利方所有。

## 源码与构建产物

`src/` 保存拆分源码；`dist/index.html` 和仓库根目录 `index.html` 是构建后的独立页面。GitHub Pages 从根目录读取 `index.html`。

## 源码布局

- `src/index.template.html`：页面结构
- `src/css/dashboard.css`：样式
- `src/js/00-core-data.js`：共享映射与基础常量
- `src/js/01-snooker.js`：斯诺克快照
- `src/js/02-data-and-shared-formatters.js`：NBA 薪资快照、联赛赛季与日期格式化
- `src/js/03-shared-services.js`：时间、天气、网络与通用数据处理
- `src/js/04-football.js`：足球联赛和欧战
- `src/js/05-national-teams.js`：意大利国家队与 U17
- `src/js/06-nba.js`：NBA
- `src/js/07-ttbl.js`：TTBL
- `src/js/08-app.js`：页面事件、分区加载和刷新调度

脚本片段以经典脚本的词法作用域共享全局常量，因此构建器会按编号顺序合并并嵌入 HTML。避免直接用 `file://` 加载拆分后的脚本，以保留单文件看板的跨浏览器兼容性。

## 构建

需要 Python 3，不需要第三方包：

```powershell
py build.py
py build.py --output "D:\HuaweiMoveData\Users\HuangJunyan\Desktop\index.html"
```

默认构建会同时更新 `dist/index.html` 与根目录 `index.html`；指定 `--output` 时只生成到该路径。构建不需要第三方依赖。

可选的本机服务会在 `127.0.0.1` 提供看板，并将 TTBL 请求转发到只读白名单，使用 30 秒本地缓存：

```powershell
py build.py
py server.py
```

然后打开 `http://127.0.0.1:8765/`。直接双击桌面单文件仍可使用公共代理回退；选择本机服务时，TTBL 请求优先走本机适配器。

`backups/index.v1.6.8.original.html` 是本地修改前的原件备份，不随代码发布。

直接双击单文件时，TTBL 实时数据通过公共 CORS 代理读取；代理会看到请求来源和目标站点。使用本机服务则优先走本机的 TTBL 白名单代理。代理不可用时页面会标出快照日期并显示可用的备用数据。

关注提醒由用户主动点击开启，并需要浏览器授予通知权限。单文件只在页面打开期间检查已加载分区的赛程；浏览器处于后台时提醒时间可能受浏览器节流影响。

## License

MIT，详见 [LICENSE](LICENSE)。
