import { useState, type ReactNode } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SidebarItem {
    id: string;
    label: string;
    icon: React.ElementType;
}

interface DashboardLayoutProps {
    title: string;
    sidebarItems: SidebarItem[];
    activeTab: string;
    onTabChange: (id: any) => void;
    children: ReactNode;
    userRole: string; // 'Admin' | 'Professor' | 'Student'
    userName?: string;
}

export default function DashboardLayout({
    title,
    sidebarItems,
    activeTab,
    onTabChange,
    children,
    userRole,
    userName
}: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile Sidebar Backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-gray-600 bg-opacity-50 transition-opacity lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar */}
            <div className={`
                fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
                    <span className="text-xl font-bold text-indigo-600 truncate">{title}</span>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-700">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="px-6 py-4 border-b border-gray-200">
                    <div className="text-sm font-medium text-gray-900">Welcome,</div>
                    <div className="text-sm text-gray-500 truncate">{userName || userRole}</div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                    {sidebarItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => {
                                    onTabChange(item.id);
                                    setSidebarOpen(false);
                                }}
                                className={`
                                    w-full flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors
                                    ${activeTab === item.id
                                        ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'}
                                `}
                            >
                                <Icon className={`mr-3 h-5 w-5 ${activeTab === item.id ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="bg-white shadow-sm lg:hidden">
                    <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="text-gray-500 hover:text-gray-700 focus:outline-none"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <span className="text-lg font-bold text-gray-900">{title}</span>
                        <div className="w-6"></div> {/* Spacer for centering */}
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
