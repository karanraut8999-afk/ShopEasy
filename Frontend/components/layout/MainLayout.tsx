import { Outlet } from "react-router-dom";
import { CartDrawer } from "@/features/cart/components/CartDrawer";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
