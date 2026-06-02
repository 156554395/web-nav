<template>
  <div class="min-h-screen" style="background:var(--bg-body);transition:background .25s">
    <!-- Navbar -->
    <header class="glass sticky top-0 z-50 border-b" style="border-color:var(--border-light)">
      <div class="max-w-7xl mx-auto flex items-center justify-between px-6" style="height:64px">
        <router-link to="/" class="flex items-center gap-2.5 no-underline" style="color:var(--text-primary)">
          <span class="flex items-center justify-center rounded-xl text-white text-lg" style="width:36px;height:36px;background:var(--primary-gradient)">
            <el-icon><Collection /></el-icon>
          </span>
          <span class="text-lg font-bold tracking-tight">WebNav</span>
        </router-link>

        <div class="flex items-center gap-3">
          <!-- Dark mode toggle -->
          <button @click="toggleDark" class="p-2 rounded-lg transition-colors" style="color:var(--text-secondary)" title="切换主题">
            <el-icon :size="18"><Sunny v-if="isDark" /><Moon v-else /></el-icon>
          </button>

          <template v-if="!userStore.isLoggedIn">
            <router-link to="/login"><el-button size="small" round>登录</el-button></router-link>
            <router-link to="/register"><el-button size="small" type="primary" round>注册</el-button></router-link>
          </template>
          <template v-else>
            <router-link to="/submit">
              <el-button size="small" type="primary" round class="btn-gradient" style="padding:8px 20px!important;font-size:13px">
                <el-icon class="mr-1"><Plus /></el-icon> 提交网址
              </el-button>
            </router-link>
            <router-link to="/my"><el-button size="small" round plain>我的提交</el-button></router-link>

            <el-dropdown v-if="userStore.isSuperadmin" trigger="click">
              <el-button size="small" round plain type="warning">
                <el-icon class="mr-1"><Setting /></el-icon>管理后台
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="$router.push('/admin/review')">
                    <el-icon><Checked /></el-icon> 审核管理
                  </el-dropdown-item>
                  <el-dropdown-item @click="$router.push('/admin/users')">
                    <el-icon><User /></el-icon> 用户管理
                  </el-dropdown-item>
                  <el-dropdown-item @click="$router.push('/admin/categories')">
                    <el-icon><Menu /></el-icon> 分类管理
                  </el-dropdown-item>
                  <el-dropdown-item @click="$router.push('/admin/audit')">
                    <el-icon><Document /></el-icon> 审计日志
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <el-dropdown trigger="click">
              <div class="flex items-center gap-2 cursor-pointer px-2 py-1 rounded-full transition-colors" style="color:var(--text-primary)">
                <span class="flex items-center justify-center text-sm font-bold text-white rounded-full" style="width:32px;height:32px;background:var(--primary-gradient)">
                  {{ userStore.user?.username?.charAt(0)?.toUpperCase() }}
                </span>
                <span class="text-sm font-medium hidden sm:inline">{{ userStore.user?.username }}</span>
                <el-icon :size="12"><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="$router.push('/profile')">
                    <el-icon><UserFilled /></el-icon> 个人设置
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">
                    <el-icon><SwitchButton /></el-icon> 退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </div>
      </div>
    </header>

    <!-- Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="text-center py-6 text-xs" style="color:var(--text-muted)">
      WebNav · 精选网址导航
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useUserStore } from './stores/user';
import { useRouter } from 'vue-router';

const userStore = useUserStore();
const router = useRouter();
const isDark = ref(false);

function toggleDark() {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle('dark', isDark.value);
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light');
}

onMounted(() => {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDark.value = true;
    document.documentElement.classList.add('dark');
  }
});

function handleLogout() {
  userStore.logout();
  router.push('/');
}
</script>
