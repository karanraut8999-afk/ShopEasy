import { Outlet } from "react-router-dom";
import { CartDrawer } from "@/features/cart/components/CartDrawer";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { SidebarNav } from "./SidebarNav";

export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />
      <div className="flex flex-1">
        <SidebarNav />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <Footer />
      <CartDrawer />
    </div>
  );
}
