<template>
  <div class="fade-in-up">
    <button @click="$router.push('/')" class="flex items-center gap-2 mb-6 text-sm font-medium" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回首页
    </button>

    <h1 class="text-xl font-bold mb-6" style="color:var(--text-primary)">审核管理</h1>

    <!-- Stat -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="stat-card">
        <div class="stat-icon" style="background:linear-gradient(135deg,#f59e0b,#f97316)">📋</div>
        <div><div class="stat-value">{{ list.length }}</div><div class="stat-label">待审核</div></div>
      </div>
    </div>

    <!-- Table -->
    <div style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg);overflow:hidden">
      <el-table :data="list" style="width:100%">
        <el-table-column prop="title" label="标题" min-width="120" />
        <el-table-column prop="url" label="URL" width="180">
          <template #default="{ row }">
            <a :href="row.url" target="_blank" class="text-xs truncate block" style="color:var(--primary-start)">{{ row.url }}</a>
          </template>
        </el-table-column>
        <el-table-column prop="submitter_name" label="提交者" width="100" />
        <el-table-column prop="category_name" label="分类" width="100" />
        <el-table-column prop="created_at" label="提交时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="flex gap-2">
              <button @click="review(row.id, 'approve')" class="px-3 py-1.5 rounded-lg text-xs font-medium" style="background:rgba(16,185,129,0.1);color:#10b981">通过</button>
              <button @click="openReject(row.id)" class="px-3 py-1.5 rounded-lg text-xs font-medium" style="background:rgba(239,68,68,0.1);color:#ef4444">驳回</button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-if="list.length === 0" class="text-center py-16">
      <div class="text-4xl mb-3">✅</div>
      <p class="text-sm" style="color:var(--text-muted)">暂无待审核内容</p>
    </div>

    <!-- Reject Dialog -->
    <el-dialog v-model="rejectVisible" title="驳回理由" width="420" append-to-body>
      <div class="rounded-xl p-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
        <textarea v-model="rejectComment" rows="3" placeholder="请填写驳回理由..."
          class="w-full bg-transparent outline-none text-sm resize-none" style="color:var(--text-primary)"></textarea>
      </div>
      <template #footer>
        <button @click="rejectVisible = false" class="px-4 py-2 rounded-full text-sm" style="color:var(--text-secondary)">取消</button>
        <button @click="confirmReject" class="px-4 py-2 rounded-full text-sm font-medium" style="background:rgba(239,68,68,0.1);color:#ef4444">确认驳回</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { urlApi } from '../api';
import { ElMessage } from 'element-plus';

const list = ref([]);
const rejectVisible = ref(false);
const rejectId = ref(0);
const rejectComment = ref('');

async function load() { const res = await urlApi.pending({}); list.value = res.list; }

async function review(id, action) {
  await urlApi.review(id, { action, comment: '' });
  ElMessage.success('已通过');
  load();
}

function openReject(id) {
  rejectId.value = id;
  rejectComment.value = '';
  rejectVisible.value = true;
}

async function confirmReject() {
  await urlApi.review(rejectId.value, { action: 'reject', comment: rejectComment.value });
  ElMessage.success('已驳回');
  rejectVisible.value = false;
  load();
}

onMounted(load);
</script>
