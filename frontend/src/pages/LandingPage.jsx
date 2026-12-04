import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Mic, Shield, Zap, Globe, ChevronDown, Star, CheckCircle, Menu, X } from "lucide-react";

// Scrolling scheme ticker
const SCHEMES = [
  "Ayushman Bharat", "PM Kisan", "Ujjwala Yojana", "Sukanya Samriddhi",
  "MUDRA Loan", "Atal Pension", "MGNREGA", "PM Awas Yojana",
  "Fasal Bima", "Stand Up India", "Startup India", "Skill India",
  "Jan Dhan Yojana", "Beti Bachao", "PM SVANidhi", "Kisan Credit Card"
];

// How it works steps
const STEPS = [
  { icon: "🎤", title: "Tell Us About You", desc: "Speak or type your age, income, state, occupation and caste in English, Hindi or Marathi" },
  { icon: "🤖", title: "AI Matches Schemes", desc: "Our multi-agent AI scans 90+ government schemes and finds the best matches for your profile" },
  { icon: "📋", title: "Get Your Benefits", desc: "See matched schemes with eligibility explanation, documents needed and direct apply links" },
];

// Category cards mapped to UI Category Labels, counts, & key schemes
const CATEGORIES = [
  { icon: "🌾", title: "Farmers", count: "18 Schemes", desc: "PM Kisan, PM Fasal Bima, PM Kisan Maandhan", color: "from-green-50 to-emerald-50", border: "border-green-200" },
  { icon: "🎓", title: "Students", count: "22 Schemes", desc: "Mahadbt, Rajarshi Shahu Maharaj, Ambedkar Swadhar", color: "from-blue-50 to-indigo-50", border: "border-blue-200" },
  { icon: "👩", title: "Women", count: "15 Schemes", desc: "Maharashtra Aamchi Mulgi, PM Ujjwala 2.0, NRLM", color: "from-pink-50 to-rose-50", border: "border-pink-200" },
  { icon: "🏠", title: "Housing", count: "10 Schemes", desc: "Balasaheb Thackeray Housing, PMAY", color: "from-yellow-50 to-amber-50", border: "border-yellow-200" },
  { icon: "💼", title: "Business", count: "14 Schemes", desc: "Maharashtra Annasaheb Patil Loan, PM Mudra", color: "from-purple-50 to-violet-50", border: "border-purple-200" },
  { icon: "🏥", title: "Health", count: "12 Schemes", desc: "Mahatma Phule Jan Arogya, Ayushman Bharat", color: "from-red-50 to-rose-50", border: "border-red-200" },
  { icon: "👷", title: "Employment", count: "6 Schemes", desc: "MGNREGA, DDU-GKY, PMKK, NULM", color: "from-teal-50 to-emerald-50", border: "border-teal-200" },
  { icon: "👵", title: "Pension", count: "6 Schemes", desc: "Atal Pension, NPS, PM Vaya Vandana", color: "from-orange-50 to-amber-50", border: "border-orange-200" },
  { icon: "🛡️", title: "Insurance", count: "2 Schemes", desc: "PM Jeevan Jyoti Bima, PM Fasal Bima", color: "from-cyan-50 to-sky-50", border: "border-cyan-200" },
  { icon: "🌾", title: "Food", count: "7 Schemes", desc: "PM Garib Kalyan Anna, NFSA, AAY, PM Poshan", color: "from-lime-50 to-green-50", border: "border-lime-200" },
  { icon: "🏦", title: "Banking", count: "3 Schemes", desc: "PM Jan Dhan Yojana, PM Garib Kalyan Package", color: "from-indigo-50 to-sky-50", border: "border-indigo-200" },
];

// Testimonials
const TESTIMONIALS = [
  { name: "Ramesh Patil", role: "Farmer, Maharashtra", text: "I found PM Kisan and Fasal Bima in 2 minutes! The voice input in Marathi made it so easy.", avatar: "🧑‍🌾" },
  { name: "Priya Sharma", role: "Student, Delhi", text: "Found 3 scholarships I never knew existed. Got Rs 15,000 per month for my engineering course!", avatar: "👩‍🎓" },
  { name: "Sunita Devi", role: "Homemaker, UP", text: "The Hindi voice support helped me a lot. Got Ujjwala Yojana and Matru Vandana both applied!", avatar: "👩" },
];

export default function LandingPage({ onGetStarted, lang, onChangeLanguage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tickerPos, setTickerPos] = useState(0);
  const [activeCategory, setActiveCategory] = useState(null);
  const tickerRef = useRef(null);

  // Auto scroll ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setTickerPos(prev => {
        const max = SCHEMES.length * 160;
        return prev >= max ? 0 : prev + 1;
      });
    }, 20);
    return () => clearInterval(interval);
  }, []);

  // Smooth scroll to section
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-gray-900 font-sans overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .hero-gradient { background: linear-gradient(135deg, #f0fdf4 0%, #fafaf7 50%, #f0f9ff 100%); }
        .green-btn { background: #1a5c38; transition: all 0.3s; }
        .green-btn:hover { background: #145230; transform: translateY(-2px); box-shadow: 0 10px 30px rgba(26,92,56,0.3); }
        .card-hover { transition: all 0.3s; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.08); }
        .ticker-wrap { overflow: hidden; }
        .nav-link { transition: color 0.2s; }
        .nav-link:hover { color: #1a5c38; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #1a5c38; border-radius: 3px; }
      `}</style>

      {/* ── NAVBAR ── */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1a5c38] flex items-center justify-center text-white font-black text-sm">Y</div>
            <span className="font-black text-xl text-gray-900">Yojana<span className="text-[#1a5c38]">.ai</span></span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {[["Home","hero"],["How it works","how-it-works"],["Categories","categories"],["About","about"]].map(([label,id]) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="nav-link text-sm font-medium text-gray-600">{label}</button>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1 bg-emerald-50 rounded-xl p-1 border border-emerald-100">
              <Globe className="w-3.5 h-3.5 text-[#1a5c38] ml-1" />
              {[["en", "EN"], ["hi", "हि"], ["mr", "म"]].map(([code, label]) => (
                <button key={code} onClick={() => onChangeLanguage?.(code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    lang === code ? "bg-[#1a5c38] text-white shadow-sm" : "text-[#1a5c38] hover:text-[#134429]"
                  }`}>
                  {label}
                </button>
              ))}
            </div>
            <button onClick={onGetStarted}
              className="text-sm font-medium text-gray-600 hover:text-[#1a5c38] transition-colors">
              Sign In
            </button>
          </div>

          {/* Mobile menu */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-gray-600">
            {menuOpen ? <X className="w-6 h-6"/> : <Menu className="w-6 h-6"/>}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden mt-4 pb-4 border-t border-gray-100 pt-4 space-y-3">
              {[["Home","hero"],["How it works","how-it-works"],["Categories","categories"]].map(([label,id]) => (
                <button key={id} onClick={() => scrollTo(id)}
                  className="block w-full text-left text-sm font-medium text-gray-600 py-2 hover:text-[#1a5c38]">{label}</button>
              ))}

              <div className="flex items-center gap-1 bg-emerald-50 rounded-xl p-1 border border-emerald-100 w-fit">
                <Globe className="w-3.5 h-3.5 text-[#1a5c38] ml-1" />
                {[["en", "EN"], ["hi", "हि"], ["mr", "म"]].map(([code, label]) => (
                  <button key={code} onClick={() => onChangeLanguage?.(code)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      lang === code ? "bg-[#1a5c38] text-white shadow-sm" : "text-[#1a5c38]"
                    }`}>
                    {label}
                  </button>
                ))}
              </div>

              <button onClick={onGetStarted}
                className="w-full green-btn text-[#FAFAF7] text-sm font-semibold px-5 py-3 rounded-xl mt-2">
                Find My Schemes
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* ── HERO SECTION ── */}
      <section id="hero" className="hero-gradient pt-28 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}>

              {/* Badge */}
              <motion.div
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="inline-flex items-center gap-2 bg-[#1a5c38]/8 text-[#1a5c38] text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-[#1a5c38]/20">
                <Zap className="w-3.5 h-3.5"/>
                AI AGENT • POWERED BY MISTRAL + WHISPER
              </motion.div>

              {/* Headline */}
              <h1 className="text-5xl md:text-6xl font-black text-gray-900 leading-tight mb-6">
                Government<br />
                schemes,<br />
                <span className="text-[#1a5c38]">found & filed</span><br />
                for you.
              </h1>

              {/* Subtitle */}
              <p className="text-gray-500 text-lg leading-relaxed mb-8 max-w-md">
                Speak or type your details. Our multi-agent AI checks 100+ Indian government schemes, ranks the best fits, explains them in your language, and helps you apply instantly.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-4 mb-8">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onGetStarted}
                  className="green-btn text-white font-bold px-8 py-4 rounded-2xl text-base flex items-center gap-2 shadow-lg shadow-green-900/20">
                  Start — it's free
                  <ArrowRight className="w-5 h-5"/>
                </motion.button>
                <button className="flex items-center gap-2 text-gray-600 font-medium text-sm px-4 py-4 hover:text-[#1a5c38] transition-colors">
                  <Mic className="w-4 h-4 text-[#1a5c38]"/>
                  Voice input in Hindi, Marathi & English
                </button>
              </div>

              {/* Social Proof */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {["🧑‍🌾","👩‍🎓","👩","🧑‍💼","👨‍🌾"].map((emoji,i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-sm">
                      {emoji}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400"/>)}
                  </div>
                  <p className="text-xs text-gray-500"><span className="font-semibold text-gray-700">500+</span> citizens found their schemes</p>
                </div>
              </div>
            </motion.div>

            {/* Right Content — Interactive Visual Schemes UI */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="relative">

              {/* Category Showcase Grid Card */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-white/80 backdrop-blur-sm p-6">
                <div className="text-center mb-5">
                  <span className="text-[#1a5c38] text-xs font-bold tracking-widest uppercase">Browse by Category</span>
                  <h3 className="text-2xl font-black text-gray-900 mt-1">Schemes for <span className="text-[#1a5c38]">every Indian</span></h3>
                  <p className="text-xs text-gray-400 mt-1">100+ schemes across farming, education, health, pension & banking</p>
                </div>

                {/* Grid matching category cards layout */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {CATEGORIES.map((cat, i) => (
                    <div key={i} className={`p-2.5 rounded-2xl border bg-gradient-to-br ${cat.color} ${cat.border} flex flex-col justify-between shadow-xs transition-transform hover:scale-105`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-lg">{cat.icon}</span>
                        <span className="text-[9px] font-bold text-[#1a5c38] bg-white/80 px-1.5 py-0.5 rounded-full border border-green-200/50">{cat.count}</span>
                      </div>
                      <div>
                        <p className="font-bold text-xs text-gray-900 leading-tight">{cat.title}</p>
                        <p className="text-[9px] text-gray-500 line-clamp-1 mt-0.5">{cat.desc}</p>
                      </div>
                      <div className="flex items-center gap-0.5 text-[#1a5c38] text-[9px] font-bold mt-1.5">
                        View schemes <ArrowRight className="w-2 h-2"/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating Trust Card */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-xl p-4 border border-gray-100 max-w-xs z-10">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1a5c38]/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-[#1a5c38]"/>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1a5c38] mb-0.5">TRUST THE AI</p>
                    <p className="text-xs text-gray-500">Every match is grounded in official scheme rules — no hallucinations.</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating Stats Card */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
                className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl p-4 border border-gray-100 z-10">
                <div className="text-center">
                  <div className="text-2xl font-black text-[#1a5c38]">100+</div>
                  <div className="text-xs text-gray-500 font-medium">Govt Schemes</div>
                  <div className="text-xs text-gray-400">Verified & Updated</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SCHEME TICKER ── */}
      <div className="bg-[#1a5c38] py-3 overflow-hidden">
        <div className="flex items-center gap-2" style={{ transform: `translateX(-${tickerPos}px)`, transition: "none", whiteSpace: "nowrap" }}>
          {[...SCHEMES, ...SCHEMES, ...SCHEMES].map((scheme, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 text-white/90 text-sm font-medium px-4">
              <span className="text-white/50">◆</span> {scheme}
            </span>
          ))}
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <span className="text-[#1a5c38] text-sm font-bold uppercase tracking-widest">How it works</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2">Find your schemes in <span className="text-[#1a5c38]">3 simple steps</span></h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card-hover relative text-center p-8 rounded-3xl border border-gray-100 bg-[#FAFAF7]">
                <div className="w-16 h-16 rounded-2xl bg-[#1a5c38]/8 flex items-center justify-center text-3xl mx-auto mb-5">
                  {step.icon}
                </div>
                <div className="w-7 h-7 rounded-full bg-[#1a5c38] text-white text-xs font-black flex items-center justify-center absolute top-6 right-6">
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES SECTION ── */}
      <section id="categories" className="py-20 px-6 bg-[#FAFAF7]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <span className="text-[#1a5c38] text-sm font-bold uppercase tracking-widest">BROWSE BY CATEGORY</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2">Schemes for <span className="text-[#1a5c38]">every Indian</span></h2>
            <p className="text-gray-500 mt-3">100+ schemes across farming, education, housing, health, employment, and banking</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((cat, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.02, y: -4 }}
                onClick={() => { setActiveCategory(i); onGetStarted(); }}
                className={`card-hover cursor-pointer p-6 rounded-3xl border bg-gradient-to-br ${cat.color} ${cat.border} flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-4xl">{cat.icon}</span>
                    <span className="text-xs font-bold text-[#1a5c38] bg-white/90 px-3 py-1 rounded-full border border-green-200 shadow-xs">
                      {cat.count}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{cat.title}</h3>
                  <p className="text-sm text-gray-600 mb-6 leading-relaxed">{cat.desc}</p>
                </div>
                <div className="flex items-center gap-1.5 text-[#1a5c38] text-sm font-bold pt-2">
                  View schemes <ArrowRight className="w-4 h-4"/>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <span className="text-[#1a5c38] text-sm font-bold uppercase tracking-widest">Testimonials</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2">Real citizens, <span className="text-[#1a5c38]">real benefits</span></h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card-hover p-6 rounded-3xl border border-gray-100 bg-[#FAFAF7]">
                <div className="flex items-center gap-1 mb-4">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400"/>)}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1a5c38]/10 flex items-center justify-center text-xl">{t.avatar}</div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 px-6 bg-[#1a5c38]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl font-black text-white">Why choose <span className="text-green-300">Yojana.ai?</span></h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: "🎤", title: "Voice in 3 Languages", desc: "Hindi, Marathi & English voice input" },
              { icon: "🤖", title: "Real AI Reasoning", desc: "Mistral AI explains WHY you qualify" },
              { icon: "📄", title: "Auto Form Fill", desc: "Pre-filled PDF applications ready" },
              { icon: "🔒", title: "100% Free", desc: "No hidden charges, no subscriptions" },
            ].map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/10 rounded-3xl p-6 text-white border border-white/10">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-bold mb-2">{f.title}</h3>
                <p className="text-green-100 text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section id="about" className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-12 border border-green-100">
            <h2 className="text-4xl font-black text-gray-900 mb-4">
              Ready to find your <span className="text-[#1a5c38]">benefits?</span>
            </h2>
            <p className="text-gray-500 mb-8">Join thousands of Indian citizens who discovered government schemes they never knew existed.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onGetStarted}
                className="green-btn text-white font-bold px-8 py-4 rounded-2xl text-base flex items-center justify-center gap-2 shadow-lg shadow-green-900/20">
                Get Started — It's Free
                <ArrowRight className="w-5 h-5"/>
              </motion.button>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8">
              {["✅ No signup required","✅ Works in 3 languages","✅ 100% Free"].map((f,i) => (
                <span key={i} className="text-xs text-gray-500 font-medium">{f}</span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-900 text-white py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1a5c38] flex items-center justify-center text-white font-black text-sm">Y</div>
            <span className="font-black text-lg">Yojana<span className="text-green-400">.ai</span></span>
          </div>
          <p className="text-gray-400 text-sm">Personal Agent for Government Scheme Discovery | Built with React + FastAPI + Mistral AI</p>
          <p className="text-gray-500 text-xs">© 2026 Yojana.ai</p>
        </div>
      </footer>
    </div>
  );
}