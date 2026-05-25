<script setup>
defineOptions({ name: 'AuthShell' })

defineProps({
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <div class="auth-shell">
    <aside class="auth-shell__brand">
      <div class="brand-inner">
        <div class="brand-logo">M</div>
        <h1 class="brand-name">商城</h1>
        <p class="brand-slogan">优质好物，一站购齐</p>
        <ul class="brand-features">
          <li>海量商品，触底浏览</li>
          <li>余额支付，下单便捷</li>
          <li>订单跟踪，物流可查</li>
        </ul>
      </div>
    </aside>

    <main class="auth-shell__main">
      <div class="auth-card">
        <h2 class="auth-card__title">{{ title }}</h2>
        <p v-if="subtitle" class="auth-card__subtitle">{{ subtitle }}</p>
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth-shell {
  display: flex;
  min-height: 100vh;
}

.auth-shell__brand {
  flex: 1;
  display: none;
  background: linear-gradient(145deg, #1e40af 0%, #2563eb 45%, #3b82f6 100%);
  color: #fff;
  padding: 48px;
}

@media (min-width: 900px) {
  .auth-shell__brand {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.brand-inner {
  max-width: 360px;
}

.brand-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: 24px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.2);
  font-size: 28px;
  font-weight: 800;
  backdrop-filter: blur(4px);
}

.brand-name {
  margin: 0 0 12px;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 2px;
}

.brand-slogan {
  margin: 0 0 32px;
  font-size: 18px;
  opacity: 0.92;
  line-height: 1.5;
}

.brand-features {
  margin: 0;
  padding: 0;
  list-style: none;
}

.brand-features li {
  position: relative;
  padding-left: 20px;
  margin-bottom: 14px;
  font-size: 15px;
  opacity: 0.88;
  line-height: 1.5;
}

.brand-features li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
}

.auth-shell__main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: var(--mall-bg-page);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 36px 32px;
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  box-shadow: var(--mall-shadow-md);
  border: 1px solid var(--mall-border-light);
}

.auth-card__title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 600;
  color: var(--mall-text-primary);
  text-align: center;
}

.auth-card__subtitle {
  margin: 0 0 24px;
  text-align: center;
  font-size: 14px;
  color: var(--mall-text-secondary);
  line-height: 1.5;
}
</style>
