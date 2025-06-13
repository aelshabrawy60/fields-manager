"use client";

import React, { useState } from 'react';
import { AlertCircle, Trash2 } from 'react-feather';
import { motion } from 'framer-motion';
import axios from 'axios';
import { formatCurrentDateForApi } from '../Tabel/tableHelpers';

interface DeleteSlotProps {
    name: string;
    phone: string;
    groupId: string;
    slotId: string;
}

const DeleteSlotClient: React.FC<DeleteSlotProps> = ({
    name,
    phone,
    groupId,
    slotId,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");


    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await axios.post('/api/cancel', {
            phone,
            groupId,
            slotId,
            currentDate: formatCurrentDateForApi(new Date())
            });
            setSuccessMessage("تم إلغاء الحجز");
            setTimeout(() => {
            window.location.reload();
            }, 500); // wait 1.5s before reload
        } catch (error) {
            console.error('Error deleting slot:', error);
            alert('لا يمكنك الغاء الحجز');
        } finally {
            setIsDeleting(false);
            setIsOpen(false);
        }
        };


    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center w-full bg-red-500 rounded-md px-4 py-2 gap-2 text-white text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg justify-center font-medium"
            >
                <Trash2 size={16} />
                الغاء
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-xl shadow-lg max-w-md w-full p-6"
                    >
                        <div className="flex justify-center mb-4">
                            <div className="bg-red-100 p-3 rounded-full">
                                <AlertCircle size={32} className="text-red-600" />
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-center mb-2">تأكيد الألغاء</h3>
                        <p className="text-gray-600 text-center mb-6">
                            هل أنت متأكد من رغبتك في الغاء الحجز "{name}"؟ هذا الإجراء لا يمكن التراجع عنه.
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg font-medium transition-colors"
                                disabled={isDeleting}
                            >
                                لا
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition-colors"
                                disabled={isDeleting}
                            >
                                {isDeleting ? (
                                    <span className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        جاري الحذف...
                                    </span>
                                ) : (
                                    'نعم'
                                )}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {successMessage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-xl shadow-lg max-w-md w-full p-6 text-center"
                    >
                    <div className="bg-green-100 p-4 rounded-full inline-flex mb-4">
                        <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-bold text-green-700">{successMessage}</h3>
                    </motion.div>
                </div>
                )}

        </>
    );
};

export default DeleteSlotClient;
