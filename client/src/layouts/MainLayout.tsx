import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

type Props = {
  children: React.ReactNode;
};

function MainLayout({ children }: Props) {
  return (
    <>
      <Navbar />

      <main>{children}</main>

      <Footer />
    </>
  );
}

export default MainLayout;