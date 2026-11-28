# 🦫 Beaver IM - Desktop Instant Messaging Client

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-3.0.4-blue.svg)](package.json)
[![Electron](https://img.shields.io/badge/Electron-44.x-green.svg)](https://electronjs.org/)
[![Vue](https://img.shields.io/badge/Vue-3.x-brightgreen.svg)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![QQ Groups](https://img.shields.io/badge/QQ_Groups-1013328597%2B-blue.svg)](https://qm.qq.com/q/82rbf7QBzO)

> 🚀 **Modern Desktop Instant Messaging Application** - Built with Electron + Vue3 + TypeScript, providing a complete, self-contained core IM desktop experience for Windows/macOS/Linux.
>
> **Core Closed Loop**: `beaver-desktop` paired with [beaver-server](https://github.com/beaver-im/beaver-server) forms a complete, runnable IM closed loop. `beaver-desktop-package/` (`ai` / `online`) and `beaver-server-package/` are **independent, optional value-added capability packs / services**—core IM works normally without them.

**Current Version: [3.0.4](package.json)** (see [`package.json`](package.json) and [`VERSION`](VERSION))

[English](README_EN.md) | [中文](README.md)

---

## ✨ Core Features

- 🔐 **Account Login** - Password login and QR code login
- 💬 **Instant Messaging** - Private/group chat with text, voice, Markdown, images, video, emojis, forward and reply
- 👥 **Group Features** - Create groups and manage group assistants (Webhook bots)
- 🤝 **Friends & Social** - Friend requests, profile management, and Moments feed
- 📞 **Audio/Video Calls** - Voice and video calls in private and group chats
- 🖥️ **Desktop Experience** - System tray, keyboard shortcuts, screenshot tool, account and storage settings
- 🔄 **Real-time Sync** - WebSocket keeps messages consistent across desktop and mobile

## 🛠️ Technology Stack

- **Electron** 44 - Cross-platform desktop application
- **Vue 3** + **Vite** + **TypeScript** - Frontend rendering and tooling
- **Pinia** + **Vue Router** - State management and routing
- **SQLite** + **Drizzle ORM** - Local message and conversation storage
- **WebSocket** - Real-time message delivery
- **LiveKit** - Audio and video calls (paired with optional `beaver-server-call`)

## 📱 Feature Showcase

### 🔐 User Authentication
<div align="center">
  <img src="./static/desktop/登录-密码登录.png" width="300" alt="Password Login"/>
  <img src="./static/desktop/登录-扫码登录.png" width="300" alt="QR Code Login"/>
</div>

### 💬 Chat Features
<div align="center">
  <img src="./static/desktop/message.png" width="300" alt="Message Interface"/>
  <img src="./static/desktop/聊天-语音.png" width="300" alt="Voice Message"/>
  <img src="./static/desktop/聊天-markdown.png" width="300" alt="Markdown Message"/>
  <img src="./static/desktop/private-detail.png" width="300" alt="Private Chat Details"/>
  <img src="./static/desktop/group-detail.png" width="300" alt="Group Chat Details"/>
  <img src="./static/desktop/image.png" width="300" alt="Image Preview"/>
  <img src="./static/desktop/video.png" width="300" alt="Video Preview"/>
  <img src="./static/desktop/emoji-store.png" width="300" alt="Emoji Store"/>
  <img src="./static/desktop/emoji-favorites.png" width="300" alt="Favorite Emojis"/>
  <img src="./static/desktop/forward.png" width="300" alt="Forward Message"/>
  <img src="./static/desktop/reply.png" width="300" alt="Reply Message"/>
  <img src="./static/desktop/multi-select.png" width="300" alt="Multi-select Messages"/>
  <img src="./static/desktop/call.png" width="300" alt="Audio/Video Call"/>
</div>

### 👥 Group Features
<div align="center">
  <img src="./static/desktop/create-group.png" width="300" alt="Create Group"/>
  <img src="./static/desktop/群助手-列表.png" width="300" alt="Group Assistant List"/>
  <img src="./static/desktop/群助手-添加群助手.png" width="300" alt="Add Group Assistant"/>
</div>

### 👥 Friend Management
<div align="center">
  <img src="./static/desktop/friend-list.png" width="300" alt="Friend List"/>
  <img src="./static/desktop/friend-detail.png" width="300" alt="Friend Details"/>
  <img src="./static/desktop/friend-verify.png" width="300" alt="Friend Request"/>
</div>

### 📸 Moments
<div align="center">
  <img src="./static/desktop/朋友圈-主页.png" width="300" alt="Moments Feed"/>
  <img src="./static/desktop/朋友圈-发布朋友圈.png" width="300" alt="Post Moment"/>
  <img src="./static/desktop/朋友圈-详情内容.png" width="300" alt="Moment Details"/>
  <img src="./static/desktop/朋友圈-点赞.png" width="300" alt="Like"/>
  <img src="./static/desktop/朋友圈-评论.png" width="300" alt="Comment"/>
</div>

### 👤 Profile
<div align="center">
  <img src="./static/desktop/profile-edit.jpg" width="300" alt="Edit Profile"/>
</div>

### ⚙️ System Features
<div align="center">
  <img src="./static/desktop/about.png" width="300" alt="About Page"/>
  <img src="./static/desktop/设置-检查更新.png" width="300" alt="Check for Updates"/>
  <img src="./static/desktop/设置-快捷键.png" width="300" alt="Keyboard Shortcuts"/>
  <img src="./static/desktop/设置-账号与存储.png" width="300" alt="Account & Storage"/>
</div>

## 🔗 Related Projects

All repositories live under the GitHub `beaver-im` organization. **Core clients and `beaver-server` form a complete IM closed loop**; `beaver-desktop-package/` and `beaver-server-package/` are **independent, optional value-added capability packs / services**.

| Group | Project | Repository | Description |
|-------|---------|------------|-------------|
| **Core** | beaver-desktop | [GitHub](https://github.com/beaver-im/beaver-desktop) | Desktop core (Electron, this repo) |
| | beaver-flutter | [GitHub](https://github.com/beaver-im/beaver-flutter) | Mobile (Flutter, recommended) |
| | beaver-server | [GitHub](https://github.com/beaver-im/beaver-server) | Core backend microservices (self-contained closed loop) |
| **Portals / SDK / Docs** | beaver-manager | [GitHub](https://github.com/beaver-im/beaver-manager) | Admin management system |
| | beaver-open | [GitHub](https://github.com/beaver-im/beaver-open) | Open platform web portal |
| | beaver-oauth | [GitHub](https://github.com/beaver-im/beaver-oauth) | OAuth authorization portal |
| | beaver-sdk | [GitHub](https://github.com/beaver-im/beaver-sdk) | JS SDK & OpenClaw adapter |
| | beaver-docs | [GitHub](https://github.com/beaver-im/beaver-docs) | Official documentation site |
| **Optional Desktop Packs** | beaver-desktop-ai | [GitHub](https://github.com/beaver-im/beaver-desktop-ai) | External desktop AI pack (optional) |
| (`beaver-desktop-package`) | beaver-desktop-online | [GitHub](https://github.com/beaver-im/beaver-desktop-online) | External desktop online-docs pack (optional) |
| **Optional Server Add-ons** | beaver-server-package | [beaver-server-ai](https://github.com/beaver-im/beaver-server-ai) · [backend](https://github.com/beaver-im/beaver-server-backend) · [call](https://github.com/beaver-im/beaver-server-call) · [observability](https://github.com/beaver-im/beaver-server-observability) · [online](https://github.com/beaver-im/beaver-server-online) · [open](https://github.com/beaver-im/beaver-server-open) · [social](https://github.com/beaver-im/beaver-server-social) | Optional standalone services (core IM works without them) |
## 📚 Documentation & Help

- 📖 **Detailed Documentation**: [Beaver IM Docs](https://wsrh8888.github.io/beaver-docs/)
- 📝 **Changelog**: [CHANGELOG.md](CHANGELOG.md)
- 🎥 **Video Tutorial**: [Bilibili Tutorial](https://www.bilibili.com/video/BV1HrrKYeEB4/)
- 💬 **QQ Groups**:
  - [1013328597](https://qm.qq.com/q/82rbf7QBzO) - Group 1
  - [1044762885](https://qm.qq.com/q/82rbf7QBzO) - Group 2
  - [1003121259](https://qm.qq.com/q/82rbf7QBzO) - Group 3

## ⭐ Support Project

If this project helps you, please give us a ⭐ Star!

## ☕ Buy Me a Coffee

If this project helps you, welcome to buy me a coffee ☕

<div align="center">
  <img src="./static/sponsor/wechat.jpg" width="200" alt="WeChat Sponsor Code"/>
  <img src="./static/sponsor/zhifubao.jpg" width="200" alt="Alipay Sponsor Code"/>
</div>

## 📄 License & Legal Disclaimer

This project is licensed under the [MIT License](LICENSE) — see [LICENSE](LICENSE).

**Summary:**

- Closed-source self-use and re-open-sourcing derivatives are free if you keep the root `LICENSE` and show About attribution when deployed (Based on Beaver IM + repo link)
- Closed-source delivery to third parties, removing About, or running a paid IM SaaS requires a commercial license (written contract)
- **Do not delete or alter `LICENSE`**, whether paid or free

Full disclaimer & attribution: [LEGAL.md](LEGAL.md)  
Commercial product lines & pricing: [Copyright & Commercial Licensing](https://wsrh8888.github.io/beaver-docs/community/license.html)  
Contact: [751135385@qq.com](mailto:751135385@qq.com)

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=beaver-im/beaver-desktop&type=Date)](https://star-history.com/#beaver-im/beaver-desktop&Date)
