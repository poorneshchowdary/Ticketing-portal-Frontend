import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import Profile from './Profile';
import UserManager from './UserManager';
import TaskManager from './TaskManager';
import MyTasks from './MyTasks';

// Define constant menu configurations
const ADMIN_MENUS = [
    { mid: 1, menu: "Dashboard", icon: "🏠" },
    { mid: 3, menu: "Tickets", icon: "🎫" },
    { mid: 5, menu: "Assign Ticket", icon: "🔗" },
    { mid: 4, menu: "Users", icon: "👥" },
    { mid: 2, menu: "Profile", icon: "👤" },
];
const USER_MENUS = [
    { mid: 1, menu: "Dashboard", icon: "🏠" },
    { mid: 6, menu: "My Tickets", icon: "📋" },
    { mid: 2, menu: "Profile", icon: "👤" },
];
const Home = ({ onLogout }) => {
    const [fullname, setFullname] = useState("");
    const [role, setRole] = useState("");
    const [isProgress, setIsProgress] = useState(false);
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [activeComponent, setActiveComponent] = useState(null);
    const [activeMenu, setActiveMenu] = useState(0);

    useEffect(() => {
        const storedtoken = localStorage.getItem("token");
        if (!storedtoken) {
            logout();
            return;
        }
        setToken(storedtoken);
        setIsProgress(true);

        // Derive role and name from localStorage (set during login)
        const storedRole = (localStorage.getItem("role") || "USER").toUpperCase();
        const storedName = localStorage.getItem("email") || localStorage.getItem("username") || "User";
        setRole(storedRole);
        setFullname(storedName);

        // Set menu list according to role
        setMenuList(storedRole === "ADMIN" ? ADMIN_MENUS : USER_MENUS);

        // Optionally call /gateway/uinfo if your backend exposes it
        // callApi("GET", apibaseurl + "/uinfo", null, null, loadUinfo, storedtoken);

        setIsProgress(false);
        loadModule(1, storedtoken, storedRole);
    }, []);

    function loadUinfo(res) {
        setIsProgress(false);
        if (res.code !== 200) return;
        setFullname(res.fullname || res.email || "");
        if (res.menulist) {
            // Respect role when applying backend-provided menu list
            const currentRole = (localStorage.getItem("role") || "USER").toUpperCase();
            if (currentRole === "ADMIN") {
                // Merge any missing admin-specific items
                const missingAdmin = ADMIN_MENUS.filter(am => !res.menulist.some(m => m.mid === am.mid));
                setMenuList([...res.menulist, ...missingAdmin]);
            } else {
                setMenuList(res.menulist);
            }
        }
    }

    function logout() {
        localStorage.clear();
        if (onLogout) onLogout();
        else window.location.replace("/");
    }

    function loadModule(mid, tok, rl) {
        setIsProgress(true);
        setActiveMenu(mid);

        const activeToken = tok || token;
        const activeRole = rl || role;

        const components = {
            1: <DashboardHome role={activeRole} token={activeToken} />,
            2: <Profile logout={logout} />,
            3: <TaskManager token={activeToken} logout={logout} />,
            4: <UserManager logout={logout} token={activeToken} />,
            5: <AssignView token={activeToken} logout={logout} />,
            6: <MyTasks token={activeToken} logout={logout} />,
        };

        setActiveComponent(components[mid] || null);
        setIsProgress(false);
    }

    return (
        <div className='home'>
            <div className='home-header'>
                <div className='home-brand'>
                    <span className='home-logo'>🎫</span>
                    <span className='home-title'>TicketPortal</span>
                </div>
                <div className='info'>
                    <span className='info-name'>{fullname}</span>
                    <span className='info-role'>{role}</span>
                    <button className='logout-btn' onClick={() => logout()}>⏻ Logout</button>
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
            <ul>
                {menuList.map((m) => (
                    <li
                        key={m.mid}
                        className={activeMenu === m.mid ? "active" : ""}
                        onClick={() => loadModule(m.mid)}
                    >
                        <span className="menu-icon">{m.icon}</span>
                        <span>{m.menu}</span>
                    </li>
                ))}
            </ul>
                </div>
                <div className='home-content'>
                    {activeComponent}
                </div>
            </div>
            <div className='home-footer'>Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
};

// ─── Inline Dashboard Overview ────────────────────────────────────────────────
const DashboardHome = ({ role, token }) => {
    const [stats, setStats] = useState({
        users: 0,
        tickets: 0,
        assigned: 0,
        pending: 0,
        completed: 0,
        mytickets: 0
    });

    useEffect(() => {
        if (role?.toUpperCase() === "ADMIN") {
            Promise.all([
                fetch("http://localhost:8000/gateway/users", {
                    headers: { token }
                }).then(r => r.json()),

                fetch("http://localhost:8000/gateway/tickets", {
                    headers: { token }
                }).then(r => r.json())
            ])
            .then(([users, tickets]) => {

                const userList = Array.isArray(users)
                    ? users
                    : [];

                const ticketList = Array.isArray(tickets)
                    ? tickets
                    : [];

                setStats({
                    users: userList.length,
                    tickets: ticketList.length,
                    assigned: ticketList.filter(
                        t => t.assignedUserId || t.assignedTo
                    ).length,
                    pending: ticketList.filter(
                        t => t.status === "PENDING"
                    ).length,
                    completed: ticketList.filter(
                        t => t.status === "COMPLETED"
                    ).length
                });

            });
        }
        else {
            fetch(
                "http://localhost:8000/gateway/mytickets",
                {
                    headers: { token }
                }
            )
            .then(r => r.json())
            .then(data => {

                const list = Array.isArray(data)
                    ? data
                    : [];

                setStats({
                    mytickets: list.length,
                    pending: list.filter(
                        t => t.status === "PENDING"
                    ).length,
                    completed: list.filter(
                        t => t.status === "COMPLETED"
                    ).length
                });

            });
        }
    }, [role, token]);

    const cards =
        role?.toUpperCase() === "ADMIN"
            ? [
                {
                    title: "Total Users",
                    value: stats.users,
                    icon: "👥",
                    growth: "+12%"
                },
                {
                    title: "Tickets",
                    value: stats.tickets,
                    icon: "🎫",
                    growth: "+18%"
                },
                {
                    title: "Assigned",
                    value: stats.assigned,
                    icon: "📌",
                    growth: "+9%"
                },
                {
                    title: "Completed",
                    value: stats.completed,
                    icon: "✅",
                    growth: "+24%"
                }
            ]
            : [
                {
                    title: "My Tickets",
                    value: stats.mytickets,
                    icon: "🎫",
                    growth: "+5%"
                },
                {
                    title: "Pending",
                    value: stats.pending,
                    icon: "⏳",
                    growth: "+2%"
                },
                {
                    title: "Completed",
                    value: stats.completed,
                    icon: "✅",
                    growth: "+16%"
                }
            ];

    return (
        <div className="dashboard">

            <div className="hero-section">

                <span className="hero-badge">
                    🚀 Neo Tokyo Workspace
                </span>

                <h1>
                    Welcome Back 👋
                </h1>

                <p>
                    Monitor tickets, assignments and performance
                    from your premium ticket management workspace.
                </p>

            </div>

            <div className="dashboard-cards">

                {cards.map((card, index) => (

                    <div
                        key={index}
                        className="dash-card"
                    >

                        <div className="card-top">

                            <div className="card-icon">
                                {card.icon}
                            </div>

                            <span className="card-growth">
                                {card.growth}
                            </span>

                        </div>

                        <h3>{card.title}</h3>

                        <h2>{card.value}</h2>

                    </div>

                ))}

            </div>

            <div className="dashboard-grid">

                <div className="activity-card">

                    <h3>Recent Activity</h3>

                    <ul>
                        <li>✅ Ticket assigned successfully</li>
                        <li>📌 New ticket created</li>
                        <li>👤 User logged in</li>
                        <li>🎫 Ticket status updated</li>
                        <li>🚀 Workspace synced</li>
                    </ul>

                </div>

                <div className="quick-card">

                    <h3>Quick Actions</h3>

                    <button>Create Ticket</button>

                    <button>View Tickets</button>

                    <button>Open Profile</button>

                </div>

            </div>

        </div>
    );
};

// ─── Inline Assign Ticket View ────────────────────────────────────────────────
const AssignView = ({ token, logout }) => {
    const [tickets, setTickets] = useState([]);
    const [users, setUsers] = useState([]);
    const [selTicket, setSelTicket] = useState("");
    const [selUser, setSelUser] = useState("");
    const [isProgress, setIsProgress] = useState(false);
    const [msg, setMsg] = useState("");

    useEffect(() => {
        setIsProgress(true);
        Promise.all([
            fetch("http://localhost:8000/gateway/tickets", { headers: { token } }).then(r => r.json()),
            fetch("http://localhost:8000/gateway/users", { headers: { token } }).then(r => r.json()),
        ]).then(([t, u]) => {
            setTickets(Array.isArray(t) ? t : []);
            setUsers(Array.isArray(u) ? u : []);
        }).catch(console.error).finally(() => setIsProgress(false));
    }, []);

    function assign() {
        if (!selTicket || !selUser) { setMsg("⚠️ Please select both ticket and user."); return; }
        setIsProgress(true);
        setMsg("");
        fetch(`http://localhost:8000/gateway/assign/${selTicket}/${selUser}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", token }
        }).then(r => r.json())
            .then(res => { setMsg("✅ Ticket assigned successfully!"); setSelTicket(""); setSelUser(""); })
            .catch(() => setMsg("❌ Assignment failed."))
            .finally(() => setIsProgress(false));
    }

    return (
        <div className='assign-view'>
            <ProgressBar isProgress={isProgress} />
            <div className='section-header'><h2>Assign Ticket</h2></div>
            {msg && <div className='assign-msg'>{msg}</div>}
            <div className='assign-form'>
                <div className='form-group'>
                    <label>Select Ticket*</label>
                    <select value={selTicket} onChange={e => setSelTicket(e.target.value)}>
                        <option value="">-- Choose a Ticket --</option>
                       {tickets.map(t =>
                                <option
                                    key={t.ticketId}
                                    value={t.ticketId}
                                >
                                    #{t.ticketId} - {t.title} ({t.status})
                                </option>
                                )}
                    </select>
                </div>
                <div className='form-group'>
                    <label>Assign To*</label>
                    <select value={selUser} onChange={e => setSelUser(e.target.value)}>
                        <option value="">-- Choose a User --</option>
                        {users
                            .filter(u =>
                                u.role &&
                                u.role.toUpperCase() !== "ADMIN"
                            )
                            .map(u => (
                                <option
                                key={u.userId}
                                value={u.userId}
                                >
                                {u.name} ({u.role}) - {u.email}
                                </option>
                            ))}
                    </select>
                </div>
                <button className='assign-btn' onClick={assign}>Assign Ticket</button>
            </div>
        </div>
    );
};

export default Home;
