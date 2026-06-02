<template>
  <div class="fade-in-up">
    <button @click="$router.push('/')" class="flex items-center gap-2 mb-6 text-sm font-medium" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回首页
    </button>

    <h1 class="text-xl font-bold mb-6" style="color:var(--text-primary)">审计日志</h1>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="stat-card">
        <div class="stat-icon" style="background:linear-gradient(135deg,#667eea,#764ba2)">📝</div>
        <div><div class="stat-value">{{ total }}</div><div class="stat-label">日志总数</div></div>
      </div>
    </div>

    <!-- Table -->
    <div style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg);overflow:hidden">
      <el-table :data="logs" style="width:100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="action" label="操作" width="140">
          <template #default="{ row }">
            <span class="px-2 py-0.5 rounded-full text-xs font-medium" style="background:var(--bg-tag);color:var(--text-secondary)">{{ row.action }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="操作人" width="100" />
        <el-table-column prop="target_type" label="目标类型" width="100" />
        <el-table-column prop="target_id" label="目标ID" width="80" />
        <el-table-column prop="detail" label="详情" min-width="160" show-overflow-tooltip />
        <el-table-column prop="created_at" label="时间" width="160" />
      </el-table>
    </div>

    <div class="flex justify-center mt-6" v-if="total > 50">
      <el-pagination v-model:current-page="page" :page-size="50" :total="total" layout="prev, pager, next" @current-change="load" background />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { auditApi } from '../api';

const logs = ref([]);
const page = ref(1);
const total = ref(0);

async function load() {
  const res = await auditApi.logs({ page: page.value, pageSize: 50 });
  logs.value = res.list;
  total.value = res.total;
}

onMounted(load);
</script>
