<template>
  <div>
    <div class="navbar">
      <RouterLink class="back" to="/idle">‹</RouterLink>
      <span class="title">发布闲置</span>
      <span class="nav-action" @click="submit">发布</span>
    </div>

    <div class="form">
      <div class="upload-box">
        <div class="up-item">＋</div>
      </div>

      <el-input v-model="form.title" placeholder="物品名称" class="field" />
      <el-input v-model="form.price" placeholder="售价（元）" class="field" />
      <el-select v-model="form.quality" placeholder="成色" class="field">
        <el-option label="全新" value="全新" />
        <el-option label="九成新" value="九成新" />
        <el-option label="八成新" value="八成新" />
        <el-option label="五成新" value="五成新" />
      </el-select>
      <el-select v-model="form.tradeWay" placeholder="交易方式" class="field">
        <el-option label="校内面交" value="面交" />
        <el-option label="宿舍楼自取" value="自取" />
      </el-select>
      <el-input v-model="form.desc" type="textarea" rows="4" placeholder="物品描述、有无瑕疵、配件情况..." class="field" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ title: '', price: '', quality: '', tradeWay: '', desc: '' })
const submit = () => {
  if (!form.value.title.trim()) return ElMessage.warning('请填写物品名称')
  if (!form.value.price) return ElMessage.warning('请填写售价')
  ElMessage.success('闲置发布成功')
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
