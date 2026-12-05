import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { BagDrawer } from './BagDrawer';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso overflow-x-hidden">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BagDrawer />
    </div>
  );
}
