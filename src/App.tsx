import { useState } from 'react';
import {
  Activity, ArrowDownToLine, ArrowUpRight, Bell, CheckCircle2, CircleHelp,
  ClipboardList, Coins, Gamepad2, Gift, Globe2, LayoutDashboard, LogOut,
  Menu, Search, Settings, ShieldCheck, Sparkles, Target, Users, Wallet, X,
  PlayCircle, Monitor, Smartphone, ChevronRight, LockKeyhole
} from 'lucide-react';

type Page = 'home' | 'tasks' | 'wallet' | 'withdraw' | 'referrals' | 'profile' | 'owner';
type Language = 'ar' | 'en';

const taskItems = [
  { icon: ClipboardList, category: 'Surveys', ar: 'استبيانات', title: 'شارك برأيك في استطلاع قصير', detail: 'حوالي 5–8 دقائق', reward: '$0.45', tag: 'Popular' },
  { icon: Gamepad2, category: 'Games', ar: 'ألعاب', title: 'اكتشف عروض الألعاب المتاحة', detail: 'تختلف المتطلبات حسب العرض', reward: 'Varies', tag: 'New' },
  { icon: PlayCircle, category: 'Videos', ar: 'فيديو', title: 'شاهد فيديو مكافآت تجريبي', detail: 'العروض الفعلية تعتمد على بلدك', reward: 'Unavailable', tag: 'Preview' },
  { icon: Monitor, category: 'Microtasks', ar: 'مهام صغيرة', title: 'نفّذ مهمة رقمية بسيطة', detail: 'قد تتطلب مراجعة من المزوّد', reward: 'Varies', tag: 'Explore' },
];

const labels: Record<string, { ar: string; en: string }> = {
  home: { ar: 'الرئيسية', en: 'Overview' }, tasks: { ar: 'المهام', en: 'Earn now' },
  wallet: { ar: 'المحفظة', en: 'Wallet' }, withdraw: { ar: 'السحب', en: 'Withdraw' },
  referrals: { ar: 'الإحالات', en: 'Referrals' }, profile: { ar: 'حسابي', en: 'Profile' },
  owner: { ar: 'لوحة المالك', en: 'Owner panel' },
};

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [lang, setLang] = useState<Language>('ar');
  const [menuOpen, setMenuOpen] = useState(false);
  const ar = lang === 'ar';
  const t = (a: string, e: string) => ar ? a : e;
  const navItems: { id: Page; icon: typeof LayoutDashboard }[] = [
    { id: 'home', icon: LayoutDashboard }, { id: 'tasks', icon: Target },
    { id: 'wallet', icon: Wallet }, { id: 'withdraw', icon: ArrowDownToLine },
    { id: 'referrals', icon: Users }, { id: 'profile', icon: Settings },
  ];

  const navigate = (id: Page) => { setPage(id); setMenuOpen(false); };

  return (
    <div className={`app ${ar ? 'rtl' : 'ltr'}`} dir={ar ? 'rtl' : 'ltr'}>
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark"><Coins size={22}/></span><span>Task<span className="gold">Pay</span></span></div>
        <div className="nav-caption">{t('القائمة الرئيسية', 'MAIN MENU')}</div>
        <nav>
          {navItems.map(({ id, icon: Icon }) => (
            <button key={id} className={`nav-link ${page === id ? 'active' : ''}`} onClick={() => navigate(id)}>
              <Icon size={19}/><span>{labels[id][lang]}</span>{page === id && <ChevronRight className="nav-chevron" size={15}/>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><CircleHelp size={20}/><b>{t('تحتاج مساعدة؟', 'Need help?')}</b><p>{t('فريق الدعم جاهز لمساعدتك', 'Our support team is here')}</p><button onClick={() => alert(t('سيتم تفعيل الدعم قريباً', 'Support will be available soon'))}>{t('مركز المساعدة', 'Help center')}</button></div>
          <button className="nav-link" onClick={() => navigate('owner')}><ShieldCheck size={19}/><span>{labels.owner[lang]}</span></button>
        </div>
        <div className="user-mini"><div className="avatar">T</div><div><b>{t('مستخدم تجريبي', 'Demo user')}</b><small>demo@taskpay.app</small></div><LogOut size={17}/></div>
      </aside>

      {menuOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)}/>}
      <main className="main">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen ? <X/> : <Menu/>}</button>
          <div><div className="eyebrow">{t('مساحة المكافآت الرقمية', 'YOUR REWARDS SPACE')}</div><h1>{labels[page][lang]}</h1></div>
          <div className="top-actions">
            <button className="icon-btn" aria-label="Notifications" onClick={() => alert(t('لا توجد إشعارات جديدة', 'No new notifications'))}><Bell size={19}/></button>
            <button className="language-btn" onClick={() => setLang(ar ? 'en' : 'ar')}><Globe2 size={17}/>{ar ? 'English' : 'العربية'}</button>
            <div className="avatar top-avatar">T</div>
          </div>
        </header>

        {page === 'home' && <>
          <section className="welcome-row"><div><div className="eyebrow gold-text">{t('أهلاً بك في TaskPay', 'WELCOME TO TASKPAY')}</div><h2>{t('كل إنجاز يبدأ بخطوة.', 'Every achievement starts with a step.')}</h2><p>{t('اكتشف المهام المتاحة وتابع نشاطك من مكان واحد.', 'Explore available opportunities and track your activity in one place.')}</p></div><div className="welcome-art"><Sparkles size={54}/><span>TP</span></div></section>
          <div className="notice"><ShieldCheck size={18}/><span>{t('نسخة تجريبية: الأرصدة والعروض المعروضة هنا ليست أموالاً حقيقية، ولم يتم تفعيل مزوّدي المهام أو السحب بعد.', 'Preview version: balances and offers shown here are demo data. Providers and real withdrawals are not connected yet.')}</span></div>
          <section className="stats-grid">
            <Stat icon={Wallet} title={t('الرصيد المتاح', 'Available balance')} value="$0.00" hint={t('لا توجد أرباح حقيقية بعد', 'No real earnings yet')}/>
            <Stat icon={Target} title={t('المهام المكتملة', 'Completed tasks')} value="0" hint={t('ابدأ باستكشاف المهام', 'Explore tasks to get started')}/>
            <Stat icon={Activity} title={t('قيد المراجعة', 'Pending review')} value="0" hint={t('تحديثات المزوّدين ستظهر هنا', 'Provider updates will appear here')}/>
          </section>
          <section className="section-head"><div><h3>{t('اكتشف طرق الإنجاز', 'Explore opportunities')}</h3><p>{t('ستظهر العروض الفعلية بعد ربط المزوّدين والتحقق منها.', 'Live offers will appear after providers are integrated and verified.')}</p></div><button className="text-link" onClick={() => navigate('tasks')}>{t('عرض الكل', 'View all')} <ArrowUpRight size={16}/></button></section>
          <div className="task-grid">{taskItems.slice(0,3).map((item) => <TaskCard key={item.category} item={item} ar={ar} onClick={() => navigate('tasks')}/>)}</div>
          <section className="section-head"><div><h3>{t('خطواتك القادمة', 'Your next steps')}</h3><p>{t('جهّز حسابك قبل إطلاق المهام الفعلية.', 'Get your account ready before launch.')}</p></div></section>
          <div className="steps-grid"><Step n="01" title={t('أنشئ حسابك', 'Create your account')} desc={t('التسجيل والتحقق من البريد الإلكتروني.', 'Sign up and verify your email.')}/><Step n="02" title={t('اختر مهمة', 'Choose a task')} desc={t('تصفح العروض المؤهلة لبلدك.', 'Browse offers available in your country.')}/><Step n="03" title={t('استلم مكافأتك', 'Receive rewards')} desc={t('بعد تأكيد المزوّد وإتاحة السحب.', 'After provider confirmation and payout activation.')}/></div>
        </>}

        {page === 'tasks' && <><div className="page-intro"><h2>{t('المهام والعروض', 'Tasks & offers')}</h2><p>{t('مكان واحد لاستكشاف الاستبيانات والألعاب والمهام الرقمية.', 'One place to explore surveys, games and digital tasks.')}</p></div><div className="notice"><LockKeyhole size={18}/>{t('العروض الحقيقية غير مفعّلة حالياً. لن نعرض مهاماً وهمية أو نعد بمكافآت غير ممولة.', 'Live offers are not enabled yet. No fake tasks or unfunded reward promises.')}</div><div className="filter-row"><div className="search-box"><Search size={18}/><input placeholder={t('ابحث عن مهمة...', 'Search tasks...')}/></div><span className="muted">{t('معاينة الأقسام', 'Category preview')}</span></div><div className="task-list">{taskItems.map((item) => <TaskCard key={item.category} item={item} ar={ar} onClick={() => alert(t('سيتم تفعيل هذا القسم بعد ربط مزوّد موثوق.', 'This section will be enabled after a verified provider is connected.'))}/>)}</div></>}

        {page === 'wallet' && <><div className="page-intro"><h2>{t('محفظتك', 'Your wallet')}</h2><p>{t('سجل واضح لكل رصيد ومكافأة ومعاملة.', 'A clear record of every balance, reward and transaction.')}</p></div><div className="balance-card"><span>{t('الرصيد التجريبي', 'Demo balance')}</span><strong>$0.00</strong><small>{t('لا يمثل رصيداً قابلاً للسحب', 'Not a withdrawable balance')}</small></div><div className="panel"><h3>{t('سجل المعاملات', 'Transaction history')}</h3><div className="empty-state"><Wallet size={32}/><b>{t('لا توجد معاملات بعد', 'No transactions yet')}</b><p>{t('ستظهر هنا المكافآت المؤكدة وعمليات السحب.', 'Confirmed rewards and withdrawals will appear here.')}</p></div></div></>}

        {page === 'withdraw' && <><div className="page-intro"><h2>{t('طلبات السحب', 'Withdrawal requests')}</h2><p>{t('طرق السحب ستُتاح حسب البلد وبعد التحقق من شركاء الدفع.', 'Payout methods depend on country and verified payment partners.')}</p></div><div className="notice"><LockKeyhole size={18}/>{t('السحب غير مفعّل في النسخة الحالية. لن يتم قبول طلبات مالية قبل تجهيز التحقق والحماية ومصادر التمويل.', 'Withdrawals are disabled in this version. No financial requests will be accepted before verification, security and funding are ready.')}</div><div className="panel"><h3>{t('طرق قيد الدراسة', 'Methods under review')}</h3><div className="method-row"><div className="method-icon"><Wallet/></div><div><b>Sham Cash</b><small>{t('بحاجة إلى تأكيد التوفر وشروط الدفع', 'Availability and payout terms to be verified')}</small></div><span className="status"> {t('قيد التحقق', 'Under review')}</span></div><div className="method-row"><div className="method-icon"><Gamepad2/></div><div><b>PUBG UC / Free Fire</b><small>{t('شحن يدوي بعد تفعيل المورّد', 'Manual top-up after supplier activation')}</small></div><span className="status">{t('قيد التحقق', 'Under review')}</span></div></div></>}

        {page === 'referrals' && <><div className="page-intro"><h2>{t('برنامج الإحالة', 'Referral program')}</h2><p>{t('شارك رابطك عندما يتم تفعيل نظام الإحالات.', 'Share your link once the referral system is enabled.')}</p></div><div className="panel empty-state"><Users size={36}/><b>{t('الإحالات لم تُفعّل بعد', 'Referrals are not enabled yet')}</b><p>{t('سيتم احتساب المكافآت بعد التحقق من الحساب وإكمال مهمة مؤهلة، مع حماية من الحسابات الوهمية.', 'Rewards will count only after account verification and a qualifying task, with anti-fraud checks.')}</p></div></>}

        {page === 'profile' && <><div className="page-intro"><h2>{t('إعدادات الحساب', 'Account settings')}</h2><p>{t('إدارة بياناتك وتفضيلاتك.', 'Manage your details and preferences.')}</p></div><div className="panel profile-panel"><div className="profile-avatar">T</div><div><h3>{t('مستخدم تجريبي', 'Demo user')}</h3><p>demo@taskpay.app</p><span className="status">{t('وضع المعاينة', 'Preview mode')}</span></div></div></>}

        {page === 'owner' && <><div className="page-intro"><h2>{t('لوحة المالك', 'Owner dashboard')}</h2><p>{t('نظرة أولية على أقسام الإدارة. الصلاحيات والبيانات الحقيقية تحتاج خادماً آمناً.', 'Admin sections preview. Real data and permissions require a secure backend.')}</p></div><div className="notice"><ShieldCheck size={18}/>{t('هذه واجهة استعراضية وليست لوحة إدارة متصلة. لا توجد عمليات مالية أو بيانات مستخدمين فعلية.', 'This is a visual preview, not a connected admin system. No real financial operations or user data.')}</div><div className="owner-grid">{[[Users,'المستخدمون','Users'],[ClipboardList,'المهام والمزوّدون','Tasks & providers'],[Wallet,'المحافظ والسحب','Wallets & payouts'],[Activity,'التقارير والتسويات','Reports & reconciliation'],[ShieldCheck,'مكافحة الاحتيال','Fraud controls'],[Settings,'الإعدادات والصلاحيات','Settings & roles']].map(([Icon,a,e],i) => { const I = Icon as typeof Users; return <div className="owner-tile" key={i}><I size={22}/><b>{t(a as string,e as string)}</b><small>{t('بانتظار ربط النظام الخلفي','Backend connection pending')}</small></div> })}</div></>}
        <footer>{t('© 2026 TaskPay. جميع الحقوق محفوظة.', '© 2026 TaskPay. All rights reserved.')} <span>{t('نسخة أولية قيد التطوير', 'Early development build')}</span></footer>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, title, value, hint }: { icon: typeof Wallet; title: string; value: string; hint: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={19}/></span></div><strong>{value}</strong><small>{hint}</small></div>;
}
function TaskCard({ item, ar, onClick }: { item: typeof taskItems[number]; ar: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return <button className="task-card" onClick={onClick}><div className="task-card-top"><span className="task-icon"><Icon size={22}/></span><span className="tag">{item.tag}</span></div><b>{ar ? item.title : item.category + ' opportunity'}</b><p>{ar ? item.detail : item.detail}</p><div className="task-card-bottom"><strong>{item.reward}</strong><span>{ar ? 'استكشف' : 'Explore'} <ArrowUpRight size={15}/></span></div></button>;
}
function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return <div className="step-card"><span>{n}</span><b>{title}</b><p>{desc}</p></div>;
}