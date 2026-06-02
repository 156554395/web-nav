<template>
  <div class="fade-in-up">
    <button @click="$router.push('/')" class="flex items-center gap-2 mb-6 text-sm font-medium" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回首页
    </button>

    <h1 class="text-xl font-bold mb-6" style="color:var(--text-primary)">用户管理</h1>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div><div class="stat-value">{{ users.length }}</div><div class="stat-label">用户总数</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:linear-gradient(135deg,#10b981,#34d399)">✅</div>
        <div><div class="stat-value">{{ users.filter(u => u.status === 1).length }}</div><div class="stat-label">活跃用户</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:linear-gradient(135deg,#ef4444,#f87171)">🚫</div>
        <div><div class="stat-value">{{ users.filter(u => u.status === 0).length }}</div><div class="stat-label">已禁用</div></div>
      </div>
    </div>

    <!-- Table -->
    <div style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg);overflow:hidden">
      <el-table :data="users" style="width:100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="用户名" min-width="100" />
        <el-table-column prop="email" label="邮箱" min-width="140" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <span class="px-2 py-0.5 rounded-full text-xs font-medium"
              :style="{background: row.role==='superadmin'?'rgba(239,68,68,0.1)':row.role==='admin'?'rgba(245,158,11,0.1)':'var(--bg-tag)', color: row.role==='superadmin'?'#ef4444':row.role==='admin'?'#f59e0b':'var(--text-secondary)'}"
            >{{ row.role }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <span class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full" :style="{background: row.status === 1 ? '#10b981' : '#ef4444'}"></span>
              <span class="text-xs">{{ row.status === 1 ? '正常' : '禁用' }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="注册时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <button v-if="row.role !== 'superadmin'" @click="toggleStatus(row)"
              class="px-3 py-1.5 rounded-lg text-xs font-medium"
              :style="{background: row.status === 1 ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: row.status === 1 ? '#ef4444' : '#10b981'}"
            >{{ row.status === 1 ? '禁用' : '启用' }}</button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { userApi } from '../api';
import { ElMessage, ElMessageBox } from 'element-plus';

const users = ref([]);
async function load() { users.value = await userApi.list(); }

async function toggleStatus(row) {
  const newStatus = row.status === 1 ? 0 : 1;
  await ElMessageBox.confirm(newStatus ? '确定启用该用户？' : '确定禁用该用户？', '提示');
  await userApi.toggleStatus(row.id, newStatus);
  ElMessage.success(newStatus ? '已启用' : '已禁用');
  load();
}

onMounted(load);
</script>
