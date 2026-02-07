"use client";

import { Users, Search, MoreHorizontal, Mail, Calendar, Shield, X, ChevronRight, ShoppingBag, Monitor, Banknote, Plus, Edit2, Save, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getUsers } from "@/services/admin";
import { createClient } from "@/utils/supabase/client";

export default function UsersPage() {
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ full_name: "", email: "", role: "", status: "" });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setIsLoading(true);
            const data = await getUsers();
            setUsers(data || []);
        } catch (error) {
            console.error("Failed to load users", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEditClick = () => {
        if (!selectedUser) return;
        setEditForm({
            full_name: selectedUser.full_name || "",
            email: selectedUser.email || "",
            role: selectedUser.role || "Member",
            status: selectedUser.status || "Active"
        });
        setIsEditing(true);
    };

    const handleSave = async () => {
        if (!selectedUser) return;
        setIsSaving(true);
        try {
            const supabase = createClient();
            const { error } = await supabase
                .from('profiles')
                .update({ ...editForm })
                .eq('id', selectedUser.id);

            if (error) throw error;

            // Update local state since real-time subscription might not be active in mock
            setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...editForm } : u));
            setSelectedUser({ ...selectedUser, ...editForm });
            setIsEditing(false);
            alert("User details updated successfully!");
        } catch (error) {
            console.error("Failed to update user", error);
            alert("Failed to update user");
        } finally {
            setIsSaving(false);
        }
    };

    // Mock history data (keep this for now as backend for history isn't fully ready/requested)
    const history = {
        rentals: [
            { id: "RNT-101", product: "PS5 Console", date: "Jan 10 - Jan 17", status: "Returned", cost: "₹3,500" },
            { id: "RNT-102", product: "Meta Quest 2", date: "Dec 15 - Dec 20", status: "Returned", cost: "₹2,000" }
        ],
        sales: [
            { id: "ORD-552", product: "PS5 Controller", date: "Jan 05, 2024", status: "Delivered", cost: "₹5,400" }
        ],
        selling: [
            { id: "SEL-001", product: "Old Xbox One", date: "Nov 20, 2023", status: "Sold to Us", cost: "₹8,000 (Payout)" }
        ]
    };

    return (
        <div className="flex gap-6 min-h-screen animate-in fade-in duration-500">
            {/* Main User List */}
            <div className={`flex-1 transition-all duration-300 ${selectedUser ? 'w-2/3 hidden md:block' : 'w-full'}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-l-4 border-[#10B981] pl-6">
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-1 font-display">
                            User <span className="text-[#10B981]">Database</span>
                        </h1>
                        <p className="text-gray-400 font-mono text-xs tracking-widest uppercase">
                            Manage Accounts & Permissions
                        </p>
                    </div>
                    <Link
                        href="/admin/users/add"
                        className="bg-[#10B981] text-black px-6 py-3 rounded-xl font-bold uppercase tracking-widest hover:bg-[#059669] transition-all flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Add User
                    </Link>
                </div>

                <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden">
                    {isLoading ? (
                        <div className="p-8 text-center text-gray-500">Loading users...</div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-[#050505] text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-white/5">
                                <tr>
                                    <th className="p-4 pl-6">User Profile</th>
                                    <th className="p-4 hidden md:table-cell">Contact</th>
                                    <th className="p-4 hidden md:table-cell">Role</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className={`group hover:bg-white/[0.02] transition-colors cursor-pointer ${selectedUser?.id === user.id ? 'bg-white/[0.05]' : ''}`}
                                        onClick={() => setSelectedUser(user)}
                                    >
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-[#10B981]/10 flex items-center justify-center border border-white/10 group-hover:border-[#10B981] transition-colors overflow-hidden">
                                                    {user.avatar_url ? (
                                                        <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-[#10B981] font-bold text-xs">{user.full_name?.charAt(0) || 'U'}</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="text-white font-bold text-sm">{user.full_name || 'Unknown User'}</h3>
                                                    <span className="text-[10px] text-[#10B981] font-bold md:hidden">{user.role}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 hidden md:table-cell text-sm text-gray-400">{user.email}</td>
                                        <td className="p-4 hidden md:table-cell">
                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${user.role === 'Admin' ? 'bg-orange-500/10 text-orange-500' : 'bg-gray-800 text-gray-400'
                                                }`}>{user.role || 'Member'}</span>
                                        </td>
                                        <td className="p-4">
                                            <button className="text-xs font-bold text-[#10B981] flex items-center gap-1 hover:gap-2 transition-all">
                                                VIEW <ChevronRight size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Detailed Side Panel */}
            {selectedUser && (
                <div className="w-full md:w-96 bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 fixed right-0 md:right-8 top-0 md:top-28 bottom-0 md:bottom-8 overflow-y-auto animate-in slide-in-from-right duration-300 shadow-2xl z-50">
                    <button
                        onClick={(e) => { e.stopPropagation(); setSelectedUser(null); setIsEditing(false); }}
                        className="absolute right-4 top-4 text-gray-500 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>

                    {isEditing ? (
                        <div className="space-y-6 mt-8">
                            <h2 className="text-xl font-black text-white uppercase mb-6">Edit User</h2>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Full Name</label>
                                <input
                                    type="text"
                                    value={editForm.full_name}
                                    onChange={e => setEditForm({ ...editForm, full_name: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-[#10B981] outline-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Email</label>
                                <input
                                    type="email"
                                    value={editForm.email}
                                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-[#10B981] outline-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Role</label>
                                <select
                                    value={editForm.role}
                                    onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-[#10B981] outline-none"
                                >
                                    <option value="Member">Member</option>
                                    <option value="Elite">Elite</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Status</label>
                                <select
                                    value={editForm.status}
                                    onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-[#10B981] outline-none"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Banned">Banned</option>
                                </select>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="flex-1 bg-[#10B981] text-black font-bold uppercase tracking-widest py-3 rounded-xl hover:bg-[#059669] transition-colors flex items-center justify-center gap-2"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                                    Save
                                </button>
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="flex-1 bg-white/10 text-white font-bold uppercase tracking-widest py-3 rounded-xl hover:bg-white/20 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="text-center mb-8">
                                <div className="w-24 h-24 rounded-full p-1 border-2 border-[#10B981] mx-auto mb-4 relative">
                                    {/* Avatar Logic */}
                                    <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center overflow-hidden">
                                        {selectedUser.avatar_url ? (
                                            <img src={selectedUser.avatar_url} className="w-full h-full object-cover" alt="Profile" />
                                        ) : (
                                            <span className="text-3xl text-gray-400">{selectedUser.full_name?.charAt(0)}</span>
                                        )}
                                    </div>

                                    <div className="absolute bottom-0 right-0 bg-[#10B981] p-1.5 rounded-full border-2 border-[#0a0a0a]">
                                        <Shield size={12} className="text-black" />
                                    </div>
                                </div>
                                <h2 className="text-xl font-black text-white uppercase">{selectedUser.full_name}</h2>
                                <p className="text-gray-400 text-sm">{selectedUser.email}</p>
                                <div className="flex justify-center gap-2 mt-4 items-center">
                                    <span className="bg-[#10B981]/10 text-[#10B981] text-[10px] font-bold px-3 py-1 rounded-full border border-[#10B981]/20">{selectedUser.status || 'Active'}</span>
                                    <button
                                        onClick={handleEditClick}
                                        className="bg-white/10 text-white text-[10px] font-bold px-3 py-1 rounded-full hover:bg-white/20 flex items-center gap-1 transition-colors"
                                    >
                                        <Edit2 size={10} /> Edit
                                    </button>
                                </div>
                            </div>

                            {/* Existing History Lists - showing mock history regardless of user for demo */}
                            <div className="space-y-6">
                                {/* Rental History */}
                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <Monitor size={14} className="text-[#8B5CF6]" /> Rental History
                                    </h3>
                                    <div className="space-y-2">
                                        {history.rentals.map((item, i) => (
                                            <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/5 text-sm">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="text-white font-medium">{item.product}</span>
                                                    <span className="text-[#8B5CF6] font-bold text-xs">{item.cost}</span>
                                                </div>
                                                <div className="flex justify-between text-[10px] text-gray-500">
                                                    <span>{item.date}</span>
                                                    <span className="text-green-500">{item.status}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {/* ... similar for sales/selling ... */}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
