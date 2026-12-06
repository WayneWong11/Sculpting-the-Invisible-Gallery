# Sculpting the Invisible Gallery

这里是生成式雕塑库的 GitHub Pages 发布文件。

完整项目、声音交互界面、作品存储 API、测试和可回溯开发历史统一保存在主工程仓库
[`WayneWong11/CMAA5016-creating-coding`](https://github.com/WayneWong11/CMAA5016-creating-coding)
的 `SculptingArtworkPickup/` 目录中。

公开部署包含相册首页以及 `/interactive/` 下的声音交互主界面。请在主工程仓库修改源码，再从主工程根目录运行：

```bash
npm run github:publish
```

本公开仓库仅作为无需账号即可访问的 GitHub Pages 发布镜像。

`pickup.html?artwork=<24位作品ID>` 是本轮作品的等待入口。交互界面在最后一次达标声音后保留 6 秒、消散 5 秒，再渐显此码。入口在作品发布之前即可访问；它只检查同一个 ID 的下载页和两张 4K 文件，全部就绪后自动跳转。原有作品页、下载链接与历史作品保持可访问。二维码出现时间与 GitHub 实际发布耗时分开计算，不能保证扫码时图片已经发布完成。
