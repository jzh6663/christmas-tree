# 雪夜星光

完整解压后用 Chrome 或 Edge 打开 index.html。默认是 frame32 的极光雪镇。点礼物盒，约第 5.4 秒第一张照片从右下方出现，第 20 秒树顶五角星亮起。点照片查看原图，按左右键或滑动翻页，按 Esc 关闭。

## 更换音乐和照片

1. 打开同目录的 editor.html，选择音乐试听。点照片单张替换，也可整组替换、追加、排序。保留“极光雪镇”即可使用已选背景。
2. 点“导出 config.js”。用下载的文件替换根目录中同名文件，去掉浏览器自动加上的 (1) 等后缀。重新打开 index.html 预览。
3. 发布后更新时，提交新版 config.js。编辑器会在浏览器里将新选择的素材写进配置文件，不会自动上传。下次编辑前请先同步项目。
4. 默认音乐来自原站，需联网。若希望离线播放，请自行选择本地配乐。原照片仍保存在 photos 文件夹，公开发布前请确认这些内容适合公开。若不想发布旧照片，先整组替换并确认配置不再引用旧照片，再移除不用的图片。

## 手动管理独立文件

默认配置下可直接替换 photos/01.webp 至 41.webp，保持名称不变。文件较大时建议把音乐放到 music 文件夹，照片放到 photos 文件夹，在 config.js 里按顺序写相对路径。例如

~~~js
window.WINTER = {
  scene: 'original',
  music: 'music/song.mp3',
  photos: ['photos/01.webp', 'photos/02.webp', 'photos/friends.webp']
};
~~~

照片留空数组时恢复默认 15 张。scene 可设为 city 选择备用的雪山炉城。极光雪镇底图在 backgrounds/snow.jpg。文件名大小写需与路径一致。

## 上传到 GitHub Pages

将解压后的内容放在仓库 main 分支根目录，确保能直接看到 index.html。不要只上传 ZIP。无需安装依赖。editor.html 可留在本地。
在 Settings → Pages 中选择 Deploy from a branch，选择 main 和 / (root)，点击 Save。部署后访问 Pages 显示的网址并检查音乐、相册。公开之前请确认照片、配乐、角色的使用权限。

[GitHub Pages 发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 星焰版

两侧角色每 9 秒轮换一组，每组 8 位，四组循环。动画从约第 14 秒开始连续发射烟花，约第 24 秒形成手写祝福，随后落在雪地。英文花体 Merry Christmas 由 animation.js 中的矢量笔画绘制，无需安装额外字体。

## 水晶星手机版

手机和小屏窗口采用单独的底部控制栏，竖屏把角色分成左右两组排在树下。横竖屏切换时会按新窗口重新计算布局，并返回全景。点“看近景”可以主动放大。若手机的文件预览不执行脚本，请使用部署后的网址，在 Safari 或 Chrome 中打开。单文件预览与项目版均使用同一套动画代码。

## 银雪版

圣诞树由六圈银白光带、星尘、铃铛、雪花和彩球组成。开场后点“隐藏照片”可单独欣赏树身，点“显示照片”恢复照片。隐藏时仍可点“查看相册”。封面和烟花使用同一套手绘花体字。

## 白星版

六圈银白光带与照片共用 track 曲线。最底圈从右侧沿弧线滑入，树身随光带生长，约第 21 秒点亮中空白色五角星。预览视频隐藏了照片，实际网页默认显示照片。
