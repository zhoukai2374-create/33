# 考研单词 · 纸感

考研英语背单词安卓 App，设计方向 B「纸感」——暖纸底色、衬线主词、编辑部式极简。

核心循环：点卡片揭示释义 → 四档评分（斩 / 认识 / 模糊·不确定 / 忘记·不认识）。
每个词只属于三个池之一：**未背 / 已背 / 已斩**，「斩」过的词不再出现在任何学习会话中。

## 技术栈

- **UI**: React 18 + TypeScript + Vite
- **安卓壳**: Capacitor 7（`android/` 为完整的 Android Studio 工程）
- **持久化**: Capacitor Preferences（安卓上是 SharedPreferences，Web 调试时回退 localStorage）
- **发音**: `@capacitor-community/text-to-speech`（系统 TTS 引擎，英式发音）
- **字体**: Newsreader（衬线主词）/ Inter（正文）/ IBM Plex Mono（标签与数字），全部随包离线打包
- **词库**: 322 个考研高频词，含音标、词性、释义、真题例句、助记词根、词典释义、真题频次（`src/data/`）

## 本地开发（浏览器调试）

```bash
npm install
npm run dev        # 打开 http://localhost:5173，建议用手机尺寸的响应式视图
```

## 构建安卓 APK

需要本机装有 [Android Studio](https://developer.android.com/studio)（自带 SDK 与 JDK）：

```bash
npm install
npm run sync           # 构建 web 资源并同步进 android/ 工程
npm run open:android   # 在 Android Studio 中打开（或手动打开 android/ 目录）
```

然后在 Android Studio 里：**Build → Build App Bundle(s) / APK(s) → Build APK(s)**，
或连上手机直接点 ▶ Run。

命令行方式（已配好 ANDROID_HOME 时）：

```bash
cd android && ./gradlew assembleDebug
# 产物在 android/app/build/outputs/apk/debug/app-debug.apk
```

## 词库扩展

词库分四个字母段文件：`src/data/vocab-{a,b,c,d}.ts`，在 `src/data/index.ts` 中合并并按顺序分配 id。

> ⚠️ 词条 id 与用户的学习进度绑定。新增词条请**追加在各段末尾**，不要在中间插入或删除，否则老用户的进度会错位。

## 设计稿

完整设计交接文档见 `docs/design/README.md`（界面规格、设计令牌、状态机定义）。

## 暂未实现（设计稿明确的非目标）

- 真正的 SRS 间隔调度（四档评分已落库 `lastRating` / `lastReviewedAt`，可直接接 SM-2 / FSRS）
- 帐号 / 云同步 / 设置页
- 深色模式（设计定稿为 light-only）
