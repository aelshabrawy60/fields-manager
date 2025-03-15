import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PlayerProps {
  id: number;
  name: string;
  phone: string;
  avatar?: string;
  onDelete: (id: number) => void;
  initialBlockStatus?: boolean;
}

const Player: React.FC<PlayerProps> = ({ 
  id, 
  name, 
  phone, 
  avatar, 
  onDelete,
  initialBlockStatus = false
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Block player state
  const [isBlocked, setIsBlocked] = useState(initialBlockStatus);
  const [isBlockLoading, setIsBlockLoading] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);

  async function deleteUser() {
    setIsLoading(true);
    setDeleteError(null);
    
    try {
      const response = await fetch('/api/delete_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: id }),
      });

      if (response.ok) {
        setToastMessage('تم حذف اللاعب بنجاح');
        setShowSuccessToast(true);
        setIsModalOpen(false);
        setTimeout(() => onDelete(id), 300);
      } else {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setDeleteError(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }

  async function toggleBlockPlayer() {
    setIsBlockLoading(true);
    setBlockError(null);
    
    try {
      const response = await fetch('/api/block_player', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, block: !isBlocked }),
      });

      if (response.ok) {
        setIsBlocked(!isBlocked);
        setToastMessage(isBlocked ? 'تم إلغاء حظر اللاعب بنجاح' : 'تم حظر اللاعب بنجاح');
        setShowSuccessToast(true);
      } else {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to toggle block status');
      }
    } catch (error) {
      console.error('Error toggling block status:', error);
      setBlockError(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsBlockLoading(false);
    }
  }

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    if (!isLoading) {
      setIsModalOpen(false);
      setDeleteError(null);
    }
  };

  // Close success toast after 3 seconds
  React.useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => setShowSuccessToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);

  return (
    <>
      <motion.div 
        className="flex items-center justify-between p-5 rounded-xl shadow-sm bg-white border border-gray-100 hover:shadow-md transition-all duration-300"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.01 }}
      >
        <div className='flex items-center gap-3'>
          <div className="flex-shrink-0">
            {avatar ? (
              <motion.img 
                src={avatar} 
                alt={`${name}'s avatar`} 
                className={`w-14 h-14 rounded-full object-cover border-2 ${isBlocked ? 'border-red-500 opacity-60' : 'border-[#1db954]'} shadow-md`}
                whileHover={{ scale: 1.05 }}
              />
            ) : (
              <motion.div 
                className={`w-14 h-14 rounded-full ${isBlocked ? 'bg-gradient-to-br from-gray-400 to-red-500 opacity-75' : 'bg-gradient-to-br from-indigo-400 to-green-600'} flex items-center justify-center text-white font-bold text-xl shadow-md`}
                whileHover={{ scale: 1.05 }}
              >
                {name.charAt(0).toUpperCase()}
              </motion.div>
            )}
          </div>
          <div>
            <h3 className={`text-lg font-semibold ${isBlocked ? 'text-gray-500' : 'text-gray-800'}`}>
              {name}
              {isBlocked && <span className="mr-2 text-xs text-red-500 font-normal">(محظور)</span>}
            </h3>
            <p className={`text-sm ${isBlocked ? 'text-gray-400' : 'text-gray-600'} flex items-center mt-1 gap-1`}>
              <svg className={`w-4 h-4 ${isBlocked ? 'text-gray-400' : 'text-[#1db954]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span dir="ltr">{phone}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Block Toggle Button */}
          <motion.button 
            onClick={toggleBlockPlayer}
            className={`relative inline-flex items-center justify-center px-4 py-2.5 rounded-md text-sm font-medium text-white ${
              isBlocked 
                ? 'bg-gradient-to-br from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600' 
                : 'bg-gradient-to-br from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700'
            } shadow-sm`}
            disabled={isBlockLoading}
            whileTap={{ scale: 0.95 }}
            title={isBlocked ? "إلغاء الحظر" : "حظر اللاعب"}
          >
            {isBlockLoading ? (
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : isBlocked ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15V3m0 12l-4 4m4-4l4 4M3 12h18"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path>
              </svg>
            )}
          </motion.button>

          {/* Delete Button */}
          <motion.button 
            onClick={openModal}
            className="relative inline-flex items-center justify-center px-4 py-2.5 rounded-md text-sm font-medium text-white bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-sm"
            disabled={isLoading}
            whileTap={{ scale: 0.95 }}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>جارٍ التحميل</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div 
            className="fixed bottom-4 right-4 bg-green-50 border-l-4 border-green-500 px-4 py-3 shadow-md rounded-md flex items-center z-50"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            <div className="text-green-500 rounded-full bg-green-100 mr-3 p-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-green-900">{toastMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div 
            className="fixed z-50 inset-0 overflow-y-auto" 
            aria-labelledby="modal-title" 
            role="dialog" 
            aria-modal="true"
          >
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              
              <motion.div 
                className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" 
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeModal}
              ></motion.div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              <motion.div 
                className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                      <svg className="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:mr-4 sm:text-right" dir="rtl">
                      <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                        حذف اللاعب
                      </h3>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">
                          هل أنت متأكد أنك تريد حذف اللاعب <span className="font-semibold text-gray-700">{name}</span>؟ لا يمكنك التراجع عن هذا الإجراء.
                        </p>
                        
                        {deleteError && (
                          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm text-red-600">{deleteError}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row" dir="rtl">
                  <motion.button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={deleteUser}
                    disabled={isLoading}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isLoading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        جارٍ الحذف...
                      </span>
                    ) : (
                      'تأكيد الحذف'
                    )}
                  </motion.button>
                  <motion.button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={closeModal}
                    disabled={isLoading}
                    whileTap={{ scale: 0.95 }}
                  >
                    إلغاء
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Player;