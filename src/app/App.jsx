import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Icon } from "@/shared/components/art/Art";
import { Marquee } from "@/shared/components/common/Marquee";
import { Modal } from "@/shared/components/common/Modal";
import { Navbar } from "@/shared/components/layout/Navbar";
import { Footer } from "@/shared/components/layout/Footer";
import {
  HomePage,
  ShopPage,
  ProductDetailPage,
  CartPage,
  ContactPage,
  AboutPage,
  FAQPage,
  NotFoundPage,
  EventPage,
} from "@/pages";
import { AdminLayout } from "@/features/admin/layout/AdminLayout";
import {
  AdminLoginPage,
  DashboardPage,
  ProductsPage,
  ProductFormPage,
  OrdersPage,
  OrderDetailPage,
  CustomersPage,
  CategoriesPage,
  InventoryPage,
  SettingsPage,
  EventsPage,
  AdminNotFoundPage,
} from "@/features/admin/pages";
import { button, wa } from "@/shared/utils/site";
import { asset } from "@/shared/utils/asset";

function StoreShell() {
  const [modal, setModal] = useState("");
  const [phoneDone, setPhoneDone] = useState(false);
  const [search, setSearch] = useState("");
  const location = useLocation();
  useEffect(() => {
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
  }, [location]);
  return (
      <div className="min-h-screen overflow-x-clip bg-white font-sans text-ink [&_button]:cursor-pointer [&_a]:focus-visible:outline-red [&_button]:focus-visible:outline-red">
      <Marquee />
      <Navbar
        onSignIn={() => {
          setPhoneDone(false);
          setModal("signin");
        }}
        onSearch={() => setModal("search")}
      />
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="product/:id" element={<ProductDetailPage />} />
        <Route path="event/:slug" element={<EventPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="faq" element={<FAQPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
      <a
        href={wa("hi craftestic creator! help me find my happy.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Start a WhatsApp message"
        className="fixed bottom-7 right-6 z-30 hidden h-14 w-14 items-center justify-center rounded-full border border-ink bg-red text-white shadow-[3px_3px_0_#5B0F1B] md:flex"
      >
        <Icon name="chat" className="h-7 w-7" />
      </a>
      {modal === "signin" && (
        <Modal title="hey, craftestic creator person!" onClose={() => setModal("")}>
          <p className="mb-5 font-hand text-xl">a little hello before the happy.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPhoneDone(true);
            }}
          >
            <label className="text-sm">
              phone number
              <div className="mt-2 flex items-center rounded-full border border-ink px-4">
                <span className="pr-3 text-sm">+91</span>
                <input
                  aria-label="10 digit phone number"
                  type="tel"
                  pattern="[6-9][0-9]{9}"
                  required
                  placeholder="your 10-digit number"
                  className="min-h-12 w-full min-w-0 rounded-full text-sm outline-red"
                />
              </div>
            </label>
            <button className={`${button} mt-5 w-full`}>
              continue <Icon name="arrow" />
            </button>
            <p aria-live="polite" className="mt-4 text-sm leading-6">
              {phoneDone
                ? "you’re cute, but this is a preview! phone sign-in and OTP are not connected."
                : "preview only. no account will be created or SMS sent."}
            </p>
          </form>
        </Modal>
      )}
      {modal === "search" && (
        <Modal title="looking for a little happy?" onClose={() => setModal("")}>
          <form action={asset("/shop")}>
            <input
              autoFocus
              aria-label="Search products"
              name="q"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="try bouquets, gift boxes, keepsakes..."
              className="min-h-12 w-full rounded-full border border-ink px-4 text-sm outline-red"
            />
            <button className={`${button} mt-5 w-full`}>
              find my happy <Icon name="search" />
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:id/edit" element={<ProductFormPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<AdminNotFoundPage />} />
        </Route>
        <Route path="/*" element={<StoreShell />} />
      </Routes>
    </BrowserRouter>
  );
}
