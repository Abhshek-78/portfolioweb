import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-[#FACC15] text-black shadow-[0_8px_40px_rgba(250,204,21,0.2)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-2xl font-black tracking-tight">
          Abhishek.dev.
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <Link to="/" className="text-sm font-semibold transition hover:opacity-70">
            Home
          </Link>
          <Link to="/projects" className="text-sm font-semibold transition hover:opacity-70">
            Projects
          </Link>
          <Link to="/blog" className="text-sm font-semibold transition hover:opacity-70">
            Blog
          </Link>
          <Link to="/contact" className="text-sm font-semibold transition hover:opacity-70">
            Contact
          </Link>
          <Link to="/resume" className="rounded-full border border-black/20 px-4 py-2 text-sm font-bold transition hover:bg-black hover:text-[#FACC15]">
            Resume
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;