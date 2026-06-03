import { useState, useRef, useCallback, useEffect } from "react";

const COLORS = {
  navy: "#0A0F1E",
  navyMid: "#111827",
  navyCard: "#161D2F",
  navySurface: "#1C2539",
  blue: "#3B82F6",
  blueHover: "#2563EB",
  blueGlow: "rgba(59,130,246,0.15)",
  purple: "#8B5CF6",
  purpleGlow: "rgba(139,92,246,0.15)",
  cyan: "#06B6D4",
  white: "#F8FAFF",
  whiteMuted: "#CBD5E1",
  whiteSubtle: "#64748B",
  border: "rgba(255,255,255,0.07)",
  borderHover: "rgba(255,255,255,0.12)",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

const FILE_TYPE_COLORS = {
  pdf: "#EF4444",
  xlsx: "#10B981",
  xls: "#10B981",
  docx: "#3B82F6",
  doc: "#3B82F6",
  zip: "#F59E0B",
  rar: "#F59E0B",
  png: "#8B5CF6",
  jpg: "#8B5CF6",
  jpeg: "#8B5CF6",
  svg: "#06B6D4",
  webp: "#8B5CF6",
  mp4: "#EC4899",
  mov: "#EC4899",
  avi: "#EC4899",
  mkv: "#EC4899",
  txt: "#64748B",
  csv: "#10B981",
  folder: "#F59E0B",
};

const FILE_TYPE_ICONS = {
  pdf: "📄", xlsx: "📊", xls: "📊", docx: "📝", doc: "📝",
  zip: "🗜️", rar: "🗜️", png: "🖼️", jpg: "🖼️", jpeg: "🖼️",
  svg: "🎨", webp: "🖼️", mp4: "🎬", mov: "🎬", avi: "🎬",
  mkv: "🎬", txt: "📃", csv: "📋", folder: "📁",
};

const MOCK_FILES = [
  { id: 1, name: "Q4_Financial_Report.xlsx", type: "xlsx", size: 2457600, folder: null, starred: true, date: "2024-12-28", tags: ["finance", "quarterly"] },
  { id: 2, name: "Project_Proposal_2025.pdf", type: "pdf", size: 1843200, folder: null, starred: false, date: "2024-12-27", tags: ["work", "proposal"] },
  { id: 3, name: "Team_Photo_NYC.jpg", type: "jpg", size: 4718592, folder: "images", starred: false, date: "2024-12-26", tags: ["team", "photo"] },
  { id: 4, name: "Annual_Budget.xlsx", type: "xlsx", size: 921600, folder: null, starred: true, date: "2024-12-25", tags: ["finance", "budget"] },
  { id: 5, name: "Contract_Draft_v3.docx", type: "docx", size: 614400, folder: "documents", starred: false, date: "2024-12-24", tags: ["legal", "contract"] },
  { id: 6, name: "Product_Demo.mp4", type: "mp4", size: 52428800, folder: "videos", starred: false, date: "2024-12-23", tags: ["demo", "product"] },
  { id: 7, name: "Logo_Assets.zip", type: "zip", size: 7340032, folder: null, starred: false, date: "2024-12-22", tags: ["design", "assets"] },
  { id: 8, name: "Notes_Meeting.txt", type: "txt", size: 4096, folder: "documents", starred: false, date: "2024-12-21", tags: ["meeting", "notes"] },
  { id: 9, name: "Brand_Guidelines.pdf", type: "pdf", size: 5242880, folder: "documents", starred: true, date: "2024-12-20", tags: ["brand", "design"] },
  { id: 10, name: "Sales_Data_2024.csv", type: "csv", size: 307200, folder: null, starred: false, date: "2024-12-19", tags: ["sales", "data"] },
  { id: 11, name: "Hero_Banner.svg", type: "svg", size: 15360, folder: "images", starred: false, date: "2024-12-18", tags: ["design", "web"] },
  { id: 12, name: "Onboarding_Video.mov", type: "mov", size: 94371840, folder: "videos", starred: false, date: "2024-12-17", tags: ["onboarding", "hr"] },
];

const MOCK_FOLDERS = [
  { id: "images", name: "Images", count: 3, size: 9437184 },
  { id: "documents", name: "Documents", count: 4, size: 6881280 },
  { id: "videos", name: "Videos", count: 2, size: 146800640 },
];

const formatSize = (bytes) => {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + " MB";
  return (bytes / 1073741824).toFixed(2) + " GB";
};

const totalStorageUsed = MOCK_FILES.reduce((a, f) => a + f.size, 0);
const STORAGE_LIMIT = 15 * 1024 * 1024 * 1024; // 15 GB

// ── Styles ──────────────────────────────────────────────────────────────────
const S = {
  app: {
    minHeight: "100vh",
    background: COLORS.navy,
    display: "flex",
    fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
    color: COLORS.white,
  },
  sidebar: {
    width: 240,
    minHeight: "100vh",
    background: COLORS.navyMid,
    borderRight: `1px solid ${COLORS.border}`,
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    position: "sticky",
    top: 0,
    height: "100vh",
    overflowY: "auto",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    background: COLORS.navy,
  },
  topbar: {
    height: 64,
    background: COLORS.navyMid,
    borderBottom: `1px solid ${COLORS.border}`,
    display: "flex",
    alignItems: "center",
    padding: "0 28px",
    gap: 16,
    flexShrink: 0,
  },
  content: {
    flex: 1,
    padding: "28px 28px",
    overflowY: "auto",
  },
  logo: {
    padding: "22px 20px 16px",
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: "-0.5px",
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 32,
    height: 32,
    background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`,
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
  },
  navSection: { padding: "6px 12px", marginTop: 4 },
  navLabel: {
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.08em",
    color: COLORS.whiteSubtle,
    textTransform: "uppercase",
    padding: "8px 8px 4px",
  },
  navItem: (active) => ({
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "8px 10px",
    borderRadius: 8,
    fontSize: 13.5,
    fontWeight: active ? 600 : 400,
    cursor: "pointer",
    color: active ? COLORS.white : COLORS.whiteMuted,
    background: active ? COLORS.navySurface : "transparent",
    border: active ? `1px solid ${COLORS.borderHover}` : "1px solid transparent",
    marginBottom: 2,
    transition: "all 0.15s",
    userSelect: "none",
  }),
  navDot: (color) => ({
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: color,
    flexShrink: 0,
  }),
  storageBar: {
    margin: "auto 16px 20px",
    background: COLORS.navyCard,
    borderRadius: 10,
    padding: 14,
    border: `1px solid ${COLORS.border}`,
  },
  card: {
    background: COLORS.navyCard,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 12,
    padding: "20px 22px",
  },
  statCard: {
    background: COLORS.navyCard,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 12,
    padding: "18px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  badge: (color) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "2px 8px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
    background: color + "22",
    color: color,
    border: `1px solid ${color}33`,
  }),
  btn: (variant = "primary") => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    padding: variant === "icon" ? "7px 10px" : "8px 16px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    border: "none",
    transition: "all 0.15s",
    background: variant === "primary"
      ? `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.blueHover})`
      : variant === "ghost"
      ? "transparent"
      : COLORS.navySurface,
    color: variant === "ghost" ? COLORS.whiteMuted : COLORS.white,
    ...(variant === "ghost" && { border: `1px solid ${COLORS.border}` }),
  }),
  searchInput: {
    flex: 1,
    background: COLORS.navySurface,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    padding: "8px 14px 8px 38px",
    fontSize: 13.5,
    color: COLORS.white,
    outline: "none",
    maxWidth: 380,
  },
  fileRow: (selected) => ({
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "11px 14px",
    borderRadius: 8,
    cursor: "pointer",
    background: selected ? COLORS.navySurface : "transparent",
    border: selected ? `1px solid ${COLORS.borderHover}` : "1px solid transparent",
    transition: "all 0.12s",
    userSelect: "none",
  }),
  fileIcon: (type) => ({
    width: 36,
    height: 36,
    borderRadius: 8,
    background: (FILE_TYPE_COLORS[type] || COLORS.whiteSubtle) + "22",
    border: `1px solid ${(FILE_TYPE_COLORS[type] || COLORS.whiteSubtle)}33`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    flexShrink: 0,
  }),
  progress: (pct) => ({
    height: 4,
    borderRadius: 2,
    background: COLORS.navySurface,
    overflow: "hidden",
    position: "relative",
  }),
  progressFill: (pct, color) => ({
    height: "100%",
    width: `${Math.min(100, pct)}%`,
    borderRadius: 2,
    background: color || `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.purple})`,
    transition: "width 0.3s ease",
  }),
  dropzone: (active) => ({
    border: `2px dashed ${active ? COLORS.blue : COLORS.border}`,
    borderRadius: 14,
    padding: "40px 28px",
    textAlign: "center",
    background: active ? COLORS.blueGlow : COLORS.navyCard,
    transition: "all 0.2s",
    cursor: "pointer",
  }),
  modal: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modalBox: {
    background: COLORS.navyCard,
    border: `1px solid ${COLORS.borderHover}`,
    borderRadius: 16,
    padding: 32,
    width: "100%",
    maxWidth: 440,
    boxShadow: `0 24px 64px rgba(0,0,0,0.5)`,
  },
  input: {
    width: "100%",
    background: COLORS.navySurface,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 14,
    color: COLORS.white,
    outline: "none",
    boxSizing: "border-box",
  },
  tag: (color) => ({
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: 20,
    fontSize: 11,
    background: (color || COLORS.blue) + "1A",
    color: color || COLORS.blue,
    border: `1px solid ${(color || COLORS.blue)}33`,
  }),
  // For auth pages
  authPage: {
    minHeight: "100vh",
    background: COLORS.navy,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
  },
  authCard: {
    background: COLORS.navyCard,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 20,
    padding: "40px 36px",
    width: "100%",
    maxWidth: 420,
    boxShadow: `0 32px 80px rgba(0,0,0,0.5)`,
  },
};

// ── Components ───────────────────────────────────────────────────────────────

function LoginPage({ onLogin, onGoRegister }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin({ name: "Alex Chen", email }); }, 800);
  };

  return (
    <div style={S.authPage}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>
      <div style={S.authCard}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 16px" }}>🗂</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.white, letterSpacing: "-0.5px" }}>Welcome to Data Desk</div>
          <div style={{ fontSize: 14, color: COLORS.whiteSubtle, marginTop: 6 }}>Sign in to your secure workspace</div>
        </div>

        <button
          style={{ ...S.btn("ghost"), width: "100%", justifyContent: "center", padding: "11px 16px", fontSize: 14, marginBottom: 20, borderRadius: 10, borderColor: COLORS.borderHover }}
          onClick={() => onLogin({ name: "Alex Chen", email: "alex@gmail.com" })}
        >
          <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Continue with Google
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: COLORS.border }} />
          <span style={{ fontSize: 12, color: COLORS.whiteSubtle }}>or</span>
          <div style={{ flex: 1, height: 1, background: COLORS.border }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>Email address</label>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={S.input} type="email" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>Password</label>
            <input value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" style={S.input} type="password" />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: COLORS.whiteMuted, cursor: "pointer" }}>
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} style={{ accentColor: COLORS.blue }} />
              Remember me
            </label>
            <button style={{ background: "none", border: "none", color: COLORS.blue, fontSize: 13, cursor: "pointer" }}>Forgot password?</button>
          </div>
          <button onClick={handle} style={{ ...S.btn("primary"), justifyContent: "center", padding: "11px", borderRadius: 10, fontSize: 14, marginTop: 4, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </div>

        <p style={{ textAlign: "center", fontSize: 13, color: COLORS.whiteSubtle, marginTop: 22 }}>
          Don't have an account?{" "}
          <button onClick={onGoRegister} style={{ background: "none", border: "none", color: COLORS.blue, fontSize: 13, cursor: "pointer", fontWeight: 600 }}>Create one free</button>
        </p>
      </div>
    </div>
  );
}

function RegisterPage({ onLogin, onGoLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin({ name: name || "New User", email }); }, 800);
  };

  return (
    <div style={S.authPage}>
      <div style={S.authCard}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 16px" }}>🗂</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.white }}>Create your account</div>
          <div style={{ fontSize: 13, color: COLORS.whiteSubtle, marginTop: 6 }}>Start your free 15 GB workspace</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[["Full name","text", name, setName,"Your full name"],["Email","email",email,setEmail,"you@example.com"],["Password","password",pass,setPass,"Create a strong password"]].map(([label,type,val,set,ph]) => (
            <div key={label}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>{label}</label>
              <input value={val} onChange={e => set(e.target.value)} placeholder={ph} style={S.input} type={type} />
            </div>
          ))}
          <button onClick={handle} style={{ ...S.btn("primary"), justifyContent: "center", padding: "11px", borderRadius: 10, fontSize: 14, marginTop: 4, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Creating account..." : "Create free account"}
          </button>
        </div>
        <p style={{ textAlign: "center", fontSize: 13, color: COLORS.whiteSubtle, marginTop: 22 }}>
          Already have an account?{" "}
          <button onClick={onGoLogin} style={{ background: "none", border: "none", color: COLORS.blue, fontSize: 13, cursor: "pointer", fontWeight: 600 }}>Sign in</button>
        </p>
      </div>
    </div>
  );
}

function Sidebar({ active, onNav, user }) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "🏠" },
  ];
  const fileItems = [
    { id: "files", label: "My Files", icon: "📁", dot: null },
    { id: "images", label: "Images", icon: "🖼️", dot: COLORS.purple },
    { id: "videos", label: "Videos", icon: "🎬", dot: "#EC4899" },
    { id: "pdfs", label: "PDFs", icon: "📄", dot: COLORS.danger },
    { id: "excel", label: "Excel Files", icon: "📊", dot: COLORS.success },
    { id: "docs", label: "Documents", icon: "📝", dot: COLORS.blue },
    { id: "zips", label: "ZIP Files", icon: "🗜️", dot: COLORS.warning },
    { id: "favorites", label: "Favorites", icon: "⭐", dot: null },
  ];
  const systemItems = [
    { id: "trash", label: "Trash", icon: "🗑️" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const storageUsedPct = (totalStorageUsed / STORAGE_LIMIT) * 100;

  return (
    <div style={S.sidebar}>
      <div style={S.logo}>
        <div style={S.logoIcon}>🗂</div>
        <span style={{ background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.purple})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Data Desk</span>
      </div>

      <div style={S.navSection}>
        {navItems.map(item => (
          <div key={item.id} style={S.navItem(active === item.id)} onClick={() => onNav(item.id)}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      <div style={S.navSection}>
        <div style={S.navLabel}>Files</div>
        {fileItems.map(item => (
          <div key={item.id} style={S.navItem(active === item.id)} onClick={() => onNav(item.id)}>
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.dot && <div style={S.navDot(item.dot)} />}
          </div>
        ))}
      </div>

      <div style={S.navSection}>
        <div style={S.navLabel}>System</div>
        {systemItems.map(item => (
          <div key={item.id} style={S.navItem(active === item.id)} onClick={() => onNav(item.id)}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <div style={S.storageBar}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.whiteMuted }}>Storage</span>
          <span style={{ fontSize: 11, color: COLORS.whiteSubtle }}>{formatSize(totalStorageUsed)} / 15 GB</span>
        </div>
        <div style={S.progress(storageUsedPct)}>
          <div style={S.progressFill(storageUsedPct)} />
        </div>
        <div style={{ fontSize: 11, color: COLORS.whiteSubtle, marginTop: 6 }}>{(100 - storageUsedPct).toFixed(0)}% free remaining</div>
      </div>

      <div style={{ padding: "14px 16px", borderTop: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>
          {user.name.charAt(0)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.white, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
          <div style={{ fontSize: 11, color: COLORS.whiteSubtle, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
        </div>
      </div>
    </div>
  );
}

function Topbar({ page, search, onSearch, onUpload, onLogout }) {
  const titles = { dashboard: "Dashboard", files: "My Files", images: "Images", videos: "Videos", pdfs: "PDFs", excel: "Excel Files", docs: "Documents", zips: "ZIP Files", favorites: "Favorites", trash: "Trash", settings: "Settings" };
  return (
    <div style={S.topbar}>
      <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.white, letterSpacing: "-0.3px", marginRight: 8 }}>{titles[page] || "Data Desk"}</div>
      <div style={{ flex: 1, position: "relative", maxWidth: 380 }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
        <input value={search} onChange={e => onSearch(e.target.value)} placeholder="Search files, folders, tags…" style={S.searchInput} />
      </div>
      <div style={{ flex: 1 }} />
      <button onClick={onUpload} style={{ ...S.btn("primary"), gap: 7, fontSize: 13 }}>
        <span style={{ fontSize: 16 }}>⬆</span> Upload
      </button>
      <button onClick={onLogout} style={{ ...S.btn("ghost"), padding: "7px 12px" }} title="Sign out">🚪</button>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div style={S.statCard}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ fontSize: 26 }}>{icon}</div>
        {sub && <span style={S.badge(color || COLORS.blue)}>{sub}</span>}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.white, letterSpacing: "-0.5px", marginTop: 6 }}>{value}</div>
      <div style={{ fontSize: 12, color: COLORS.whiteSubtle }}>{label}</div>
    </div>
  );
}

function ActivityItem({ icon, text, time, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: `1px solid ${COLORS.border}` }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: (color || COLORS.blue) + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: COLORS.white, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{text}</div>
        <div style={{ fontSize: 11, color: COLORS.whiteSubtle }}>{time}</div>
      </div>
    </div>
  );
}

function FileRow({ file, selected, onSelect, onStar, onDelete, onDownload }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{ ...S.fileRow(selected), background: selected ? COLORS.navySurface : hover ? "rgba(255,255,255,0.02)" : "transparent" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => onSelect(file.id)}
    >
      <div style={S.fileIcon(file.type)}>
        {FILE_TYPE_ICONS[file.type] || "📄"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: COLORS.white, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</div>
        <div style={{ fontSize: 11, color: COLORS.whiteSubtle, display: "flex", gap: 8 }}>
          <span>{formatSize(file.size)}</span>
          <span>·</span>
          <span>{file.date}</span>
          {file.folder && <><span>·</span><span>📁 {file.folder}</span></>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 4, marginLeft: 8 }}>
        {file.tags.slice(0, 2).map(t => <span key={t} style={S.tag(FILE_TYPE_COLORS[file.type])}>{t}</span>)}
      </div>
      {(hover || selected) && (
        <div style={{ display: "flex", gap: 4, marginLeft: 8 }} onClick={e => e.stopPropagation()}>
          <button onClick={() => onStar(file.id)} title="Favorite" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, opacity: file.starred ? 1 : 0.5, padding: 4 }}>{file.starred ? "⭐" : "☆"}</button>
          <button onClick={() => onDownload(file)} title="Download" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, padding: 4 }}>⬇</button>
          <button onClick={() => onDelete(file.id)} title="Delete" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, padding: 4, color: COLORS.danger }}>🗑</button>
        </div>
      )}
    </div>
  );
}

function UploadModal({ onClose, onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [done, setDone] = useState(false);
  const fileRef = useRef();

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    startUpload(files);
  }, []);

  const handlePick = (e) => {
    const files = Array.from(e.target.files);
    startUpload(files);
  };

  const startUpload = (files) => {
    const items = files.map(f => ({ name: f.name, size: f.size, progress: 0 }));
    setUploads(items);
    items.forEach((_, i) => {
      const tick = setInterval(() => {
        setUploads(prev => {
          const next = [...prev];
          next[i] = { ...next[i], progress: Math.min(100, next[i].progress + Math.random() * 18 + 8) };
          return next;
        });
      }, 120);
      setTimeout(() => {
        clearInterval(tick);
        setUploads(prev => { const next = [...prev]; next[i] = { ...next[i], progress: 100 }; return next; });
        if (i === files.length - 1) { setTimeout(() => setDone(true), 400); }
      }, 1800 + i * 300);
    });
  };

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>Upload Files</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: COLORS.whiteSubtle }}>✕</button>
        </div>

        {!uploads.length && (
          <div
            style={S.dropzone(dragging)}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
          >
            <div style={{ fontSize: 40, marginBottom: 12 }}>☁️</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Drop files here or click to browse</div>
            <div style={{ fontSize: 13, color: COLORS.whiteSubtle }}>PDF, Excel, Word, ZIP, Images, Videos, CSV and more</div>
            <input ref={fileRef} type="file" multiple style={{ display: "none" }} onChange={handlePick} />
          </div>
        )}

        {uploads.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {uploads.map((f, i) => (
              <div key={i} style={{ background: COLORS.navySurface, borderRadius: 10, padding: 14, border: `1px solid ${COLORS.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>{f.name}</div>
                  <span style={S.badge(f.progress >= 100 ? COLORS.success : COLORS.blue)}>
                    {f.progress >= 100 ? "✓ Done" : `${Math.round(f.progress)}%`}
                  </span>
                </div>
                <div style={S.progress(f.progress)}>
                  <div style={S.progressFill(f.progress, f.progress >= 100 ? COLORS.success : undefined)} />
                </div>
              </div>
            ))}
            {done && (
              <button onClick={() => { onUpload(uploads); onClose(); }} style={{ ...S.btn("primary"), justifyContent: "center", padding: "11px", borderRadius: 10, fontSize: 14 }}>
                ✓ Done — Save to My Files
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function NewFolderModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  return (
    <div style={S.modal} onClick={onClose}>
      <div style={{ ...S.modalBox, maxWidth: 360 }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Create New Folder</div>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Folder name" style={{ ...S.input, marginBottom: 16 }} autoFocus />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ ...S.btn("ghost"), padding: "9px 18px" }}>Cancel</button>
          <button onClick={() => { if (name.trim()) { onCreate(name.trim()); onClose(); } }} style={{ ...S.btn("primary"), padding: "9px 18px" }}>Create</button>
        </div>
      </div>
    </div>
  );
}

// ── Pages ────────────────────────────────────────────────────────────────────
function DashboardPage({ files, folders, onNav }) {
  const totalFiles = files.length;
  const totalFolders = folders.length;
  const storageUsed = files.reduce((a, f) => a + f.size, 0);
  const recent = [...files].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const categories = [
    { label: "PDFs", icon: "📄", count: files.filter(f => f.type === "pdf").length, color: COLORS.danger },
    { label: "Images", icon: "🖼️", count: files.filter(f => ["png","jpg","jpeg","svg","webp"].includes(f.type)).length, color: COLORS.purple },
    { label: "Excel", icon: "📊", count: files.filter(f => ["xlsx","xls"].includes(f.type)).length, color: COLORS.success },
    { label: "Videos", icon: "🎬", count: files.filter(f => ["mp4","mov","avi","mkv"].includes(f.type)).length, color: "#EC4899" },
    { label: "Docs", icon: "📝", count: files.filter(f => ["docx","doc"].includes(f.type)).length, color: COLORS.blue },
    { label: "ZIPs", icon: "🗜️", count: files.filter(f => ["zip","rar"].includes(f.type)).length, color: COLORS.warning },
  ];

  const activities = [
    { icon: "⬆", text: "Uploaded Q4_Financial_Report.xlsx", time: "2 minutes ago", color: COLORS.blue },
    { icon: "✓", text: "Export completed: Logo_Assets.zip", time: "1 hour ago", color: COLORS.success },
    { icon: "🗑", text: "Deleted old_backup.zip (moved to Trash)", time: "3 hours ago", color: COLORS.danger },
    { icon: "⭐", text: "Starred Annual_Budget.xlsx", time: "Yesterday", color: COLORS.warning },
    { icon: "📁", text: "Created folder: Documents", time: "2 days ago", color: COLORS.purple },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <StatCard icon="📁" label="Total Files" value={totalFiles} sub="+3 today" color={COLORS.success} />
        <StatCard icon="📂" label="Folders" value={totalFolders} sub="" />
        <StatCard icon="💾" label="Storage Used" value={formatSize(storageUsed)} sub={`${((storageUsed / STORAGE_LIMIT) * 100).toFixed(1)}%`} color={COLORS.warning} />
        <StatCard icon="⭐" label="Favorites" value={files.filter(f => f.starred).length} sub="" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Categories */}
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>File Categories</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {categories.map(cat => (
              <div key={cat.label} style={{ background: COLORS.navySurface, borderRadius: 9, padding: "12px 10px", textAlign: "center", border: `1px solid ${COLORS.border}`, cursor: "pointer" }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{cat.icon}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: cat.color }}>{cat.count}</div>
                <div style={{ fontSize: 11, color: COLORS.whiteSubtle }}>{cat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Storage Breakdown */}
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Storage Usage</div>
          {categories.filter(c => c.count > 0).map(cat => {
            const size = files.filter(f => {
              if (cat.label === "Images") return ["png","jpg","jpeg","svg","webp"].includes(f.type);
              if (cat.label === "Videos") return ["mp4","mov","avi","mkv"].includes(f.type);
              if (cat.label === "PDFs") return f.type === "pdf";
              if (cat.label === "Excel") return ["xlsx","xls"].includes(f.type);
              if (cat.label === "Docs") return ["docx","doc"].includes(f.type);
              if (cat.label === "ZIPs") return ["zip","rar"].includes(f.type);
              return false;
            }).reduce((a, f) => a + f.size, 0);
            const pct = (size / storageUsed) * 100;
            return (
              <div key={cat.label} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: COLORS.whiteMuted }}>{cat.icon} {cat.label}</span>
                  <span style={{ fontSize: 11, color: COLORS.whiteSubtle }}>{formatSize(size)}</span>
                </div>
                <div style={S.progress(pct)}>
                  <div style={S.progressFill(pct, cat.color)} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Recent Files */}
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Recent Files</div>
            <button onClick={() => onNav("files")} style={{ background: "none", border: "none", color: COLORS.blue, fontSize: 12, cursor: "pointer" }}>View all →</button>
          </div>
          {recent.map(f => (
            <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 18 }}>{FILE_TYPE_ICONS[f.type] || "📄"}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: COLORS.white, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</div>
                <div style={{ fontSize: 11, color: COLORS.whiteSubtle }}>{formatSize(f.size)} · {f.date}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Activity Log */}
        <div style={S.card}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Activity Log</div>
          {activities.map((a, i) => <ActivityItem key={i} {...a} />)}
        </div>
      </div>
    </div>
  );
}

function FilesPage({ files, folders, filter, search, onStar, onDelete, onNewFolder, pageId }) {
  const [selected, setSelected] = useState(new Set());
  const [sortBy, setSortBy] = useState("date");
  const [view, setView] = useState("list");

  const filtered = files.filter(f => {
    if (pageId === "images") return ["png","jpg","jpeg","svg","webp"].includes(f.type);
    if (pageId === "videos") return ["mp4","mov","avi","mkv"].includes(f.type);
    if (pageId === "pdfs") return f.type === "pdf";
    if (pageId === "excel") return ["xlsx","xls"].includes(f.type);
    if (pageId === "docs") return ["docx","doc","txt"].includes(f.type);
    if (pageId === "zips") return ["zip","rar"].includes(f.type);
    if (pageId === "favorites") return f.starred;
    return true;
  }).filter(f => {
    if (!search) return true;
    return f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
  }).sort((a, b) => {
    if (sortBy === "date") return b.date.localeCompare(a.date);
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "size") return b.size - a.size;
    return 0;
  });

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleDownload = (file) => {
    alert(`Downloading: ${file.name}\n\nIn production, this triggers the file download from cloud storage.`);
  };

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {["date","name","size"].map(s => (
            <button key={s} onClick={() => setSortBy(s)} style={{ ...S.btn(sortBy === s ? "primary" : "ghost"), padding: "6px 12px", fontSize: 12 }}>
              {s === "date" ? "📅 Date" : s === "name" ? "🔤 Name" : "⚖ Size"}
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        {selected.size > 0 && (
          <span style={S.badge(COLORS.blue)}>{selected.size} selected</span>
        )}
        <button onClick={onNewFolder} style={{ ...S.btn("ghost"), fontSize: 12, padding: "6px 12px" }}>📁 New Folder</button>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => setView("list")} style={{ ...S.btn(view === "list" ? "primary" : "ghost"), padding: "6px 9px" }}>☰</button>
          <button onClick={() => setView("grid")} style={{ ...S.btn(view === "grid" ? "primary" : "ghost"), padding: "6px 9px" }}>⊞</button>
        </div>
      </div>

      {/* Folders */}
      {(pageId === "files") && folders.length > 0 && (
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.whiteSubtle, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Folders</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {folders.map(folder => (
              <div key={folder.id} style={{ background: COLORS.navyCard, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "14px 16px", cursor: "pointer", display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ fontSize: 28 }}>📁</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.white }}>{folder.name}</div>
                  <div style={{ fontSize: 11, color: COLORS.whiteSubtle }}>{folder.count} files · {formatSize(folder.size)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File count */}
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.whiteSubtle, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {filtered.length} {filtered.length === 1 ? "file" : "files"}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: COLORS.whiteSubtle }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>No files found</div>
          <div style={{ fontSize: 13 }}>Upload files or try a different search</div>
        </div>
      ) : view === "list" ? (
        <div style={{ background: COLORS.navyCard, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: "hidden", padding: "6px 8px" }}>
          {filtered.map(f => (
            <FileRow
              key={f.id}
              file={f}
              selected={selected.has(f.id)}
              onSelect={toggleSelect}
              onStar={onStar}
              onDelete={onDelete}
              onDownload={handleDownload}
            />
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
          {filtered.map(f => (
            <div key={f.id} style={{ background: COLORS.navyCard, border: `1px solid ${selected.has(f.id) ? COLORS.blue : COLORS.border}`, borderRadius: 12, padding: 16, cursor: "pointer", textAlign: "center" }} onClick={() => toggleSelect(f.id)}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>{FILE_TYPE_ICONS[f.type] || "📄"}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: COLORS.white, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</div>
              <div style={{ fontSize: 11, color: COLORS.whiteSubtle, marginTop: 4 }}>{formatSize(f.size)}</div>
              <span style={{ ...S.badge(FILE_TYPE_COLORS[f.type] || COLORS.blue), marginTop: 8, display: "inline-block" }}>.{f.type}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TrashPage() {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: COLORS.whiteSubtle }}>
      <div style={{ fontSize: 60, marginBottom: 16 }}>🗑️</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.white, marginBottom: 8 }}>Trash is empty</div>
      <div style={{ fontSize: 14 }}>Deleted files will appear here for 30 days before permanent removal</div>
    </div>
  );
}

function SettingsPage({ user, onLogout }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const sections = [
    {
      title: "Profile",
      icon: "👤",
      content: (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
            <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700 }}>{user.name.charAt(0)}</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{user.name}</div>
              <button style={{ background: "none", border: "none", color: COLORS.blue, fontSize: 12, cursor: "pointer", padding: 0 }}>Change avatar</button>
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>Full name</label>
            <input value={name} onChange={e => setName(e.target.value)} style={S.input} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} style={S.input} />
          </div>
          <button onClick={save} style={{ ...S.btn("primary"), alignSelf: "flex-start", padding: "9px 20px" }}>
            {saved ? "✓ Saved!" : "Save changes"}
          </button>
        </div>
      )
    },
    {
      title: "Security",
      icon: "🔐",
      content: (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>Current password</label>
            <input type="password" placeholder="••••••••" style={S.input} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>New password</label>
            <input type="password" placeholder="••••••••" style={S.input} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: COLORS.whiteMuted, marginBottom: 6 }}>Confirm new password</label>
            <input type="password" placeholder="••••••••" style={S.input} />
          </div>
          <button style={{ ...S.btn("primary"), alignSelf: "flex-start", padding: "9px 20px" }}>Update password</button>
        </div>
      )
    },
    {
      title: "Connected accounts",
      icon: "🔗",
      content: (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Google</div>
                <div style={{ fontSize: 12, color: COLORS.whiteSubtle }}>{user.email}</div>
              </div>
            </div>
            <span style={S.badge(COLORS.success)}>Connected</span>
          </div>
        </div>
      )
    },
    {
      title: "Storage & Data",
      icon: "💾",
      content: (
        <div>
          <div style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13 }}>Storage used</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{formatSize(totalStorageUsed)} / 15 GB</span>
            </div>
            <div style={S.progress(100)}>
              <div style={S.progressFill((totalStorageUsed / STORAGE_LIMIT) * 100)} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ ...S.btn("ghost"), fontSize: 12, padding: "8px 16px" }}>⬇ Download my data</button>
            <button style={{ ...S.btn("ghost"), fontSize: 12, padding: "8px 16px", color: COLORS.danger, borderColor: COLORS.danger + "44" }}>🗑 Delete account</button>
          </div>
        </div>
      )
    },
  ];

  return (
    <div style={{ maxWidth: 640 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {sections.map(sec => (
          <div key={sec.title} style={S.card}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 18 }}>{sec.icon}</span>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{sec.title}</div>
            </div>
            {sec.content}
          </div>
        ))}
        <button onClick={onLogout} style={{ ...S.btn("ghost"), alignSelf: "flex-start", padding: "9px 20px", color: COLORS.danger, borderColor: COLORS.danger + "44", fontSize: 13 }}>
          🚪 Sign out
        </button>
      </div>
    </div>
  );
}

function Notification({ msg, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [msg]);

  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 2000,
      background: COLORS.navyCard, border: `1px solid ${COLORS.border}`,
      borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12,
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)", maxWidth: 320,
      animation: "slideIn 0.25s ease",
    }}>
      <span style={{ fontSize: 20 }}>{msg.icon}</span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.white }}>{msg.title}</div>
        <div style={{ fontSize: 12, color: COLORS.whiteSubtle }}>{msg.body}</div>
      </div>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.whiteSubtle, marginLeft: 4, fontSize: 16 }}>✕</button>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function DataDesk() {
  const [authPage, setAuthPage] = useState("login");
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [files, setFiles] = useState(MOCK_FILES);
  const [folders, setFolders] = useState(MOCK_FOLDERS);
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [notification, setNotification] = useState(null);

  const notify = (icon, title, body) => setNotification({ icon, title, body });

  const handleLogin = (u) => {
    setUser(u);
    notify("✅", "Signed in", `Welcome back, ${u.name.split(" ")[0]}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setAuthPage("login");
    notify("👋", "Signed out", "See you next time!");
  };

  const handleUpload = (uploads) => {
    const newFiles = uploads.map((u, i) => {
      const ext = u.name.split(".").pop().toLowerCase();
      return { id: Date.now() + i, name: u.name, type: ext, size: u.size || 102400, folder: null, starred: false, date: new Date().toISOString().split("T")[0], tags: [] };
    });
    setFiles(prev => [...newFiles, ...prev]);
    notify("⬆️", "Upload complete", `${uploads.length} file${uploads.length > 1 ? "s" : ""} uploaded successfully`);
  };

  const handleStar = (id) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, starred: !f.starred } : f));
    const f = files.find(f => f.id === id);
    if (f) notify(f.starred ? "☆" : "⭐", f.starred ? "Removed from favorites" : "Added to favorites", f.name);
  };

  const handleDelete = (id) => {
    const f = files.find(f => f.id === id);
    setFiles(prev => prev.filter(f => f.id !== id));
    if (f) notify("🗑️", "File moved to Trash", f.name);
  };

  const handleNewFolder = (name) => {
    setFolders(prev => [...prev, { id: name.toLowerCase(), name, count: 0, size: 0 }]);
    notify("📁", "Folder created", name);
  };

  if (!user) {
    return (
      <>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { margin:0; padding:0; box-sizing:border-box; }`}</style>
        {authPage === "login"
          ? <LoginPage onLogin={handleLogin} onGoRegister={() => setAuthPage("register")} />
          : <RegisterPage onLogin={handleLogin} onGoLogin={() => setAuthPage("login")} />}
        {notification && <Notification msg={notification} onClose={() => setNotification(null)} />}
      </>
    );
  }

  const renderPage = () => {
    if (page === "dashboard") return <DashboardPage files={files} folders={folders} onNav={setPage} />;
    if (page === "trash") return <TrashPage />;
    if (page === "settings") return <SettingsPage user={user} onLogout={handleLogout} />;
    return <FilesPage files={files} folders={folders} filter={page} search={search} onStar={handleStar} onDelete={handleDelete} onNewFolder={() => setShowNewFolder(true)} pageId={page} />;
  };

  return (
    <div style={S.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { margin:0; padding:0; box-sizing:border-box; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        @keyframes slideIn { from { transform: translateX(20px); opacity:0; } to { transform: translateX(0); opacity:1; } }
        input::placeholder { color: #4a5568; }
        input:focus { border-color: rgba(59,130,246,0.5) !important; box-shadow: 0 0 0 2px rgba(59,130,246,0.1); }
      `}</style>

      <Sidebar active={page} onNav={setPage} user={user} />

      <div style={S.main}>
        <Topbar page={page} search={search} onSearch={setSearch} onUpload={() => setShowUpload(true)} onLogout={handleLogout} />
        <div style={S.content}>{renderPage()}</div>
      </div>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUpload={handleUpload} />}
      {showNewFolder && <NewFolderModal onClose={() => setShowNewFolder(false)} onCreate={handleNewFolder} />}
      {notification && <Notification msg={notification} onClose={() => setNotification(null)} />}
    </div>
  );
}
