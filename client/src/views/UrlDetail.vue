<template>
  <div class="max-w-3xl mx-auto fade-in-up">
    <!-- Back -->
    <button @click="$router.back()" class="flex items-center gap-2 mb-6 text-sm font-medium transition-colors" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回
    </button>

    <div v-if="urlData.id" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-xl);overflow:hidden;box-shadow:var(--shadow-card)">
      <!-- Header -->
      <div class="p-8 text-center" style="background:var(--primary-gradient)">
        <span class="text-5xl block mb-3">{{ urlData.icon || '🌐' }}</span>
        <h1 class="text-2xl font-bold text-white">{{ urlData.title }}</h1>
        <span class="inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium" style="background:rgba(255,255,255,0.2);color:#fff">
          {{ urlData.category_name || '未分类' }}
        </span>
      </div>

      <!-- Body -->
      <div class="p-6 sm:p-8">
        <!-- URL with copy -->
        <div class="flex items-center gap-3 p-4 rounded-xl" style="background:var(--bg-input);border:1px solid var(--border-light)">
          <el-icon style="color:var(--primary-start);flex-shrink:0"><Link /></el-icon>
          <a :href="urlData.url" target="_blank" class="flex-1 text-sm break-all font-medium" style="color:var(--primary-start)">{{ urlData.url }}</a>
          <button @click="copyUrl" class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all" style="background:var(--primary-gradient);color:#fff">
            {{ copied ? '✓ 已复制' : '复制' }}
          </button>
        </div>

        <!-- Description -->
        <div v-if="urlData.description" class="mt-6">
          <h3 class="text-sm font-semibold mb-2" style="color:var(--text-secondary)">描述</h3>
          <p class="text-sm leading-relaxed" style="color:var(--text-primary)">{{ urlData.description }}</p>
        </div>

        <!-- Tags -->
        <div v-if="urlData.tags && parsedTags(urlData.tags).length" class="mt-6">
          <h3 class="text-sm font-semibold mb-2" style="color:var(--text-secondary)">标签</h3>
          <div class="flex gap-2 flex-wrap">
            <span v-for="tag in parsedTags(urlData.tags)" :key="tag"
              class="px-3 py-1 rounded-full text-xs font-medium"
              style="background:var(--bg-tag);color:var(--text-secondary)"
            >{{ tag }}</span>
          </div>
        </div>

        <!-- Meta -->
        <div class="grid grid-cols-2 gap-4 mt-6 pt-6" style="border-top:1px solid var(--border-light)">
          <div>
            <span class="text-xs" style="color:var(--text-muted)">提交者</span>
            <p class="text-sm font-medium mt-0.5" style="color:var(--text-primary)">{{ urlData.submitter_name }}</p>
          </div>
          <div>
            <span class="text-xs" style="color:var(--text-muted)">状态</span>
            <p class="mt-0.5">
              <span class="status-dot" :class="urlData.status"></span>
              <span class="text-sm font-medium" :style="{color: urlData.status==='approved'?'#10b981':urlData.status==='rejected'?'#ef4444':'#f59e0b'}">{{ statusLabel(urlData.status) }}</span>
            </p>
          </div>
          <div>
            <span class="text-xs" style="color:var(--text-muted)">提交时间</span>
            <p class="text-sm mt-0.5" style="color:var(--text-primary)">{{ urlData.created_at }}</p>
          </div>
          <div v-if="urlData.review_comment">
            <span class="text-xs" style="color:var(--text-muted)">审核意见</span>
            <p class="text-sm mt-0.5" style="color:var(--text-primary)">{{ urlData.review_comment }}</p>
          </div>
        </div>

        <!-- QR Code -->
        <div class="mt-6 pt-6 text-center" style="border-top:1px solid var(--border-light)">
          <button @click="showQR = !showQR" class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all"
            style="background:var(--bg-tag);color:var(--text-secondary)">
            <el-icon><Cellphone /></el-icon> {{ showQR ? '隐藏二维码' : '显示二维码' }}
          </button>
          <div v-if="showQR" class="mt-4 inline-block p-4 rounded-xl" style="background:var(--bg-input)">
            <canvas ref="qrCanvas"></canvas>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { urlApi } from '../api';
import QRCode from 'qrcode';
import { ElMessage } from 'element-plus';

const route = useRoute();
const urlData = ref({});
const showQR = ref(false);
const qrCanvas = ref(null);
const copied = ref(false);

function parsedTags(tags) { try { return JSON.parse(tags); } catch { return []; } }
function statusLabel(s) { return s === 'approved' ? '已通过' : s === 'rejected' ? '已驳回' : '待审核'; }

async function loadUrl() { urlData.value = await urlApi.get(route.params.id); }

async function copyUrl() {
  try {
    await navigator.clipboard.writeText(urlData.value.url);
    copied.value = true;
    setTimeout(() => copied.value = false, 2000);
  } catch { ElMessage.error('复制失败'); }
}

watch(showQR, async (val) => {
  if (val) {
    await nextTick();
    QRCode.toCanvas(qrCanvas.value, urlData.value.url, { width: 180, margin: 2, color: { dark: '#1a1a2e', light: '#ffffff' } });
  }
});

onMounted(loadUrl);
</script>
