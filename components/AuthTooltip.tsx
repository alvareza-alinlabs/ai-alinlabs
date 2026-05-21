import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const AuthTooltip: React.FC = () => {
    const [tooltipState, setTooltipState] = useState<{show: boolean, x: number, y: number}>({show: false, x: 0, y: 0});

    useEffect(() => {
        let isHovered = false;
        const handleMouseMove = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            // Native disabled buttons don't fire mouse events properly.
            // We wrapper restricted components with a div that catches pointer events in capture phase.
            const isRestrictedTarget = target.closest && target.closest('[data-auth-restricted="true"]');
            
            if (isRestrictedTarget) {
                const authMode = localStorage.getItem('alinlabs_auth_mode');
                if (authMode !== 'authenticated') {
                    setTooltipState({ show: true, x: e.clientX, y: e.clientY });
                    isHovered = true;
                    return;
                }
            }
            if (isHovered) {
                setTooltipState(prev => ({ ...prev, show: false }));
                isHovered = false;
            }
        };

        document.addEventListener('mousemove', handleMouseMove, true);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove, true);
        };
    }, []);

    return (
        <AnimatePresence>
            {tooltipState.show && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    className="fixed z-[9999] pointer-events-none px-3 py-2 bg-indigo-600/90 backdrop-blur-sm text-white text-[12px] font-medium rounded-xl shadow-xl border border-white/10"
                    style={{ 
                        left: tooltipState.x + 15, 
                        top: tooltipState.y + 15 
                    }}
                >
                    ✨ Fitur ini tersedia untuk membership
                </motion.div>
            )}
        </AnimatePresence>
    );
};
