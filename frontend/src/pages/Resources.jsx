import React, { useState } from 'react';
import { Search, Bot, Mail, PhoneCall, Bell, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

const storiesData = [
  {
    id: 'ld',
    avatar: 'LD',
    name: 'Lakshmi Devi',
    role: 'Dairy Farmer · Telangana',
    quote: '"I had been farming for 30 years but never knew about government support."',
    desc: 'I had been farming for 30 years but never knew about government support. SchemeAI matched me to three schemes in one session. The PM Kisan money helped me buy seeds without a moneylender loan for the first time.',
    tags: ['PM Kisan', 'Kisan Credit Card', 'PM Fasal Bima'],
    benefit: '₹1.4 lakh/year'
  },
  {
    id: 'am',
    avatar: 'AM',
    name: 'Arjun Mehta',
    role: 'Small Business Owner · Gujarat',
    quote: '"Secured capital to expand my textile workshop hassle-free."',
    desc: 'Navigating government loans felt intimidating until SchemeAI evaluated my profile. Within days, I accessed low-interest business credit to scale up production and hire two apprentices.',
    tags: ['Mudra Loan', 'Stand-Up India'],
    benefit: '₹8 lakh loan at 4%'
  },
  {
    id: 'sk',
    avatar: 'SK',
    name: 'Sunita Kumari',
    role: 'Daily Wage Worker · Bihar',
    quote: '"Complete healthcare and food security for my entire family."',
    desc: 'Medical expenses used to drain all our savings. Through SchemeAI, I found out our family was eligible for health cover and subsidized food grains under central welfare schemes.',
    tags: ['Ayushman Bharat', 'PMGKAY'],
    benefit: '₹5 lakh health cover + food'
  },
  {
    id: 'rp',
    avatar: 'RP',
    name: 'Rohan Patil',
    role: 'Engineering Student · Maharashtra',
    quote: '"Scholarship support made higher education possible for me."',
    desc: 'I almost quit my studies due to financial strain. The AI matched me with post-metric scholarships tailored for engineering students in my state.',
    tags: ['National Scholarship', 'Fee Reimbursement'],
    benefit: '₹48,000/year'
  },
  {
    id: 'fs',
    avatar: 'FS',
    name: 'Fatima Shaikh',
    role: 'Self-Help Group Member · West Bengal',
    quote: '"Got support for building our home and expanding our SHG."',
    desc: 'SchemeAI helped our self-help group members apply for housing grants and micro-credit support, drastically improving our quality of life.',
    tags: ['PMAY Urban', 'NRLM Microcredit'],
    benefit: 'Housing + ₹2.3L saved'
  },
  {
    id: 'gr',
    avatar: 'GR',
    name: 'Ganesh Rao',
    role: 'Auto-Rickshaw Driver · Karnataka',
    quote: '"Locked in old-age pension for peace of mind."',
    desc: 'Working in the informal sector, I had no retirement backup. SchemeAI helped me set up an automated monthly pension scheme with full government co-contribution.',
    tags: ['Atal Pension Yojana'],
    benefit: '₹3,000 monthly pension locked in'
  }
];

const helpArticles = [
  { id: 1, title: 'How to find schemes using the AI agent', cat: 'Getting Started', views: '12.4k', read: '3 min read' },
  { id: 2, title: 'Creating your eligibility profile', cat: 'Getting Started', views: '9.1k', read: '4 min read' },
  { id: 3, title: 'What documents will I need?', cat: 'Getting Started', views: '8.6k', read: '5 min read' },
  { id: 4, title: 'How to apply for a scheme step by step', cat: 'Applications', views: '11.2k', read: '6 min read' },
  { id: 5, title: 'Tracking your application status', cat: 'Applications', views: '7.3k', read: '2 min read' },
  { id: 6, title: 'What to do if your application is rejected', cat: 'Applications', views: '5.8k', read: '4 min read' },
  { id: 7, title: 'Updating your personal details', cat: 'Account & Profile', views: '4.2k', read: '2 min read' },
  { id: 8, title: 'Changing your mobile number', cat: 'Account & Profile', views: '3.1k', read: '3 min read' },
  { id: 9, title: 'Understanding benefit types (cash vs in-kind)', cat: 'Schemes', views: '6.7k', read: '5 min read' },
  { id: 10, title: 'Central vs state government schemes — what\'s the difference?', cat: 'Schemes', views: '5.5k', read: '4 min read' },
  { id: 11, title: 'Supported languages and how to switch', cat: 'Technical', views: '2.9k', read: '1 min read' },
  { id: 12, title: 'DigiLocker integration guide', cat: 'Technical', views: '4.8k', read: '3 min read' }
];

const faqs = [
  { q: "How accurate is the AI eligibility check?", a: "Our AI model is updated weekly with official government portal guidelines, ensuring over 98% accuracy based on the criteria you input." },
  { q: "Does SchemeAI help with applications directly?", a: "Yes! SchemeAI provides step-by-step guidance, pre-fills official application forms using your saved profile, and links directly to official government portals." },
  { q: "What languages are supported?", a: "SchemeAI currently supports 12 Indian languages including Hindi, English, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, and Punjabi." },
  { q: "Is my personal identification data stored securely?", a: "Your privacy is our priority. Sensitive government identifiers are encrypted end-to-end and stored according to national data safety protocols." },
  { q: "How do I report incorrect scheme information?", a: "You can click the 'Report Issue' button at the bottom of any scheme details page or send an email directly to support@schemeai.in." },
  { q: "Can CSC operators use SchemeAI for citizens?", a: "Yes, Common Service Center operators can sign up for a CSC partner account to assist multiple citizens efficiently." }
];

const newsArticles = [
  {
    id: 1,
    type: 'New Release',
    date: '4 Nov 2024',
    title: 'PM Kisan 18th Installment Released — ₹2,000 Transferred to 9.4 Crore Farmers',
    desc: 'The 18th installment of PM Kisan Samman Nidhi has been released, with ₹2,000 directly transferred to over 9.4 crore eligible farmers across India.',
    ministry: 'Ministry of Agriculture',
    cat: 'Agriculture',
    featured: true
  },
  {
    id: 2,
    type: 'Policy Update',
    date: '1 Nov 2024',
    title: 'Ayushman Bharat Expanded: Senior Citizens Above 70 Now Eligible',
    desc: 'In a major expansion, all senior citizens aged 70 and above are now eligible for Ayushman Bharat PM-JAY coverage of ₹5 lakh per year, regardless of income.',
    ministry: 'Ministry of Health',
    cat: 'Health'
  },
  {
    id: 3,
    type: 'Deadline Alert',
    date: '29 Oct 2024',
    title: 'National Scholarship Portal Applications Open: 15 November Deadline',
    desc: 'NSP has opened applications for all pre-matric and post-matric scholarships. Students from SC/ST/OBC/Minority communities must apply before 15 November.',
    ministry: 'Ministry of Education',
    cat: 'Education'
  },
  {
    id: 4,
    type: 'New Scheme',
    date: '25 Oct 2024',
    title: 'PMAY Urban 2.0 Launched: 1 Crore Additional Houses Sanctioned',
    desc: 'The government announced PMAY Urban 2.0 with sanction for 1 crore additional affordable houses for the urban poor and middle-income groups.',
    ministry: 'Ministry of Housing',
    cat: 'Housing'
  },
  {
    id: 5,
    type: 'Enhancement',
    date: '22 Oct 2024',
    title: 'Mudra Loan Limit Raised from ₹10 Lakh to ₹20 Lakh for Tarun Category',
    desc: 'To boost micro-enterprise growth, the Finance Ministry has raised the Mudra loan ceiling for the Tarun category from ₹10 lakh to ₹20 lakh.',
    ministry: 'Ministry of Finance',
    cat: 'Business'
  },
  {
    id: 6,
    type: 'Milestone',
    date: '18 Oct 2024',
    title: 'Stand-Up India: 1 Lakh New Accounts Opened for SC/ST Entrepreneurs in Q3',
    desc: 'Stand-Up India scheme crossed a milestone with 1 lakh new bank accounts opened for SC/ST and women entrepreneurs in the July-September quarter.',
    ministry: 'Ministry of Finance',
    cat: 'Business'
  },
  {
    id: 7,
    type: 'Extension',
    date: '15 Oct 2024',
    title: 'Free Ration Extended Until December 2028 Under PMGKAY',
    desc: 'The government extended the Pradhan Mantri Garib Kalyan Anna Yojana for 5 more years, ensuring 5 kg free food grains monthly for 80 crore beneficiaries.',
    ministry: 'Ministry of Food Security',
    cat: 'Food Security'
  },
  {
    id: 8,
    type: 'Milestone',
    date: '10 Oct 2024',
    title: 'Atal Pension Yojana Subscribers Cross 7 Crore Mark',
    desc: 'APY has crossed 7 crore subscribers, driven by an outreach campaign targeting informal sector workers in tier-2 and tier-3 cities.',
    ministry: 'Ministry of Finance',
    cat: 'Pension'
  }
];

export default function Resources() {
  const [activeTab, setActiveTab] = useState('stories');
  
  // Stories state
  const [selectedStoryId, setSelectedStoryId] = useState('ld');
  const selectedStory = storiesData.find(s => s.id === selectedStoryId) || storiesData[0];

  // Help state
  const [helpSearch, setHelpSearch] = useState('');
  const [activeHelpCategory, setActiveHelpCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState(null);

  // News state
  const [newsSearch, setNewsSearch] = useState('');
  const [activeNewsCategory, setActiveNewsCategory] = useState('All');

  const filteredHelpArticles = helpArticles.filter(a => {
    const matchesCat = activeHelpCategory === 'All' || a.cat === activeHelpCategory;
    const matchesQuery = a.title.toLowerCase().includes(helpSearch.toLowerCase()) || a.cat.toLowerCase().includes(helpSearch.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const filteredNews = newsArticles.filter(n => {
    const matchesCat = activeNewsCategory === 'All' || n.cat === activeNewsCategory;
    const matchesQuery = n.title.toLowerCase().includes(newsSearch.toLowerCase()) || 
                         n.desc.toLowerCase().includes(newsSearch.toLowerCase()) || 
                         n.ministry.toLowerCase().includes(newsSearch.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Sub-Header Navigation */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 text-white p-2 rounded-lg font-bold">SAI</div>
              <span className="text-xl font-bold tracking-tight">Resources Hub</span>
            </div>
            <nav className="flex space-x-1 sm:space-x-2 bg-slate-800/80 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('stories')}
                className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
                  activeTab === 'stories' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                Stories of Change
              </button>
              <button
                onClick={() => setActiveTab('help')}
                className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
                  activeTab === 'help' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                Help Center
              </button>
              <button
                onClick={() => setActiveTab('news')}
                className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
                  activeTab === 'news' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                News & Updates
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* TAB 1: STORIES OF CHANGE */}
      {activeTab === 'stories' && (
        <section>
          <div className="bg-slate-900 text-white py-16 px-4 text-center">
            <span className="text-amber-400 font-semibold text-xs tracking-widest uppercase">Real Impact</span>
            <h1 className="text-4xl sm:text-5xl font-bold mt-2 mb-4 font-serif">Stories of Change</h1>
            <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
              Every number represents a real Indian citizen whose life improved because they found a scheme they were entitled to.
            </p>
          </div>

          <div className="max-w-6xl mx-auto px-4 -mt-8 relative z-10">
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center border border-slate-100">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">4.2M+</div>
                <div className="text-xs sm:text-sm font-medium text-slate-500">Citizens Helped</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">₹890Cr+</div>
                <div className="text-xs sm:text-sm font-medium text-slate-500">Benefits Unlocked</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">97.3%</div>
                <div className="text-xs sm:text-sm font-medium text-slate-500">Satisfaction Rate</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">28 States</div>
                <div className="text-xs sm:text-sm font-medium text-slate-500">Across India</div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md">Featured Story</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight font-serif">{selectedStory.quote}</h2>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">{selectedStory.desc}</p>

                <div className="flex items-center space-x-3 pt-2">
                  <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-sm">
                    {selectedStory.avatar}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{selectedStory.name}</h3>
                    <p className="text-xs text-slate-500">{selectedStory.role}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {selectedStory.tags.map((tag, idx) => (
                    <span key={idx} className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-full">{tag}</span>
                  ))}
                </div>

                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                  <span className="text-emerald-800 font-extrabold text-lg sm:text-xl">{selectedStory.benefit}</span>
                  <span className="text-emerald-700 text-xs sm:text-sm font-medium">in benefits unlocked</span>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                {storiesData.map(story => (
                  <div
                    key={story.id}
                    onClick={() => setSelectedStoryId(story.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedStoryId === story.id ? 'bg-white border-slate-900 shadow-md ring-2 ring-slate-900' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
                        {story.avatar}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{story.name}</h4>
                        <p className="text-xs text-slate-500">{story.role}</p>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-emerald-600">{story.benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: HELP CENTER */}
      {activeTab === 'help' && (
        <section>
          <div className="bg-slate-900 text-white py-14 px-4 text-center">
            <span className="text-amber-400 font-semibold text-xs tracking-widest uppercase">Help Center</span>
            <h1 className="text-3xl sm:text-4xl font-bold mt-2 mb-6 font-serif">How can we help you?</h1>
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={helpSearch}
                onChange={(e) => setHelpSearch(e.target.value)}
                placeholder="Search help articles..."
                className="w-full pl-11 pr-4 py-3 rounded-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-md"
              />
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-3 shadow-sm">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">AI Assistant</h3>
              <p className="text-xs text-slate-500">Ask questions directly to the SchemeAI bot</p>
              <button onClick={() => alert('Opening Chat...')} className="w-full py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50">Open Chat</button>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-3 shadow-sm">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">Email Support</h3>
              <p className="text-xs text-slate-500">support@schemeai.in · Response in 24h</p>
              <button onClick={() => alert('Redirecting to mail...')} className="w-full py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50">Send Email</button>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-3 shadow-sm">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mx-auto">
                <PhoneCall className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">Helpline</h3>
              <p className="text-xs text-slate-500">1800-123-4567 · Mon-Sat 9am-6pm</p>
              <button onClick={() => alert('Calling helpline...')} className="w-full py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50">Call Now</button>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 py-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Browse Help Articles</h2>
            <div className="flex flex-wrap gap-2 mb-8">
              {['All', 'Getting Started', 'Applications', 'Account & Profile', 'Schemes', 'Technical'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveHelpCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeHelpCategory === cat ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredHelpArticles.map((a) => (
                <div key={a.id} onClick={() => alert(`Opening Article: ${a.title}`)} className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{a.cat}</span>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{a.title}</h4>
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-slate-400 pt-2 border-t border-slate-50">
                    <span>{a.views} views</span>
                    <span>{a.read}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 py-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {faqs.map((f, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <button onClick={() => setOpenFaq(openFaq === idx ? null : idx)} className="w-full px-5 py-4 text-left font-semibold text-slate-900 text-sm flex justify-between items-center hover:bg-slate-50">
                    <span>{f.q}</span>
                    {openFaq === idx ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </button>
                  {openFaq === idx && <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 border-t border-slate-100 pt-3">{f.a}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: NEWS & UPDATES */}
      {activeTab === 'news' && (
        <section>
          <div className="bg-slate-900 text-white py-14 px-4 text-center">
            <span className="text-amber-400 font-semibold text-xs tracking-widest uppercase">Latest Updates</span>
            <h1 className="text-3xl sm:text-4xl font-bold mt-2 mb-6 font-serif">Scheme News & Policy Updates</h1>
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={newsSearch}
                onChange={(e) => setNewsSearch(e.target.value)}
                placeholder="Search news and updates..."
                className="w-full pl-11 pr-4 py-3 rounded-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-md"
              />
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-4">
              {['All', 'Agriculture', 'Health', 'Education', 'Housing', 'Business', 'Food Security', 'Pension'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveNewsCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeNewsCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-6">
                {filteredNews.map((n) => (
                  <div key={n.id} className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded">{n.type}</span>
                      <span className="text-xs text-slate-400">{n.date}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">{n.title}</h3>
                    <p className="text-slate-600 text-xs leading-relaxed">{n.desc}</p>
                    <div className="text-[11px] text-slate-400 pt-1">{n.ministry}</div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center space-x-2 text-amber-600 font-bold text-sm">
                    <Bell className="w-4 h-4" />
                    <span>Get Alerts</span>
                  </div>
                  <p className="text-xs text-slate-500">Receive updates on new schemes and deadlines via SMS or email.</p>
                  <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed!'); }} className="space-y-3">
                    <input type="text" placeholder="+91 mobile number" required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg text-xs font-bold">Subscribe Free</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}