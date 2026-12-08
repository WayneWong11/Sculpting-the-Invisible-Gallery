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

`pickup.html?artwork=<24位作品ID>` 是本轮作品的等待入口。交互界面在最后一次达标声音后保留 6 秒、消散 10 秒，完全消失后再等待 6 秒，二维码与 “Scan QR Code, Save Your Work” 一同渐显。入口在作品发布之前即可访问；它只检查同一个 ID 的下载页和两张 4K 文件，全部就绪后自动跳转。原有作品页、下载链接与历史作品保持可访问。二维码出现时间与 GitHub 实际发布耗时分开计算，不能保证扫码时图片已经发布完成。

公开交互版可在工作人员设置中连接 GitHub 直接发布，无需本机预览或第三方托管后端。工作人员需提供当前会话的有效 GitHub 写入令牌；观众扫码和下载无需登录。配置步骤与协作者权限说明见主工程 README。
