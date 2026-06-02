<template>
  <div>
    <!-- Hero Section -->
    <section class="text-center pt-8 pb-10 fade-in-up">
      <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3" style="color:var(--text-primary)">
        发现优质
        <span style="background:var(--primary-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent">网址</span>
      </h1>
      <p class="text-base mb-8" style="color:var(--text-secondary)">精心筛选，分类整理，一键直达你需要的资源</p>

      <!-- Search Bar -->
      <div class="relative max-w-xl mx-auto">
        <div class="flex items-center rounded-full px-5 py-3 transition-shadow" style="background:var(--bg-card);border:1px solid var(--border-light);box-shadow:var(--shadow-md)">
          <el-icon :size="20" style="color:var(--text-muted);flex-shrink:0"><Search /></el-icon>
          <input
            v-model="keyword"
            placeholder="搜索网址、工具、资源..."
            class="flex-1 bg-transparent outline-none px-3 text-base"
            style="color:var(--text-primary)"
            @keyup.enter="search"
          />
          <button
            v-if="keyword"
            @click="keyword = ''; search()"
            class="p-1 rounded-full transition-colors"
            style="color:var(--text-muted)"
          >
            <el-icon :size="16"><CircleClose /></el-icon>
          </button>
        </div>
      </div>

      <!-- Category Pills -->
      <div class="flex flex-wrap justify-center gap-2 mt-6">
        <span class="pill" :class="{ active: activeCat === 0 }" @click="activeCat = 0; loadUrls()">🌐 全部</span>
        <span
          v-for="cat in categories" :key="cat.id"
          class="pill" :class="{ active: activeCat === cat.id }"
          @click="activeCat = cat.id; loadUrls()"
        >{{ cat.icon }} {{ cat.name }}</span>
      </div>
    </section>

    <!-- URL Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger">
      <div
        v-for="item in urls" :key="item.id"
        class="url-card group"
        style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-lg);padding:20px;cursor:pointer;transition:all .3s cubic-bezier(.4,0,.2,1)"
        @mouseenter="e => e.currentTarget.style.transform='translateY(-4px)'"
        @mouseleave="e => e.currentTarget.style.transform='translateY(0)'"
      >
        <div class="flex items-start gap-3">
          <span class="flex items-center justify-center rounded-xl text-2xl flex-shrink-0"
            style="width:48px;height:48px;background:var(--bg-tag)">
            {{ item.icon || catIcon(item.category_id) || '🌐' }}
          </span>
          <div class="flex-1 min-w-0">
            <h3 class="font-semibold text-sm truncate" style="color:var(--text-primary)">{{ item.title }}</h3>
            <p class="text-xs truncate mt-0.5" style="color:var(--text-muted)">{{ item.url }}</p>
          </div>
        </div>
        <p v-if="item.description" class="text-xs mt-3 line-clamp-2" style="color:var(--text-secondary)">{{ item.description }}</p>
        <div class="flex items-center justify-between mt-3">
          <div class="flex gap-1 flex-wrap">
            <span v-for="tag in parsedTags(item.tags).slice(0, 3)" :key="tag"
              class="inline-block text-xs px-2 py-0.5 rounded-full"
              style="background:var(--bg-tag);color:var(--text-secondary)"
            >{{ tag }}</span>
          </div>
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button class="p-1.5 rounded-lg transition-colors" style="color:var(--text-muted)" title="查看详情"
              @click.stop="$router.push(`/url/${item.id}`)">
              <el-icon :size="14"><View /></el-icon>
            </button>
            <button class="p-1.5 rounded-lg transition-colors" style="color:var(--text-muted)" title="二维码"
              @click.stop="openQR(item)">
              <el-icon :size="14"><Cellphone /></el-icon>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-if="urls.length === 0 && !loading" class="text-center py-20 fade-in-up">
      <div class="text-6xl mb-4">🔍</div>
      <p class="text-lg font-medium" style="color:var(--text-secondary)">暂无网址</p>
      <p class="text-sm mt-1" style="color:var(--text-muted)">试试其他搜索词或分类</p>
    </div>

    <!-- Pagination -->
    <div class="flex justify-center mt-8" v-if="total > pageSize">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total"
        layout="prev, pager, next" @current-change="loadUrls"
        background
      />
    </div>

    <!-- QR Modal -->
    <div v-if="qrVisible" class="qr-overlay" @click.self="qrVisible = false">
      <div class="qr-card">
        <div class="text-3xl mb-2">{{ qrItem?.icon || '🌐' }}</div>
        <h3 class="font-bold text-base mb-4" style="color:var(--text-primary)">{{ qrItem?.title }}</h3>
        <canvas ref="qrCanvas" class="mx-auto"></canvas>
        <p class="text-xs mt-3" style="color:var(--text-muted)">扫码访问</p>
        <button @click="qrVisible = false" class="mt-4 text-xs px-4 py-2 rounded-full"
          style="background:var(--bg-tag);color:var(--text-secondary)">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { urlApi, categoryApi } from '../api';
import QRCode from 'qrcode';

const keyword = ref('');
const activeCat = ref(0);
const categories = ref([]);
const urls = ref([]);
const page = ref(1);
const pageSize = 20;
const total = ref(0);
const loading = ref(false);

const qrVisible = ref(false);
const qrItem = ref(null);
const qrCanvas = ref(null);

function parsedTags(tags) { try { return JSON.parse(tags); } catch { return []; } }
function catIcon(catId) { return categories.value.find(c => c.id === catId)?.icon; }

async function loadCats() { categories.value = await categoryApi.list(); }

async function loadUrls() {
  loading.value = true;
  try {
    const res = await urlApi.list({
      keyword: keyword.value || undefined,
      category_id: activeCat.value || undefined,
      page: page.value,
      pageSize,
    });
    urls.value = res.list;
    total.value = res.total;
  } finally { loading.value = false; }
}

function search() { page.value = 1; loadUrls(); }

async function openQR(item) {
  qrItem.value = item;
  qrVisible.value = true;
  await nextTick();
  QRCode.toCanvas(qrCanvas.value, item.url, {
    width: 180,
    margin: 2,
    color: { dark: '#1a1a2e', light: '#ffffff' }
  });
}

onMounted(() => { loadCats(); loadUrls(); });
</script>
