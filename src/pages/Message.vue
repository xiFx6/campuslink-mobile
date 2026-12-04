<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/home">‹</RouterLink>
      <span class="title">消息中心</span>
      <span class="nav-action">⋯</span>
    </div>
    <div class="tabs">
      <span v-for="t in tabs" :key="t" class="t" :class="{ active: active === t }" @click="active = t">{{ t }}</span>
    </div>

    <div class="msg-list">
      <div class="msg" v-for="m in messages" :key="m.id">
        <div class="avatar sm">{{ m.from[0] }}</div>
        <div class="m-main">
          <div class="m-top"><span class="m-name">{{ m.from }}</span><span class="m-time">{{ m.time }}</span></div>
          <div class="m-text">{{ m.text }}</div>
        </div>
        <span v-if="m.unread" class="badge-dot">{{ m.unread }}</span>
      </div>
    </div>

    <div class="sys-card">
      <div class="row"><span>🔔 点赞与收藏</span><span style="flex:1"></span><span class="nav-action">查看</span></div>
      <div class="row"><span>💬 新增评论</span><span style="flex:1"></span><span class="nav-action">查看</span></div>
      <div class="row"><span>💰 交易与订单通知</span><span style="flex:1"></span><span class="nav-action">查看</span></div>
      <div class="row"><span>🎫 活动报名与签到提醒</span><span style="flex:1"></span><span class="nav-action">查看</span></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { messages } from '@/mock'
const tabs = ['私信', '通知', '互动', '交易', '活动']
const active = ref('私信')
</script>

<style scoped>
.tabs { display: flex; gap: 20px; padding: 4px 16px 12px; }
.tabs .t { font-size: 15px; color: var(--text-3); padding-bottom: 6px; }
.tabs .t.active { color: var(--text); font-weight: 700; border-bottom: 2px solid var(--primary); }
.msg-list { background: #fff; margin: 0 16px; border-radius: var(--radius); overflow: hidden; }
.msg { display: flex; gap: 12px; padding: 14px 16px; position: relative; }
.msg + .msg { border-top: 1px solid var(--line); }
.msg .m-main { flex: 1; min-width: 0; }
.msg .m-top { display: flex; justify-content: space-between; align-items: center; }
.msg .m-name { font-size: 14px; font-weight: 600; }
.msg .m-time { font-size: 11px; color: var(--text-3); }
.msg .m-text { font-size: 13px; color: var(--text-2); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.badge-dot { position: absolute; right: 16px; top: 14px; min-width: 17px; height: 17px; border-radius: 9px; background: var(--red); color: #fff; font-size: 10px; display: flex; align-items: center; justify-content: center; padding: 0 5px; }
.sys-card { margin: 14px 16px; background: #fff; border-radius: var(--radius); overflow: hidden; }
</style>
