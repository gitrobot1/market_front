import { createRouter, createWebHistory } from 'vue-router'
import { getMe } from '@/api/user'
import { clearAuth, getDefaultRoute, getUser, isAdmin, isLoggedIn } from '@/utils/auth'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { public: true, isAuthPage: true },
  },
  {
    path: '/login',
    redirect: '/',
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/RegisterView.vue'),
    meta: { public: true, isAuthPage: true },
  },
  {
    path: '/admin',
    component: () => import('@/layout/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    meta: { requiresAdmin: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '工作台', requiresAdmin: true },
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('@/views/categories/CategoryListView.vue'),
        meta: { title: '分类管理', requiresAdmin: true },
      },
      {
        path: 'products',
        name: 'Products',
        component: () => import('@/views/products/ProductListView.vue'),
        meta: { title: '商品管理', requiresAdmin: true },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UserListView.vue'),
        meta: { title: '用户管理', requiresAdmin: true },
      },
      {
        path: 'orders',
        name: 'AdminOrders',
        component: () => import('@/views/orders/AdminOrderListView.vue'),
        meta: { title: '订单管理', requiresAdmin: true },
      },
      {
        path: 'coupons',
        name: 'Coupons',
        component: () => import('@/views/coupons/CouponListView.vue'),
        meta: { title: '优惠券管理', requiresAdmin: true },
      },
    ],
  },
  // 兼容旧的管理后台路径
  { path: '/dashboard', redirect: '/admin/dashboard' },
  { path: '/products', redirect: '/admin/products' },
  { path: '/users', redirect: '/admin/users' },
  {
    path: '/shop',
    component: () => import('@/layout/UserLayout.vue'),
    children: [
      {
        path: '',
        name: 'ShopHome',
        component: () => import('@/views/shop/ShopHomeView.vue'),
        meta: { title: '商品浏览' },
      },
      {
        path: 'product/:id',
        name: 'ProductDetail',
        component: () => import('@/views/shop/ProductDetailView.vue'),
        meta: { title: '商品详情' },
      },
      {
        path: 'cart',
        name: 'Cart',
        component: () => import('@/views/shop/CartView.vue'),
        meta: { title: '购物车' },
      },
      {
        path: 'checkout',
        name: 'Checkout',
        component: () => import('@/views/shop/CheckoutView.vue'),
        meta: { title: '确认订单' },
      },
      {
        path: 'addresses',
        name: 'Addresses',
        component: () => import('@/views/shop/AddressListView.vue'),
        meta: { title: '收货地址' },
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/shop/OrderListView.vue'),
        meta: { title: '我的订单' },
      },
      {
        path: 'orders/:id',
        name: 'OrderPay',
        component: () => import('@/views/shop/OrderPayView.vue'),
        meta: { title: '订单支付' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/shop/ProfileView.vue'),
        meta: { title: '个人中心' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (to.meta.public) {
    if (to.meta.isAuthPage && isLoggedIn()) {
      try {
        await getMe()
        return getDefaultRoute(getUser())
      } catch {
        clearAuth()
      }
    }
    return true
  }

  if (!isLoggedIn()) {
    return { path: '/', query: { redirect: to.fullPath } }
  }

  const user = getUser()
  if (to.meta.requiresAdmin && !isAdmin(user)) {
    return '/shop'
  }

  return true
})

export default router
