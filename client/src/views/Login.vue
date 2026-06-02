<template>
  <div class="min-h-[80vh] flex items-center justify-center relative overflow-hidden px-4">
    <!-- Background decorations -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20" style="background:var(--primary-gradient);filter:blur(80px)"></div>
      <div class="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full opacity-15" style="background:linear-gradient(135deg,#f093fb,#f5576c);filter:blur(80px)"></div>
    </div>

    <div class="w-full max-w-md relative z-10 fade-in-up">
      <!-- Logo -->
      <div class="text-center mb-8">
        <span class="inline-flex items-center justify-center rounded-2xl text-white text-3xl mb-4" style="width:64px;height:64px;background:var(--primary-gradient);box-shadow:0 8px 30px rgba(102,126,234,0.35)">
          <el-icon><Promotion /></el-icon>
        </span>
        <h1 class="text-2xl font-bold" style="color:var(--text-primary)">欢迎回来</h1>
        <p class="text-sm mt-1" style="color:var(--text-muted)">登录 WebNav 继续探索</p>
      </div>

      <!-- Card -->
      <div class="p-8" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-xl);box-shadow:var(--shadow-lg)">
        <el-form :model="form" @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <div class="flex items-center gap-2 rounded-xl px-4 py-3 transition-all" style="background:var(--bg-input);border:1px solid var(--border-light)">
              <el-icon style="color:var(--text-muted)"><User /></el-icon>
              <input v-model="form.username" placeholder="用户名" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
            </div>
          </div>
          <div>
            <div class="flex items-center gap-2 rounded-xl px-4 py-3 transition-all" style="background:var(--bg-input);border:1px solid var(--border-light)">
              <el-icon style="color:var(--text-muted)"><Lock /></el-icon>
              <input v-model="form.password" type="password" placeholder="密码" show-password class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" @keyup.enter="handleLogin" />
            </div>
          </div>
          <button type="submit" class="btn-gradient w-full py-3 text-sm" :disabled="loading">
            {{ loading ? '登录中...' : '登 录' }}
          </button>
        </el-form>

        <div class="text-center mt-6 text-sm" style="color:var(--text-muted)">
          没有账号？
          <router-link to="/register" style="color:var(--primary-start);font-weight:500">立即注册</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);
const form = reactive({ username: '', password: '' });

async function handleLogin() {
  if (!form.username || !form.password) return ElMessage.warning('请填写完整');
  loading.value = true;
  try {
    await userStore.login(form.username, form.password);
    ElMessage.success('登录成功');
    router.push('/');
  } finally { loading.value = false; }
}
</script>
