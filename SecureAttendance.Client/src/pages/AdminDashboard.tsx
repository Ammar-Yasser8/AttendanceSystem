import React, { useState, useEffect } from 'react';
import { adminService } from '../services/admin';
import type { User, Course, RegisterUserRequest, CreateCourseRequest } from '../types';
import { Users, BookOpen, Plus, Trash, Edit, X, Search, GraduationCap, Stethoscope, Shield, BarChart, FileText } from 'lucide-react';
import AdminStatisticsComponent from '../components/AdminStatistics';
import AdminAttendanceReport from '../components/AdminAttendanceReport';
import AdminCourseStats from '../components/AdminCourseStats';

import { useNavigate } from 'react-router-dom';

import DashboardLayout from '../components/DashboardLayout';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses' | 'reports'>('overview');

    // New State for Filters and Tabs
    const [userRoleTab, setUserRoleTab] = useState<'Student' | 'Doctor' | 'Admin'>('Student');
    const [userSearchQuery, setUserSearchQuery] = useState('');
    const [courseSearchQuery, setCourseSearchQuery] = useState('');

    const [users, setUsers] = useState<User[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Modal States
    const [showUserModal, setShowUserModal] = useState(false);
    const [showCourseModal, setShowCourseModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [instructors, setInstructors] = useState<User[]>([]); // To populate instructor dropdown

    // Form States
    const [userForm, setUserForm] = useState<RegisterUserRequest>({
        userID: '',
        firstName: '',
        lastName: '',
        email: '',
        role: 'Student',
        password: ''
    });

    const [courseForm, setCourseForm] = useState<CreateCourseRequest>({
        courseID: '',
        courseName: '',
        description: '',
        instructorID: ''
    });

    useEffect(() => {
        if (activeTab === 'users' || activeTab === 'courses') {
            loadData();
        }
    }, [activeTab]);

    // Fetch instructors when course modal opens
    useEffect(() => {
        if (showCourseModal) {
            fetchInstructors();
        }
    }, [showCourseModal]);

    const fetchInstructors = async () => {
        try {
            const allUsers = await adminService.getUsers();
            setInstructors(allUsers.filter(u => u.role === 'Doctor' || u.role === 'Admin'));
        } catch (err) {
            console.error("Failed to fetch instructors", err);
        }
    };

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            if (activeTab === 'users') {
                const data = await adminService.getUsers();
                setUsers(data);
            } else if (activeTab === 'courses') {
                const data = await adminService.getCourses();
                setCourses(data);
            }
        } catch (err: any) {
            console.error(err);
            // setError('Failed to load data.'); 
            if (err.response?.status === 401 || err.response?.status === 403) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUserSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await adminService.registerUser(userForm);
            setShowUserModal(false);
            loadData();
            // Reset form
            setUserForm({ userID: '', firstName: '', lastName: '', email: '', role: 'Student', password: '' });
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to register user.');
        }
    };

    const handleCourseSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingCourse) {
                await adminService.updateCourse(editingCourse.courseID, {
                    courseName: courseForm.courseName,
                    description: courseForm.description,
                    instructorID: courseForm.instructorID
                });
            } else {
                await adminService.createCourse(courseForm);
            }
            setShowCourseModal(false);
            setEditingCourse(null);
            loadData();
            setCourseForm({ courseID: '', courseName: '', description: '', instructorID: '' });
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to save course.');
        }
    };

    const handleDeleteCourse = async (id: string) => {
        if (!confirm('Are you sure you want to delete this course?')) return;
        try {
            await adminService.deleteCourse(id);
            loadData();
        } catch (err: any) {
            setError('Failed to delete course.');
        }
    };

    const openEditCourse = (course: Course) => {
        setEditingCourse(course);
        setCourseForm({
            courseID: course.courseID,
            courseName: course.courseName,
            description: course.description || '', // Ensure no undefined
            instructorID: course.instructorID || '' // Ensure no undefined
        });
        setShowCourseModal(true);
    };

    // Filtering Logic
    const filteredUsers = users.filter(user => {
        const matchesRole = user.role === userRoleTab;
        const searchLower = userSearchQuery.toLowerCase();
        const matchesSearch = user.firstName.toLowerCase().includes(searchLower) ||
            user.lastName.toLowerCase().includes(searchLower) ||
            user.userID.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower);
        return matchesRole && matchesSearch;
    });

    const filteredCourses = courses.filter(course => {
        const searchLower = courseSearchQuery.toLowerCase();
        return course.courseName.toLowerCase().includes(searchLower) ||
            (course.description && course.description.toLowerCase().includes(searchLower)) ||
            course.courseID.toLowerCase().includes(searchLower);
    });

    const sidebarItems = [
        { id: 'overview', label: 'Overview', icon: BarChart },
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'courses', label: 'Course Management', icon: BookOpen },
        { id: 'reports', label: 'Reports', icon: FileText },
    ];

    return (
        <DashboardLayout
            title="Admin Console"
            sidebarItems={sidebarItems}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            userRole="Administrator"
        >
            {error && <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>}

            {/* Content Area */}
            {activeTab === 'overview' ? (
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">System Overview</h2>
                        <AdminStatisticsComponent />
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Course Analytics</h2>
                        <AdminCourseStats />
                    </div>
                </div>
            ) : activeTab === 'reports' ? (
                <AdminAttendanceReport />
            ) : (
                <>
                    {/* Actions & Search */}
                    <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                            {activeTab === 'users' ? 'User Management' : 'Course Management'}
                        </h2>

                        <div className="flex space-x-4 w-full sm:w-auto">
                            {/* Search Input */}
                            <div className="relative flex-1 sm:flex-initial">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder={`Search ${activeTab}...`}
                                    value={activeTab === 'users' ? userSearchQuery : courseSearchQuery}
                                    onChange={(e) => activeTab === 'users' ? setUserSearchQuery(e.target.value) : setCourseSearchQuery(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>

                            <button
                                onClick={() => {
                                    if (activeTab === 'users') {
                                        // Pre-select role based on active tab
                                        setUserForm(prev => ({ ...prev, role: userRoleTab }));
                                        setShowUserModal(true);
                                    } else {
                                        setShowCourseModal(true);
                                    }
                                }}
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center whitespace-nowrap"
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                Add {activeTab === 'users' ? 'User' : 'Course'}
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div>Loading...</div>
                    ) : (
                        <div>
                            {activeTab === 'users' ? (
                                <>
                                    {/* User Role Sub-tabs */}
                                    <div className="mb-4">
                                        <div className="sm:hidden">
                                            <select
                                                value={userRoleTab}
                                                onChange={(e) => setUserRoleTab(e.target.value as any)}
                                                className="block w-full focus:ring-blue-500 focus:border-blue-500 border-gray-300 rounded-md"
                                            >
                                                <option value="Student">Students</option>
                                                <option value="Doctor">Doctors</option>
                                                <option value="Admin">Admins</option>
                                            </select>
                                        </div>
                                        <div className="hidden sm:block">
                                            <nav className="flex space-x-4" aria-label="Tabs">
                                                {[
                                                    { name: 'Students', role: 'Student', icon: GraduationCap },
                                                    { name: 'Doctors', role: 'Doctor', icon: Stethoscope },
                                                    { name: 'Admins', role: 'Admin', icon: Shield },
                                                ].map((tab) => (
                                                    <button
                                                        key={tab.name}
                                                        onClick={() => setUserRoleTab(tab.role as any)}
                                                        className={`${userRoleTab === tab.role
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'text-gray-500 hover:text-gray-700'
                                                            } px-3 py-2 font-medium text-sm rounded-md flex items-center transition-colors duration-150`}
                                                    >
                                                        <tab.icon className={`-ml-0.5 mr-2 h-4 w-4 ${userRoleTab === tab.role ? 'text-blue-500' : 'text-gray-400'}`} />
                                                        {tab.name}
                                                    </button>
                                                ))}
                                            </nav>
                                        </div>
                                    </div>

                                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                                        <ul className="divide-y divide-gray-200">
                                            {filteredUsers.map((user) => (
                                                <li key={user.userID} className="px-6 py-4 flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                                                        <p className="text-sm text-gray-500">{user.email}</p>
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'Admin' ? 'bg-purple-100 text-purple-800' : user.role === 'Doctor' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                            {user.role}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-gray-500">ID: {user.userID}</div>
                                                </li>
                                            ))}
                                            {filteredUsers.length === 0 && <li className="px-6 py-4 text-gray-500 text-center">No {userRoleTab.toLowerCase()}s found matching your search.</li>}
                                        </ul>
                                    </div>
                                </>
                            ) : (
                                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                                    <ul className="divide-y divide-gray-200">
                                        {filteredCourses.map((course) => (
                                            <li key={course.courseID} className="px-6 py-4 flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{course.courseName} <span className="text-gray-400">({course.courseID})</span></p>
                                                    <p className="text-sm text-gray-500">{course.description}</p>
                                                    {course.instructorName && <p className="text-xs text-blue-500 mt-1">Instructor: {course.instructorName}</p>}
                                                </div>
                                                <div className="flex space-x-3">
                                                    <button onClick={() => openEditCourse(course)} className="text-blue-600 hover:text-blue-900"><Edit className="w-5 h-5" /></button>
                                                    <button onClick={() => handleDeleteCourse(course.courseID)} className="text-red-600 hover:text-red-900"><Trash className="w-5 h-5" /></button>
                                                </div>
                                            </li>
                                        ))}
                                        {filteredCourses.length === 0 && <li className="px-6 py-4 text-gray-500 text-center">No courses found matching your search.</li>}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}

            {/* User Modal */}
            {showUserModal && (
                <div className="fixed inset-0 z-50 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium">Register New User</h3>
                            <button onClick={() => setShowUserModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleUserSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select
                                    value={userForm.role}
                                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value as any })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                >
                                    <option value="Student">Student</option>
                                    <option value="Doctor">Doctor</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">User ID</label>
                                <input type="text" required value={userForm.userID} onChange={(e) => setUserForm({ ...userForm, userID: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">First Name</label>
                                    <input type="text" required value={userForm.firstName} onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Last Name</label>
                                    <input type="text" required value={userForm.lastName} onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                <input type="email" required value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm" />
                            </div>
                            {userForm.role !== 'Student' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Password</label>
                                    <input type="password" required value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm" />
                                </div>
                            )}
                            <div className="mt-5 sm:mt-6">
                                <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm">
                                    Register User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Course Modal */}
            {showCourseModal && (
                <div className="fixed inset-0 z-50 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium">{editingCourse ? 'Edit Course' : 'Create New Course'}</h3>
                            <button onClick={() => { setShowCourseModal(false); setEditingCourse(null); }}><X className="w-6 h-6 text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleCourseSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Course ID</label>
                                <input
                                    type="text"
                                    required
                                    disabled={!!editingCourse} // Cannot change ID when editing
                                    value={courseForm.courseID}
                                    onChange={(e) => setCourseForm({ ...courseForm, courseID: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm disabled:bg-gray-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Course Name</label>
                                <input
                                    type="text"
                                    required
                                    value={courseForm.courseName}
                                    onChange={(e) => setCourseForm({ ...courseForm, courseName: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea
                                    value={courseForm.description}
                                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm"
                                    rows={3}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Instructor</label>
                                <select
                                    required
                                    value={courseForm.instructorID}
                                    onChange={(e) => setCourseForm({ ...courseForm, instructorID: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                >
                                    <option value="">Select an Instructor</option>
                                    {instructors.map(inst => (
                                        <option key={inst.userID} value={inst.userID}>{inst.firstName} {inst.lastName} ({inst.email})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="mt-5 sm:mt-6">
                                <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm">
                                    {editingCourse ? 'Update Course' : 'Create Course'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
