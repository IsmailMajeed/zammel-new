import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ZammelPreloader from '@/components/brand/ZammelPreloader';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <ZammelPreloader />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
