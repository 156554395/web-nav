<template>
  <div class="fade-in-up">
    <button @click="$router.push('/')" class="flex items-center gap-2 mb-6 text-sm font-medium" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回首页
    </button>

    <h1 class="text-xl font-bold mb-6" style="color:var(--text-primary)">分类管理</h1>

    <!-- Add Category -->
    <div class="p-5 mb-6 flex flex-wrap items-end gap-3" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg)">
      <div>
        <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">图标</label>
        <input v-model="newCat.icon" class="w-20 rounded-lg px-3 py-2 text-sm text-center outline-none" style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)" />
      </div>
      <div class="flex-1 min-w-[160px]">
        <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">名称</label>
        <input v-model="newCat.name" placeholder="分类名称" class="w-full rounded-lg px-3 py-2 text-sm outline-none" style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)" />
      </div>
      <div>
        <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">排序</label>
        <el-input-number v-model="newCat.sort_order" :min="0" size="small" style="width:100px" />
      </div>
      <button @click="addCat" class="btn-gradient text-sm" style="padding:8px 20px">
        <el-icon class="mr-1"><Plus /></el-icon> 添加
      </button>
    </div>

    <!-- Table -->
    <div style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg);overflow:hidden">
      <el-table :data="cats" style="width:100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="icon" label="图标" width="60">
          <template #default="{ row }"><span class="text-xl">{{ row.icon }}</span></template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="140" />
        <el-table-column prop="sort_order" label="排序" width="80" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <div class="flex gap-2">
              <button @click="startEdit(row)" class="px-3 py-1.5 rounded-lg text-xs font-medium" style="background:var(--bg-tag);color:var(--text-secondary)">编辑</button>
              <el-popconfirm title="确定删除？" @confirm="delCat(row.id)">
                <template #reference>
                  <button class="px-3 py-1.5 rounded-lg text-xs font-medium" style="background:rgba(239,68,68,0.1);color:#ef4444">删除</button>
                </template>
              </el-popconfirm>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Edit Dialog -->
    <el-dialog v-model="editVisible" title="编辑分类" width="400" append-to-body>
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">名称</label>
          <input v-model="editForm.name" class="w-full rounded-xl px-4 py-2.5 text-sm outline-none" style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">图标</label>
          <input v-model="editForm.icon" class="w-full rounded-xl px-4 py-2.5 text-sm outline-none" style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1.5" style="color:var(--text-secondary)">排序</label>
          <el-input-number v-model="editForm.sort_order" :min="0" />
        </div>
      </div>
      <template #footer>
        <button @click="editVisible = false" class="px-4 py-2 rounded-full text-sm" style="color:var(--text-secondary)">取消</button>
        <button @click="saveEdit" class="btn-gradient text-sm" style="padding:8px 20px">保存</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { categoryApi } from '../api';
import { ElMessage } from 'element-plus';

const cats = ref([]);
const newCat = reactive({ name: '', icon: '🏷️', sort_order: 0 });
const editVisible = ref(false);
const editForm = reactive({ id: 0, name: '', icon: '', sort_order: 0 });

async function load() { cats.value = await categoryApi.list(); }

async function addCat() {
  if (!newCat.name) return ElMessage.warning('名称必填');
  await categoryApi.create(newCat);
  ElMessage.success('已添加');
  newCat.name = '';
  load();
}

function startEdit(row) {
  Object.assign(editForm, row);
  editVisible.value = true;
}

async function saveEdit() {
  await categoryApi.update(editForm.id, editForm);
  ElMessage.success('已更新');
  editVisible.value = false;
  load();
}

async function delCat(id) {
  try { await categoryApi.delete(id); ElMessage.success('已删除'); load(); } catch {}
}

onMounted(load);
</script>
