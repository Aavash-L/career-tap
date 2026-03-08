'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, QrCode, Sparkles, ChevronRight, Check } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';

const steps = [
    {
        icon: Sparkles,
        title: 'Welcome to Career Tap',
        description: 'Turn every introduction into an opportunity. Let\'s set up your digital networking card.',
    },
    {
        icon: User,
        title: 'Build Your Brand',
        description: 'Add your photo, degree, and a quick bio to help recruiters remember who you are.',
    },
    {
        icon: QrCode,
        title: 'Share Instantly',
        description: 'Save your customized QR code to your phone, or send your unique link. You\'re ready to connect!',
    },
];

export default function OnboardingModal({ onClose, onComplete }: { onClose: () => void, onComplete: () => void }) {
    const { user } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);
    const [isFinishing, setIsFinishing] = useState(false);

    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            finishOnboarding();
        }
    };

    const finishOnboarding = async () => {
        setIsFinishing(true);
        if (user) {
            try {
                await updateDoc(doc(db, 'users', user.uid), {
                    hasCompletedOnboarding: true,
                });
            } catch (err) {
                console.error('Error updating onboarding status:', err);
            }
        }
        // Artificial small delay for UX
        setTimeout(() => {
            onComplete();
            onClose();
        }, 600);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ type: 'spring', bounce: 0.3 }}
                    className="relative w-full max-w-lg bg-white dark:bg-[#1b1f2a] rounded-3xl shadow-2xl border border-gray-100 dark:border-white/10 overflow-hidden flex flex-col"
                >
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-800">
                        <motion.div
                            className="h-full bg-gradient-to-r from-purple-600 to-pink-600"
                            initial={{ width: '0%' }}
                            animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>

                    <div className="p-8 sm:p-10 flex flex-col items-center text-center">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="flex flex-col items-center"
                            >
                                <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-6">
                                    {(() => {
                                        const Icon = steps[currentStep].icon;
                                        return <Icon className="w-10 h-10 text-purple-600 dark:text-pink-500" />;
                                    })()}
                                </div>
                                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-3">
                                    {steps[currentStep].title}
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed">
                                    {steps[currentStep].description}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="p-6 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/10 flex items-center justify-between">
                        <div className="flex gap-2">
                            {steps.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`w-2 h-2 rounded-full transition-all duration-300 ${currentStep === idx ? 'w-6 bg-purple-600 dark:bg-pink-500' : 'bg-gray-300 dark:bg-gray-700'
                                        }`}
                                />
                            ))}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={nextStep}
                            disabled={isFinishing}
                            className="btn-primary py-2.5 px-6"
                        >
                            {currentStep === steps.length - 1 ? (
                                isFinishing ? (
                                    <span className="flex items-center gap-2">Getting Ready...</span>
                                ) : (
                                    <span className="flex items-center gap-2">Finish <Check className="w-4 h-4" /></span>
                                )
                            ) : (
                                <span className="flex items-center gap-2">Next <ChevronRight className="w-4 h-4" /></span>
                            )}
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
