import Link from "next/link";

const Navbar = () => {
    return (
        <nav className="navbar">
            <Link href="/" aria-label="Resumind home">
                <p className="text-2xl font-bold text-gradient">RESUMIND</p>
            </Link>
            <span className="text-sm text-gray-500">Resume feedback, made simple</span>
        </nav>
    )
}
export default Navbar
