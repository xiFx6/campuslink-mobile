<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/activity">‹</RouterLink>
      <span class="title">创建社团活动</span>
      <span class="nav-action" @click="submit">提交审核</span>
    </div>

    <div class="form">
      <div class="upload-box"><div class="up-item">＋</div></div>

      <el-input v-model="form.title" placeholder="活动名称" class="field" />
      <el-input v-model="form.org" placeholder="主办社团" class="field" />
      <el-input v-model="form.time" placeholder="活动时间，如 12月05日 19:00" class="field" />
      <el-input v-model="form.place" placeholder="活动地点" class="field" />
      <el-input v-model="form.maxNum" placeholder="报名上限人数" class="field" />
      <el-select v-model="form.type" placeholder="活动类型" class="field">
        <el-option label="讲座" value="讲座" />
        <el-option label="赛事" value="赛事" />
        <el-option label="招新" value="招新" />
        <el-option label="团建" value="团建" />
      </el-select>
      <el-input v-model="form.desc" type="textarea" rows="4" placeholder="活动简介、面向人群、注意事项" class="field" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ title: '', org: '', time: '', place: '', maxNum: '', type: '', desc: '' })
const submit = () => {
  if (!form.value.title.trim()) return ElMessage.warning('请填写活动名称')
  if (!form.value.time) return ElMessage.warning('请填写活动时间')
  ElMessage.success('活动已提交，等待管理员审核')
  router.back()
}
</script>

<style scoped>
.form { padding: 16px; }
.upload-box { display: flex; gap: 10px; margin-bottom: 14px; }
.up-item { width: 76px; height: 76px; border-radius: 14px; background: #F4F6FB; display: flex; align-items: center; justify-content: center; font-size: 26px; color: var(--text-3); }
.field { margin-bottom: 14px; }
.field :deep(.el-select) { width: 100%; }
</style>
