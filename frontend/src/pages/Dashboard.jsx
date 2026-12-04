import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Notification from "../components/Notification";
import NotificationsPage from "./NotificationsPage";
import ProfilePage from "./ProfilePage";
import SettingsPage from "./SettingsPage";
import {
  Bell,
  LogOut,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  User,
  TrendingUp,
  Users,
  BookOpen,
  Award,
  Clock,
  Star,
  Search,
  Map,
  Info,
  Mail,
  FileText,
  MessageSquare,
  ArrowLeft,
  Send,
  Building,
  Lock,
  Database,
  CheckCircle2,
  Settings,
} from "lucide-react";

const CATEGORIES = [
  {
    icon: "🌾",
    title: "Farmers",
    apiKey: "Agriculture",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Kisan Samman Nidhi", benefit: "Rs 6000/year", url: "https://pmkisan.gov.in" },
      { name: "Fasal Bima Yojana", benefit: "Crop insurance at 2% premium", url: "https://pmfby.gov.in" },
      { name: "Kisan Credit Card", benefit: "Credit up to Rs 3 lakh at 4%", url: "https://www.nabard.org" },
      { name: "Soil Health Card", benefit: "Free soil testing", url: "https://soilhealth.dac.gov.in" },
      { name: "PM Krishi Sinchayee Yojana", benefit: "Irrigation subsidies up to 55%", url: "https://pmksy.gov.in" },
      { name: "Paramparagat Krishi Vikas", benefit: "Rs 50,000/ha for organic farming", url: "https://pgsindia-ncof.dac.gov.in" },
      { name: "National Livestock Mission", benefit: "Up to 50% capital subsidy", url: "https://nlm.udyamimitra.in" },
      { name: "Agri Infrastructure Fund", benefit: "3% interest subvention", url: "https://agriinfra.dac.gov.in" },
      { name: "Sub-Mission on Seed & Planting", benefit: "Financial assistance for seed production", url: "https://seednet.gov.in" },
      { name: "PM Matsya Sampada Yojana", benefit: "Subsidies for fisheries infrastructure", url: "https://pmmsy.dof.gov.in" },
      { name: "RKVY - RAFTAAR", benefit: "Agri-business incubator grants", url: "https://rkvy.nic.in" },
      { name: "National Food Security Mission", benefit: "Demonstration & machinery subsidies", url: "https://nfsm.gov.in" },
      { name: "Mission for Integrated Horticulture", benefit: "Subsidies for greenhouse/cold storage", url: "https://midh.gov.in" },
      { name: "e-NAM", benefit: "Free digital agriculture trading network", url: "https://www.enam.gov.in" },
      { name: "SMAM Machinery Scheme", benefit: "40%-50% subsidy on farm tools", url: "https://agrimachinery.nic.in" },
      { name: "BAMETI Farmer Training", benefit: "Free skill enhancement programs", url: "https://dwe.dac.gov.in" },
      { name: "Coconut Palm Insurance Scheme", benefit: "75% premium covered by Govt", url: "https://coconutboard.in" },
      { name: "Gramin Bhandaran Yojana", benefit: "25% subsidy for rural godowns", url: "https://nabard.org" },
    ],
  },
  {
    icon: "🎓",
    title: "Students",
    apiKey: "Education",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "National Scholarship Portal", benefit: "Rs 1000-20000/month", url: "https://scholarships.gov.in" },
      { name: "PM Scholarship Scheme", benefit: "Rs 3000/month for girls", url: "https://ksb.gov.in" },
      { name: "Digital India Internship", benefit: "Rs 10000/month stipend", url: "https://digitalindia.gov.in" },
      { name: "Skill India Mission", benefit: "Free vocational training", url: "https://skillindia.gov.in" },
      { name: "PM Vidya Lakshmi Karyakram", benefit: "Education loan portal", url: "https://www.vidyalakshmi.co.in" },
      { name: "Central Sector Scheme Scholarship", benefit: "Rs 12,000/year for college students", url: "https://scholarships.gov.in" },
      { name: "Post-Matric Scholarship SC/ST", benefit: "Full tuition fee waiver & stipend", url: "https://socialjustice.gov.in" },
      { name: "Pragati Scholarship for Girls", benefit: "Rs 50,000/year for technical studies", url: "https://www.aicte-india.org" },
      { name: "Saksham Scholarship for Disabled", benefit: "Rs 50,000/year for technical education", url: "https://www.aicte-india.org" },
      { name: "AICTE Swanath Scholarship", benefit: "Rs 50,000/year for orphans", url: "https://www.aicte-india.org" },
      { name: "Prime Minister Research Fellowship", benefit: "Stipend up to Rs 80,000/month", url: "https://pmrf.in" },
      { name: "PM YASASVI Scholarship", benefit: "Rs 75,000 to Rs 1,25,000/year", url: "https://yet.nta.ac.in" },
      { name: "INSPIRE Scholarship for Higher Ed", benefit: "Rs 80,000/year for science students", url: "https://online-inspire.gov.in" },
      { name: "Begum Hazrat Mahal National Scholarship", benefit: "Financial assistance for minority girls", url: "https://maef.nic.in" },
      { name: "Ishan Uday Scholarship for NER", benefit: "Rs 7,800/month for North East students", url: "https://www.ugc.ac.in" },
      { name: "National Means cum Merit Scholarship", benefit: "Rs 12,000/year for Class 9-12", url: "https://scholarships.gov.in" },
      { name: "AICTE Doctoral Fellowship", benefit: "Fellowship of Rs 31,000/month", url: "https://www.aicte-india.org" },
      { name: "KVPY Fellowship", benefit: "Monthly stipend for science research", url: "https://kvpy.iisc.ac.in" },
      { name: "MANF Minority Fellowship", benefit: "Financial aid for M.Phil / Ph.D.", url: "https://www.ugc.ac.in" },
      { name: "OBC Pre-Matric Scholarship", benefit: "Tuition aid for school students", url: "https://socialjustice.gov.in" },
      { name: "Dr Babasaheb Ambedkar Swadhar Yojana", benefit: "Financial aid for SC/ST students housing", url: "https://sanjaymah.gov.in" },
      { name: "Rajarshi Chhatrapati Shahu Maharaj Scheme", benefit: "Fee reimbursement for EBC students", url: "https://mahadbt.maharashtra.gov.in" },
    ],
  },
  {
    icon: "👩",
    title: "Women",
    apiKey: "Women",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Ujjwala Yojana", benefit: "Free LPG connection", url: "https://pmuy.gov.in" },
      { name: "PM Ujjwala Yojana 2.0", benefit: "Refill plus free stove for migrants", url: "https://pmuy.gov.in" },
      { name: "Beti Bachao Beti Padhao", benefit: "Girl child education incentives", url: "https://wcd.nic.in" },
      { name: "Sukanya Samriddhi Yojana", benefit: "8.2% interest for girl child", url: "https://www.indiapost.gov.in" },
      { name: "PM Matru Vandana Yojana", benefit: "Rs 5000 for first birth", url: "https://pmmvy.wcd.gov.in" },
      { name: "Mahila Coir Yojana", benefit: "80% subsidy on equipment", url: "https://coirboard.gov.in" },
      { name: "Free Sewing Machine Scheme", benefit: "Free sewing machines for women", url: "https://india.gov.in" },
      { name: "STAND UP INDIA for Women", benefit: "Loans from Rs 10 Lakh to 1 Crore", url: "https://www.standupmitra.in" },
      { name: "Working Women Hostel Scheme", benefit: "Safe and affordable accommodation", url: "https://wcd.nic.in" },
      { name: "STEP (Skill Training for Women)", benefit: "Employability skill training", url: "https://wcd.nic.in" },
      { name: "Mahila Samridhi Yojana", benefit: "Microfinance loans at low interest", url: "https://nskfdc.nic.in" },
      { name: "Trade-Related Entrepreneurship (TREAD)", benefit: "Govt grant up to 30% of project cost", url: "https://msme.gov.in" },
      { name: "Nirbhaya Fund Initiatives", benefit: "Safety infrastructure & support", url: "https://wcd.nic.in" },
      { name: "Dhanalakshmi Scheme", benefit: "Cash transfers for girl child birth", url: "https://wcd.nic.in" },
      { name: "Maharashtra Aamchi Mulgi Scheme", benefit: "Financial grant for girl child welfare", url: "https://maharashtra.gov.in" },
    ],
  },
  {
    icon: "🏠",
    title: "Housing",
    apiKey: "Housing",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Awas Yojana Gramin", benefit: "Rs 1.20 lakh for house", url: "https://pmayg.nic.in" },
      { name: "PM Awas Yojana Urban", benefit: "6.5% interest subsidy", url: "https://pmaymis.gov.in" },
      { name: "Credit Linked Subsidy Scheme", benefit: "Up to Rs 2.67 Lakh interest subsidy", url: "https://pmaymis.gov.in" },
      { name: "Affordable Rental Housing Complexes", benefit: "Low cost rental housing for urban poor", url: "https://arhc.mohua.gov.in" },
      { name: "DDA Housing Scheme", benefit: "Subsidized flats in Delhi NCR", url: "https://dda.gov.in" },
      { name: "MHADA Housing Scheme", benefit: "Affordable houses in Maharashtra", url: "https://mhada.gov.in" },
      { name: "HUDA Affordable Housing", benefit: "Budget homes in Haryana", url: "https://hsvphry.org.in" },
      { name: "Light House Projects (LHP)", benefit: "Disaster-resilient modern housing", url: "https://righttohousing.mohua.gov.in" },
      { name: "Swarna Jayanti Shahari Rozgar", benefit: "Shelter & self-employment assistance", url: "https://mohua.gov.in" },
      { name: "Maharashtra Balasaheb Thackeray Housing", benefit: "Low-income urban shelter scheme", url: "https://maharashtra.gov.in" },
    ],
  },
  {
    icon: "💼",
    title: "Business",
    apiKey: "Business",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Mudra Yojana", benefit: "Loans up to Rs 10 lakh", url: "https://mudra.org.in" },
      { name: "Stand Up India", benefit: "Rs 10 lakh to 1 crore loan", url: "https://www.standupmitra.in" },
      { name: "Startup India Seed Fund", benefit: "Up to Rs 50 lakh funding", url: "https://seedfund.startupindia.gov.in" },
      { name: "PM SVANidhi", benefit: "Rs 50000 for street vendors", url: "https://pmsvanidhi.mohua.gov.in" },
      { name: "PM Vishwakarma Yojana", benefit: "Rs 3 Lakh loan at 5% interest", url: "https://pmvishwakarma.gov.in" },
      { name: "PMEGP (Prime Minister Employment Generation)", benefit: "Up to 35% subsidy on project cost", url: "https://kviconline.gov.in" },
      { name: "Credit Guarantee Fund Trust for MSEs", benefit: "Collateral-free credit up to Rs 2 Cr", url: "https://cgtmse.in" },
      { name: "MSME Champions Scheme", benefit: "Financial assistance for tech upgrades", url: "https://champions.gov.in" },
      { name: "ZED Certification Scheme", benefit: "Up to 80% subsidy on ZED certification", url: "https://zed.msme.gov.in" },
      { name: "ASPIRE Scheme for Innovation", benefit: "Grants for Livelihood Business Incubators", url: "https://msme.gov.in" },
      { name: "CLCSS for Technology Upgradation", benefit: "15% capital subsidy for MSME machinery", url: "https://msme.gov.in" },
      { name: "Design Clinic Scheme for MSMEs", benefit: "Up to Rs 40 Lakh for design projects", url: "https://msme.gov.in" },
      { name: "Single Point Registration Scheme", benefit: "Exemption from EMD for Govt tenders", url: "https://nsicspr.com" },
      { name: "Maharashtra Annasaheb Patil Loan Scheme", benefit: "Interest-free business credit assistance", url: "https://mprsp.maharashtra.gov.in" },
    ],
  },
  {
    icon: "🏥",
    title: "Health",
    apiKey: "Health",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "Ayushman Bharat PM-JAY", benefit: "Rs 5 lakh health cover", url: "https://pmjay.gov.in" },
      { name: "Janani Suraksha Yojana", benefit: "Rs 1400 for delivery", url: "https://nhm.gov.in" },
      { name: "PM Suraksha Bima", benefit: "Rs 2 lakh accident cover at Rs 20/year", url: "https://jansuraksha.gov.in" },
      { name: "PM Bharatiya Janaushadhi Pariyojana", benefit: "Quality generic medicines at 50-90% discount", url: "https://janaushadhi.gov.in" },
      { name: "Pradhan Mantri Swasthya Suraksha Yojana", benefit: "Upgradation of medical infrastructure", url: "https://pmssy.mohfw.gov.in" },
      { name: "Ayushman Bharat Digital Mission", benefit: "Universal Health ID creation & record tracking", url: "https://abdm.gov.in" },
      { name: "Janani Shishu Suraksha Karyakram", benefit: "Free delivery & sick newborn treatment", url: "https://nhm.gov.in" },
      { name: "National Tuberculosis Elimination Program", benefit: "Free treatment & Rs 500/month nutrition aid", url: "https://nikshay.in" },
      { name: "Rashtriya Arogya Nidhi", benefit: "Financial assistance for life-threatening diseases", url: "https://mohfw.gov.in" },
      { name: "Central Government Health Scheme (CGHS)", benefit: "Comprehensive medical care for employees", url: "https://cghs.nic.in" },
      { name: "Mission Indradhanush", benefit: "Free immunization for pregnant women & kids", url: "https://nhm.gov.in" },
      { name: "Mahatma Jyotirao Phule Jan Arogya Yojana", benefit: "Cashless health cover up to Rs 5 Lakh", url: "https://www.jeeconvandana.gov.in" },
    ],
  },
  {
    icon: "🛠️",
    title: "Employment",
    apiKey: "Employment",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "MGNREGA", benefit: "100 days guaranteed wage employment", url: "https://nrega.nic.in" },
      { name: "Deen Dayal Upadhyaya Grameen Kaushalya", benefit: "Placement-linked skill training for rural youth", url: "https://ddugky.gov.in" },
      { name: "National Rural Livelihood Mission", benefit: "Self-employment support via self-help groups", url: "https://aajeevika.gov.in" },
      { name: "PM Garib Kalyan Rozgar Abhiyaan", benefit: "125 days employment for migrant workers", url: "https://rural.nic.in" },
      { name: "Pradhan Mantri Kaushal Kendra", benefit: "Industry-aligned skill training & certification", url: "https://pmkvyofficial.org" },
      { name: "National Urban Livelihood Mission", benefit: "Skill development and wage employment in urban areas", url: "https://nulm.gov.in" },
    ],
  },
  {
    icon: "👴",
    title: "Pension",
    apiKey: "Pension",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "Atal Pension Yojana", benefit: "Guaranteed monthly pension Rs 1000 - 5000", url: "https://npscra.nsdl.co.in" },
      { name: "National Pension Scheme", benefit: "Market-linked pension and investment fund", url: "https://npstrust.org.in" },
      { name: "Pradhan Mantri Vaya Vandana Yojana", benefit: "Guaranteed 7.4% return for senior citizens", url: "https://licindia.in" },
      { name: "PM Kisan Maandhan Yojana", benefit: "Rs 3000/month pension for small farmers", url: "https://pmkmy.gov.in" },
      { name: "Pradhan Mantri Shram Yogi Maandhan", benefit: "Rs 3000/month pension for unorganized workers", url: "https://maandhan.in" },
    ],
  },
  {
    icon: "🛡️",
    title: "Insurance",
    apiKey: "Insurance",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Jeevan Jyoti Bima Yojana", benefit: "Rs 2 Lakh life insurance for Rs 436/year", url: "https://jansuraksha.gov.in" },
      { name: "PM Fasal Bima Yojana", benefit: "Comprehensive crop loss protection insurance", url: "https://pmfby.gov.in" },
    ],
  },
  {
    icon: "🍲",
    title: "Food",
    apiKey: "Food",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Garib Kalyan Anna Yojana", benefit: "Free food grains for eligible beneficiaries", url: "https://dfpd.gov.in" },
      { name: "National Food Security Act", benefit: "Subsidized food grains through PDS", url: "https://nfsa.gov.in" },
      { name: "Antyodaya Anna Yojana", benefit: "35 kg food grains/month for poorest families", url: "https://dfpd.gov.in" },
      { name: "Integrated Child Development Services", benefit: "Supplementary nutrition for children & mothers", url: "https://wcd.nic.in" },
      { name: "Poshan Abhiyaan", benefit: "Targeted nutritional outcomes for women & kids", url: "https://poshanabhiyaan.gov.in" },
      { name: "One Nation One Ration Card", benefit: "Nationwide ration card portability", url: "https://nfsa.gov.in" },
      { name: "PM Poshan Shakti Nirman", benefit: "Mid-day meals for school students", url: "https://pmposhan.education.gov.in" },
    ],
  },
  {
    icon: "🏦",
    title: "Banking",
    apiKey: "Banking",
    color: "from-green-50 to-emerald-50",
    border: "border-green-200",
    accent: "#16a34a",
    schemes: [
      { name: "PM Jan Dhan Yojana", benefit: "Zero balance account, debit card & accidental cover", url: "https://pmjdy.gov.in" },
      { name: "PM Garib Kalyan Package", benefit: "Direct cash relief transfers during financial distress", url: "https://financialservices.gov.in" },
    ],
  },
];

const ALL_SCHEMES_MASTER = [
  { id: 1, name: "PM Kisan Samman Nidhi", category: "Farmers", benefit: "Rs 6,000/year direct transfer", eligibility: "Small & Marginal Farmers", url: "https://pmkisan.gov.in" },
  { id: 2, name: "Ayushman Bharat PM-JAY", category: "Health", benefit: "Rs 5 Lakh medical coverage/year", eligibility: "Low Income Families", url: "https://pmjay.gov.in" },
  { id: 3, name: "PM Mudra Yojana", category: "Business", benefit: "Business loans up to Rs 10 Lakhs", eligibility: "Micro & Small Business", url: "https://mudra.org.in" },
  { id: 4, name: "Sukanya Samriddhi Yojana", category: "Women", benefit: "8.2% annual interest", eligibility: "Parents of Girl Child below 10yrs", url: "https://www.indiapost.gov.in" },
  { id: 5, name: "National Scholarship Portal", category: "Students", benefit: "Financial support up to Rs 20,000/mo", eligibility: "Students with >60% marks", url: "https://scholarships.gov.in" },
  { id: 6, name: "PM Awas Yojana Gramin", category: "Housing", benefit: "Financial assistance Rs 1.20 Lakh", eligibility: "Homeless & Kutcha House dwellers", url: "https://pmayg.nic.in" },
  { id: 7, name: "MGNREGA", category: "Employment", benefit: "100 days guaranteed employment", eligibility: "Rural Households", url: "https://nrega.nic.in" },
  { id: 8, name: "Atal Pension Yojana", category: "Pension", benefit: "Pension up to Rs 5,000/month", eligibility: "Citizens aged 18-40", url: "https://npscra.nsdl.co.in" },
  { id: 9, name: "PM Jeevan Jyoti Bima Yojana", category: "Insurance", benefit: "Rs 2 Lakh life insurance", eligibility: "Citizens aged 18-50", url: "https://jansuraksha.gov.in" },
  { id: 10, name: "PM Garib Kalyan Anna Yojana", category: "Food", benefit: "Free food grains distribution", eligibility: "NFSA Beneficiaries", url: "https://dfpd.gov.in" },
  { id: 11, name: "PM Jan Dhan Yojana", category: "Banking", benefit: "Zero balance bank account", eligibility: "Unbanked Citizens", url: "https://pmjdy.gov.in" },
];

const STATS = [
  { icon: BookOpen, label: "Total Schemes", value: "90+", color: "bg-[#f0fdf4] text-[#166534]", border: "border-emerald-100" },
  { icon: Users, label: "Citizens Helped", value: "1,200+", color: "bg-[#f0fdf4] text-[#166534]", border: "border-emerald-100" },
  { icon: Award, label: "Categories", value: "11", color: "bg-[#f0fdf4] text-[#166534]", border: "border-emerald-100" },
  { icon: TrendingUp, label: "Success Rate", value: "94%", color: "bg-[#f0fdf4] text-[#166534]", border: "border-emerald-100" },
];

const INITIAL_RECENT = [
  {
    query: "Schemes for farmers",
    time: "2 hours ago",
    schemes: [
      { name: "PM Kisan Samman Nidhi", url: "https://pmkisan.gov.in" },
      { name: "Fasal Bima Yojana", url: "https://pmfby.gov.in" },
      { name: "Kisan Credit Card", url: "https://www.nabard.org" },
      { name: "Soil Health Card", url: "https://soilhealth.dac.gov.in" },
      { name: "PM Mudra Yojana", url: "https://mudra.org.in" },
    ],
  },
  {
    query: "Student scholarship OBC",
    time: "Yesterday",
    schemes: [
      { name: "National Scholarship Portal", url: "https://scholarships.gov.in" },
      { name: "PM Scholarship Scheme", url: "https://ksb.gov.in" },
      { name: "Digital India Internship", url: "https://digitalindia.gov.in" },
      { name: "Skill India Mission", url: "https://skillindia.gov.in" },
    ],
  },
  {
    query: "Women business loan",
    time: "2 days ago",
    schemes: [
      { name: "PM Ujjwala Yojana", url: "https://pmuy.gov.in" },
      { name: "Stand Up India", url: "https://www.standupmitra.in" },
      { name: "Mudra Loan", url: "https://mudra.org.in" },
    ],
  },
];



export default function Dashboard({ user, onLogout, onEditProfile, onSchemeFinder, onUpdateUser }) {
  // Remember the last active tab across page refreshes.
  // Falls back to "dashboard" if nothing was saved yet, or if the saved
  // value isn't a valid tab (e.g. after you rename/remove one later).
  const VALID_TABS = ["dashboard", "browse", "by-state", "ai-chat", "about", "contact", "privacy", "notifications", "profile", "settings"];
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem("yojana_active_tab");
    return VALID_TABS.includes(saved) ? saved : "dashboard";
  });

  useEffect(() => {
    localStorage.setItem("yojana_active_tab", activeTab);
  }, [activeTab]);

  const [activeDropdown, setActiveDropdown] = useState(null);

  const [expandedRecent, setExpandedRecent] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [showNotif, setShowNotif] = useState(false);
  const [schemeData] = useState({});
  const [recentSearches] = useState(INITIAL_RECENT);

  const [analyzerQuery, setAnalyzerQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { sender: "ai", text: "Hello! I am your AI Assistant. Ask me anything about central or state government schemes!" },
  ]);

  const [contactForm, setContactForm] = useState({
    fullName: "",
    email: "",
    type: "General",
    message: "",
  });

  const dropdownRef = useRef(null);

  const [popularSchemes] = useState([
    { name: "Ayushman Bharat PM-JAY", searches: "12.4k", icon: "🏥", url: "https://pmjay.gov.in" },
    { name: "PM Kisan Samman Nidhi", searches: "10.1k", icon: "🌾", url: "https://pmkisan.gov.in" },
    { name: "PM Mudra Yojana", searches: "8.7k", icon: "💼", url: "https://mudra.org.in" },
    { name: "National Scholarship Portal", searches: "7.2k", icon: "🎓", url: "https://scholarships.gov.in" },
    { name: "PM Awas Yojana", searches: "6.8k", icon: "🏠", url: "https://pmayg.nic.in" },
  ]);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavClick = (tab) => {
    setActiveTab(tab);
    setActiveDropdown(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleDropdown = (menu) => {
    setActiveDropdown(activeDropdown === menu ? null : menu);
  };

  const filteredSchemes = ALL_SCHEMES_MASTER.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(analyzerQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(analyzerQuery.toLowerCase()) ||
      s.eligibility.toLowerCase().includes(analyzerQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || s.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setChatInput("");

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `Based on your request regarding "${userMsg}", you might be eligible for PM Kisan, PM Mudra, or Ayushman Bharat. Ask me for more specific recommendations!`,
        },
      ]);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col justify-between">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .card-hover { transition: all 0.3s; }
        .card-hover:hover { transform: translateY(-3px); box-shadow: 0 15px 35px rgba(0,0,0,0.08); }
      `}</style>

      {/* Main Header Navigation */}
      <nav className="bg-white border-b border-emerald-100 px-6 py-3.5 sticky top-0 z-50 shadow-sm" ref={dropdownRef}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button onClick={() => handleNavClick("dashboard")} className="flex items-center gap-2.5 text-left cursor-pointer">
              <div className="w-9 h-9 rounded-xl bg-[#1a5c38] flex items-center justify-center text-white font-black text-sm">
                Y
              </div>
              <span className="font-black text-xl text-gray-900">
                Yojana<span className="text-[#1a5c38]">.ai</span>
              </span>
            </button>

            <div className="hidden md:flex items-center gap-1 relative text-sm font-semibold text-gray-700">
              {/* Schemes Dropdown */}
              <div className="relative">
                <button
                  onClick={() => toggleDropdown("schemes")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer ${
                    activeDropdown === "schemes" || ["browse", "by-state"].includes(activeTab)
                      ? "bg-emerald-50 text-[#1a5c38]"
                      : ""
                  }`}
                >
                  Schemes <ChevronDown className="w-4 h-4 text-emerald-600" />
                </button>

                <AnimatePresence>
                  {activeDropdown === "schemes" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute left-0 top-12 w-80 bg-white rounded-3xl shadow-2xl border border-emerald-100 p-3 z-50 space-y-1"
                    >
                      <button
                        onClick={() => handleNavClick("browse")}
                        className="w-full text-left p-3 rounded-2xl hover:bg-emerald-50 flex items-start gap-3.5 transition-colors group cursor-pointer"
                      >
                        <Search className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-[#1a5c38]">Browse All Schemes</p>
                          <p className="text-xs text-gray-500 font-normal">1,200+ central & state schemes</p>
                        </div>
                      </button>

                      <button
                        onClick={() => handleNavClick("by-state")}
                        className="w-full text-left p-3 rounded-2xl hover:bg-emerald-50 flex items-start gap-3.5 transition-colors group cursor-pointer"
                      >
                        <Map className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-[#1a5c38]">By State</p>
                          <p className="text-xs text-gray-500 font-normal">State-specific welfare programs</p>
                        </div>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Resources Dropdown */}
              <div className="relative">
                <button
                  onClick={() => toggleDropdown("resources")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer ${
                    activeDropdown === "resources" ? "bg-emerald-50 text-[#1a5c38]" : ""
                  }`}
                >
                  Resources <ChevronDown className="w-4 h-4 text-emerald-600" />
                </button>

                <AnimatePresence>
                  {activeDropdown === "resources" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute left-0 top-12 w-72 bg-white rounded-3xl shadow-2xl border border-emerald-100 p-3 z-50 space-y-1"
                    >
                      <button
                        onClick={() => handleNavClick("browse")}
                        className="w-full text-left p-3 rounded-2xl hover:bg-emerald-50 flex items-start gap-3 transition-colors group cursor-pointer"
                      >
                        <BookOpen className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-[#1a5c38]">Documentation Guides</p>
                          <p className="text-xs text-gray-500 font-normal">Step-by-step application help</p>
                        </div>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* About Dropdown */}
              <div className="relative">
                <button
                  onClick={() => toggleDropdown("about")}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer ${
                    activeDropdown === "about" || ["about", "contact", "privacy"].includes(activeTab)
                      ? "bg-emerald-50 text-[#1a5c38]"
                      : ""
                  }`}
                >
                  About <ChevronDown className="w-4 h-4 text-emerald-600" />
                </button>

                <AnimatePresence>
                  {activeDropdown === "about" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute left-0 top-12 w-72 bg-white rounded-3xl shadow-2xl border border-emerald-100 p-3 z-50 space-y-1"
                    >
                      <button
                        onClick={() => handleNavClick("about")}
                        className="w-full text-left p-3 rounded-2xl hover:bg-emerald-50 flex items-start gap-3 transition-colors group cursor-pointer"
                      >
                        <Info className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-[#1a5c38]">About SchemeAI</p>
                          <p className="text-xs text-gray-500 font-normal">Our mission and team</p>
                        </div>
                      </button>

                      <button
                        onClick={() => handleNavClick("contact")}
                        className="w-full text-left p-3 rounded-2xl hover:bg-emerald-50 flex items-start gap-3 transition-colors group cursor-pointer"
                      >
                        <Mail className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-[#1a5c38]">Contact Us</p>
                          <p className="text-xs text-gray-500 font-normal">Get in touch</p>
                        </div>
                      </button>

                      <button
                        onClick={() => handleNavClick("privacy")}
                        className="w-full text-left p-3 rounded-2xl hover:bg-emerald-50 flex items-start gap-3 transition-colors group cursor-pointer"
                      >
                        <FileText className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm group-hover:text-[#1a5c38]">Privacy Policy</p>
                          <p className="text-xs text-gray-500 font-normal">How we protect your data</p>
                        </div>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* AI Chat Link */}
              <button
                onClick={() => handleNavClick("ai-chat")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer ${
                  activeTab === "ai-chat" ? "bg-emerald-50 text-[#1a5c38]" : ""
                }`}
              >
                <MessageSquare className="w-4 h-4 text-[#1a5c38]" /> AI Chat
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
  <button
    onClick={() => setShowNotif(!showNotif)}
    className="relative w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center hover:bg-emerald-100 transition-colors cursor-pointer"
  >
    <Bell className="w-4 h-4 text-[#1a5c38]" />
    {unreadCount > 0 && (
      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
        {unreadCount}
      </span>
    )}
  </button>

  {showNotif && (
    <Notification
      onUnreadCountChange={setUnreadCount}
      onViewAll={() => { setShowNotif(false); setActiveTab("notifications"); }}
    />
  )}
</div>

            <button
              onClick={() => setActiveTab("profile")}
              className="flex items-center gap-2 hover:bg-emerald-50 px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-[#1a5c38]/10 flex items-center justify-center">
                <User className="w-4 h-4 text-[#1a5c38]" />
              </div>
              <span className="text-sm font-semibold text-gray-700 hidden md:block">{user?.name || "User"}</span>
            </button>

            <button
              onClick={onLogout}
              className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center hover:bg-red-50 transition-colors group cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#1a5c38] group-hover:text-red-500 transition-colors" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-6 py-8 flex-1 w-full">
        {/* PAGE 1: Main Dashboard */}
        {activeTab === "dashboard" && (
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-black text-gray-900">
                Welcome back, <span className="text-[#1a5c38]">{user?.name?.split(" ")[0] || "Friend"}!</span> 👋
              </h1>
              <p className="text-gray-500 mt-1">Here's what's available for you today</p>
            </motion.div>

            {/* Stats Row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
            >
              {STATS.map((stat, i) => (
                <div key={i} className={`card-hover bg-white rounded-2xl p-5 border ${stat.border} flex items-center gap-4`}>
                  <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center flex-shrink-0`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* AI Assistant Banner */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gradient-to-r from-[#1a5c38] to-[#2d7a50] rounded-3xl p-6 mb-8 flex items-center justify-between shadow-sm"
            >
              <div>
                <h2 className="text-white font-bold text-lg mb-1">🤖 Find Schemes Made For You</h2>
                <p className="text-green-100 text-sm">Fill your profile or speak into the AI assistant to get personalized scheme matches</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onSchemeFinder}
                className="bg-white text-[#1a5c38] font-bold px-6 py-3 rounded-2xl text-sm flex-shrink-0 ml-4 shadow-lg cursor-pointer"
              >
                Start AI Assistant →
              </motion.button>
            </motion.div>

            {/* Popular & Recent Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              {/* Popular Schemes */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-5">
                  <TrendingUp className="w-5 h-5 text-[#1a5c38]" />
                  <h3 className="font-bold text-gray-900">Popular This Week</h3>
                </div>
                <div className="space-y-3">
                  {popularSchemes.map((s, i) => (
                    <div key={i} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-emerald-300 w-4">{i + 1}</span>
                        <span className="text-lg">{s.icon || "🏛️"}</span>
                        <div>
                          <p className="text-sm font-semibold text-gray-800 group-hover:text-[#1a5c38] transition-colors">{s.name}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {s.searches} searches
                          </p>
                        </div>
                      </div>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-[#1a5c38] flex items-center justify-center transition-colors group/btn"
                      >
                        <ExternalLink className="w-3 h-3 text-[#1a5c38] group-hover/btn:text-white" />
                      </a>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Recent Searches */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-5">
                  <Clock className="w-5 h-5 text-[#1a5c38]" />
                  <h3 className="font-bold text-gray-900">Recent Searches</h3>
                </div>
                <div className="space-y-4">
                  {recentSearches.map((r, i) => (
                    <div key={i} className="rounded-2xl bg-emerald-50/50 border border-emerald-100 overflow-hidden">
                      <button
                        onClick={() => setExpandedRecent(expandedRecent === i ? null : i)}
                        className="w-full p-3 text-left flex items-center justify-between cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-semibold text-gray-800">🔍 {r.query}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-gray-400">{r.time}</p>
                            {r.schemes && r.schemes.length > 0 && (
                              <span className="text-xs bg-[#1a5c38]/10 text-[#1a5c38] font-semibold px-2 py-0.5 rounded-full">
                                {r.schemes.length} schemes
                              </span>
                            )}
                          </div>
                        </div>
                        {expandedRecent === i ? (
                          <ChevronUp className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-emerald-600" />
                        )}
                      </button>
                      {expandedRecent === i && r.schemes && (
                        <div className="border-t border-emerald-100 px-3 pb-3 pt-2 space-y-2">
                          {r.schemes.map((s, j) => (
                            <div key={j} className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-emerald-100">
                              <p className="text-xs font-medium text-gray-700">{s.name}</p>
                              <a
                                href={s.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs bg-[#1a5c38] text-white px-2 py-0.5 rounded-full"
                              >
                                View →
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Quick Tips */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-emerald-50/60 rounded-3xl border border-emerald-100 p-6"
              >
                <div className="flex items-center gap-2 mb-5">
                  <span className="text-xl">💡</span>
                  <h3 className="font-bold text-gray-900">Quick Tips</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { tip: "Use voice input in Hindi or English for faster results", icon: "🎤" },
                    { tip: "Keep your key identification and bank account details ready for applications", icon: "📄" },
                    { tip: "Consult our AI assistant for instant application guidance", icon: "🤖" },
                    { tip: "Most schemes have an annual deadline — apply early!", icon: "⏰" },
                  ].map((t, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="text-lg flex-shrink-0">{t.icon}</span>
                      <p className="text-sm text-gray-600 leading-relaxed">{t.tip}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Categories */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <h2 className="text-xl font-black text-gray-900 mb-5">Browse by Category</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {CATEGORIES.map((cat, i) => {
                  const currentSchemes = schemeData[cat.apiKey] || cat.schemes;
                  return (
                    <div
                      key={i}
                      className="card-hover rounded-3xl border border-emerald-100 bg-white overflow-hidden shadow-sm"
                    >
                      <button onClick={() => setExpanded(expanded === i ? null : i)} className="w-full p-5 text-left cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-2xl">
                              {cat.icon}
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900">{cat.title}</h3>
                              <p className="text-xs text-gray-500">{currentSchemes.length} schemes available</p>
                            </div>
                          </div>
                          {expanded === i ? (
                            <ChevronUp className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-emerald-600" />
                          )}
                        </div>
                      </button>

                      {expanded === i && (
                        <div className="border-t border-emerald-100 px-5 pb-5 pt-3 space-y-2.5 bg-emerald-50/30">
                          {currentSchemes.map((scheme, j) => (
                            <div key={j} className="flex items-center justify-between bg-white rounded-2xl p-3 shadow-sm border border-emerald-100">
                              <div>
                                <p className="text-sm font-semibold text-gray-800">{scheme.name}</p>
                                {scheme.benefit && (
                                  <p className="text-xs font-medium mt-0.5 text-[#1a5c38]">
                                    💰 {scheme.benefit}
                                  </p>
                                )}
                              </div>
                              <a
                                href={scheme.url || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ml-2 bg-emerald-50 hover:bg-[#1a5c38] group/link"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-[#1a5c38] group-hover/link:text-white" />
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}

        {/* PAGE 2: Browse All Schemes */}
        {activeTab === "browse" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex items-center gap-3">
              <button onClick={() => handleNavClick("dashboard")} className="p-2 bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer">
                <ArrowLeft className="w-5 h-5 text-[#1a5c38]" />
              </button>
              <div>
                <h1 className="text-2xl font-black text-gray-900">🔍 Browse All Schemes</h1>
                <p className="text-sm text-gray-500">Explore central and state welfare initiatives across India</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="w-5 h-5 absolute left-4 top-3.5 text-emerald-600" />
                <input
                  type="text"
                  value={analyzerQuery}
                  onChange={(e) => setAnalyzerQuery(e.target.value)}
                  placeholder="Search schemes by name, keyword, or benefit..."
                  className="w-full pl-12 pr-4 py-3 bg-emerald-50/40 rounded-2xl border border-emerald-100 focus:outline-none focus:border-[#1a5c38] text-sm"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-emerald-50/40 border border-emerald-100 text-sm rounded-2xl px-4 py-3 focus:outline-none focus:border-[#1a5c38] w-full md:w-auto font-medium text-gray-700"
              >
                <option value="All">All Categories</option>
                <option value="Farmers">Farmers</option>
                <option value="Students">Students</option>
                <option value="Women">Women</option>
                <option value="Business">Business</option>
                <option value="Health">Health</option>
                <option value="Housing">Housing</option>
                <option value="Employment">Employment</option>
                <option value="Pension">Pension</option>
                <option value="Insurance">Insurance</option>
                <option value="Food">Food</option>
                <option value="Banking">Banking</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSchemes.map((s) => (
                <div key={s.id} className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#1a5c38] border border-emerald-100">{s.category}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{s.name}</h3>
                    <p className="text-sm font-semibold text-[#1a5c38] mb-1">💰 Benefit: {s.benefit}</p>
                    <p className="text-xs text-gray-500 mb-4">🎯 Eligibility: {s.eligibility}</p>
                  </div>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full text-center bg-[#1a5c38] text-white font-semibold py-2.5 rounded-xl text-sm hover:bg-[#145230] transition-colors flex items-center justify-center gap-2"
                  >
                    Visit Official Portal <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* PAGE 3: Schemes By State */}
        {activeTab === "by-state" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex items-center gap-3">
              <button onClick={() => handleNavClick("dashboard")} className="p-2 bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer">
                <ArrowLeft className="w-5 h-5 text-[#1a5c38]" />
              </button>
              <div>
                <h1 className="text-2xl font-black text-gray-900">🗺️ Schemes by State</h1>
                <p className="text-sm text-gray-500">Filter welfare programs tailored across various regions</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSchemes.map((s) => (
                <div key={s.id} className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#1a5c38] border border-emerald-100">{s.category}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{s.name}</h3>
                    <p className="text-sm font-semibold text-[#1a5c38] mb-1">💰 Benefit: {s.benefit}</p>
                    <p className="text-xs text-gray-500 mb-4">🎯 Eligibility: {s.eligibility}</p>
                  </div>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full text-center bg-[#1a5c38] text-white font-semibold py-2.5 rounded-xl text-sm hover:bg-[#145230] transition-colors"
                  >
                    View Scheme Details →
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* PAGE 4: AI Chat Interface */}
        {activeTab === "ai-chat" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => handleNavClick("dashboard")} 
                className="p-2 bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer transition-colors border border-emerald-100"
              >
                <ArrowLeft className="w-5 h-5 text-[#1a5c38]" />
              </button>
              <div>
                <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                  <span>🤖</span> SchemeAI Assistant
                </h1>
                <p className="text-sm text-gray-500">Real-time guidance across central and state welfare programs</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-4 min-h-[620px]">
              <div className="border-r border-emerald-100 p-4 bg-emerald-50/30 flex flex-col justify-between">
                <div>
                  <button
                    onClick={() => {
                      setChatMessages([
                        {
                          sender: "ai",
                          text: "Namaste! 🙏 I'm your SchemeAI assistant. I can help you find government schemes, explain eligibility, and guide you through applications.\n\nTo get started, tell me:\n• Your occupation\n• What kind of help you're looking for",
                        },
                      ]);
                    }}
                    className="w-full bg-[#1a5c38] hover:bg-[#145230] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-sm shadow-md"
                  >
                    <span className="text-lg leading-none">+</span> New Chat
                  </button>

                  <div className="mt-6">
                    <p className="text-xs font-bold text-[#1a5c38] uppercase tracking-wider mb-3 px-2">Topics</p>
                    <div className="space-y-1">
                      {[
                        { label: "Agriculture", icon: "🌾" },
                        { label: "Health Coverage", icon: "🏥" },
                        { label: "Education", icon: "🎓" },
                        { label: "Business Loans", icon: "💼" },
                        { label: "Housing", icon: "🏠" },
                        { label: "Women's Schemes", icon: "👩" },
                      ].map((topic, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            const msg = `Show me top ${topic.label} schemes available.`;
                            setChatMessages((prev) => [...prev, { sender: "user", text: msg }]);
                            setTimeout(() => {
                              setChatMessages((prev) => [
                                ...prev,
                                { 
                                  sender: "ai", 
                                  text: `Here are popular options available for **${topic.label}**. Select a specific category or parameter for targeted assistance.` 
                                },
                              ]);
                            }, 500);
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-emerald-100/60 transition-colors flex items-center gap-3 text-sm font-semibold text-gray-700 cursor-pointer"
                        >
                          <span className="text-base">{topic.icon}</span>
                          <span>{topic.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col justify-between bg-white">
                <div className="border-b border-emerald-100 px-6 py-4 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#1a5c38] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                      🤖
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm">SchemeAI Assistant</h3>
                      <p className="text-xs text-[#1a5c38] flex items-center gap-1.5 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Online
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 flex-1 overflow-y-auto space-y-4 min-h-[380px]">
                  {chatMessages.map((m, idx) => (
                    <div key={idx} className={`flex gap-3 ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                      {m.sender === "ai" && (
                        <div className="w-8 h-8 rounded-xl bg-[#1a5c38] text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1 shadow-sm">
                          AI
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed whitespace-pre-line ${
                          m.sender === "user"
                            ? "bg-[#1a5c38] text-white rounded-tr-none shadow-sm font-medium"
                            : "bg-emerald-50/50 text-gray-800 rounded-tl-none border border-emerald-100 shadow-sm"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-emerald-100 flex gap-3 bg-white">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your query or profile details here..."
                    className="flex-1 bg-emerald-50/30 border border-emerald-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#1a5c38] focus:bg-white transition-all text-gray-800 placeholder-gray-400"
                  />
                  <button 
                    type="submit" 
                    className="bg-[#1a5c38] hover:bg-[#145230] text-white px-5 py-3 rounded-2xl transition-colors cursor-pointer flex items-center justify-center shadow-md"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* PAGE 5: About SchemeAI */}
        {activeTab === "about" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <button onClick={() => handleNavClick("dashboard")} className="p-2 bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer">
                <ArrowLeft className="w-5 h-5 text-[#1a5c38]" />
              </button>
              <h1 className="text-2xl font-black text-gray-900">About SchemeAI</h1>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-[#1a5c38]">
                  <Building className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Our Mission</h2>
                  <p className="text-sm text-gray-500">Connecting every citizen to government welfare seamlessly.</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yojana.ai leverages advanced AI models to simplify complex state and central government scheme documentation. Our target is to help citizens identify and apply for government benefits in seconds.
              </p>
            </div>
          </motion.div>
        )}

        {/* PAGE 6: Contact Us */}
        {activeTab === "contact" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 max-w-5xl mx-auto">
            <div className="bg-[#1a5c38] rounded-3xl p-8 text-center text-white shadow-sm relative overflow-hidden">
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-200">Get In Touch</span>
              <h1 className="text-3xl font-black mt-1 mb-2">Contact Us</h1>
              <p className="text-emerald-100 text-sm max-w-md mx-auto">
                Questions, feedback, or partnership enquiries — we'd love to hear from you.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">How Can We Help?</h2>

                <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-emerald-100 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1a5c38] flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400">Email Us</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">p2606375@gmail.com</p>
                    <p className="text-xs text-gray-500 mt-1">Response within 24h</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-emerald-100 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Send a Message</h3>
                
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const response = await fetch("https://formspree.io/f/xaewvelz", {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          "Accept": "application/json"
                        },
                        body: JSON.stringify({
                          name: contactForm.fullName,
                          email: contactForm.email,
                          inquiryType: contactForm.type,
                          message: contactForm.message
                        })
                      });

                      if (response.ok) {
                        alert("Thank you! Your message has been sent successfully.");
                        setContactForm({ fullName: "", email: "", type: "General", message: "" });
                      } else {
                        alert("Something went wrong. Please try again later.");
                      }
                    } catch (err) {
                      alert("Something went wrong. Please check your connection and try again.");
                    }
                  }} 
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={contactForm.fullName}
                        onChange={(e) => setContactForm({ ...contactForm, fullName: e.target.value })}
                        placeholder="Your Name"
                        className="w-full bg-emerald-50/30 border border-emerald-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#1a5c38]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="youremail@gmail.com"
                        className="w-full bg-emerald-50/30 border border-emerald-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#1a5c38]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Inquiry Type</label>
                    <select
                      value={contactForm.type}
                      onChange={(e) => setContactForm({ ...contactForm, type: e.target.value })}
                      className="w-full bg-emerald-50/30 border border-emerald-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#1a5c38]"
                    >
                      <option value="General">General Inquiry</option>
                      <option value="Support">Technical Support</option>
                      <option value="Partnership">Partnership Enquiry</option>
                      <option value="Feedback">Feedback</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Message *</label>
                    <textarea
                      rows="4"
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Write your message here..."
                      className="w-full bg-emerald-50/30 border border-emerald-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#1a5c38]"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#1a5c38] text-white font-bold py-3.5 rounded-xl hover:bg-[#145230] transition-colors cursor-pointer shadow-md"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* PAGE 7: Privacy Policy */}
        {activeTab === "privacy" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-[#1a5c38] rounded-3xl p-8 text-center text-white shadow-sm">
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-200">Legal</span>
              <h1 className="text-3xl font-black mt-1 mb-2">Privacy Policy</h1>
              <p className="text-emerald-100 text-xs">
                Effective Date: 1 September 2024 · Contact: p2606375@gmail.com
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
              <p className="text-sm text-gray-600 leading-relaxed">
                This policy outlines how SchemeAI collects, uses, and protects your information, ensuring full compliance with digital data protection guidelines.
              </p>
            </div>

            <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100">
              <h3 className="font-bold text-gray-900 text-sm mb-4">Quick Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-semibold text-gray-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1a5c38]" />
                  <span>No sensitive government IDs or bank details stored</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1a5c38]" />
                  <span>Guest session data cleared upon closing</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1a5c38]" />
                  <span>Zero data selling to third-party advertisers</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1a5c38]" />
                  <span>Account deletion available anytime</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-[#1a5c38]" /> 1. Information We Collect
              </h2>
              <ul className="text-xs text-gray-600 space-y-2 list-disc pl-5 leading-relaxed">
                <li><strong className="text-gray-800">Profile Data:</strong> Basic details (name, occupation, income range) to run scheme matching.</li>
                <li><strong className="text-gray-800">Usage Data:</strong> Pages visited and feature interaction patterns to optimize service.</li>
                <li><strong className="text-gray-800">Communication:</strong> Support queries directed to p2606375@gmail.com and contact form entries.</li>
              </ul>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Info className="w-5 h-5 text-[#1a5c38]" /> 2. How We Use Your Information
              </h2>
              <ul className="text-xs text-gray-600 space-y-2 list-disc pl-5 leading-relaxed">
                <li><strong className="text-gray-800">Scheme Guidance:</strong> AI evaluates profile details for relevant government schemes.</li>
                <li><strong className="text-gray-800">Updates & Notifications:</strong> Sends scheme deadline alerts and status tracking.</li>
              </ul>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#1a5c38]" /> 3. Data Security
              </h2>
              <ul className="text-xs text-gray-600 space-y-2 list-disc pl-5 leading-relaxed">
                <li><strong className="text-gray-800">Encryption:</strong> High-standard SSL/TLS encryption in transit and rest.</li>
                <li><strong className="text-gray-800">Inquiries:</strong> Contact our privacy officer anytime at p2606375@gmail.com.</li>
              </ul>
            </div>
          </motion.div>
        )}

        {/* PAGE: Notifications (full page, opened via "View all" in the bell dropdown) */}
        {activeTab === "notifications" && (
          <div className="-mx-6 -my-8">
            <NotificationsPage onBack={() => setActiveTab("dashboard")} />
          </div>
        )}

        {/* PAGE: Profile Settings (full page, opened via the user's name in the nav) */}
        {activeTab === "profile" && (
          <div className="-mx-6 -my-8">
            <ProfilePage
              user={user}
              onOpenSettings={() => setActiveTab("settings")}
              onFindSchemes={onSchemeFinder}
              applications={user?.applications || []}
              savedSchemes={user?.saved_schemes || []}
              onOpenScheme={(item) => {
                if (item?.application_url) {
                  window.open(item.application_url, "_blank", "noreferrer");
                }
              }}
            />
          </div>
        )}

        {/* PAGE: Settings (full page, opened via the gear icon on the Profile page) */}
        {activeTab === "settings" && (
          <div className="-mx-6 -my-8">
            <SettingsPage
              user={user}
              onBack={() => setActiveTab("profile")}
              onLogout={onLogout}
              onUpdateUser={onUpdateUser}
              onRunEligibility={onSchemeFinder}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white text-gray-700 pt-12 pb-8 px-6 border-t border-emerald-100 mt-16">
        <div className="max-w-6xl mx-auto">
          {/* Main Footer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 pb-10">
            {/* Column 1: Brand Info */}
            <div className="md:col-span-1 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#1a5c38] flex items-center justify-center text-white font-bold text-sm">
                  🤖
                </div>
                <span className="font-bold text-xl text-gray-900 tracking-tight">SchemeAI</span>
              </div>
              
              <p className="text-xs text-gray-500 leading-relaxed">
                AI-powered government scheme finder for every Indian citizen.
              </p>
            </div>

            {/* Column 2: SCHEMES */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#1a5c38] uppercase tracking-wider">SCHEMES</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={() => handleNavClick("browse")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Browse All
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("browse")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Agriculture
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("browse")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Health
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("browse")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Education
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("by-state")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    By State
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: TOOLS */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#1a5c38] uppercase tracking-wider">TOOLS</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={onSchemeFinder} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    AI Scheme Finder
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("ai-chat")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    AI Chat Assistant
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("dashboard")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Dashboard
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveTab("profile")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Profile Settings
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: COMPANY */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#1a5c38] uppercase tracking-wider">COMPANY</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={() => handleNavClick("about")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    About SchemeAI
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("about")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Success Stories
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("about")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    News & Updates
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("contact")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Contact Us
                  </button>
                </li>
                <li>
                  <a href="mailto:p2606375@gmail.com" className="hover:text-[#1a5c38] transition-colors">
                    Help Center
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 5: LEGAL */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#1a5c38] uppercase tracking-wider">LEGAL</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={() => handleNavClick("privacy")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("privacy")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Terms of Use
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavClick("privacy")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                    Accessibility
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Sub-footer Separator Line */}
          <div className="border-t border-emerald-100 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
            <p>© 2025 SchemeAI Technologies Pvt. Ltd. Not an official GoI portal.</p>
            <div className="flex items-center gap-6">
              <button onClick={() => handleNavClick("privacy")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                Privacy
              </button>
              <button onClick={() => handleNavClick("privacy")} className="hover:text-[#1a5c38] transition-colors cursor-pointer">
                Terms
              </button>
              <a href="mailto:p2606375@gmail.com" className="hover:text-[#1a5c38] transition-colors">
                Help
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}