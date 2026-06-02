<template>
  <div class="max-w-lg mx-auto fade-in-up px-4 sm:px-6 py-8">
    <button @click="$router.back()" class="flex items-center gap-2 mb-8 text-sm font-medium transition-colors hover:opacity-70" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回
    </button>

    <div class="text-center mb-10">
      <span class="inline-flex items-center justify-center rounded-2xl text-white text-2xl mb-4" style="width:56px;height:56px;background:var(--primary-gradient)">
        <el-icon><Plus /></el-icon>
      </span>
      <h1 class="text-2xl font-bold" style="color:var(--text-primary)">提交网址</h1>
      <p class="text-sm mt-2" style="color:var(--text-muted)">分享一个优质的网址资源</p>
    </div>

    <div class="p-8 sm:p-10 space-y-7" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-xl);box-shadow:var(--shadow-card)">
      <!-- Title -->
      <div>
        <label class="block text-xs font-semibold mb-2 uppercase tracking-wider" style="color:var(--text-secondary)">标题 <span style="color:#ef4444">*</span></label>
        <div class="flex items-center gap-3 rounded-xl px-4 py-3 transition-all" style="background:var(--bg-input);border:1px solid var(--border-light)" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border-light)'">
          <el-icon style="color:var(--text-muted)"><EditPen /></el-icon>
          <input v-model="form.title" placeholder="给网址起个名字" maxlength="200" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
        </div>
      </div>

      <!-- URL -->
      <div>
        <label class="block text-xs font-semibold mb-2 uppercase tracking-wider" style="color:var(--text-secondary)">URL <span style="color:#ef4444">*</span></label>
        <div class="flex items-center gap-3 rounded-xl px-4 py-3 transition-all" style="background:var(--bg-input);border:1px solid var(--border-light)" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border-light)'">
          <el-icon style="color:var(--text-muted)"><Link /></el-icon>
          <input v-model="form.url" placeholder="https://example.com" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
        </div>
      </div>

      <!-- Description -->
      <div>
        <label class="block text-xs font-semibold mb-2 uppercase tracking-wider" style="color:var(--text-secondary)">描述</label>
        <textarea v-model="form.description" rows="3" placeholder="简要描述这个网址的用途..."
          class="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all"
          style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)"
          onfocus="this.style.borderColor='var(--primary)'"
          onblur="this.style.borderColor='var(--border-light)'"
        ></textarea>
      </div>

      <!-- Category -->
      <div>
        <label class="block text-xs font-semibold mb-3 uppercase tracking-wider" style="color:var(--text-secondary)">分类</label>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="c in cats" :key="c.id"
            class="pill" :class="{ active: form.category_id === c.id }"
            @click="form.category_id = c.id"
          >{{ c.icon }} {{ c.name }}</span>
          <span v-if="cats.length === 0" class="text-xs" style="color:var(--text-muted)">暂无分类</span>
        </div>
      </div>

      <!-- Icon -->
      <div>
        <label class="block text-xs font-semibold mb-2 uppercase tracking-wider" style="color:var(--text-secondary)">图标</label>
        <div class="flex items-center gap-4">
          <span class="text-4xl flex-shrink-0">{{ form.icon || '🌐' }}</span>
          <input v-model="form.icon" placeholder="输入emoji图标" maxlength="10"
            class="flex-1 rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
            style="background:var(--bg-input);border:1px solid var(--border-light);color:var(--text-primary)"
            onfocus="this.style.borderColor='var(--primary)'"
            onblur="this.style.borderColor='var(--border-light)'" />
        </div>
      </div>

      <!-- Tags -->
      <div>
        <label class="block text-xs font-semibold mb-2 uppercase tracking-wider" style="color:var(--text-secondary)">标签</label>
        <div class="flex items-center gap-3 rounded-xl px-4 py-3 transition-all" style="background:var(--bg-input);border:1px solid var(--border-light)" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border-light)'">
          <el-icon style="color:var(--text-muted)"><PriceTag /></el-icon>
          <input v-model="form.tagsStr" placeholder="逗号分隔，如：工具,效率,开发" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
        </div>
      </div>

      <!-- Divider -->
      <div class="pt-2">
        <button @click="handleSubmit" class="btn-gradient w-full py-3.5 text-sm font-semibold rounded-xl" :disabled="loading">
          {{ loading ? '提交中...' : '🚀 提交网址' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { urlApi, categoryApi } from '../api';
import { ElMessage } from 'element-plus';

const router = useRouter();
const loading = ref(false);
const cats = ref([]);
const form = reactive({ title: '', url: '', description: '', category_id: null, icon: '', tagsStr: '' });

async function handleSubmit() {
  if (!form.title || !form.url) return ElMessage.warning('标题和URL必填');
  loading.value = true;
  try {
    await urlApi.create({
      ...form,
      tags: form.tagsStr ? form.tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
    ElMessage.success('提交成功，等待审核');
    router.push('/my');
  } finally { loading.value = false; }
}

onMounted(async () => { cats.value = await categoryApi.list(); });
</script>
