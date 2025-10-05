import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'ProductList',
      component: () => import('@/views/ProductList.vue'),
    },
    {
      path: '/add-product',
      name: 'AddProduct',
      component: () => import('@/views/AddProduct.vue'),
    },
    {
      path: '/edit-product/:id',
      name: 'EditProduct',
      component: () => import('@/views/EditProduct.vue'),
    },
  ],
})

export default router
