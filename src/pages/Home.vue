<template>
  <div>
    <div class="top">
      <div class="brand">
        <h1>园集<span>CampusLink</span></h1>
        <RouterLink class="bell" to="/message">🔔</RouterLink>
      </div>
      <div class="search">🔍 搜圈子、闲置好物、文创项目、社团活动</div>
    </div>

    <div class="banner">
      <b>秋季社团招新季 · 文创上新周</b>
      <p>加入感兴趣的圈子，淘好物，支持校友原创设计</p>
    </div>

    <div class="entry-grid">
      <RouterLink class="entry" to="/circle"><div class="eico">💬</div><div class="ename">校园圈子</div></RouterLink>
      <RouterLink class="entry" to="/idle"><div class="eico">📦</div><div class="ename">闲置集市</div></RouterLink>
      <RouterLink class="entry" to="/crowdfund"><div class="eico">🎁</div><div class="ename">文创众筹</div></RouterLink>
      <RouterLink class="entry" to="/activity"><div class="eico">📅</div><div class="ename">社团活动</div></RouterLink>
    </div>

    <!-- 圈子帖（数据来自 @/mock/postMock） -->
    <div class="feed-card" v-for="p in posts" :key="p.id" @click="go('/post/' + p.id)">
      <div class="feed-head">
        <img v-if="p.author.avatar" class="avatar sm" :src="p.author.avatar" :alt="p.author.name" />
        <div v-else class="avatar sm">{{ p.author.name?.[0] }}</div>
        <div class="meta"><b>{{ p.author.name }}</b><span>{{ p.createdAt }}</span></div>
        <span class="tag">圈子</span>
      </div>
      <div class="feed-text">{{ p.title }}，{{ p.content }}</div>
      <div class="post-imgs" :class="`n${Math.min(p.images.length, 5)}`" v-if="p.images.length">
        <el-image
          v-for="(img, i) in p.images"
          :key="i"
          class="ph"
          :src="img"
          :preview-src-list="p.images"
          :initial-index="i"
          fit="cover"
          preview-teleported
          hide-on-click-modal
          @click.stop
        />
      </div>
      <div class="feed-foot">
        <span class="like" :class="{ liked: p.liked }" @click.stop="handleLike(p.id)">👍 {{ p.likeCount }}</span>
        <span>💬 {{ p.commentCount }}</span>
      </div>
    </div>

    <!-- 闲置 -->
    <div class="feed-card" @click="go('/idle/1')">
      <div class="feed-head">
        <div class="avatar sm">赵</div>
        <div class="meta"><b>赵同学</b><span>东校区 · 可自提</span></div>
        <span class="tag orange">闲置</span>
      </div>
      <div class="feed-text">九成新《数据结构》教材 + 笔记，考研上岸出，附赠期末重点讲义</div>
      <div class="feed-imgs single"><div class="ph warm"></div></div>
      <div class="feed-foot">
        <span class="price">¥ 28</span><span style="flex:1"></span>
        <span>👍 15</span><span>💬 8</span>
      </div>
    </div>

    <!-- 文创众筹 -->
    <div class="feed-card" @click="go('/crowdfund/1')">
      <div class="feed-head">
        <div class="avatar sm">校</div>
        <div class="meta"><b>校徽文创设计组</b><span>艺术与设计学院 · 学生团队</span></div>
        <span class="tag green">文创众筹</span>
      </div>
      <div class="feed-text">《四季园·校园光影》明信片套装，收录主楼、银杏道、图书馆夜景 12 张插画</div>
      <div class="progress"><i style="width:72%"></i></div>
      <div class="feed-foot">
        <span>已筹 ¥3,600 / 目标 ¥5,000</span><span style="flex:1"></span><span>186人支持</span>
      </div>
    </div>

    <!-- 活动 -->
    <div class="feed-card" @click="go('/activity/1')">
      <div class="feed-head">
        <div class="avatar sm">篮</div>
        <div class="meta"><b>篮球协会</b><span>体育馆 · 周五 18:30</span></div>
        <span class="tag">活动</span>
      </div>
      <div class="feed-text">新生篮球友谊赛报名中！分学院组队，现场提供饮用水与裁判，欢迎观赛助威 🏀</div>
      <div class="feed-imgs single"><div class="ph purple"></div></div>
      <div class="feed-foot"><span>👥 已报名 52/80</span><span style="flex:1"></span><span>💬 12</span></div>
    </div>

    <!-- 发布选择弹层 -->
    <div v-if="sheetShow" class="mask" @click="sheetShow = false">
      <div class="sheet" @click.stop>
        <div class="sheet-title">选择发布类型</div>
        <div class="sheet-options">
          <div class="opt" @click="pub('/publish/post')"><span class="o-ico">💬</span>发圈子帖子</div>
          <div class="opt" @click="pub('/publish/idle')"><span class="o-ico">📦</span>发布闲置</div>
          <div class="opt" @click="pub('/publish/crowdfund')"><span class="o-ico">🎁</span>发起文创众筹</div>
          <div class="opt" @click="pub('/publish/activity')"><span class="o-ico">📅</span>创建社团活动</div>
        </div>
        <button class="sheet-cancel" @click="sheetShow = false">取消</button>
      </div>
    </div>

    <button class="plus-fab" @click="sheetShow = true">＋</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPosts, toggleLike } from '@/mock/postMock'

const router = useRouter()
const sheetShow = ref(false)
const go = (p) => router.push(p)
const pub = (p) => { sheetShow.value = false; router.push(p) }

const posts = ref([])

/** 首页只放最新 1 条圈子帖（保留原来硬编码 1 条的条数限制） */
const loadPosts = async () => {
  try {
    const { list } = await getPosts({ page: 1, pageSize: 100 })
    posts.value = list.slice(0, 1)
  } catch (e) {
    ElMessage.error('加载失败，请稍后再试')
  }
}

onMounted(loadPosts)

const handleLike = async (id) => {
  try {
    await toggleLike(id)
    await loadPosts()
  } catch (e) {
    ElMessage.error('操作失败，请稍后再试')
  }
}
</script>

<style scoped>
.top { padding: 8px 16px 0; }
.brand { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.brand h1 { font-size: 22px; }
.brand h1 span { color: var(--primary); }
.bell { width: 36px; height: 36px; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 17px; }
.banner {
  margin: 0 16px 16px; height: 120px; border-radius: 18px;
  background: linear-gradient(120deg, #4F7CFF, #7FA8FF 60%, #A8C4FF);
  display: flex; flex-direction: column; justify-content: center; padding: 0 22px; color: #fff;
}
.banner b { font-size: 18px; letter-spacing: 1px; }
.banner p { font-size: 12px; opacity: .9; margin-top: 6px; }
.entry-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 0 16px 16px; }
.entry { background: #fff; border-radius: 16px; padding: 14px 0; text-align: center; }
.entry .eico { font-size: 24px; }
.entry .ename { font-size: 12px; margin-top: 6px; }

.feed-card { margin: 0 16px 14px; background: #fff; border-radius: var(--radius); padding: 14px; cursor: pointer; }
.feed-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.feed-head .meta { flex: 1; }
.feed-head .meta b { font-size: 14px; display: block; }
.feed-head .meta span { font-size: 11px; color: var(--text-3); }
.feed-text { font-size: 14px; line-height: 1.6; margin-bottom: 10px; }
.feed-imgs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
.feed-imgs .ph { aspect-ratio: 1; }
.feed-imgs.single { grid-template-columns: 1fr; }
.feed-imgs.single .ph { aspect-ratio: 16/10; }

/* 圈子帖图片：与 Circle.vue 完全同一套朋友圈式布局 */
.post-imgs { display: grid; gap: 6px; margin-top: 8px; }
.post-imgs.n1 { grid-template-columns: 1fr; width: 66%; }
.post-imgs.n1 .ph { aspect-ratio: 4 / 3; }
.post-imgs.n2 { grid-template-columns: repeat(2, 1fr); width: 66%; }
.post-imgs.n2 .ph { aspect-ratio: 1; }
.post-imgs.n3 { grid-template-columns: repeat(3, 1fr); }
.post-imgs.n3 .ph { aspect-ratio: 1; }
.post-imgs.n4 { grid-template-columns: repeat(2, 1fr); width: 66%; }
.post-imgs.n4 .ph { aspect-ratio: 1; }
.post-imgs.n5 { grid-template-columns: repeat(3, 1fr); }
.post-imgs.n5 .ph { aspect-ratio: 1; }

.post-imgs .ph {
  display: block;
  width: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.feed-foot { display: flex; gap: 22px; font-size: 12px; color: var(--text-3); }
.feed-foot .like { cursor: pointer; }
.feed-foot .liked { color: var(--primary); font-weight: 600; }
.price { color: var(--red); font-weight: 700; font-size: 16px; }
.progress { height: 8px; background: #F1F3F7; border-radius: 4px; overflow: hidden; margin: 8px 0; }
.progress i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #4F7CFF, #7FA8FF); }

.plus-fab {
  position: absolute; right: 18px; bottom: 92px; width: 52px; height: 52px; border-radius: 18px;
  background: var(--primary); color: #fff; font-size: 26px; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 10px 22px rgba(79,124,255,.4); z-index: 15;
}
.mask { position: absolute; inset: 0; background: rgba(0,0,0,.4); z-index: 30; display: flex; align-items: flex-end; }
.sheet { width: 100%; background: #fff; border-radius: 24px 24px 0 0; padding: 18px 16px 20px; }
.sheet-title { text-align: center; font-size: 15px; font-weight: 700; margin-bottom: 16px; }
.sheet-options { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.opt { text-align: center; font-size: 12px; color: var(--text); }
.opt .o-ico { display: block; width: 52px; height: 52px; margin: 0 auto 8px; border-radius: 16px; background: #F4F6FB; display: flex; align-items: center; justify-content: center; font-size: 24px; }
.sheet-cancel { width: 100%; height: 44px; margin-top: 16px; border-radius: 22px; background: #F1F3F7; font-size: 15px; color: var(--text-2); }
</style>
