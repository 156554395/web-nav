import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', name: 'Home', component: () => import('../views/Home.vue') },
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('../views/Register.vue') },
  { path: '/url/:id', name: 'UrlDetail', component: () => import('../views/UrlDetail.vue') },
  { path: '/my', name: 'MyUrls', meta: { auth: true }, component: () => import('../views/MyUrls.vue') },
  { path: '/submit', name: 'SubmitUrl', meta: { auth: true }, component: () => import('../views/SubmitUrl.vue') },
  { path: '/profile', name: 'Profile', meta: { auth: true }, component: () => import('../views/Profile.vue') },
  { path: '/admin/review', name: 'AdminReview', meta: { auth: true, superadmin: true }, component: () => import('../views/AdminReview.vue') },
  { path: '/admin/users', name: 'AdminUsers', meta: { auth: true, superadmin: true }, component: () => import('../views/AdminUsers.vue') },
  { path: '/admin/categories', name: 'AdminCategories', meta: { auth: true, superadmin: true }, component: () => import('../views/AdminCategories.vue') },
  { path: '/admin/audit', name: 'AdminAudit', meta: { auth: true, superadmin: true }, component: () => import('../views/AdminAudit.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.auth && !token) return next('/login');
  if (to.meta.superadmin) {
    try {
      const u = JSON.parse(atob(token.split('.')[1]));
      if (u.role !== 'superadmin') return next('/');
    } catch { return next('/login'); }
  }
  next();
});

export default router;
