import Navbar from "./components/Navbar";
import ResumeAnalyzer from "./components/ResumeAnalyzer";

export default function Home() {
  return (
    <main className="analyzer-page">
      <Navbar />
      <section className="analyzer-section">
        <header className="analyzer-heading">
          <p className="eyebrow">UPLOAD. ANALYSE. IMPROVE.</p>
          <h1>A better resume starts here.</h1>
          <h2>Put in your resume. Get clear, practical feedback.</h2>
          <p className="text-gray-500">No account. Just your next step forward.</p>
        </header>
        <ResumeAnalyzer />
      </section>
    </main>
  );
}
