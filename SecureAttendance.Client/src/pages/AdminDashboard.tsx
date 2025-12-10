import React, { useState, useEffect } from 'react';
import { adminService } from '../services/admin';
import type { User, Course, RegisterUserRequest, CreateCourseRequest } from '../types';
import { Users, BookOpen, Plus, Trash, Edit, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState<'users' | 'courses'>('users');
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
        loadData();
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
            } else {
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

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                    <button onClick={() => { localStorage.removeItem('token'); navigate('/login'); }} className="text-gray-600 hover:text-gray-900">
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

                {error && <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>}

                {/* Tabs */}
                <div className="mb-6 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`${activeTab === 'users' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                        >
                            <Users className="w-5 h-5 mr-2" /> Users
                        </button>
                        <button
                            onClick={() => setActiveTab('courses')}
                            className={`${activeTab === 'courses' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                        >
                            <BookOpen className="w-5 h-5 mr-2" /> Courses
                        </button>
                    </nav>
                </div>

                {/* Actions Bar */}
                <div className="mb-6 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800">{activeTab === 'users' ? 'User Management' : 'Course Management'}</h2>
                    <button
                        onClick={() => activeTab === 'users' ? setShowUserModal(true) : setShowCourseModal(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Add {activeTab === 'users' ? 'User' : 'Course'}
                    </button>
                </div>

                {/* Content Area */}
                {loading ? (
                    <div>Loading...</div>
                ) : (
                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                        {activeTab === 'users' ? (
                            <ul className="divide-y divide-gray-200">
                                {users.map((user) => (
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
                                {users.length === 0 && <li className="px-6 py-4 text-gray-500 text-center">No users found.</li>}
                            </ul>
                        ) : (
                            <ul className="divide-y divide-gray-200">
                                {courses.map((course) => (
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
                                {courses.length === 0 && <li className="px-6 py-4 text-gray-500 text-center">No courses found.</li>}
                            </ul>
                        )}
                    </div>
                )}
            </main>

            {/* User Modal */}
            {showUserModal && (
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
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
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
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
        </div>
    );
}
