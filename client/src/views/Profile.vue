<template>
  <div class="max-w-lg mx-auto fade-in-up">
    <button @click="$router.back()" class="flex items-center gap-2 mb-6 text-sm font-medium" style="color:var(--text-secondary)">
      <el-icon><ArrowLeft /></el-icon> 返回
    </button>

    <!-- User Card -->
    <div class="p-6 text-center mb-6" style="background:var(--primary-gradient);border-radius:var(--radius-xl)">
      <span class="inline-flex items-center justify-center text-2xl font-bold text-white rounded-full mb-3"
        style="width:64px;height:64px;background:rgba(255,255,255,0.2)">
        {{ userStore.user?.username?.charAt(0)?.toUpperCase() }}
      </span>
      <h2 class="text-lg font-bold text-white">{{ userStore.user?.username }}</h2>
      <span class="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-medium" style="background:rgba(255,255,255,0.2);color:#fff">
        {{ roleLabel(userStore.user?.role) }}
      </span>
    </div>

    <!-- Email -->
    <div class="p-6 mb-4" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-xl)">
      <h3 class="text-sm font-semibold mb-4" style="color:var(--text-primary)">邮箱设置</h3>
      <div class="flex items-center gap-2 rounded-xl px-4 py-3 mb-4" style="background:var(--bg-input);border:1px solid var(--border-light)">
        <el-icon style="color:var(--text-muted)"><Message /></el-icon>
        <input v-model="email" placeholder="输入邮箱" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
      </div>
      <button @click="updateEmail" class="btn-gradient text-sm" style="padding:8px 24px">保存邮箱</button>
    </div>

    <!-- Password -->
    <div class="p-6" style="background:var(--bg-card);border:1px solid var(--border-light);border-radius:var(--radius-xl)">
      <h3 class="text-sm font-semibold mb-4" style="color:var(--text-primary)">修改密码</h3>
      <div class="space-y-3 mb-4">
        <div class="flex items-center gap-2 rounded-xl px-4 py-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
          <el-icon style="color:var(--text-muted)"><Lock /></el-icon>
          <input v-model="pwdForm.oldPassword" type="password" placeholder="原密码" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
        </div>
        <div class="flex items-center gap-2 rounded-xl px-4 py-3" style="background:var(--bg-input);border:1px solid var(--border-light)">
          <el-icon style="color:var(--text-muted)"><Lock /></el-icon>
          <input v-model="pwdForm.newPassword" type="password" placeholder="新密码" class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text-primary)" />
        </div>
      </div>
      <button @click="changePwd" class="px-5 py-2 rounded-full text-sm font-medium" style="background:rgba(245,158,11,0.1);color:#f59e0b;border:1px solid rgba(245,158,11,0.2)">修改密码</button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useUserStore } from '../stores/user';
import { authApi } from '../api';
import { ElMessage } from 'element-plus';

const userStore = useUserStore();
const email = ref(userStore.user?.email || '');
const pwdForm = reactive({ oldPassword: '', newPassword: '' });

function roleLabel(r) { return r === 'superadmin' ? '超级管理员' : r === 'admin' ? '管理员' : '普通用户'; }

async function updateEmail() {
  await authApi.updateProfile({ email: email.value });
  ElMessage.success('已更新');
  userStore.fetchProfile();
}

async function changePwd() {
  if (!pwdForm.oldPassword || !pwdForm.newPassword) return ElMessage.warning('请填写完整');
  await authApi.changePassword(pwdForm);
  ElMessage.success('密码已修改');
  pwdForm.oldPassword = '';
  pwdForm.newPassword = '';
}
</script>
