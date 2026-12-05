<template>
  <!-- 后台大屏 / 管理端：全屏宽屏布局 -->
  <router-view v-if="route.meta.board || route.meta.admin" />

  <!-- 学生端：手机容器布局 -->
  <div v-else class="phone-stage">
    <div class="phone-frame">
      <div class="statusbar"><span>9:41</span><span>📶 🔋</span></div>
      <div class="phone-screen">
        <router-view />
      </div>
      <TabBar v-if="route.meta.tab" />
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import TabBar from '@/components/TabBar.vue'

const route = useRoute()
</script>
