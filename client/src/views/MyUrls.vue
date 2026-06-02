<template>
  <div class="fade-in-up">
    <button @click="$router.push('/')" class="flex items-center gap-2 mb-6 text-sm font-medium" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回首页
    </button>

    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold" style="color:var(--text-primary)">我的提交</h1>
      <router-link to="/submit">
        <button class="btn-gradient text-xs" style="padding:8px 20px">
          <el-icon class="mr-1"><Plus /></el-icon> 提交新网址
        </button>
      </router-link>
    </div>

    <!-- Card List -->
    <div class="space-y-3 stagger">
      <div v-for="item in list" :key="item.id"
        class="p-4 sm:p-5 flex items-center gap-4 transition-all"
        style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg)"
      >
        <span class="text-2xl flex-shrink-0">{{ item.icon || '🌐' }}</span>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <h3 class="font-semibold text-sm truncate" style="color:var(--text-primary)">{{ item.title }}</h3>
            <span class="flex items-center">
              <span class="status-dot" :class="item.status"></span>
              <span class="text-xs font-medium" :style="{color: item.status==='approved'?'#10b981':item.status==='rejected'?'#ef4444':'#f59e0b'}">
                {{ item.status === 'approved' ? '通过' : item.status === 'rejected' ? '驳回' : '待审' }}
              </span>
            </span>
          </div>
          <a :href="item.url" target="_blank" class="text-xs truncate block mt-0.5" style="color:var(--text-muted)">{{ item.url }}</a>
          <span class="text-xs mt-1 inline-block" style="color:var(--text-muted)">{{ item.category_name }}</span>
          <p v-if="item.review_comment" class="text-xs mt-1" style="color:var(--text-secondary)">审核意见：{{ item.review_comment }}</p>
        </div>
        <div class="flex gap-2 flex-shrink-0">
          <button @click="editUrl(item)" class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style="background:var(--bg-tag);color:var(--text-secondary)">
            编辑
          </button>
          <el-popconfirm title="确定删除？" @confirm="deleteUrl(item.id)">
            <template #reference>
              <button class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style="background:rgba(239,68,68,0.1);color:#ef4444">删除</button>
            </template>
          </el-popconfirm>
        </div>
      </div>

      <div v-if="list.length === 0" class="text-center py-16">
        <div class="text-4xl mb-3">📭</div>
        <p class="text-sm" style="color:var(--text-muted)">暂无提交记录</p>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex justify-center mt-6" v-if="total > pageSize">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="prev, pager, next" @current-change="load" background />
    </div>

    <!-- Edit Dialog -->
    <el-dialog v-model="editVisible" title="编辑网址" width="480" :close-on-click-modal="false" append-to-body>
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">标题</label>
          <div class="flex items-center gap-2 rounded-xl px-4 py-2.5" style="background:var(--bg-input);border:1px solid var(--border-light)">
            <input v-model="editForm.title" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">URL</label>
          <div class="flex items-center gap-2 rounded-xl px-4 py-2.5" style="background:var(--bg-input);border:1px solid var(--border-light)">
            <input v-model="editForm.url" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">描述</label>
          <textarea v-model="editForm.description" rows="3" class="w-full rounded-xl px-4 py-2.5 text-sm outline-none resize-none" style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)"></textarea>
        </div>
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">分类</label>
          <div class="flex flex-wrap gap-2">
            <span v-for="c in cats" :key="c.id" class="pill" :class="{active: editForm.category_id === c.id}" @click="editForm.category_id = c.id">{{ c.icon }} {{ c.name }}</span>
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">标签</label>
          <div class="flex items-center gap-2 rounded-xl px-4 py-2.5" style="background:var(--bg-input);border:1px solid var(--border-light)">
            <input v-model="editForm.tagsStr" placeholder="逗号分隔" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
          </div>
        </div>
      </div>
      <template #footer>
        <button @click="editVisible = false" class="px-5 py-2 rounded-full text-sm" style="color:var(--text-secondary)">取消</button>
        <button @click="saveEdit" class="btn-gradient text-sm" style="padding:8px 24px">保存（重新审核）</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { urlApi, categoryApi } from '../api';
import { ElMessage } from 'element-plus';

const list = ref([]);
const cats = ref([]);
const page = ref(1);
const pageSize = 20;
const total = ref(0);
const editVisible = ref(false);
const editForm = reactive({ id: 0, title: '', url: '', description: '', category_id: null, tagsStr: '' });

async function load() {
  const res = await urlApi.mine({ page: page.value, pageSize });
  list.value = res.list; total.value = res.total;
}

function editUrl(row) {
  editForm.id = row.id;
  editForm.title = row.title;
  editForm.url = row.url;
  editForm.description = row.description;
  editForm.category_id = row.category_id;
  try { editForm.tagsStr = JSON.parse(row.tags).join(', '); } catch { editForm.tagsStr = ''; }
  editVisible.value = true;
}

async function saveEdit() {
  await urlApi.update(editForm.id, {
    ...editForm,
    tags: editForm.tagsStr ? editForm.tagsStr.split(',').map(t => t.trim()) : [],
  });
  ElMessage.success('修改成功，重新进入审核');
  editVisible.value = false;
  load();
}

async function deleteUrl(id) {
  await urlApi.delete(id);
  ElMessage.success('已删除');
  load();
}

onMounted(async () => {
  cats.value = await categoryApi.list();
  load();
});
</script>
