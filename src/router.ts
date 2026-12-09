import { createRouter, createWebHistory } from 'vue-router'
import { tokens } from '@/api/http'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/cashboxes',
      name: 'cashboxes',
      component: () => import('@/views/CashboxesView.vue'),
    },
    {
      path: '/',
      component: () => import('@/views/WorkspaceView.vue'),
      meta: { requiresCashbox: true },
      children: [
        { path: '', redirect: { name: 'checkout' } },
        { path: 'checkout', name: 'checkout', component: () => import('@/views/CheckoutView.vue') },
        { path: 'receipts', name: 'receipts', component: () => import('@/views/ReceiptsView.vue') },
        {
          path: 'shifts/:shiftId(\\d+)?',
          name: 'shifts',
          component: () => import('@/views/ShiftsView.vue'),
        },
        { path: 'products', name: 'products', component: () => import('@/views/ProductsView.vue') },
        { path: 'settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const isAuthenticated = tokens.value !== null
  const { cashboxId } = useCurrentCashbox()

  if (!to.meta.public && !isAuthenticated) return { name: 'login' }
  if (to.name === 'login' && isAuthenticated) return { name: 'cashboxes' }
  if (to.matched.some((r) => r.meta.requiresCashbox) && cashboxId.value === null) {
    return { name: 'cashboxes' }
  }
})
