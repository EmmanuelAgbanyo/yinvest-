
import React, { useState, useEffect, FormEvent } from 'react';
import type { Staff, Permissions } from '../../types';

interface StaffEditModalProps {
    staffMember: Staff | null;
    loggedInStaff: Staff;
    onSave: (staffMember: Staff) => void;
    onClose: () => void;
}

const initialPermissions: Permissions = {
    canManageInvestors: false,
    canViewPlatformInsights: false,
    canManageStaff: false,
};

const initialStaffData: Omit<Staff, 'id' | 'joinDate' | 'role'> & {role: 'Staff' | 'Admin'} = {
    name: '',
    email: '',
    role: 'Staff',
    permissions: initialPermissions,
};

const permissionDetails = {
    canManageInvestors: { icon: "👥", title: "Manage Investors", description: "Can add, edit, and delete investor profiles and their financial data." },
    canViewPlatformInsights: { icon: "📊", title: "View Platform Insights", description: "Can access the AI Business Intelligence dashboard." },
    canManageStaff: { icon: "🔐", title: "Manage Staff", description: "Can add, edit, and delete other staff members and their permissions." },
};

const Tooltip: React.FC<{text: string; children: React.ReactNode}> = ({ text, children }) => (
    <div className="relative group flex items-center">
        {children}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-max max-w-xs bg-gray-900 text-white text-xs rounded-md p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg border border-gray-600">
            {text}
        </div>
    </div>
);


const StaffEditModal: React.FC<StaffEditModalProps> = ({ staffMember, loggedInStaff, onSave, onClose }) => {
    const [formData, setFormData] = useState<Omit<Staff, 'id' | 'joinDate'>>(initialStaffData);

    useEffect(() => {
        if (staffMember) {
            setFormData(JSON.parse(JSON.stringify(staffMember)));
        } else {
            setFormData({
                name: '',
                email: '',
                role: 'Staff',
                permissions: initialPermissions,
            });
        }
    }, [staffMember]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any }));
    };
    
    const handlePermissionChange = (permission: keyof Permissions) => {
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [permission]: !prev.permissions[permission],
            },
        }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const finalStaffMember: Staff = {
            id: staffMember?.id || `staff-${Date.now()}`,
            joinDate: staffMember?.joinDate || new Date().toISOString().split('T')[0],
            ...formData,
        };
        onSave(finalStaffMember);
    };

    const isSelfEdit = staffMember?.id === loggedInStaff.id;
    const isTargetSuperAdmin = staffMember?.role === 'Super Admin';
    const isTargetAdmin = staffMember?.role === 'Admin';

    // Role change logic:
    // - Only Super Admin can change roles.
    // - Cannot change own role.
    // - Cannot change the Super Admin's role.
    const canChangeRole = loggedInStaff.role === 'Super Admin' && !isSelfEdit && !isTargetSuperAdmin;
    let roleTooltipText = '';
    if (isSelfEdit) roleTooltipText = "You cannot change your own role.";
    else if (isTargetSuperAdmin) roleTooltipText = "The Super Admin role cannot be changed.";
    else if (loggedInStaff.role !== 'Super Admin') roleTooltipText = "Only a Super Admin can change roles.";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto fade-in">
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{staffMember ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
                    
                    <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800/50">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Staff Profile</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Full Name</label>
                                <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Email</label>
                                <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                            </div>
                            <div>
                                <label htmlFor="role" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Role</label>
                                <Tooltip text={roleTooltipText}>
                                    <select name="role" id="role" value={formData.role} onChange={handleChange} disabled={!canChangeRole} className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed">
                                        {formData.role === 'Super Admin' && <option value="Super Admin">Super Admin</option>}
                                        <option value="Staff">Staff</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </Tooltip>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800/50">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Permissions</h4>
                        <div className="space-y-3">
                        {(Object.keys(permissionDetails) as Array<keyof Permissions>).map(key => {
                             // Permissions logic:
                             // - Super Admin perms are immutable.
                             // - An admin cannot edit another admin's perms.
                             // - Cannot remove your own staff management permission.
                             const isLocked = isTargetSuperAdmin || 
                                              (loggedInStaff.role === 'Admin' && isTargetAdmin && !isSelfEdit) || 
                                              (isSelfEdit && key === 'canManageStaff');
                             
                             let permTooltipText = '';
                             if(isTargetSuperAdmin) permTooltipText = "Super Admin permissions are permanent.";
                             else if (isSelfEdit && key === 'canManageStaff') permTooltipText = "You cannot revoke your own staff management permission.";
                             else if (loggedInStaff.role === 'Admin' && isTargetAdmin && !isSelfEdit) permTooltipText = "Admins cannot edit other Admins' permissions.";

                             const permissionSwitch = (
                                <label className={`relative inline-flex items-center ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                    <input
                                        type="checkbox"
                                        id={key}
                                        checked={formData.permissions[key]}
                                        onChange={() => handlePermissionChange(key)}
                                        disabled={isLocked}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                             );

                             return (
                                <div key={key} className={`flex items-center justify-between p-3 rounded-lg transition-colors bg-gray-200/50 dark:bg-gray-700/50`}>
                                    <div className="flex items-start gap-3">
                                        <div className="text-xl flex-shrink-0 w-6 text-center">{permissionDetails[key].icon}</div>
                                        <div>
                                            <label htmlFor={key} className="font-medium text-gray-900 dark:text-white">{permissionDetails[key].title}</label>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">{permissionDetails[key].description}</p>
                                        </div>
                                    </div>
                                    {isLocked ? <Tooltip text={permTooltipText}>{permissionSwitch}</Tooltip> : permissionSwitch}
                                </div>
                            );
                        })}
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-lg text-gray-800 dark:text-white font-semibold transition-colors">Cancel</button>
                        <button type="submit" className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StaffEditModal;