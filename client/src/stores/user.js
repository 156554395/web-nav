import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '../api';

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '');
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

  const isLoggedIn = computed(() => !!token.value);
  const isSuperadmin = computed(() => user.value?.role === 'superadmin');
  const isAdmin = computed(() => ['superadmin', 'admin'].includes(user.value?.role));

  async function login(username, password) {
    const res = await authApi.login({ username, password });
    token.value = res.token;
    user.value = res.user;
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
  }

  async function fetchProfile() {
    const res = await authApi.getProfile();
    user.value = res;
    localStorage.setItem('user', JSON.stringify(res));
  }

  function logout() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return { token, user, isLoggedIn, isSuperadmin, isAdmin, login, fetchProfile, logout };
});
