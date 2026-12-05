<template>
  <div>
    <div class="me-head">
      <div class="me-top">
        <div class="avatar">刘</div>
        <div class="me-info">
          <div class="name">刘同学 <span class="verify">✓ 已实名</span></div>
          <div class="college">计算机学院 · 2024级 · 六班班长</div>
        </div>
      </div>
      <div class="me-bio">喜欢篮球与摄影，随缘淘好物，支持校友原创作品 ✨</div>
      <div class="me-tags"><span class="tag gray">#考研互助</span><span class="tag gray">#篮球</span><span class="tag gray">#摄影</span></div>
    </div>

    <div class="stats">
      <div class="stat"><b>12</b><span>发帖</span></div>
      <div class="stat"><b>5</b><span>闲置</span></div>
      <div class="stat"><b>3</b><span>支持文创</span></div>
      <div class="stat"><b>8</b><span>参与活动</span></div>
    </div>

    <div class="menu">
      <div class="row"><span class="ico">📝</span>我的发布<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row"><span class="ico">⭐</span>我的收藏<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row"><span class="ico">📦</span>我的交易 / 订单<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row"><span class="ico">🎁</span>我支持的文创项目<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row"><span class="ico">📅</span>我的活动报名<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row"><span class="ico">🛡️</span>实名认证与隐私<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row"><span class="ico">⚙️</span>设置<span style="flex:1"></span><span class="arrow">›</span></div>
    </div>

    <div class="menu">
      <div class="row" @click="$router.push('/board')"><span class="ico">📊</span>管理后台 · 数据大屏（演示入口）<span style="flex:1"></span><span class="arrow">›</span></div>
      <div class="row" @click="$router.push('/admin')"><span class="ico">🛠</span>管理端 · 帖子管理（需登录）<span style="flex:1"></span><span class="arrow">›</span></div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.me-head { padding: 18px 20px 20px; }
.me-top { display: flex; gap: 16px; align-items: center; }
.me-top .avatar { width: 64px; height: 64px; font-size: 24px; }
.me-info { flex: 1; }
.me-info .name { font-size: 19px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.me-info .college { font-size: 12px; color: var(--text-2); margin-top: 5px; }
.verify { font-size: 10px; background: #E8F8EE; color: var(--green); padding: 2px 8px; border-radius: 8px; }
.me-bio { font-size: 13px; color: var(--text-2); margin-top: 12px; line-height: 1.6; }
.me-tags { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.stats { display: flex; background: #fff; margin: 0 16px 16px; border-radius: var(--radius); padding: 16px 0; }
.stat { flex: 1; text-align: center; }
.stat b { font-size: 19px; display: block; }
.stat span { font-size: 11px; color: var(--text-3); margin-top: 4px; }
.menu { background: #fff; margin: 0 16px 16px; border-radius: var(--radius); overflow: hidden; }
.menu .row { font-size: 14px; cursor: pointer; }
.menu .row .ico { width: 30px; height: 30px; border-radius: 10px; background: #F4F6FB; display: flex; align-items: center; justify-content: center; }
.menu .row .arrow { color: var(--text-3); }
</style>
