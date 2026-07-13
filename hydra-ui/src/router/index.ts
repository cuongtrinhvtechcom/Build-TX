import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";

const router = createRouter({
  history: createWebHistory("/"),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { title: "Dashboard" },
    },
    {
      path: "/public-key-hash",
      name: "public-key-hash",
      component: () => import("@/views/GetPublicKeyHashView.vue"),
      meta: { title: "Lấy Public Key Hash" },
    },
    {
      path: "/generate-keypair",
      name: "generate-keypair",
      component: () => import("@/views/GenerateKeypairView.vue"),
      meta: { title: "Tạo Keypair từ Mnemonic" },
    },
    {
      path: "/build-lock-tx",
      name: "build-lock-tx",
      component: () => import("@/views/BuildLockTxView.vue"),
      meta: { title: "Tạo Lock Transaction" },
    },
    {
      path: "/build-hydra-tx",
      name: "build-hydra-tx",
      component: () => import("@/views/BuildHydraTxView.vue"),
      meta: { title: "Tạo Hydra Transaction" },
    },
    {
      path: "/build-unlock-tx",
      name: "build-unlock-tx",
      component: () => import("@/views/BuildUnlockTxView.vue"),
      meta: { title: "Mở khóa Script Transaction" },
    },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

router.afterEach((to) => {
  document.title = `${to.meta.title as string} — Hydra SDK Tool`;
});

export default router;
