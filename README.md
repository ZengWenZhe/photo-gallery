# 📸 本地照片展示网站

一个简单优雅的照片展示网站，支持上传和浏览本地照片。

## ✨ 功能特性

- 📤 **上传照片** - 支持批量上传本地图片
- 🖼️ **网格布局** - 响应式网格展示，美观大方
- 🔍 **图片预览** - 点击图片查看大图
- ⌨️ **键盘导航** - 支持左右箭头切换，ESC关闭
- 💾 **本地存储** - 使用 localStorage 保存，无需服务器
- 🗑️ **管理功能** - 支持删除单张或清空所有
- 📱 **响应式设计** - 完美适配桌面和移动设备

## 🚀 使用方法

1. **打开网站**
   - 直接双击 `index.html` 文件
   - 或使用本地服务器（推荐）：
     ```bash
     # 使用 Python
     python -m http.server 8000

     # 使用 Node.js
     npx http-server -p 8000
     ```

2. **上传照片**
   - 点击"选择图片"按钮
   - 选择一张或多张图片
   - 图片会自动显示在网格中

3. **浏览图片**
   - 点击任意图片查看大图
   - 使用左右箭头切换图片
   - 点击背景或按 ESC 关闭预览

4. **管理图片**
   - 点击"删除"按钮移除单张图片
   - 点击"清空所有"按钮清除所有图片

## 📋 技术栈

- HTML5
- CSS3 (Grid + Flexbox)
- 原生 JavaScript (无依赖)
- localStorage API

## ⚙️ 配置说明

在 `app.js` 中可以调整以下配置：

```javascript
const MAX_IMAGES = 200;        // 最大图片数量
const DEMO_COUNT = 10;         // 演示图片数量
const AUTO_DEMO_WHEN_EMPTY = true;  // 空状态时自动加载演示图片
```

## 📏 限制

- 最大支持 200 张图片
- 数据存储在浏览器 localStorage，受浏览器容量限制（通常 5-10MB）
- 图片以 Base64 格式存储，上传过多大图片可能超出容量

## 🎯 浏览器支持

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## 📄 许可证

MIT License

---

Made with ❤️ by Cursor
