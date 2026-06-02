<template>
  <div class="min-h-[80vh] flex items-center justify-center relative overflow-hidden px-4">
    <!-- Background decorations -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-[-15%] right-[-10%] w-[450px] h-[450px] rounded-full opacity-20" style="background:linear-gradient(135deg,#667eea,#764ba2);filter:blur(80px)"></div>
      <div class="absolute bottom-[-15%] left-[-10%] w-[350px] h-[350px] rounded-full opacity-15" style="background:linear-gradient(135deg,#43e97b,#38f9d7);filter:blur(80px)"></div>
    </div>

    <div class="w-full max-w-md relative z-10 fade-in-up">
      <!-- Logo -->
      <div class="text-center mb-8">
        <span class="inline-flex items-center justify-center rounded-2xl text-white text-3xl mb-4" style="width:64px;height:64px;background:var(--primary-gradient);box-shadow:0 8px 30px rgba(102,126,234,0.35)">
          <el-icon><Star /></el-icon>
        </span>
        <h1 class="text-2xl font-bold" style="color:var(--text-primary)">创建账号</h1>
        <p class="text-sm mt-1" style="color:var(--text-muted)">加入 WebNav，开始分享优质网址</p>
      </div>

      <!-- Card -->
      <div class="p-8" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-xl);box-shadow:var(--shadow-lg)">
        <el-form :model="form" @submit.prevent="handleRegister" class="space-y-5">
          <div>
            <div class="flex items-center gap-2 rounded-xl px-4 py-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
              <el-icon style="color:var(--text-muted)"><User /></el-icon>
              <input v-model="form.username" placeholder="用户名" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
            </div>
          </div>
          <div>
            <div class="flex items-center gap-2 rounded-xl px-4 py-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
              <el-icon style="color:var(--text-muted)"><Message /></el-icon>
              <input v-model="form.email" placeholder="邮箱" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
            </div>
          </div>
          <div>
            <div class="flex items-center gap-2 rounded-xl px-4 py-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
              <el-icon style="color:var(--text-muted)"><Lock /></el-icon>
              <input v-model="form.password" type="password" placeholder="密码（至少6位）" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
            </div>
          </div>
          <div>
            <div class="flex items-center gap-2 rounded-xl px-4 py-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
              <el-icon style="color:var(--text-muted)"><Lock /></el-icon>
              <input v-model="form.confirmPwd" type="password" placeholder="确认密码" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
            </div>
          </div>
          <button type="submit" class="btn-gradient w-full py-3 text-sm" :disabled="loading">
            {{ loading ? '注册中...' : '注 册' }}
          </button>
        </el-form>

        <div class="text-center mt-6 text-sm" style="color:var(--text-muted)">
          已有账号？
          <router-link to="/login" style="color:var(--primary-start);font-weight:500">去登录</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { authApi } from '../api';
import { ElMessage } from 'element-plus';

const router = useRouter();
const loading = ref(false);
const form = reactive({ username: '', email: '', password: '', confirmPwd: '' });

async function handleRegister() {
  if (!form.username || !form.email || !form.password) return ElMessage.warning('请填写完整');
  if (form.password !== form.confirmPwd) return ElMessage.warning('两次密码不一致');
  if (form.password.length < 6) return ElMessage.warning('密码至少6位');
  loading.value = true;
  try {
    await authApi.register(form);
    ElMessage.success('注册成功，请登录');
    router.push('/login');
  } finally { loading.value = false; }
}
</script>
