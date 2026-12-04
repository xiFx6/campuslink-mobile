# 园集 CampusLink · 校园综合服务平台（移动端原型）

校园实名社交 + 闲置物品循环经济 + 校园文创生态平台 + 社团活动 + 综合数据大屏，Vue3 + Vite 移动端前端原型。

## 技术栈

- Vue 3（`<script setup>` 组合式 API）
- Vue Router 4（路由懒加载）
- Element Plus（表单 / 按钮 / 输入框组件）
- Vite 5

## 本地运行

环境要求：Node.js 18 及以上（推荐 20 LTS）。

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务（浏览器自动打开 http://localhost:5173）
npm run dev

# 3. 打包生产版本
npm run build

# 4. 预览打包产物
npm run preview
```

## 页面清单

### 学生端（手机布局，底部导航）

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/login` | 登录 & 实名认证 | 学号 + 校园统一认证，实名核验后解锁功能 |
| `/home` | 首页聚合流 | 搜索、运营 Banner、四宫格入口、圈子/闲置/文创/活动混流，悬浮「＋」发布 |
| `/circle` | 校园圈子 | 推荐/关注/我的，专属圈子，图文/动态/投票帖 |
| `/idle` | 闲置集市 | 双列商品流、成色与地点标签、求购区 |
| `/crowdfund` | 文创众筹 | 众筹进度、支持档位、达标制作 |
| `/activity` | 社团活动 | 讲座/赛事/招新/团建分类，报名名额 |
| `/message` | 消息中心 | 私信、通知、互动、交易、活动提醒 |
| `/profile` | 个人中心 | 实名信息、数据概览、功能菜单 |

### 详情页

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/post/:id` | 帖子详情 | 正文、图片、投票、评论区、发表评论 |
| `/idle/:id` | 闲置详情 | 商品描述、卖家信誉、私聊 / 标记想要 |
| `/crowdfund/:id` | 众筹详情 | 进度、档位单选、立即支持 |
| `/activity/:id` | 活动详情 | 活动信息、报名、签到码 |

### 发布表单页

| 路由 | 页面 |
| --- | --- |
| `/publish/post` | 发布圈子帖子（图文 / 投票 / 问答） |
| `/publish/idle` | 发布闲置 |
| `/publish/crowdfund` | 发起文创众筹（档位设置） |
| `/publish/activity` | 创建社团活动 |

### 后台端

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/board` | 综合数据大屏 | 核心指标、7 日趋势、学院排行、搜索词云、圈子/活动/文创榜单、实时动态滚动 |

## 目录结构

```
campuslink-mobile/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.js                 # 入口：挂载 Vue / Router / ElementPlus
    ├── App.vue                 # 布局壳：手机容器 + 底部导航 / 大屏全屏
    ├── mock.js                 # 原型 Mock 数据（后续替换为接口）
    ├── router/index.js         # 路由配置
    ├── components/
    │   └── TabBar.vue          # 学生端底部导航
    ├── assets/css/global.css   # 全局样式与设计变量
    └── pages/                  # 各页面组件（见上表）
```

## 说明

- 当前数据均为前端 Mock，集中在 `src/mock.js`，后续对接后端接口时替换为请求即可。
- 大屏为宽屏投屏布局，学生端在手机容器内展示；桌面浏览器预览时手机框居中，真机访问自动全屏。
