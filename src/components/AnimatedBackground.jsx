import React from 'react';

const AnimatedBackground = ({ variant = 'default' }) => {
    return (
        <div className="fixed inset-0 w-full h-full overflow-hidden -z-10 bg-gray-50/50 pointer-events-none">
            {/* Mesh Gradient Base */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1),rgba(255,255,255,0))]" />

            {/* Animated Blobs */}
            {variant === 'default' && (
                <>
                    <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-secondary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
                    <div className="absolute -bottom-32 left-20 w-[600px] h-[600px] bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />
                    <div className="absolute bottom-40 right-20 w-[400px] h-[400px] bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
                </>
            )}

            {variant === 'dashboard' && (
                <>
                    <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-brand-200/40 rounded-full mix-blend-multiply filter blur-[100px] animate-blob" />
                    <div className="absolute top-40 -right-40 w-[600px] h-[600px] bg-secondary-200/40 rounded-full mix-blend-multiply filter blur-[100px] animate-blob animation-delay-4000" />
                </>
            )}

            {/* Grain/Noise Overlay for Texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        </div>
    );
};

export default AnimatedBackground;
